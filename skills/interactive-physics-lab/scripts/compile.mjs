import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {resolve,join} from "node:path";
import {createHash} from "node:crypto";
import {compileProject,buildProductHtml,renderVideoFrame,videoSrt} from "../runtime/compiler.mjs";
const [path,dir="dist"]=process.argv.slice(2);if(!path)throw Error("usage: node scripts/compile.mjs project.json dist");
const read=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));const raw=readFileSync(path,"utf8"),p=JSON.parse(raw),c=compileProject(p,read("registry/orchestration.json"),read("registry/models.json"),read("registry/catalog.json"));const out=resolve(dir);mkdirSync(out);const put=(name,v)=>writeFileSync(join(out,name),v,{flag:"wx"});put("validation.json",JSON.stringify(c.validation,null,2));if(!c.validation.numericPassed){console.error("numeric validation failed; no product emitted");process.exit(1);}
put("dataset.json",JSON.stringify(c.rows,null,2));put("index.html",buildProductHtml(p,c));put("captions.srt",videoSrt(p));mkdirSync(join(out,"frames"));for(let i=0;i<c.frameCount;i++)put("frames/frame-"+String(i).padStart(6,"0")+".svg",renderVideoFrame(p,c,i));
put("manifest.json",JSON.stringify({version:1,project:p.id,projectSha256:createHash("sha256").update(raw).digest("hex"),fps:p.video.fps,width:p.video.width,height:p.video.height,frameCount:c.frameCount,duration:c.frameCount/p.video.fps,validation:c.validation,releaseReady:false,releaseNote:c.releaseNote,assumptions:p.model.assumptions,sources:p.model.sources,geometryWarnings:c.warnings},null,2));console.log("Preview built: "+out);
