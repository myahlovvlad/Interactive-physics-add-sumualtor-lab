import {resolveModules} from "./resolve.mjs";
export function analyzeContext(input,policy){
 if(!input||typeof input!=="object"||Array.isArray(input))throw Error("context object required");
 const mode=input.mode, interaction=input.interaction??"auto";
 if(!Object.hasOwn(policy.modes,mode)||!["auto","grill-me"].includes(interaction))throw Error("explicit mode and supported interaction required");
 const submodes=mode==="HYBRID"?input.submodes:[mode];
 if(!Array.isArray(submodes)||!submodes.length||submodes.some(m=>m==="HYBRID"||!Object.hasOwn(policy.modes,m)))throw Error("hybrid requires concrete submodes");
 const values=input.values??{};if(!values||typeof values!=="object"||Array.isArray(values))throw Error("invalid values");
 for(const [k,v] of Object.entries(values))if(!Object.hasOwn(policy.questions,k)||typeof v!=="string"||!v.trim())throw Error("invalid context field "+k);
 const required=[...new Set(["goal","object",...submodes.flatMap(m=>policy.modes[m].required),"output"])];
 const capabilities=input.capabilities??[];if(!Array.isArray(capabilities)||capabilities.some(x=>typeof x!=="string"||!x.trim()))throw Error("invalid capabilities");
 return {version:1,mode,interaction,submodes:[...new Set(submodes)],values:{...values},required,missing:required.filter(k=>!Object.hasOwn(values,k)),capabilities:[...new Set(capabilities)],assumptions:Array.isArray(input.assumptions)?input.assumptions.map(x=>{if(typeof x!=="string"||!x.trim())throw Error("invalid assumption");return x;}):[]};
}

export function selectModels(context,policy,models,catalog){
 const ids=[],unmatched=[],designOnly=context.submodes.filter(m=>policy.modes[m].status==="design-only");
 for(const cap of context.capabilities){const candidates=Object.hasOwn(policy.capabilities,cap)?policy.capabilities[cap]:[];const available=candidates.filter(id=>Object.hasOwn(models,id));if(!available.length)unmatched.push(cap);else ids.push(...available);}
 const modules=[...new Set(context.submodes.flatMap(m=>policy.modes[m].modules))];if(ids.length&&!modules.includes("physics"))modules.push("physics");
 const quantitative=context.submodes.some(m=>["SIMULATION","MULTIPHYSICS","LAB","SCIML","DIGITAL_TWIN"].includes(m));
 return {candidates:[...new Set(ids)].map(id=>({id,...models[id]})),unmatched,designOnly,needsCapability:quantitative&&!context.capabilities.length,load:resolveModules(catalog,modules),note:"Candidates only: review equations, conditions, parameter ranges and accuracy before approval."};
}

export function nextQuestion(context,policy){const key=context.missing[0];if(!key)return null;const q=policy.questions[key];return {id:"GM-"+key.toUpperCase(),field:key,question:q.question,recommendation:q.recommend,options:q.options.map(([id,label,preview])=>({id,label,preview})),instruction:"Choose A/B/C or CUSTOM and supply concrete requirement details. Previews are illustrative, not accepted physical inputs."};}

export function createSession(input,policy){const context=analyzeContext(input,policy);return {version:1,context,decisions:[],stage:"requirements",evidence:[]};}

export function recordDecision(session,answer,policy){
 if(session.stage!=="requirements")throw Error("requirements frozen; open a revised session");
 const question=nextQuestion(session.context,policy);
 if(!question||answer.questionId!==question.id||answer.confirmed!==true||!["A","B","C","CUSTOM"].includes(answer.option)||typeof answer.detail!=="string"||!answer.detail.trim())throw Error("explicit answer and concrete detail required");
 const decision={id:"ADR-"+String(session.decisions.length+1).padStart(3,"0"),questionId:question.id,field:question.field,option:answer.option,detail:answer.detail.trim(),status:"accepted"};
 const c=analyzeContext({...session.context,values:{...session.context.values,[question.field]:decision.detail}},policy);
 return {...session,context:c,decisions:[...session.decisions,decision]};
}

export function planSession(session,policy,models,catalog){
 const selection=selectModels(session.context,policy,models,catalog);
 const blockers=[...session.context.missing.map(x=>"missing:"+x),...selection.unmatched.map(x=>"unmatched:"+x),...selection.designOnly.map(x=>"unimplemented:"+x),...(selection.needsCapability?["missing:model-capability"]:[])];
 return {stage:session.stage,blockers,question:session.stage==="requirements"&&session.context.interaction==="grill-me"?nextQuestion(session.context,policy):null,selection,steps:["requirements","model","implementation","verification","release"],next:blockers.length?"resolve-blockers":session.stage==="release"?"complete":"review:"+session.stage};
}

export function advanceSession(session,record,policy,models,catalog){
 const stages=["requirements","model","implementation","verification","release"],i=stages.indexOf(session.stage);if(i<0||i>=4)throw Error("no transition");
 const plan=planSession(session,policy,models,catalog);if(plan.blockers.length)throw Error("unresolved blockers: "+plan.blockers.join(","));
 if(!record||record.stage!==session.stage||record.approved!==true||typeof record.artifact!=="string"||!record.artifact.trim()||typeof record.note!=="string"||!record.note.trim())throw Error("explicit approval and evidence reference required");
 return {...session,stage:stages[i+1],evidence:[...session.evidence,{stage:session.stage,artifact:record.artifact,note:record.note,approved:true}]};
}
