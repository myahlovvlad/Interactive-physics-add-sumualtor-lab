import {runBlock} from "./graph.mjs";
import {renderScene} from "./scene.mjs";
import {outputAt} from "./compiler.mjs";
export function vAssert(ok,msg){if(!ok)throw Error(msg);}

export function vNum(x){vAssert(typeof x==="number"&&Number.isFinite(x)&&Math.abs(x)<=1e8,"invalid visual coordinate");return Math.round(x*1e5)/1e5;}

export function vColor(x){vAssert(typeof x==="string"&&/^(#[0-9a-fA-F]{6}|none)$/.test(x),"invalid color");return x;}

export function vText(x){vAssert(typeof x==="string"&&x.length<=500&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/u.test(x),"invalid text");return x;}

export function vNode(tag,attrs={},children=[]){return {tag,attrs,children};}

export function vRect(x,y,w,h,fill,stroke="none",rx=0){return vNode("rect",{x,y,width:w,height:h,fill,stroke,rx});}

export function vLine(x1,y1,x2,y2,stroke,width=1){return vNode("line",{x1,y1,x2,y2,stroke,"stroke-width":width});}

export function vCircle(cx,cy,r,fill,stroke="none"){return vNode("circle",{cx,cy,r,fill,stroke});}

export function vLabel(x,y,text,size=22,fill="#e6eff2",anchor="start"){return vNode("text",{x,y,"font-size":size,fill,"text-anchor":anchor,"font-family":"DejaVu Sans, sans-serif"},[text]);}

export function vPoly(points,stroke,width=2,fill="none",closed=false,opacity=1){return vNode(closed?"polygon":"polyline",{points,stroke,"stroke-width":width,fill,opacity,"stroke-linejoin":"round"});}

export function validateVisual(scene){
 vAssert(scene&&scene.version===1&&scene.width===1280&&scene.height===720&&typeof scene.title==="string"&&scene.title.length>0,"Visual IR header");vText(scene.title);
 const rules={g:[],rect:["x","y","width","height","rx","fill","stroke","opacity","stroke-width"],line:["x1","x2","y1","y2","stroke","stroke-width","opacity"],circle:["cx","cy","r","fill","stroke","opacity","stroke-width"],text:["x","y","font-size","fill","text-anchor","font-family"],polyline:["points","fill","stroke","stroke-width","opacity","stroke-linejoin"],polygon:["points","fill","stroke","stroke-width","opacity","stroke-linejoin"]};
 const required={g:[],rect:["x","y","width","height","fill"],line:["x1","x2","y1","y2","stroke"],circle:["cx","cy","r","fill"],text:["x","y","font-size","fill"],polyline:["points","stroke","fill"],polygon:["points","stroke","fill"]};
 let count=0;const walk=(n,depth)=>{vAssert(depth<=12&&++count<=6000&&n&&typeof n==="object"&&Object.hasOwn(rules,n.tag)&&n.attrs&&typeof n.attrs==="object"&&!Array.isArray(n.attrs)&&Array.isArray(n.children),"invalid node");vAssert(required[n.tag].every(k=>Object.hasOwn(n.attrs,k)),"missing attribute");
 for(const [k,v] of Object.entries(n.attrs)){vAssert(rules[n.tag].includes(k),"unknown attribute "+k);if(["fill","stroke"].includes(k))vColor(v);else if(k==="points"){vAssert(Array.isArray(v)&&v.length>=(n.tag==="polygon"?3:2)&&v.length<=2048&&v.every(p=>Array.isArray(p)&&p.length===2&&p.every(x=>typeof x==="number"&&Number.isFinite(x)&&Math.abs(x)<=1e8)),"invalid points");}else if(k==="font-family")vAssert(v==="DejaVu Sans, sans-serif","font");else if(k==="text-anchor")vAssert(["start","middle","end"].includes(v),"anchor");else if(k==="stroke-linejoin")vAssert(v==="round","join");else{vNum(v);if(["width","height","rx","r","stroke-width","font-size"].includes(k))vAssert(v>=0,"negative size");if(k==="opacity")vAssert(v>=0&&v<=1,"opacity");}}
 if(n.tag==="text"){vAssert(n.children.length===1,"text children");vText(n.children[0]);}else if(n.tag==="g")n.children.forEach(c=>walk(c,depth+1));else vAssert(n.children.length===0,"leaf children");};
 vAssert(Array.isArray(scene.nodes)&&scene.nodes.length>0,"empty scene");scene.nodes.forEach(n=>walk(n,0));return count;
}

export function svgEscape(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));}

export function visualAttrs(attrs,react=false){const names={"stroke-width":"strokeWidth","font-size":"fontSize","font-family":"fontFamily","text-anchor":"textAnchor","stroke-linejoin":"strokeLinejoin"};return Object.fromEntries(Object.entries(attrs).map(([k,v])=>[react?(names[k]??k):k,k==="points"?v.map(p=>p.map(vNum).join(",")).join(" "):typeof v==="number"?vNum(v):v]));}

export function renderVisualSvg(scene){validateVisual(scene);const node=n=>{const a=Object.entries(visualAttrs(n.attrs)).map(([k,v])=>` ${k}="${svgEscape(v)}"`).join("");return `<${n.tag}${a}>${n.children.map(c=>typeof c==="string"?svgEscape(c):node(c)).join("")}</${n.tag}>`;};return `<svg xmlns="http://www.w3.org/2000/svg" width="${scene.width}" height="${scene.height}" viewBox="0 0 ${scene.width} ${scene.height}" role="img" aria-label="${svgEscape(scene.title)}"><title>${svgEscape(scene.title)}</title>${scene.nodes.map(node).join("")}</svg>`;}

export function renderVisualReact(scene,h){validateVisual(scene);vAssert(typeof h==="function","React createElement required");const node=(n,key)=>h(n.tag,{key,...visualAttrs(n.attrs,true)},...n.children.map((c,i)=>typeof c==="string"?c:node(c,i)));return h("svg",{xmlns:"http://www.w3.org/2000/svg",width:scene.width,height:scene.height,viewBox:`0 0 ${scene.width} ${scene.height}`,role:"img","aria-label":scene.title},h("title",{},scene.title),...scene.nodes.map(node));}

export function visualScene(title,nodes){const s={version:1,width:1280,height:720,title,nodes};validateVisual(s);return s;}

export function chartVisual(spec){const {x,y,w,h,xs,ys,index,xLabel,yLabel,xUnit,yUnit}=spec;[x,y,w,h].forEach(vNum);vAssert(w>0&&h>0&&Array.isArray(xs)&&Array.isArray(ys)&&xs.length===ys.length&&xs.length>=2&&xs.length<=2048&&xs.every((v,i)=>Number.isFinite(v)&&(i===0||v>xs[i-1]))&&ys.every(Number.isFinite)&&Number.isInteger(index)&&index>=0&&index<xs.length,"chart inputs");
 const lo=Math.min(...ys),hi=Math.max(...ys),pad=hi===lo?Math.max(1,Math.abs(lo)*.05):0,yl=lo-pad,yh=hi+pad,xp=v=>x+w*(v-xs[0])/(xs.at(-1)-xs[0]),yp=v=>y+h*(yh-v)/(yh-yl);
 const out=[vLabel(x,y-35,`${yLabel} [${yUnit}]`,23),vLine(x,y,x,y+h,"#94aeb7"),vLine(x,y+h,x+w,y+h,"#94aeb7")];
 for(let i=0;i<=4;i++){const yy=y+i*h/4,value=yh-(yh-yl)*i/4;out.push(vLine(x,yy,x+w,yy,"#31515a"),vLabel(x-10,yy+5,value.toPrecision(4),15,"#b7d8d9","end"));}for(let i=0;i<=4;i++){const xx=x+i*w/4,value=xs[0]+(xs.at(-1)-xs[0])*i/4;out.push(vLabel(xx,y+h+25,value.toPrecision(4),14,"#b7d8d9","middle"));}
 out.push(vPoly(xs.map((a,i)=>[xp(a),yp(ys[i])]),"#69d6c4",3),vLine(xp(xs[index]),y,xp(xs[index]),y+h,"#496d77"),vCircle(xp(xs[index]),yp(ys[index]),7,"#f3c273"),vLabel(x+w/2,y+h+55,`${xLabel} [${xUnit}]`,18,"#b7d8d9","middle"));return vNode("g",{},out);
}

export function readoutVisual(x,y,w,label,value,unit){vAssert(Number.isFinite(value),"invalid readout");return vNode("g",{},[vRect(x,y,w,88,"#17343e","#31535c",10),vLabel(x+16,y+28,label,17,"#b7d8d9"),vLabel(x+16,y+62,`${value.toPrecision(6)} ${unit}`,25,"#f3c273")]);}

export function equationVisual(x,y,formula,explanation){return vNode("g",{},[vLabel(x,y,formula,32,"#f3c273"),vLabel(x,y+32,explanation,17,"#b7d8d9")]);}

export function equipmentVisual(geometry,yaw=45,xray=false){const s=renderScene(geometry,yaw,30,xray),pts=s.faces.flatMap(f=>f.pts);vAssert(pts.length>0,"empty equipment");const xs=pts.map(v=>v[0]),ys=pts.map(v=>v[1]),a=Math.min(...xs),b=Math.min(...ys),k=Math.min(460/Math.max(1e-9,Math.max(...xs)-a),300/Math.max(1e-9,Math.max(...ys)-b));return vNode("g",{},s.faces.map(f=>vPoly(f.pts.map(v=>[65+(v[0]-a)*k,170+(v[1]-b)*k]),"#83b3b7",1.5,f.color,true,f.opacity)));}

export function opticalVisual(wavelength){vAssert(Number.isFinite(wavelength)&&wavelength>=380&&wavelength<=780,"visible wavelength range");const a=wavelength<500?"#6aa8ff":wavelength<580?"#69d6a3":"#f3b773";const nodes=[vLabel(60,170,"Оптическая схема (условная)",21),vRect(65,235,72,82,"#17343e","#7ca6af",8),vCircle(101,276,19,"#f3c273"),vLine(137,276,195,276,"#e6eff2",4),vPoly([[195,245],[255,276],[195,307]],"#8db6c0",2,"#1f4852",true),vLine(255,276,332,276,a,4),vRect(332,230,47,92,"#245b64","#8db6c0",3),vLine(379,276,450,276,a,4),vRect(450,240,62,72,"#17343e","#7ca6af",6),vLabel(101,352,"Источник",15,"#b7d8d9","middle"),vLabel(225,352,"Селектор λ",15,"#b7d8d9","middle"),vLabel(355,352,"Кювета",15,"#b7d8d9","middle"),vLabel(481,352,"Детектор",15,"#b7d8d9","middle"),vLabel(65,390,"Цвет луча условный. Интенсивность не кодируется.",15,"#b7d8d9")];return vNode("g",{},nodes);}

export function visualBase(title,subtitle){return [vRect(0,0,1280,720,"#0b1b26"),vRect(34,32,6,60,"#f3c273"),vLabel(58,62,title,32),vLabel(58,91,subtitle,18,"#b7d8d9"),vRect(32,120,530,530,"#10262e","#31535c",14),vRect(578,120,670,530,"#10262e","#31535c",14)];}

export function compileEquipmentVisual(p,c,state){vAssert(c.validation.numericPassed&&c.rows[state.index],"numerical gate");const row=c.rows[state.index],title=state.title??p.title;const nodes=visualBase(title,`${p.experiment.kind==="sweep"?"Независимый опыт":"Время модели"}: ${row.x.value.toPrecision(5)} ${row.x.unit}`);nodes.push(equipmentVisual(p.geometry,state.yaw??45,state.xray??false));p.ui.readouts.forEach((r,i)=>{const v=outputAt(row,r.output);vAssert(i<6,"readout budget");const x=60+(i%2)*240,y=470+Math.floor(i/2)*57;nodes.push(vNode("g",{},[vRect(x,y,234,52,"#17343e","#31535c",8),vLabel(x+10,y+18,r.label,15,"#b7d8d9"),vLabel(x+10,y+39,`${v.value.toPrecision(6)} ${v.unit}`,19,"#f3c273")]));});const output=outputAt(row,p.ui.plot.output);nodes.push(chartVisual({x:675,y:220,w:515,h:280,xs:c.rows.map(r=>r.x.value),ys:c.rows.map(r=>outputAt(r,p.ui.plot.output).value),index:state.index,xLabel:p.ui.xLabel,yLabel:p.ui.plot.label,xUnit:row.x.unit,yUnit:output.unit}));nodes.push(vLabel(640,690,state.caption??"Учебная модель. Геометрия условная.",18,"#f3c273","middle"));return visualScene(title,nodes);}

export function uvDataset(spec){vAssert(spec&&spec.version===1&&spec.kind==="synthetic-beer-spectrum"&&Array.isArray(spec.wavelengths)&&Array.isArray(spec.epsilon)&&spec.wavelengths.length===spec.epsilon.length&&spec.wavelengths.length>=2&&spec.wavelengths.length<=256&&spec.wavelengths.every((v,i)=>Number.isFinite(v)&&v>=380&&v<=780&&(i===0||v>spec.wavelengths[i-1]))&&spec.epsilon.every(v=>Number.isFinite(v)&&v>=0)&&Number.isFinite(spec.concentration)&&spec.concentration>=0&&Number.isFinite(spec.pathLength)&&spec.pathLength>0,"UV experiment contract");return spec.wavelengths.map((w,i)=>({wavelength:w,epsilon:spec.epsilon[i],absorbance:runBlock("optical.beer@1",{epsilon:{value:spec.epsilon[i],unit:"m2/mol"},c:{value:spec.concentration,unit:"mol/m3"},l:{value:spec.pathLength,unit:"m"}}).A.value}));}

export function uvVisual(spec,rows,index){vAssert(rows[index],"UV sample");const row=rows[index],title="UV-Vis: от света к спектру";return visualScene(title,[...visualBase(title,"Синтетические коэффициенты поглощения. Не спектр реального вещества."),opticalVisual(row.wavelength),readoutVisual(60,430,234,"Длина волны",row.wavelength,"nm"),readoutVisual(304,430,234,"Поглощение",row.absorbance,"1"),equationVisual(65,568,"A = ε · c · l","Закон Бугера — Ламберта — Бера"),chartVisual({x:680,y:220,w:510,h:275,xs:rows.map(r=>r.wavelength),ys:rows.map(r=>r.absorbance),index,xLabel:"Длина волны",yLabel:"Поглощение",xUnit:"nm",yUnit:"1"}),vLabel(640,690,"Учебная идеализация. Нет рассеяния, паразитного света и реального спектра источника.",18,"#f3c273","middle")]);}

export function visualBundle(spec,frames,fps,audio=null){vAssert(Array.isArray(frames)&&frames.length>=2&&frames.length<=1800&&Number.isInteger(fps)&&fps>=1&&fps<=60,"bundle grid");frames.forEach(validateVisual);vAssert(audio===null||audio==="narration.wav","only local narration asset allowed");return {version:1,width:1280,height:720,fps,frames,audio,provenance:spec};}

export function visualBundleCheck(b){vAssert(b&&b.version===1&&b.width===1280&&b.height===720&&Array.isArray(b.frames)&&b.frames.length>=2&&b.frames.length<=1800&&Number.isInteger(b.fps)&&b.fps>=1&&b.fps<=60&&(b.audio===null||b.audio==="narration.wav"),"invalid visual bundle");return b;}

export function visualHtml(title,scenes){vAssert(Array.isArray(scenes)&&scenes.length>=2&&scenes.length<=256,"HTML scene count");const data=JSON.stringify(scenes.map(renderVisualSvg)).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${svgEscape(title)}</title><style>body{background:#0b1b26;color:#e6eff2;font:17px system-ui;margin:auto;max-width:1100px;padding:18px}svg{width:100%;height:auto}input{width:100%}input:focus-visible{outline:3px solid #f3c273}</style><h1>${svgEscape(title)}</h1><label>Номер измерения <input id="sample" type="range" min="0" max="${scenes.length-1}" value="0" step="1"></label><output id="value" aria-live="polite"></output><div id="view"></div><p>Учебный предварительный просмотр. Ручная приёмка не завершена.</p><script>const scenes=${data};const s=document.getElementById("sample"),v=document.getElementById("view"),o=document.getElementById("value");function update(){const i=Number(s.value);v.innerHTML=scenes[i];o.textContent=(i+1)+" / "+scenes.length;}s.addEventListener("input",update);update();</script></html>`;}

export function uvCalibrationDataset(spec){vAssert(spec&&spec.version===1&&spec.kind==="synthetic-beer-calibration"&&Number.isFinite(spec.wavelength)&&spec.wavelength>=380&&spec.wavelength<=780&&Number.isFinite(spec.epsilon)&&spec.epsilon>0&&Number.isFinite(spec.pathLength)&&spec.pathLength>0&&Array.isArray(spec.concentrations)&&spec.concentrations.length>=2&&spec.concentrations.length<=256&&spec.concentrations.every((v,i)=>Number.isFinite(v)&&v>=0&&(i===0||v>spec.concentrations[i-1])),"calibration contract");return spec.concentrations.map(concentration=>({concentration,absorbance:runBlock("optical.beer@1",{epsilon:{value:spec.epsilon,unit:"m2/mol"},c:{value:concentration,unit:"mol/m3"},l:{value:spec.pathLength,unit:"m"}}).A.value}));}

export function uvCalibrationVisual(spec,rows,index){vAssert(rows[index],"calibration sample");const r=rows[index],title="UV-Vis: градуировочная зависимость";return visualScene(title,[...visualBase(title,`Идеальная модель при λ = ${spec.wavelength} nm. Данные не измерены.`),opticalVisual(spec.wavelength),readoutVisual(60,430,234,"Концентрация",r.concentration,"mol/m3"),readoutVisual(304,430,234,"Оптическая плотность",r.absorbance,"1"),equationVisual(65,568,"A = ε · c · l","Постоянные ε и длина оптического пути"),chartVisual({x:680,y:220,w:510,h:275,xs:rows.map(r=>r.concentration),ys:rows.map(r=>r.absorbance),index,xLabel:"Концентрация",yLabel:"Оптическая плотность",xUnit:"mol/m3",yUnit:"1"}),vLabel(640,690,"Теоретическая линейная зависимость, не экспериментальная градуировка прибора.",18,"#f3c273","middle")]);}
