import {readFileSync} from "node:fs";
import {createSession,recordDecision,planSession,advanceSession} from "../runtime/orchestration.mjs";
const load=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const policy=load("registry/orchestration.json"),models=load("registry/models.json"),catalog=load("registry/catalog.json");
const [action,path,answerPath]=process.argv.slice(2);
if(!path)throw Error("usage: node scripts/plan.mjs init|plan|answer|approve input.json [record.json]");
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const input=read(path);
let session;
switch(action){
case "init":session=createSession(input,policy);break;
case "plan":session=input;break;
case "answer":session=recordDecision(input,read(answerPath),policy);break;
case "approve":session=advanceSession(input,read(answerPath),policy,models,catalog);break;
default:throw Error("unknown action");}
console.log(JSON.stringify({session,plan:planSession(session,policy,models,catalog)},null,2));
