import {getModel,runGraph} from "./graph.mjs";
export function runTimeline(spec,config){
 if(!config||!Number.isInteger(config.steps)||config.steps<1||config.steps>10000||!Number.isFinite(config.dt)||config.dt<=0)throw Error("invalid time grid");
 if(!spec||!Array.isArray(spec.blocks))throw Error("invalid model");
 const clone=x=>JSON.parse(JSON.stringify(x)),model=clone(spec),ids=new Map(model.blocks.map(b=>[b.id,b])),reserved=new Set();
 const target=(id,port)=>{const b=ids.get(id);if(!b||!Object.hasOwn(getModel(b.model).inputs,port)||!Object.hasOwn(b.inputs,port)||Object.hasOwn(b.inputs[port],"from"))throw Error("target must be literal input");return b;};
 for(const id of config.clocks??[]){const b=target(id,"dt");if(getModel(b.model).inputs.dt!=="s")throw Error("clock unit");const key=id+".dt";if(reserved.has(key))throw Error("duplicate clock");reserved.add(key);b.inputs.dt={value:config.dt,unit:"s"};}
 for(const rule of config.feedback??[]){const [src,out]=rule.from,[dst,input]=rule.to,b=target(dst,input),a=ids.get(src),key=dst+"."+input;if(!a||!Object.hasOwn(getModel(a.model).outputs,out)||getModel(a.model).outputs[out]!==getModel(b.model).inputs[input]||reserved.has(key))throw Error("invalid feedback");reserved.add(key);}
 const events=new Map();
 for(const event of config.events??[]){const {tick,id,port,value}=event,b=target(id,port);if(!Number.isInteger(tick)||tick<0||tick>=config.steps||reserved.has(id+"."+port)||!value||value.unit!==getModel(b.model).inputs[port]||!Number.isFinite(value.value))throw Error("invalid event");const list=events.get(tick)??[];if(list.some(e=>e.id===id&&e.port===port))throw Error("conflicting event");list.push(event);events.set(tick,list);}
 const rows=[];
 for(let i=0;i<config.steps;i++){for(const e of events.get(i)??[])ids.get(e.id).inputs[e.port]=clone(e.value);const outputs=runGraph(model);rows.push({tick:i+1,t:(i+1)*config.dt,outputs});for(const r of config.feedback??[]){const [src,out]=r.from,[dst,input]=r.to;ids.get(dst).inputs[input]=clone(outputs[src][out]);}}
 return rows;
}
