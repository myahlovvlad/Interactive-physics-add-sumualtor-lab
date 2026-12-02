import { heatStep,cstrStep,batchStep,gearSpeed,resistor,beerLambert,torricelli,transfer } from './models.mjs';
export const registry = {
"thermal.lumped@1": { ...{"level":"L1","inputs":{"T":"K","Ta":"K","P":"W","C":"J/K","G":"W/K","dt":"s"},"outputs":{"T":"K"},"reference":"references/physics.md#thermal"}, run: p=>({T:heatStep(p.T,p.Ta,p.P,p.C,p.G,p.dt)}) },
"chemical.cstr@1": { ...{"level":"L1","inputs":{"c":"mol/m3","cin":"mol/m3","Q":"m3/s","V":"m3","k":"1/s","dt":"s"},"outputs":{"c":"mol/m3"},"reference":"references/physics.md#chemical"}, run: p=>({c:cstrStep(p.c,p.cin,p.Q,p.V,p.k,p.dt)}) },
"chemical.batch@1": { ...{"level":"L1","inputs":{"c":"mol/m3","k":"1/s","dt":"s"},"outputs":{"c":"mol/m3"},"reference":"references/physics.md#chemical"}, run: p=>({c:batchStep(p.c,p.k,p.dt)}) },
"mechanical.gear@1": { ...{"level":"L1","inputs":{"w":"rad/s","z1":"1","z2":"1"},"outputs":{"w":"rad/s"},"reference":"references/physics.md#mechanical"}, run: p=>({w:gearSpeed(p.w,p.z1,p.z2)}) },
"electrical.resistor@1": { ...{"level":"L1","inputs":{"U":"V","R":"ohm"},"outputs":{"I":"A","P":"W"},"reference":"references/physics.md#electrical"}, run: p=>resistor(p.U,p.R) },
"optical.beer@1": { ...{"level":"L1","inputs":{"epsilon":"m2/mol","c":"mol/m3","l":"m"},"outputs":{"A":"1"},"reference":"references/physics.md#optical"}, run: p=>({A:beerLambert(p.epsilon,p.c,p.l)}) },
"fluid.orifice@1": { ...{"level":"L1","inputs":{"h":"m","g":"m/s2","Cd":"1","A":"m2"},"outputs":{"Q":"m3/s"},"reference":"references/physics.md#fluid"}, run: p=>({Q:torricelli(p.h,p.g,p.Cd,p.A)}) },
"fluid.transfer@1": { ...{"level":"L1","inputs":{"a":"m3","b":"m3","capacity":"m3","Q":"m3/s","dt":"s"},"outputs":{"a":"m3","b":"m3","moved":"m3"},"reference":"references/physics.md#fluid"}, run: p=>transfer(p.a,p.b,p.capacity,p.Q,p.dt) }
};
