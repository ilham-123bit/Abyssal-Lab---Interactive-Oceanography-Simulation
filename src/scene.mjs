import {markers,verticalFlow,sectionBounds,pairedProbes} from './instruments.mjs';
import {depth,bottom,interfaceDepth} from './physics.mjs';
import {software} from './software.mjs?v=fieldwork';
const V=`
attribute vec2 xy;
uniform vec2 size;uniform vec3 eye;uniform float kind,t,relief,upper,amp,speed,width,lift,mode,ri,velocity,range;
varying mediump vec3 world;varying mediump float ht;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float bed(vec2 p){float x=p.x-0.35*sin(p.y*.62);float crest=exp(-pow(abs(x/.7),2.));float rough=noise(p*2.)*.13+noise(p*6.)*.055+noise(p*16.)*.02;
return -2.+relief/200.*crest+rough*(.4+crest)+.09*sin(p.y*.8);}
float surface(vec2 p){float x=p.x*500.;float q=(x-speed*t)/width;float pulse=amp*4.*exp(-2.*abs(q))/pow(1.+exp(-2.*abs(q)),2.);
float wave=38.*lift*exp(-max(x,0.)/4500.)/(1.+exp(clamp(-x/80.,-20.,20.)))*sin(6.283185*(x-speed*t)/900.);
return -(upper+3.*(mode==2.?pulse:-wave))/200.;}
void main(){vec2 p=xy;float y=bed(p);if(kind==1.)y=surface(p);if(kind==2.){p.x=mod(p.x+velocity*t/500.+9.,18.)-9.;y=surface(p)+.10+.12*hash(xy);}
world=vec3(p.x,y,p.y);ht=y;
vec3 forward=normalize(vec3(.25,-1.,0.)-eye),right=normalize(cross(forward,vec3(0,1,0))),up=cross(right,forward);
vec3 d=world-eye;float z=dot(d,forward);gl_Position=vec4(dot(d,right)*1.95*size.y/size.x,dot(d,up)*1.95,z*1.003-.18,z);gl_PointSize=clamp(14./max(.3,z),1.5,5.);
}`;
const F=`precision mediump float;
varying mediump vec3 world;varying mediump float ht;uniform highp float kind,t,ri,mode,upper,range;uniform float contrast;uniform highp vec3 eye;
void main(){float dist=length(world-eye);vec3 col;float alpha=1.;
if(kind==0.){float strata=sin(80.*ht+3.*sin(world.x*7.)+world.z*4.);float ridge=clamp((ht+2.)*1.6,0.,1.);float l=.5+.5*sin(world.x*3.+world.z*.5);
col=mix(vec3(.025,.105,.145),vec3(.16,.40,.39),ridge*.77+l*.18);col+=.025*strata;col+=.06*max(0.,sin(ht*145.))*ridge;float shaft=pow(.5+.5*sin(.8*world.x+world.z*.45-.022*t),5.);col+=vec3(.08,.13,.12)*shaft;}
else if(kind==1.){float contour=pow(.5+.5*cos(world.z*3.+world.x*.35),18.);float crest=smoothstep(-.025,.055,abs(ht+upper/200.));col=mix(vec3(.06,.54,.61),vec3(.35,.94,.84),crest);
if(mode==3. && ri<.25){float roll=sin(world.x*8.+2.*sin(world.z*3.+world.x*3.)-t*.015);col=mix(col,vec3(.97,.62,.23),smoothstep(.0,.9,roll));}
alpha=.15+.16*contrast/3.+.09*contour+.22*crest;if(mode==2. && abs(world.x-range/500.)<.025){col=vec3(.98,.76,.42);alpha=.95;}}
else{if(length(gl_PointCoord-.5)>.5)discard;col=vec3(.98,.78,.42);alpha=.88;}
col=mix(col,vec3(.028,.16,.20),smoothstep(2.,17.,dist)*.84);
gl_FragColor=vec4(col,alpha);}`;
function program(gl){
 const shaders=[[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,F]].map(([type,src])=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s});
 const p=gl.createProgram();shaders.forEach(s=>gl.attachShader(p,s));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;
}
function geometry(gl){
 const n=148,k=72,pts=[],idx=[];
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){pts.push(-9+18*i/n,-5+10*j/k);if(i<n&&j<k){const a=j*(n+1)+i;idx.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}}
 function buffer(target,data){const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b}
 const grid=buffer(gl.ARRAY_BUFFER,new Float32Array(pts)),indices=buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx));
 const seeds=Float32Array.from({length:1600},(_,i)=>Math.sin(i*723.7+4.1)*(i%2?4.8:8.8));return {grid,indices,count:idx.length,seeds:buffer(gl.ARRAY_BUFFER,seeds)};
}
export function chamber(host,get,place){
 const canvas=host.querySelector('.ocean'), section=host.querySelector('.section'),status=host.querySelector('.scene-status');
 const overlay=host.querySelector('.instrument-overlay');
 let cpu,softCanvas,rate=45;
 let lastFrame='';
 let gl,p,geo,loc,u={},az=.24,el=.27,zoom=5.4,view='orbit',raf,prev=0,time=0,playing=false,alive=true,layer=true,flow=true,drag;
 function fallback(){if(cpu)return;softCanvas=document.createElement('canvas');softCanvas.setAttribute('aria-label','Orbitable three-dimensional ocean');canvas.after(softCanvas);cpu=software(softCanvas);canvas.hidden=true;softCanvas.hidden=view==='section';status.textContent='Software 3D · drag to orbit';}
 try{
 gl=canvas.getContext('webgl',{alpha:true,antialias:false,preserveDrawingBuffer:true,powerPreference:'low-power'});if(!gl)throw Error('WebGL context unavailable');p=program(gl);geo=geometry(gl);loc=gl.getAttribLocation(p,'xy');for(const key of ['size','eye','kind','t','relief','upper','amp','speed','width','lift','mode','ri','velocity','range','contrast'])u[key]=gl.getUniformLocation(p,key);
 }catch(error){console.info('Using the software ocean renderer:',error.message);gl=null;fallback()}
 function graph(w,h,d){
 const ctx=section.getContext('2d'),{inputs:v,output:m,mission}=d;
 const [xMin,xMax]=sectionBounds;const px=x=>35+(x-xMin)/(xMax-xMin)*(w-45),py=z=>18+z/430*(h-44);
 ctx.clearRect(0,0,w,h);ctx.font='11px monospace';ctx.lineWidth=1;
 for(const z of [0,100,200,300,400]){ctx.strokeStyle='#35616a';ctx.fillStyle='#accdcd';ctx.fillText(z+'m',1,py(z)+3);ctx.beginPath();ctx.moveTo(34,py(z));ctx.lineTo(w,py(z));ctx.stroke()}
 function curve(fn,fill,line){ctx.beginPath();for(let j=0;j<=240;j++){const x=xMin+(xMax-xMin)*j/240;const y=py(fn(x));if(j)ctx.lineTo(px(x),y);else ctx.moveTo(px(x),y)}ctx.strokeStyle=line;ctx.lineWidth=2;ctx.stroke();ctx.lineTo(w,h);ctx.lineTo(35,h);ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
 if(layer)curve(x=>interfaceDepth(x,time,v,m,mission),'rgba(32,164,167,.18)','#7af2df');
 curve(x=>bottom(x,v.ridge),'#205053','#86a99c');
 if(flow&&d.expedition===0){
   ctx.lineWidth=1.5;ctx.strokeStyle='#ffd18d';ctx.fillStyle='#ffd18d';
   for(let x=-600;x<=600;x+=100){
     const y=py(bottom(x,v.ridge))-14, at=px(x), q=verticalFlow(x,v);
     if(Math.abs(q)<.001)continue;
     const a=at-7,b=at+10,c=y-q*110;
     ctx.beginPath();ctx.moveTo(a,y);ctx.lineTo(b,c);ctx.lineTo(b-6,c+3);ctx.moveTo(b,c);ctx.lineTo(b-4,c-5);ctx.stroke();
   }
 }else if(flow){ctx.fillStyle='#f3c479';for(let j=0;j<8;j++){let x=xMin+((j*540+time*v.tide)%(xMax-xMin));ctx.fillText('→',px(x),py(v.upper/2))}}
 if(d.expedition===1&&layer){ctx.fillStyle='#c5e8ed';ctx.fillText('Lighter upper layer',45,py(v.upper*.55));ctx.fillText('Denser lower layer',45,py(v.upper+55));}
 if(d.expedition===3&&m.ri<.25){ctx.fillStyle='#ffc28155';const y0=py(v.upper-v.thickness/2);ctx.fillRect(35,y0,w-45,py(v.upper+v.thickness/2)-y0);}
 if(mission===2){ctx.strokeStyle='#f0be72';ctx.beginPath();ctx.moveTo(px(v.distance),py(0));ctx.lineTo(px(v.distance),py(depth));ctx.stroke();ctx.fillStyle='#f0be72';ctx.fillText('Receiver',Math.min(w-58,px(v.distance)+3),py(25))}
 ctx.fillStyle='#c1d9d9';ctx.fillText('0 km',px(0),h-4);ctx.fillText('3 km',px(3000)-16,h-4);
 }
 function render(now){
 if(!alive)return;raf=requestAnimationFrame(render);if(now-prev<32)return;
 let dt=prev?Math.min(.15,(now-prev)/1000):0;prev=now;const d=get(),v=d.inputs,m=d.output;if(playing)time+=dt*rate;
 const traceData=host.querySelector('.receiver-data');if(traceData)traceData.hidden=time<m.arrival;
 const probeData=host.querySelector('.probe-trace');
 if(probeData)probeData.hidden=time<pairedProbes(d.stations.a,d.stations.b,v).second;
 const read=host.querySelector('.clock');if(read)read.textContent=Math.floor(time)+' s';
 const receiver=host.querySelector('.receiver');
 if(receiver){
   const signal=time>=m.arrival?'Pulse centre passed':playing||time>0?'Awaiting pulse':'Ready';
   if(receiver.textContent!==signal)receiver.textContent=signal;
 }
 const target=view==='section'?section:(softCanvas||canvas),box=target.getBoundingClientRect(),w=Math.max(1,Math.round(box.width)),h=Math.max(1,Math.round(box.height));if(target.width!==w||target.height!==h){target.width=w;target.height=h}
 const signature=[w,h,time,az,el,zoom,view,flow,layer,d.mission,...Object.values(v),...Object.values(d.stations),!!cpu].join('/');if(signature===lastFrame)return;lastFrame=signature;
 positionMarkers(w,h,d);
 if(view==='section'){graph(w,h,d);return}
 if(cpu){cpu(w,h,d,time,az,el,zoom,layer,flow);return}
 gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(p);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 gl.uniform2f(u.size,w,h);gl.uniform3f(u.eye,zoom*Math.sin(az)*Math.cos(el),-1+zoom*Math.sin(el),zoom*Math.cos(az)*Math.cos(el));
 const vals={t:time,relief:v.ridge,upper:v.upper,amp:v.amplitude,speed:d.mission===2?m.sol:m.c,width:m.width,lift:m.lift,mode:d.mission,ri:m.ri,velocity:v.tide,contrast:v.contrast,range:v.distance};
 Object.entries(vals).forEach(([k,val])=>gl.uniform1f(u[k],val));
 function vertices(b){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0)}
 vertices(geo.grid);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,geo.indices);gl.uniform1f(u.kind,0);gl.drawElements(gl.TRIANGLES,geo.count,gl.UNSIGNED_SHORT,0);
 gl.depthMask(false);if(layer){gl.uniform1f(u.kind,1);gl.drawElements(gl.TRIANGLES,geo.count,gl.UNSIGNED_SHORT,0)}
 if(flow){vertices(geo.seeds);gl.uniform1f(u.kind,2);gl.drawArrays(gl.POINTS,0,800)}gl.depthMask(true);
 }
 function positionMarkers(w,h,d){
   const list=markers(d.expedition,d.inputs,d.stations);
   if(overlay.children.length!==list.length){
     overlay.replaceChildren(...list.map(({text})=>{
       const pin=document.createElement('button');
       pin.className='instrument-pin';pin.dataset.act='measure';pin.textContent=text;
       pin.title='Record a measurement at '+text;
       if(d.expedition===2)pin.setAttribute('aria-label','Receiver · record trace pick');
       return pin;
     }));
   }
   const sa=Math.sin(az),ca=Math.cos(az),se=Math.sin(el),ce=Math.cos(el);
   list.forEach((station,i)=>{
     const pin=overlay.children[i];
     let x,y,visible=true;
     if(view==='section'){
       x=35+(station.x-sectionBounds[0])/(sectionBounds[1]-sectionBounds[0])*(w-45);
       y=18+station.z/430*(h-44);
     }else{
       const along=(station.x/500-.25)*sa, height=1-station.z/200;
       const distance=zoom-along*ce-height*se;
       visible=distance>.25;
       x=w/2+.975*h*((station.x/500-.25)*ca)/distance;
       y=h/2-.975*h*(height*ce-along*se)/distance;
     }
     pin.hidden=!visible||x<0||x>w||y<0||y>h;
     pin.style.left=Math.max(45,Math.min(w-45,x))+'px';
     pin.style.top=Math.max(15,Math.min(h-15,y))+'px';
   });
 }
 const viewport=canvas.parentElement;
 function placeAt(e){
   const r=viewport.getBoundingClientRect();
   const x=sectionBounds[0]+(e.clientX-r.left-35)/(r.width-45)*(sectionBounds[1]-sectionBounds[0]);
   const z=(e.clientY-r.top-18)*430/(r.height-44);
   place(x,z);
 }
 viewport.onpointerdown=e=>{
   if(e.target.closest('button'))return;
   drag=[e.clientX,e.clientY];viewport.setPointerCapture(e.pointerId);
   if(view==='section')placeAt(e);
 };
 viewport.onpointermove=e=>{
   if(!drag)return;
   if(view==='section'){placeAt(e);return}
   az+=(e.clientX-drag[0])*.008;
   el=Math.max(.06,Math.min(1.4,el+(e.clientY-drag[1])*.006));
   drag=[e.clientX,e.clientY];
 };
 viewport.onpointerup=viewport.onpointercancel=()=>{drag=null};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;fallback()});
 raf=requestAnimationFrame(render);
 return {view(name){view=name;section.hidden=view!=='section';(softCanvas||canvas).hidden=!section.hidden;if(view==='overhead'){az=.03;el=1.34}else{az=.24;el=.27}status.textContent=gl?(view==='section'?'Ridge transect · x in km':'Drag to orbit · relief exaggerated'):(view==='section'?'Ridge transect · x in km':'Software 3D · drag to orbit')},zoom(delta){zoom=Math.max(2.7,Math.min(9,zoom+delta))},layers(){layer=!layer;return layer},flow(){flow=!flow;return flow},play(value){playing=value},seek(value){time=value},now(){return time},reset(){time=0;rate=45},destroy(){alive=false;cancelAnimationFrame(raf);gl?.getExtension('WEBGL_lose_context')?.loseContext()}};
}
