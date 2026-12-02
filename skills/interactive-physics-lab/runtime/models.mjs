import { requireFinite, positive, nonnegative, checked } from "./numeric.mjs";
export function heatStep(T,Ta,P,C,G,dt){nonnegative(T,"T");nonnegative(Ta,"Ta");nonnegative(P,"P");positive(C,"C");nonnegative(G,"G");nonnegative(dt,"dt");if(G===0)return checked(T+P*dt/C);const z=-Math.expm1(-G*dt/C);return checked(T+(Ta-T)*z+(P/C)*(z/(G/C)));}

export function cstrStep(c,cin,Q,V,k,dt){nonnegative(c,"c");nonnegative(cin,"cin");nonnegative(Q,"Q");positive(V,"V");nonnegative(k,"k");nonnegative(dt,"dt");const a=Q/V+k;return a===0?c:checked(c+(Q/V*cin/a-c)*(-Math.expm1(-a*dt)));}

export function batchStep(c,k,dt){return checked(nonnegative(c,"c")*Math.exp(-nonnegative(k,"k")*nonnegative(dt,"dt")));}

export function gearSpeed(w,z1,z2){requireFinite(w,"omega");if(!Number.isInteger(z1)||!Number.isInteger(z2)||z1<=0||z2<=0)throw Error("teeth");return checked(-w*z1/z2);}

export function resistor(U,R){requireFinite(U,"U");positive(R,"R");return {I:checked(U/R),P:checked(U*U/R)};}

export function beerLambert(epsilon,c,l){return checked(nonnegative(epsilon,"epsilon")*nonnegative(c,"c")*nonnegative(l,"l"));}

export function torricelli(h,g,Cd,A){nonnegative(h,"h");positive(g,"g");nonnegative(Cd,"Cd");if(Cd>1)throw Error("Cd <= 1");return checked(nonnegative(A,"A")*Cd*Math.sqrt(2*g*h));}

export function transfer(a,b,capacity,Q,dt){nonnegative(a,"a");nonnegative(b,"b");nonnegative(capacity,"capacity");nonnegative(Q,"Q");nonnegative(dt,"dt");if(b>capacity)throw Error("receiver over capacity");const v=Math.min(a,capacity-b,Q*dt);return {a:a-v,b:b+v,moved:v};}

export function diffusionStep(c,D,dx,dt){if(!Array.isArray(c)||c.length<3)throw Error("grid");c.forEach(x=>nonnegative(x,"c"));nonnegative(D,"D");positive(dx,"dx");nonnegative(dt,"dt");const r=D*dt/(dx*dx);if(!Number.isFinite(r)||r>0.5)throw Error("explicit diffusion CFL > 0.5");return c.map((x,i)=>checked(x+r*((c[i-1]??x)-2*x+(c[i+1]??x))));}
