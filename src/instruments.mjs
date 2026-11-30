import {depth, halfWidth, rho, bottom, interfaceDepth, model} from './physics.mjs';

export const instruments = [
  {name:'Ridge current meter',note:'Positive vertical velocity points upward. Arrows show the kinematic response at peak tidal flow.'},
  {name:'Paired wave probes',note:'The probes sample a prescribed travelling wave. The density profile shows the idealised upper and lower layers.'},
  {name:'Solitary-wave receiver',note:'The trace shows modelled downward displacement. Identify the deepest point after the pulse centre passes.'},
  {name:'Shear profiler',note:'The profile represents an idealised shear layer. Susceptibility under the Miles–Howard assumptions does not establish turbulent mixing.'},
  {name:'Survey station',note:'Sample the same quantity for three distinct settings of one parameter.'}
];
export const initialStations = () => ({meter: -250, a:250, b:1150, profile:90});
export const sectionBounds = [-900,3300];
export function verticalFlow(x,p){
  const q=x/halfWidth;
  return -2*p.tide*p.ridge*q*Math.exp(-q*q)/halfWidth;
}
export function profileAt(z,p,m=model(p)){
  const fraction=Math.max(0,Math.min(1,.5+(z-p.upper)/p.thickness));
  return {density:rho+p.contrast*(fraction-.5),velocity:p.tide+p.shear*(fraction-.5),
    ri:Math.abs(z-p.upper)<=p.thickness/2?m.ri:null};
}
export function pairedProbes(a,b,p){
  const distance=b-a;
  // Use the same carrier phase at each station (one identifiable crested phase).
  const first=(a+225)/model(p).c;
  const second=(b+225)/model(p).c;
  return {a,b,first,second,delay:Math.round(second)-Math.round(first),distance};
}
export function trace(p){
  const m=model(p), step=10;
  const first=Math.max(0,Math.floor((m.arrival-600)/step)*step);
  const last=Math.ceil((m.arrival+600)/step)*step;
  return Array.from({length:1+(last-first)/step},(_,i)=>{
    const time=first+i*step;
    return {time, displacement:interfaceDepth(p.distance,time,p,m,2)-p.upper};
  });
}
export function sampleEvidence(mission,p,stations,time,selected,metric){
  const m=model(p);
  if(mission===0)return {x:stations.meter,w:verticalFlow(stations.meter,p)};
  if(mission===1){
    const pair=pairedProbes(stations.a,stations.b,p);
    if(p.tide===0||pair.distance<100||time<pair.second||pair.delay<=0)return null;
    return {...pair,speed:pair.distance/pair.delay};
  }
  if(mission===2){
    if(time<m.arrival||!Number.isFinite(selected)||Math.abs(selected-m.arrival)>15)return null;
    return {time:selected,receiver:p.distance,predictedByModel:m.arrival};
  }
  if(mission===3)return {depth:stations.profile,...profileAt(stations.profile,p,m)};
  return {metric,value:m[metric]};
}
export function readyEvidence(mission,evidence,p){
  if(mission===0){
    const upward=evidence.filter(x=>x.w>0);
    return downwardAndPeak(upward,evidence,p);
  }
  if(mission===3)return evidence.some(x=>x.ri===null)&&evidence.some(x=>x.ri!==null);
  return evidence.length>0;
}
function downwardAndPeak(upward,evidence,p){
  if(!p.tide)return evidence.some(x=>x.x<0)&&evidence.some(x=>x.x>0);
  return upward.some(x=>x.w>=.92*model(p).lift)&&evidence.some(x=>x.w<0);
}
export function markers(mission,p,stations){
  if(mission===0)return [{text:'Current meter',x:stations.meter,z:bottom(stations.meter,p.ridge)-12}];
  if(mission===1)return [{text:'Probe A',x:stations.a,z:p.upper},{text:'Probe B',x:stations.b,z:p.upper}];
  if(mission===2)return [{text:'Receiver',x:p.distance,z:p.upper}];
  if(mission===3)return [{text:'Profiler',x:400,z:stations.profile}];
  return [{text:'Survey station',x:550,z:depth*.65}];
}
