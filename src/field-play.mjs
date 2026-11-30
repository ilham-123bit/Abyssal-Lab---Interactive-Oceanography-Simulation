// Shared field coordinates for the canvas, drag targets and keyboard controls.
export const fieldKind=(i,state)=>i===4?state.metric==='lift'?0:1:i;
export const bounds=kind=>kind===0?[-750,1200]:[-450,3000];
export const across=(x,kind)=>100*(x-bounds(kind)[0])/(bounds(kind)[1]-bounds(kind)[0]);
export const below=z=>12+.77*z/4;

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
export function handles(i,s,bottom){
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
export const fauna=[
 {name:'Lanternfish',note:'Many lanternfish use light-producing organs along their bodies. This little school illustrates life in the dim midwater.'},
 {name:'Midwater jelly',note:'A drifting jelly uses gentle bell pulses to swim. Its motion here is illustrative and does not enter the experiment.'},
 {name:'Brittle star',note:'Brittle stars live on the seafloor. Some lift their arms into the current to collect passing food.'},
 {name:'Siphonophore',note:'This long midwater animal is a colony of specialised individuals. Its delicate body is easy to miss in the dark.'}
];
export function nextSighting(kind,roll,pick){
 if(roll>=.75)return null;
 const pool=kind===0?[0,2,2,1]:[0,0,1,3];
 return pool[Math.floor(pick*pool.length)];
}
const between=(a,b,random)=>a+(b-a)*random();

export function spawnWildlife(species,previousX,kind,relief,bottom,random=Math.random){
 let x=between(.17,.82,random);
 if(previousX!=null&&Math.abs(x-previousX)<.16)x=x<.5?Math.min(.82,x+.39):Math.max(.17,x-.39);
 const [near,far]=bounds(kind);
 const y=species===2?below(bottom(near+x*(far-near),relief))/100-.015:between(.31,.57,random);
 return {species,x,y,drift:species===2?0:between(.014,.037,random)*(random()<.5?-1:1),phase:random()*Math.PI*2};
}
export function wildlifePosition(encounter,t){
 return {
  x:encounter.x+encounter.drift*Math.sin(t*.75+encounter.phase),
  y:encounter.y+(encounter.drift?Math.sin(t*1.2+encounter.phase)*.012:0)
 };
}
export function seedFish(random=Math.random){
 return Array.from({length:4},(_,i)=>({
   phase:random(),y:between(.26,.67,random),speed:between(.035,.077,random),
   direction:random()<.5?-1:1,spacing:between(8,13,random),count:i===0?5:3,
   size:between(.62,1.13,random)
 }));
}
export function drawWildlife(ctx,w,h,t,encounter,schools){
 ctx.save();
 ctx.fillStyle='#80b7c4';ctx.strokeStyle='#aadde2';
 for(const fish of schools)for(let j=0;j<fish.count;j++){
   const progress=(fish.phase+t*fish.speed)%1;
   const x=(fish.direction===1?progress:1-progress)*(w+110)-55+(j*fish.spacing*fish.direction);
   const y=h*fish.y+(j%3)*7+Math.sin(t*1.6+j)*5;
   ctx.save();ctx.translate(x,y);ctx.scale(fish.direction*fish.size,fish.size);
   ctx.globalAlpha=.35+(j%3)*.13;
   ctx.beginPath();ctx.ellipse(0,0,5+(j%3),1.9,0,0,7);ctx.fill();
   ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(-9,-3);ctx.lineTo(-8,3);ctx.closePath();ctx.fill();
   ctx.fillStyle='#d9ffed';ctx.fillRect(0,1,1,1);ctx.restore();
 }
 if(encounter!==null){
   const {x,y}=wildlifePosition(encounter,t);ctx.translate(w*x,h*y);ctx.globalAlpha=.85;ctx.strokeStyle='#c6f9ef';ctx.fillStyle='#baf5e2aa';ctx.lineWidth=1.5;
   if(encounter.species===1){
     ctx.beginPath();ctx.ellipse(0,-3,11+Math.sin(t*2)*2,6,0,Math.PI,Math.PI*2);ctx.fill();ctx.stroke();
     for(let j=-2;j<=2;j++){ctx.beginPath();ctx.moveTo(j*4,-2);ctx.quadraticCurveTo(j*4+Math.sin(t*2+j)*9,9,j*4,20);ctx.stroke();}
   }else if(encounter.species===2){
     for(let j=0;j<5;j++){ctx.rotate(Math.PI*2/5);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(7,-4);ctx.lineTo(14,0);ctx.stroke();}
   }else if(encounter.species===3){
     for(let j=0;j<18;j++){ctx.beginPath();ctx.arc(j*2-16,Math.sin(j*.42+t*2)*4,1.7,0,7);ctx.fill();}
   }else{
     for(let j=0;j<6;j++)ctx.fillRect(j*5-13,Math.sin(j+t)*3,4,2);
   }
 }
 ctx.restore();
}
