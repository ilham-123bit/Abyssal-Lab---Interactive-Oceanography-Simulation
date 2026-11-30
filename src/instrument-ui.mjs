import {instruments,pairedProbes,profileAt,trace} from './instruments.mjs';
import {depth,model,interfaceDepth} from './physics.mjs';
import {valueText} from './notebook.mjs?v=fieldwork';

const range=(name,key,value,min,max,step,unit)=>'<label class="instrument-range">'+name+' <output>'+value+' '+unit+'</output><input data-station="'+key+'" aria-label="'+name+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>';
const button=(label,act)=>'<button class="tool" data-act="'+act+'">'+label+'</button>';
function plot(points,x,y,color){
 return '<polyline fill="none" stroke="'+color+'" stroke-width="2" vector-effect="non-scaling-stroke" points="'+points.map(v=>[x(v),y(v)].join(',')).join(' ')+'"/>';
}
function profile(p,shear){
 const pts=Array.from(new Set([0,p.upper-p.thickness/2,p.upper,p.upper+p.thickness/2,depth])).map(z=>({z,...profileAt(z,p)}));
 const vertical=v=>10+87*v.z/depth;
 const values=pts.map(v=>v.density), low=Math.min(...values);
 const density=v=>20+106*(v.density-low)/p.contrast;
 const lines=plot(shear?pts:[pts[0],{...pts[0],z:p.upper},{...pts.at(-1),z:p.upper},pts.at(-1)],density,vertical,'#8de1e5');
 return '<figure class="instrument-figure"><svg viewBox="0 0 260 116" role="img" aria-label="Depth increases downward. Density rises across the interface'+(shear?' and velocity changes across the shear layer.':'.')+'"><path d="M20 10v87h216" fill="none" stroke="#6f9aab"/>'+lines+(shear?plot(pts,v=>142+91*(v.velocity-p.tide+p.shear/2)/p.shear,vertical,'#fac083'):'')+'<text x="22" y="111">Density</text>'+(shear?'<text x="146" y="111">Velocity</text>':'')+'<text x="2" y="14">0</text><text x="2" y="96">400</text></svg><figcaption>Depth (m) · '+(shear?'Continuous transition used to estimate local gradients.':'Upper '+pts[0].density.toFixed(2)+' / lower '+pts.at(-1).density.toFixed(2)+' kg/m³')+'</figcaption></figure>';
}
function probePlot(p,s){
 const pair=pairedProbes(s.a,s.b,p), m=model(p), end=pair.second+230;
 const x=t=>18+224*t/end;
 const signal=(station,offset)=>Array.from({length:80},(_,i)=>{
   const time=end*i/79;
   return {time,y:offset+(interfaceDepth(station,time,p,m,1)-p.upper)*2.1};
 });
 return '<figure class="instrument-figure probe-trace" hidden><svg viewBox="0 0 260 104" role="img" aria-label="Interface displacement recorded at probe A and probe B"><path d="M18 10v74h224" fill="none" stroke="#6f9aab"/>'+
   plot(signal(s.a,32),v=>x(v.time),v=>v.y,'#8de1e5')+
   plot(signal(s.b,62),v=>x(v.time),v=>v.y,'#fac083')+
   [pair.first,pair.second].map(t=>'<path d="M'+x(t)+' 13v68" stroke="#c8e5e6" stroke-dasharray="3 2"/>').join('')+
   '<text x="22" y="23">A</text><text x="22" y="55">B</text><text x="20" y="98">0 s</text><text x="195" y="98">'+Math.round(end)+' s</text></svg><figcaption>Modelled interface traces, offset vertically. Dashed lines mark the same depression phase passing A and B.</figcaption></figure>';
}
export function instrumentPanel(i,d){
 const p=d.inputs,s=d.stations,e=d.evidence,m=model(p);
 let controls='';
 if(i===0)controls=range('Meter position','meter',s.meter,-650,650,25,'m')+'<p>Sample both slopes and locate the upward maximum. Drag the current meter in the cross-section or use its position control.</p>';
 if(i===1)controls=range('Probe A','a',s.a,100,1000,50,'m')+range('Probe B','b',s.b,1100,2350,50,'m')+profile(p,false)+'<p>Wait for the same wave phase at both probes. The sample reports the observed delay and converts separation ÷ delay to speed.</p>'+button('Advance to probe B','advance')+probePlot(p,s);
 if(i===2){
   const samples=trace(p), start=samples[0].time, end=samples.at(-1).time;
   const x=v=>16+228*(v.time-start)/(end-start);
   controls='<div class="receiver-data" hidden><figure class="instrument-figure"><svg viewBox="0 0 260 104" role="img" aria-label="Downward displacement trace at the receiver"><path d="M16 10v73h228" fill="none" stroke="#6f9aab"/>'+plot(samples,x,v=>11+60*v.displacement/p.amplitude,'#ffd49c')+'<path class="trace-cursor" '+(d.pick==null?'hidden':'')+' d="M'+x({time:d.pick??start})+' 9v74" stroke="#fff" stroke-dasharray="3 2"/>'+'<text x="16" y="98">'+start+' s</text><text x="207" y="98">'+end+' s</text></svg><figcaption>Downward displacement (m), increasing down · model time (s). Model data are released after the pulse centre passes.</figcaption></figure>'+
   range('Arrival cursor','pick',d.pick??start,start,end,10,'s')+'</div>'+button('Fast-forward past receiver','advance')+button('Replay pulse','replay');
 }
 if(i===3)controls=range('Profile depth','profile',s.profile,50,170,1,'m')+profile(p,true)+'<p>Sample one depth inside and one outside the transition. Ri is evaluated only where the model applies shear.</p><p class="scientific-flag">'+(m.ri<.25?'Shear instability is possible in the transition. Billows are illustrative.':'The transition is above the Ri = 0.25 susceptibility threshold.')+'</p>';
 if(i===4)controls='<p>Record '+valueText(d.metric,m[d.metric])+' at the survey station for this input setting. Use the same outcome for all runs.</p>';
 return '<section class="instrument-panel"><h3>'+instruments[i].name+'</h3><p class="instrument-note">'+instruments[i].note+'</p>'+controls+'<ul class="samples">'+e.map(x=>'<li>'+evidenceText(i,x)+'</li>').join('')+'</ul></section>';
}
export function evidenceText(i,x){
 if(i===0)return x.x+' m · '+x.w.toFixed(3)+' m/s vertical';
 if(i===1)return 'A '+Math.round(x.first)+' s · B '+Math.round(x.second)+' s · '+x.distance+' m / '+x.delay+' s = '+x.speed.toFixed(3)+' m/s';
 if(i===2)return x.time+' s at '+x.receiver+' m';
 if(i===3)return x.depth+' m · '+x.density.toFixed(2)+' kg/m³ · '+x.velocity.toFixed(3)+' m/s · '+(x.ri===null?'outside transition':'Ri '+x.ri.toFixed(3));
 return valueText(x.metric,x.value);
}
export function advanceTime(i,d){
 if(i===1)return pairedProbes(d.stations.a,d.stations.b,d.inputs).second+1;
 return model(d.inputs).arrival+70;
}
