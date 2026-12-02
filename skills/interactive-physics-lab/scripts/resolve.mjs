import {readFileSync,existsSync} from "node:fs";
import {resolveModules} from "../runtime/resolve.mjs";
const root=new URL("../",import.meta.url);
const catalog=JSON.parse(readFileSync(new URL("registry/catalog.json",root)));
const plan=resolveModules(catalog,process.argv.slice(2));
for(const p of [...plan.references,...plan.libraries,...plan.registries])if(!existsSync(new URL(p,root)))throw Error("missing catalog file "+p);
console.log(JSON.stringify(plan,null,2));
