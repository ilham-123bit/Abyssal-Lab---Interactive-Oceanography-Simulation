import {bottom} from './physics.mjs';
import {drawAnimal,fauna} from './wildlife-art.mjs?v=field-discovery';
import {discoveries,drawFeature} from './discoveries.mjs?v=field-discovery';
// Shared field coordinates for the canvas, drag targets and keyboard controls.
export const fieldKind=(i,state)=>i===4?state.metric==='lift'?0:1:i;
export const bounds=kind=>kind===0?[-750,1200]:[-450,3000];
export const across=(x,kind)=>100*(x-bounds(kind)[0])/(bounds(kind)[1]-bounds(kind)[0]);
export const below=z=>12+.77*z/4;
export const fieldBottom=(meters,ridge,kind)=>kind===0?bottom(meters,ridge):392-14*Math.exp(-((meters-850)**2)/380000);

const controls={
 tide:['Tidal current',.10,1.2,.05,'m/s'],ridge:['Ridge height',30,150,5,'m'],
 contrast:['Density difference',.3,3,.1,'kg/m³'],upper:['Upper layer depth',65,150,5,'m'],
 amplitude:['Wave dip size',2,15,1,'m'],distance:['Receiver distance',500,2750,50,'m'],
 meter:['Current meter position',-600,600,25,'m'],a:['Near probe position',100,950,50,'m'],
 b:['Far probe position',1100,2500,50,'m'],profile:['Sampler depth',45,185,1,'m'],
 slow:['Upper current',-.55,.5,.025,'m/s'],fast:['Lower current',.55,1.35,.025,'m/s'],
 direction:['Current direction',-1,1,2,''],rate:['Playback speed',1,3,1,'×']
};
export function controlValue(s,key){
 if(key==='fast'||key==='slow')return Number((s.inputs.tide+(key==='fast'?1:-1)*s.inputs.shear/2).toFixed(3));
 return s.stations[key]??s.inputs[key]??s[key];
}
export function formatControl(key,x){
 if(key==='direction')return x<0?'← Left':'Right →';
 return Number(x.toFixed(3))+' '+controls[key][4];
}
export function snapControl(key,value){
 const [,min,max,unitStep]=controls[key];
 return Number(Math.max(min,Math.min(max,min+Math.round((value-min)/unitStep)*unitStep)).toFixed(3));
}
export function fieldControls(i,s){
 if(s.stage!==2||i===4&&!s.variable)return [];
 return [['tide','ridge','direction','meter'],['contrast','upper','a','b'],['amplitude','distance','rate'],['slow','fast','profile'],[s.variable]][i];
}
export function controlsHtml(i,s){
 return fieldControls(i,s).map(key=>{
   const [label,min,max,step]=controls[key],value=controlValue(s,key);
   return '<label class="field-slider"><span>'+label+'</span><output>'+formatControl(key,value)+'</output><input data-control="'+key+'" aria-label="'+label+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>';
 }).join('');
}
export function updateControl(s,key,value){
 const v=snapControl(key,value);
 if(v===controlValue(s,key))return false;
 if(key==='fast'||key==='slow'){
   const upper=key==='slow'?v:controlValue(s,'slow'),lower=key==='fast'?v:controlValue(s,'fast');
   s.inputs.tide=(upper+lower)/2;s.inputs.shear=lower-upper;
 }else if(key in s.stations)s.stations[key]=v;
 else if(key in s.inputs)s.inputs[key]=v;
 else s[key]=v;
 return true;
}
export function handles(i,s){
 if(s.stage!==2)return [];
 const p=s.inputs,{meter,a,b,profile}=s.stations;
 const crest=bottom(0,p.ridge);
 if(i===0)return [{key:'ridge',x:0,z:crest,label:'Ridge crest'},{key:'tide',x:s.direction<0?850:-530,z:280,label:'Flow speed'},{key:'meter',x:meter,z:bottom(meter,p.ridge)-12,label:'Current meter'}];
 if(i===1)return [{key:'upper',x:2540,z:p.upper,label:'Layer boundary'},{key:'a',x:a,z:p.upper+21,label:'Probe A'},{key:'b',x:b,z:p.upper+21,label:'Probe B'}];
 if(i===2)return [{key:'distance',x:p.distance,z:p.upper+20,label:'Receiver'}];
 if(i===3)return [{key:'profile',x:1720,z:profile,label:'Water sampler'}];
 if(s.variable)return [{key:'survey',x:s.metric==='lift'?290:950,z:245,label:'Survey station'}];
 return [];
}
const between=(a,b,random)=>a+(b-a)*random();

export function spawnWildlife(species,previousX,kind,relief,random=Math.random){
 let x=between(.17,.82,random);
 if(previousX!=null&&Math.abs(x-previousX)<.16)x=x<.5?Math.min(.82,x+.39):Math.max(.17,x-.39);
 const [near,far]=bounds(kind);
 const item=discoveries[species];
 const y=item.benthic?below(fieldBottom(near+x*(far-near),relief,kind))/100-.02:between(.32,.58,random);
 return {species,x,y,drift:item.benthic?0:between(.014,.037,random)*(random()<.5?-1:1),phase:random()*Math.PI*2};
}
export function wildlifePosition(encounter,t){
 return {
  x:encounter.x+encounter.drift*Math.sin(t*.75+encounter.phase),
  y:encounter.y+(encounter.drift?Math.sin(t*1.2+encounter.phase)*.012:0)
 };
}
export function seedFish(random=Math.random){
 return Array.from({length:4},(_,i)=>({
   phase:random(),y:between(.26,.67,random),speed:between(.021,.037,random),
   direction:random()<.5?-1:1,spacing:between(10,16,random),count:i===0?17:10-i,
   size:between(.62,1.13,random),color:i
 }));
}
export function drawWildlife(ctx,w,h,t,encounter,schools){
 ctx.save();
 for(const fish of schools){
   const progress=(fish.phase+t*fish.speed)%1;
   // The dark part of each cycle gives the schools time to disappear into depth.
   const passage=(progress-.13)/.68;
   if(passage<=0||passage>=1)continue;
   const glow=Math.sin(Math.PI*passage)**1.7;
   const direction=fish.direction;
   const lead=(direction===1?passage:1-passage)*(w+220)-110;
   const color=['#8bf1ff','#7effd1','#c9aaff','#a1d6ff'][fish.color];
   for(let j=0;j<fish.count;j++){
     const lag=j%6;
     const x=lead-lag*fish.spacing*direction+Math.sin(t*1.9+j*3)*4;
     const y=h*fish.y+((j*17)%41-20)*fish.size+Math.sin(t*1.3+j*.73)*6;
     ctx.save();ctx.translate(x,y);ctx.scale(direction*fish.size,fish.size);
     ctx.globalAlpha=glow*(.28+(j%4)*.13);
     ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=7;
     ctx.beginPath();ctx.moveTo(7,0);
     ctx.quadraticCurveTo(2,-4,-3,-1);ctx.lineTo(-9,-3);ctx.lineTo(-7,0);ctx.lineTo(-9,3);
     ctx.lineTo(-3,1);ctx.quadraticCurveTo(2,4,7,0);ctx.fill();
     ctx.fillStyle='#e8ffff';ctx.fillRect(0,-.6,2,1.2);ctx.restore();
   }
 }
 if(encounter!==null){
   const {x,y}=wildlifePosition(encounter,t);
   const scale=Math.min(1.36,Math.max(.79,w/850));
   ctx.translate(w*x,h*y);ctx.scale(scale,scale);
   if(encounter.species<fauna.length)drawAnimal(ctx,encounter.species,t,encounter.drift<0?-1:1);
   else drawFeature(ctx,encounter.species-fauna.length,t);
 }
 ctx.restore();
}
