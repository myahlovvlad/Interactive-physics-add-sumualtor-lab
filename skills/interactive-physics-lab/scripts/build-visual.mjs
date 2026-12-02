import {readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync} from "node:fs";
import {resolve,join} from "node:path";
import {createHash} from "node:crypto";
import {spawnSync} from "node:child_process";
import {compileHybrid} from "../runtime/hybrid.mjs";
import {frameState} from "../runtime/compiler.mjs";
import {uvDataset,uvVisual,uvCalibrationDataset,uvCalibrationVisual,compileEquipmentVisual,visualBundle,renderVisualSvg,visualHtml} from "../runtime/visual.mjs";
const [path,dir="dist-visual",voice]=process.argv.slice(2);
if(!path)throw Error("usage: node scripts/build-visual.mjs input.json new-dir [voice-build-dir]");
const raw=readFileSync(path,"utf8"),p=JSON.parse(raw),read=x=>JSON.parse(readFileSync(new URL("../"+x,import.meta.url),"utf8"));
let samples,frames,fps=24,rows,validation,sourceAudio=null;
if(["synthetic-beer-spectrum","synthetic-beer-calibration"].includes(p.kind)){
 if(voice)throw Error("UV example has no recorded narration contract");
 const calibration=p.kind==="synthetic-beer-calibration";rows=calibration?uvCalibrationDataset(p):uvDataset(p);samples=rows.map((_,i)=>calibration?uvCalibrationVisual(p,rows,i):uvVisual(p,rows,i));frames=Array.from({length:192},(_,i)=>samples[Math.round(i*(samples.length-1)/191)]);
 validation={numericPassed:true,scope:"registry calculation and input validation; synthetic data, not independently measured"};
}else{
 const policy=read("registry/orchestration.json"),models=read("registry/models.json"),catalog=read("registry/catalog.json");let clips=null;
 if(voice){
  const m=JSON.parse(readFileSync(join(voice,"manifest.json"),"utf8"));
  if(m.projectSha256!==createHash("sha256").update(raw).digest("hex")||m.narration?.status!=="measured"||!Array.isArray(m.narration.schedule))throw Error("voice manifest does not match exact input project");
  clips=m.narration.schedule.map(s=>({shot:s.shot,samples:s.speechSamples}));sourceAudio=join(voice,"narration.wav");if(!existsSync(sourceAudio))throw Error("missing audio");
 }
 const h=compileHybrid(p,policy,models,catalog,clips),c=h.compiled;validation=c.validation;if(!validation.numericPassed)throw Error("numeric gate");
 fps=h.spec.video.fps;rows=c.rows;samples=rows.map((_,index)=>compileEquipmentVisual(h.spec,c,{index,yaw:45}));frames=Array.from({length:c.frameCount},(_,i)=>compileEquipmentVisual(h.spec,c,frameState(h.spec,c,i)));
 if(sourceAudio){const probe=spawnSync("ffprobe",["-v","error","-show_streams","-of","json",sourceAudio],{encoding:"utf8",timeout:15000});if(probe.error||probe.status!==0)throw Error("audio probe failed");const a=JSON.parse(probe.stdout).streams.find(s=>s.codec_type==="audio");if(!a||a.codec_name!=="pcm_s16le"||a.sample_rate!=="48000"||a.channels!==1||a.time_base!=="1/48000"||Number(a.duration_ts)!==frames.length*48000/fps)throw Error("audio duration mismatch");}
}
const bundle=visualBundle({sourceSha256:createHash("sha256").update(raw).digest("hex"),sourceKind:p.kind??"hybrid-project",validation,releaseReady:false},frames,fps,sourceAudio?"narration.wav":null);
const output=resolve(dir);mkdirSync(output);const put=(n,s)=>writeFileSync(join(output,n),s,{flag:"wx"});
put("index.html",visualHtml(samples[0].title,samples));put("dataset.json",JSON.stringify(rows,null,2));put("visual-bundle.json",JSON.stringify(bundle));put("remotion-props.json",JSON.stringify({bundle}));put("manifest.json",JSON.stringify({version:1,compositionId:"ScientificScene",fps,width:1280,height:720,frames:frames.length,duration:frames.length/fps,audio:bundle.audio,validation,releaseReady:false},null,2));
mkdirSync(join(output,"stills"));for(const i of [...new Set([0,Math.floor(frames.length/2),frames.length-1])])put("stills/frame-"+i+".svg",renderVisualSvg(frames[i]));
if(sourceAudio)copyFileSync(sourceAudio,join(output,"narration.wav"));
console.log("Visual package: "+output+"; "+frames.length+" frames");
