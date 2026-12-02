import {readFileSync,writeFileSync,mkdirSync,existsSync,statSync} from "node:fs";
import {resolve,join} from "node:path";
import {spawnSync} from "node:child_process";
import {createHash} from "node:crypto";
import {compileHybrid,hybridHtml,cinematicFrame,speechSrt} from "../runtime/hybrid.mjs";
import {videoSrt} from "../runtime/compiler.mjs";
const [path,dir="dist-hybrid",source="preview"]=process.argv.slice(2);
if(!path||!(source==="preview"||source==="tts"||source.startsWith("clips:")))throw Error("usage: node scripts/compile-hybrid.mjs project.json new-dir preview|tts|clips:/path");
const read=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8")),policy=read("registry/orchestration.json"),models=read("registry/models.json"),catalog=read("registry/catalog.json");
const raw=readFileSync(path,"utf8"),p=JSON.parse(raw),base=compileHybrid(p,policy,models,catalog);
if(!base.compiled.validation.numericPassed)throw Error("numeric validation failed");
const output=resolve(dir);mkdirSync(output);const put=(name,v)=>writeFileSync(join(output,name),v,{flag:"wx"});let h=base,pcm=[],engine=null;
const run=(cmd,args)=>{const r=spawnSync(cmd,args,{stdio:"inherit",timeout:120000});if(r.error||r.status!==0)throw Error(cmd+" failed");};
const available=cmd=>{const r=spawnSync(cmd,["--version"],{encoding:"utf8",timeout:5000});return !r.error&&r.status===0;};
if(source!=="preview"){
 mkdirSync(join(output,"audio"));if(source==="tts"){engine=available("espeak-ng")?"espeak-ng":available("espeak")?"espeak":null;if(!engine)throw Error("install espeak-ng or supply recorded clips");}
 for(const cue of p.narration.cues){const stem=join(output,"audio",cue.shot),original=source==="tts"?stem+".wav":join(resolve(source.slice(6)),cue.shot+".wav");if(engine){writeFileSync(stem+".txt",cue.text,{flag:"wx"});run(engine,["-v","ru","-s",String(p.narration.rate),"-w",original,"-f",stem+".txt"]);}if(!existsSync(original))throw Error("missing clip "+cue.shot);const pcmFile=stem+".pcm";run("ffmpeg",["-nostdin","-n","-i",original,"-map","0:a:0","-ac","1","-ar","48000","-c:a","pcm_s16le","-f","s16le",pcmFile]);const bytes=statSync(pcmFile).size;if(bytes<=0||bytes%2||bytes>48000*120*2)throw Error("invalid PCM size");pcm.push({shot:cue.shot,data:readFileSync(pcmFile),samples:bytes/2});}
 h=compileHybrid(p,policy,models,catalog,pcm.map(({shot,samples})=>({shot,samples})));
 const chunks=[];for(let i=0;i<pcm.length;i++){chunks.push(pcm[i].data,Buffer.alloc(h.narration.schedule[i].paddingSamples*2));}
 const track=Buffer.concat(chunks);if(track.length!==h.narration.totalSamples*2)throw Error("audio alignment mismatch");put("audio/narration.pcm",track);run("ffmpeg",["-nostdin","-n","-f","s16le","-ar","48000","-ac","1","-i",join(output,"audio/narration.pcm"),"-c:a","pcm_s16le",join(output,"narration.wav")]);put("narration.srt",speechSrt(h.narration.schedule));
}
const c=h.compiled,spec=h.spec;
put("index.html",hybridHtml(spec,c));put("dataset.json",JSON.stringify(c.rows,null,2));put("validation.json",JSON.stringify(c.validation,null,2));put("project-retimed.json",JSON.stringify(spec,null,2));put("captions.srt",videoSrt(spec));put("narration-script.txt",spec.narration.cues.map(x=>x.text).join("\n\n"));put("interview-plan.json",JSON.stringify({session:h.session,plan:h.plan,profile:h.profile,approval:"profile selection is not release approval"},null,2));mkdirSync(join(output,"frames"));for(let i=0;i<c.frameCount;i++)put("frames/frame-"+String(i).padStart(6,"0")+".svg",cinematicFrame(spec,c,i));
put("manifest.json",JSON.stringify({version:1,project:spec.id,projectSha256:createHash("sha256").update(raw).digest("hex"),profile:h.profile,fps:spec.video.fps,width:1280,height:720,frameCount:c.frameCount,duration:c.frameCount/spec.video.fps,validation:c.validation,narration:{...h.narration,engine:engine??(source==="preview"?null:"recorded-clips")},releaseReady:false},null,2));console.log("Hybrid preview built: "+output+"; narration "+h.narration.status);
