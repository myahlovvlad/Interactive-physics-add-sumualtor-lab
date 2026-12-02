import { positive, nonnegative, checked } from "./numeric.mjs";
import { batchStep } from "./models.mjs";
export function fitDecay(rows,c0){positive(c0,"c0");if(!Array.isArray(rows)||rows.length<2)throw Error("need at least 2 points");let xx=0,xy=0;for(const {t,c} of rows){nonnegative(t,"t");positive(c,"c");xx+=t*t;xy+=t*(Math.log(c0)-Math.log(c));}positive(xx,"time variation");return {kind:"constrained-decay-v1",c0,k:Math.max(0,checked(xy/xx)),tMax:Math.max(...rows.map(r=>r.t))};}

export function decayPredict(model,t){if(model.kind!=="constrained-decay-v1")throw Error("unknown model");positive(model.c0,"c0");nonnegative(model.k,"k");nonnegative(t,"t");positive(model.tMax,"tMax");if(t>model.tMax)throw Error("out of training domain");return batchStep(model.c0,model.k,t);}

export function validateDecay(model,holdout,maxRelativeError){nonnegative(maxRelativeError,"maxRelativeError");if(!Array.isArray(holdout)||!holdout.length)throw Error("independent holdout required");let maxError=0;for(const {t,c} of holdout){positive(c,"c");maxError=Math.max(maxError,Math.abs(decayPredict(model,t)-c)/c);}return {accepted:maxError<=maxRelativeError,maxRelativeError:maxError};}
