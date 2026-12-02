import {runGraph} from "./graph.mjs";
import {runTimeline} from "./timeline.mjs";
import {validateScene,renderScene} from "./scene.mjs";
import {analyzeContext,selectModels} from "./orchestration.mjs";
export function need(ok,msg){if(!ok)throw Error(msg);}

export function textIR(x){return typeof x==="string"&&x.trim().length>0&&x.length<=4000;}

export function listIR(x,min=0,max=256){return Array.isArray(x)&&x.length>=min&&x.length<=max;}

export function idIR(x){return typeof x==="string"&&/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(x)&&!["constructor","prototype","__proto__"].includes(x);}

export function mapIR(x){need(listIR(x,1)&&x.every(a=>a&&idIR(a.id))&&new Set(x.map(a=>a.id)).size===x.length,"invalid or duplicate IDs");return new Map(x.map(a=>[a.id,a]));}

export function cloneIR(x){return JSON.parse(JSON.stringify(x));}

export function outputAt(row,ref){need(listIR(ref,2,2)&&ref.every(idIR)&&Object.hasOwn(row.outputs,ref[0])&&Object.hasOwn(row.outputs[ref[0]],ref[1]),"unknown output binding");const v=row.outputs[ref[0]][ref[1]];need(Number.isFinite(v.value)&&textIR(v.unit),"invalid output");return v;}

export function experimentRows(model,e){
 need(e.version===1&&["sweep","timeline"].includes(e.kind),"experiment IR");
 if(e.kind==="timeline"){need(e.config.steps<=256,"preview timeline budget");return runTimeline(model,e.config).map(r=>({index:r.tick-1,x:{value:r.t,unit:"s"},outputs:r.outputs}));}
 need(listIR(e.target,2,2)&&e.target.every(idIR)&&listIR(e.values,2,256)&&e.values.every((x,i)=>Number.isFinite(x)&&(i===0||x>e.values[i-1])),"invalid ordered sweep");
 const b=model.blocks.find(a=>a.id===e.target[0]),v=b?.inputs[e.target[1]];need(v&&!Object.hasOwn(v,"from")&&v.unit===e.unit,"invalid sweep port or unit");
 return e.values.map((value,index)=>{const m=cloneIR(model);m.blocks.find(a=>a.id===e.target[0]).inputs[e.target[1]]={value,unit:e.unit};return {index,x:{value,unit:e.unit},outputs:runGraph(m)};});
}

export function checkRequirements(v,req,rows){
 need(v.version===1,"validation IR");const checks=mapIR(v.checks),coverage=new Set(),results=[];
 for(const c of checks.values()){need(req.has(c.requirement),"unknown requirement");coverage.add(c.requirement);
 if(c.kind==="manual"){need(textIR(c.procedure),"manual procedure");results.push({id:c.id,requirement:c.requirement,status:"pending-manual",procedure:c.procedure});continue;}
 const values=rows.map(r=>outputAt(r,c.output));need(values.every(a=>a.unit===c.unit),"check unit");const nums=values.map(a=>a.value);let actual,pass;
 if(c.kind==="near"){need(Number.isInteger(c.index)&&c.index>=0&&c.index<rows.length&&Number.isFinite(c.expected)&&Number.isFinite(c.tolerance)&&c.tolerance>=0&&textIR(c.source),"reference, tolerance and source required");actual=nums[c.index];pass=Math.abs(actual-c.expected)<=c.tolerance;}
 else if(c.kind==="bounds"){need(Number.isFinite(c.min)&&Number.isFinite(c.max)&&c.max>=c.min,"bounds");actual=[Math.min(...nums),Math.max(...nums)];pass=actual[0]>=c.min&&actual[1]<=c.max;}
 else if(["nondecreasing","nonincreasing"].includes(c.kind)){need(Number.isFinite(c.tolerance)&&c.tolerance>=0,"monotonic tolerance");const d=nums.slice(1).map((a,i)=>a-nums[i]);actual=c.kind==="nondecreasing"?Math.min(...d):Math.max(...d);pass=c.kind==="nondecreasing"?actual>=-c.tolerance:actual<=c.tolerance;}
 else throw Error("unknown check kind");
 results.push({id:c.id,requirement:c.requirement,status:pass?"pass":"fail",actual});}
 for(const id of req.keys())need(coverage.has(id),"uncovered requirement "+id);
 return {checks:results,numericPassed:!results.some(x=>x.status==="fail"),pendingManual:results.filter(x=>x.status==="pending-manual").length,passed:results.every(x=>x.status==="pass")};
}

export function compileProject(p,policy,models,catalog){
 need(p&&p.version===1&&idIR(p.id)&&textIR(p.title)&&p.title.length<=65,"project header");
 for(const key of ["context","requirements","model","geometry","experiment","learning","ui","validation","video"])need(p[key]&&typeof p[key]==="object","missing "+key);
 const context=analyzeContext(p.context,policy),selection=selectModels(context,policy,models,catalog);need(!context.missing.length&&!selection.unmatched.length&&!selection.designOnly.length&&!selection.needsCapability,"context blockers");
 need(p.requirements.version===1,"requirements version");const req=mapIR(p.requirements.items);for(const r of req.values())need(textIR(r.text)&&textIR(r.criterion),"requirement contract");
 need(p.model.version===1&&listIR(p.model.blocks,1,64)&&listIR(p.model.assumptions,1)&&p.model.assumptions.every(textIR)&&listIR(p.model.sources,1)&&p.model.sources.every(textIR),"model provenance");
 const blocks=mapIR(p.model.blocks),candidates=new Set(selection.candidates.map(c=>c.id));for(const b of blocks.values())need(candidates.has(b.model),"unselected model "+b.model);
 for(const cap of context.capabilities)need(policy.capabilities[cap].some(id=>[...blocks.values()].some(b=>b.model===id)),"missing selected capability "+cap);
 runGraph(p.model);
 need(p.geometry.version===1&&textIR(p.geometry.units)&&textIR(p.geometry.note)&&listIR(p.geometry.parts,1,64),"geometry IR");const warnings=validateScene(p.geometry);
 const rows=experimentRows(p.model,p.experiment);need(listIR(rows,2,256),"sample count");
 need(p.ui.version===1&&p.ui.control==="sample-index"&&textIR(p.ui.xLabel)&&listIR(p.ui.readouts,1,6)&&textIR(p.ui.plot?.label),"UI contract");for(const r of p.ui.readouts){need(textIR(r.label)&&r.label.length<=40,"readout label");for(const row of rows)outputAt(row,r.output);}for(const row of rows)outputAt(row,p.ui.plot.output);
 need(p.learning.version===1&&listIR(p.learning.objectives,1)&&p.learning.objectives.every(textIR),"learning IR");for(const t of mapIR(p.learning.tasks).values())need(req.has(t.requirement)&&textIR(t.prompt)&&textIR(t.feedback)&&listIR(t.options,2,6)&&t.options.every(textIR)&&Number.isInteger(t.correct)&&t.correct>=0&&t.correct<t.options.length,"learning task");
 const validation=checkRequirements(p.validation,req,rows);
 need(p.video.version===1&&Number.isInteger(p.video.fps)&&p.video.fps>=1&&p.video.fps<=60&&p.video.width===1280&&p.video.height===720,"video format");let frameCount=0;
 for(const s of mapIR(p.video.shots).values()){need(textIR(s.title)&&s.title.length<=65&&textIR(s.caption)&&s.caption.length<=90&&Number.isInteger(s.frames)&&s.frames>=2&&listIR(s.samples,2,2)&&s.samples.every(i=>Number.isInteger(i)&&i>=0&&i<rows.length)&&listIR(s.yaw,2,2)&&s.yaw.every(Number.isFinite)&&typeof s.xray==="boolean","video shot");frameCount+=s.frames;}
 need(frameCount<=1800,"frame budget");
 return {version:1,id:p.id,context,selection,rows,warnings,validation,frameCount,releaseReady:false,releaseNote:"Independent scientific, visual and user acceptance pending."};
}

export function escapeXml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));}

export function svgN(n){need(Number.isFinite(n),"nonfinite geometry");return Number(n.toFixed(4));}

export function frameState(p,c,frame){need(Number.isInteger(frame)&&frame>=0&&frame<c.frameCount,"frame index");let offset=0;for(const shot of p.video.shots){if(frame<offset+shot.frames){const a=(frame-offset)/(shot.frames-1);return {index:Math.round(shot.samples[0]+a*(shot.samples[1]-shot.samples[0])),yaw:shot.yaw[0]+a*(shot.yaw[1]-shot.yaw[0]),xray:shot.xray,title:shot.title,caption:shot.caption};}offset+=shot.frames;}throw Error("frame missing");}

export function renderProductSvg(p,c,state){
 const row=c.rows[state.index];need(row,"sample index");const scene=renderScene(p.geometry,state.yaw??45,30,state.xray??false),all=scene.faces.flatMap(f=>f.pts);need(all.length>0,"empty geometry");const xs=all.map(v=>v[0]),ys=all.map(v=>v[1]),x0=Math.min(...xs),y0=Math.min(...ys),scale=Math.min(490/Math.max(1e-9,Math.max(...xs)-x0),290/Math.max(1e-9,Math.max(...ys)-y0));
 const polys=scene.faces.map(f=>`<polygon points="${f.pts.map(v=>`${svgN(45+(v[0]-x0)*scale)},${svgN(180+(v[1]-y0)*scale)}`).join(" ")}" fill="${f.color}" fill-opacity="${f.opacity}" stroke="#34454a" stroke-width="2"/>`).join("");
 const vals=c.rows.map(r=>outputAt(r,p.ui.plot.output).value),xmin=c.rows[0].x.value,xmax=c.rows.at(-1).x.value,ymin=Math.min(...vals),ymax=Math.max(...vals),xp=x=>630+570*(x-xmin)/(xmax-xmin||1),yp=y=>470-240*(y-ymin)/(ymax-ymin||1),points=vals.map((v,i)=>`${svgN(xp(c.rows[i].x.value))},${svgN(yp(v))}`).join(" ");
 const txt=(x,y,s,size=22,color="#e2ecef")=>`<text x="${x}" y="${y}" font-family="DejaVu Sans,sans-serif" font-size="${size}" fill="${color}">${escapeXml(s)}</text>`;
 const reads=p.ui.readouts.map((r,i)=>{const v=outputAt(row,r.output);return txt(45,510+i*23,`${r.label}: ${v.value.toPrecision(5)} ${v.unit}`,17);}).join("");
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720" role="img"><rect width="1280" height="720" fill="#142a33"/><rect x="22" y="110" width="548" height="380" rx="14" fill="#e9e4d3"/>${txt(45,55,state.title??p.title,32)}${txt(45,90,`${p.experiment.kind==="sweep"?"Independent sweep":"Simulation time"}: ${row.x.value.toPrecision(5)} ${row.x.unit}`,19,"#b7d8d9")}${polys}${txt(630,175,`${p.ui.plot.label} [${outputAt(row,p.ui.plot.output).unit}]`,24)}<path d="M630 215V470H1200" stroke="#91aeb6" stroke-width="2" fill="none"/><polyline points="${points}" stroke="#78d2ce" stroke-width="4" fill="none"/><circle cx="${svgN(xp(row.x.value))}" cy="${svgN(yp(vals[state.index]))}" r="8" fill="#f0bc6a"/>${txt(635,205,ymax.toPrecision(4),15)}${txt(635,460,ymin.toPrecision(4),15)}${txt(630,500,`${xmin} ${row.x.unit}`,16)}${txt(1090,500,`${xmax} ${row.x.unit}`,16)}${txt(630,540,`${p.ui.xLabel} [${row.x.unit}]`,19)}${reads}${txt(45,695,state.caption??"Educational preview; see assumptions and validation.",20,"#f0bc6a")}</svg>`;
}

export function renderVideoFrame(p,c,frame){need(c.validation.numericPassed,"numeric gate");return renderProductSvg(p,c,frameState(p,c,frame));}

export function videoSrt(p){let offset=0;const ts=f=>{let n=Math.round(1000*f/p.video.fps),ms=n%1000;n=Math.floor(n/1000);return [Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(x=>String(x).padStart(2,"0")).join(":")+","+String(ms).padStart(3,"0");};return p.video.shots.map((s,i)=>{const a=offset;offset+=s.frames;return `${i+1}\n${ts(a)} --> ${ts(offset)}\n${s.caption.replace(/[\r\n]/g," ")}\n`;}).join("\n");}

export function buildProductHtml(p,c){
 need(c.validation.numericPassed,"numeric gate");const samples=c.rows.map((r,index)=>({svg:renderProductSvg(p,c,{index,yaw:45}),label:`${r.x.value} ${r.x.unit}`}));
 const data=JSON.stringify({samples,tasks:p.learning.tasks}).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeXml(p.title)}</title><style>body{font:18px system-ui;max-width:1000px;margin:auto;padding:18px;color:#17313b}svg{width:100%;height:auto}button,input{font:inherit}button{padding:.5em;margin:.3em}input{width:100%}section{border-top:1px solid #bbb;margin-top:1em}output{display:block}</style><h1>${escapeXml(p.title)}</h1><p>${escapeXml(p.geometry.note)}</p><p>${escapeXml(p.model.assumptions.join("; "))}</p><label>Sample <input id="sample" type="range" min="0" max="${samples.length-1}" value="0" step="1"></label><output id="value" aria-live="polite"></output><div id="figure"></div><section><h2>Learning tasks</h2><div id="tasks"></div></section><p>Numeric checks passed; manual checks pending: ${c.validation.pendingManual}. Preview only.</p><script>const data=${data};const sample=document.getElementById("sample"),figure=document.getElementById("figure"),value=document.getElementById("value");function update(){const s=data.samples[Number(sample.value)];figure.innerHTML=s.svg;value.textContent=s.label;}sample.addEventListener("input",update);update();const root=document.getElementById("tasks");for(const t of data.tasks){const box=document.createElement("section"),q=document.createElement("p"),feedback=document.createElement("output");q.textContent=t.prompt;feedback.setAttribute("aria-live","polite");box.append(q);t.options.forEach((label,i)=>{const b=document.createElement("button");b.textContent=label;b.addEventListener("click",()=>{feedback.textContent=(i===t.correct?"Correct. ":"Try again. ")+t.feedback;});box.append(b);});box.append(feedback);root.append(box);}</script></html>`;
}