import {runTimeline} from "../runtime/timeline.mjs";
import {cylinderMesh,gearParameters} from "../runtime/components.mjs";
import {resolveModules} from "../runtime/resolve.mjs";
import {readFileSync} from "node:fs";
const catalog=JSON.parse(readFileSync(new URL("../registry/catalog.json",import.meta.url)));
function extensionTests(){const t=[];const add=(name,fn)=>{try{if(!fn())throw Error("assertion");t.push({name,ok:true});}catch(e){t.push({name,ok:false,error:String(e)});}};const reject=fn=>{try{fn();return false;}catch{return true;}};const q=(value,unit)=>({value,unit});const s={version:1,blocks:[{id:"batch",model:"chemical.batch@1",inputs:{c:q(2,"mol/m3"),k:q(.3,"1/s"),dt:q(1,"s")}}]};const cfg={dt:.1,steps:20,clocks:["batch"],feedback:[{from:["batch","c"],to:["batch","c"]}]};
 add("timeline matches analytic solution",()=>Math.abs(runTimeline(s,cfg).at(-1).outputs.batch.c.value-2*Math.exp(-.6))<1e-12);
 add("timeline deterministic and immutable",()=>{const original=JSON.stringify(s);return JSON.stringify(runTimeline(s,cfg))===JSON.stringify(runTimeline(s,cfg))&&JSON.stringify(s)===original;});
 add("timeline ordered parameter event",()=>{const r=runTimeline(s,{...cfg,events:[{tick:10,id:"batch",port:"k",value:q(.6,"1/s")}]});return Math.abs(r.at(-1).outputs.batch.c.value-2*Math.exp(-.9))<1e-12;});
 add("timeline rejects conflicting event",()=>reject(()=>runTimeline(s,{...cfg,events:[{tick:1,id:"batch",port:"c",value:q(1,"mol/m3")}]})));
 add("timeline rejects feedback mismatch",()=>reject(()=>runTimeline(s,{...cfg,feedback:[{from:["batch","c"],to:["batch","k"]}]})));
 add("cylinder closed mesh counts",()=>{const m=cylinderMesh([0,0,0],1,2,12);return m.vertices.length===24&&m.faces.length===14;});
 add("cylinder rejects negative radius",()=>reject(()=>cylinderMesh([0,0,0],-1,2)));
 add("gear module geometry",()=>gearParameters(.002,20).pitchDiameter===.04);
 add("reference resolution deduplicates dependencies",()=>{const r=resolveModules(catalog,["visual","sciml"]);return r.modules.map(m=>m.id).join(",")==="physics,composition,visual,sciml"&&r.libraries.length===8;});
 add("unknown module rejected",()=>reject(()=>resolveModules(catalog,["constructor"])));
 add("catalog path traversal rejected",()=>reject(()=>resolveModules({version:1,modules:{a:{status:"implemented",references:["references/.."],libraries:[]}}},["a"])));
 return t;}
const results=extensionTests();for(const r of results)console.log(r.ok?"PASS "+r.name:"FAIL "+r.name+" "+r.error);console.log(results.filter(r=>r.ok).length+"/"+results.length);if(results.some(r=>!r.ok))process.exitCode=1;
