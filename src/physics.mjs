// SI units. Positive interface displacement is upward. See model.html.
export const defaults={tide:.45,ridge:80,contrast:1.2,upper:90,amplitude:7,shear:.35,thickness:12,distance:1500};
export const depth=400, halfWidth=350, gravity=9.81, rho=1025;
export function model(p){
  const lower=depth-p.upper, gp=gravity*p.contrast/rho;
  const c=Math.sqrt(gp*p.upper*lower/depth);
  const alpha=1.5*c*(p.upper-lower)/(p.upper*lower), beta=c*p.upper*lower/6;
  const a=-p.amplitude, sol=c+alpha*a/3, width=Math.sqrt(12*beta/(alpha*a));
  const n2=gp/p.thickness, ri=n2/(p.shear/p.thickness)**2;
  const lift=p.tide*p.ridge/halfWidth*Math.sqrt(2/Math.E);
  return {c,sol,width,arrival:p.distance/sol,ri,lift,n2,gp};
}
export function bottom(x,ridge){return depth-ridge*Math.exp(-((x/halfWidth)**2))}
export function interfaceDepth(x,t,p,m,mission){
  if(mission===2)return p.upper+p.amplitude/Math.cosh((x-m.sol*t)/m.width)**2;
  // Forced travelling signal: prescribed 900 m carrier, bounded display amplitude.
  const envelope=Math.exp(-Math.max(0,x)/4500)/(1+Math.exp(-x/80));
  return p.upper-38*m.lift*envelope*Math.sin(2*Math.PI*(x-m.c*t)/900);
}
