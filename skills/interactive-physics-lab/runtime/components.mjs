export function cylinderMesh(origin,radius,height,segments=24){
 if(!Array.isArray(origin)||origin.length!==3||!origin.every(Number.isFinite)||!Number.isFinite(radius)||radius<=0||!Number.isFinite(height)||height<=0||!Number.isInteger(segments)||segments<3||segments>128)throw Error("invalid cylinder");
 const [x,y,z]=origin,v=[];for(const dz of [0,height])for(let i=0;i<segments;i++){const a=i*2*Math.PI/segments;v.push([x+radius*Math.cos(a),y+radius*Math.sin(a),z+dz]);}
 const faces=[Array.from({length:segments},(_,i)=>segments-1-i),Array.from({length:segments},(_,i)=>segments+i)];
 for(let i=0;i<segments;i++){const j=(i+1)%segments;faces.push([i,j,j+segments,i+segments]);}
 return {vertices:v,faces};
}
export function gearParameters(moduleM,teeth){if(!Number.isFinite(moduleM)||moduleM<=0||!Number.isInteger(teeth)||teeth<3)throw Error("invalid gear");return {pitchDiameter:moduleM*teeth,outerDiameter:moduleM*(teeth+2),pitchRadius:moduleM*teeth/2};}
