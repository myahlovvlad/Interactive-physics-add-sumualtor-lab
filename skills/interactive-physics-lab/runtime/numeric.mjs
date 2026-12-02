export function requireFinite(x,name="value"){if(typeof x!=="number"||!Number.isFinite(x))throw Error(name+" must be finite");return x;}

export function positive(x,name){requireFinite(x,name);if(x<=0)throw Error(name+" must be positive");return x;}

export function nonnegative(x,name){requireFinite(x,name);if(x<0)throw Error(name+" must be nonnegative");return x;}

export function checked(x,name="result"){return requireFinite(x,name);}

export function rk4(rhs,t,y,h){positive(h,"h");requireFinite(t,"t");if(!Array.isArray(y)||!y.length)throw Error("empty state");y.forEach(v=>requireFinite(v));const stage=(a,b)=>{const v=rhs(a,b);if(!Array.isArray(v)||v.length!==y.length)throw Error("rhs shape");return v.map(x=>requireFinite(x));};const add=(a,b,s)=>a.map((v,i)=>checked(v+s*b[i]));const k1=stage(t,y),k2=stage(t+h/2,add(y,k1,h/2)),k3=stage(t+h/2,add(y,k2,h/2)),k4=stage(t+h,add(y,k3,h));return y.map((v,i)=>checked(v+h*(k1[i]+2*k2[i]+2*k3[i]+k4[i])/6));}

export function integrate(rhs,y0,dt,steps){positive(dt,"dt");if(!Number.isInteger(steps)||steps<0||steps>100000)throw Error("steps range");let y=y0.map(v=>requireFinite(v));const rows=[{t:0,y:[...y]}];for(let i=0;i<steps;i++){y=rk4(rhs,i*dt,y,dt);rows.push({t:(i+1)*dt,y:[...y]});}return rows;}
