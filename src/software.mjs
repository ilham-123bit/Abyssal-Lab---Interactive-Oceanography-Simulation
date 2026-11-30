// Lightweight perspective renderer for devices without a WebGL context.
// Coordinates match the GPU scene: 500 m per horizontal unit, 200 m per vertical unit.
import {bottom,interfaceDepth} from './physics.mjs';
const hash=(i,j)=>{const n=Math.sin(i*127.1+j*311.7)*43758.545;return n-Math.floor(n)};
function noise(x,z){const i=Math.floor(x),j=Math.floor(z);let f=x-i,g=z-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return (hash(i,j)*(1-f)+hash(i+1,j)*f)*(1-g)+(hash(i,j+1)*(1-f)+hash(i+1,j+1)*f)*g}
export function software(canvas){
 const ctx=canvas.getContext('2d');const cache=document.createElement('canvas'),surfaceCtx=cache.getContext('2d');let key='';
 const cols=360,rows=200,rough=new Float32Array(cols*rows),crest=new Float32Array(cols*rows);
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=i/18-10,z=j/18-5.5,n=j*cols+i;
 const axis=x-.48*Math.sin(z*.62);crest[n]=Math.exp(-axis*axis/.49);
 rough[n]=(.27*noise(x*1.9,z*1.9)+.12*noise(x*6,z*6)+.046*noise(x*16,z*16))*(.60+crest[n])+.095*Math.sin(z*.8);}
 function elev(x,z,r){let i=(x+10)*18,j=(z+5.5)*18;if(i<0||j<0||i>=cols-1||j>=rows-1)return -2.1;
 let a=i|0,b=j|0,fx=i-a,fz=j-b,k=b*cols+a;
 const y=n=>rough[n]+r*crest[n];return -2+(y(k)*(1-fx)+y(k+1)*fx)*(1-fz)+(y(k+cols)*(1-fx)+y(k+cols+1)*fx)*fz;}
 return function draw(w,h,d,t,az,el,zoom,layer,flow){
 const {inputs:p,output:m,mission}=d;
 const sa=Math.sin(az),ca=Math.cos(az),se=Math.sin(el),ce=Math.cos(el),f=.975*h;
 function project(x,y,z){x-=.25;y+=1;const along=x*sa+z*ca,dep=zoom-along*ce-y*se;if(dep<.22)return null;return [w/2+f*(x*ca-z*sa)/dep,h/2-f*(y*ce-along*se)/dep,dep]}
 function line(points,color,width){ctx.beginPath();let started=false;for(const a of points){if(!a){started=false;continue}if(started)ctx.lineTo(a[0],a[1]);else ctx.moveTo(a[0],a[1]);started=true}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 ctx.clearRect(0,0,w,h);
 const frame=[w,h,az,el,zoom,p.ridge].join('/');
 if(frame!==key){
 key=frame;cache.width=Math.min(w,650);cache.height=Math.max(1,Math.round(h*cache.width/w));const cw=cache.width,ch=cache.height,im=surfaceCtx.createImageData(cw,ch),buf=im.data,r=p.ridge/200;
 const ex=.25+zoom*sa*ce,ey=-1+zoom*se,ez=zoom*ca*ce;
 for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){
 const sx=(i-cw/2)/(.975*ch),sy=(ch/2-j)/(.975*ch),dx=sx*ca-sy*sa*se-sa*ce,dy=sy*ce-se,dz=-sx*sa-sy*ca*se-ca*ce;
 if(dy>=-.01)continue;let t0=Math.max(.20,(-.65-ey)/dy),hit=0;const end=Math.min(23,(-2.22-ey)/dy);
 const step=Math.max(.035,(end-t0)/19);for(let u=t0;u<=end;u+=step){if(ey+dy*u<elev(ex+dx*u,ez+dz*u,r)){let lo=u-step,hi=u;for(let k=0;k<4;k++){let mid=(lo+hi)/2;if(ey+dy*mid<elev(ex+dx*mid,ez+dz*mid,r))hi=mid;else lo=mid}hit=hi;break}}
 if(!hit)continue;let x=ex+dx*hit,z=ez+dz*hit,y=elev(x,z,r),nx=(elev(x-.035,z,r)-elev(x+.035,z,r))/.07,nz=(elev(x,z-.035,r)-elev(x,z+.035,r))/.07;
 const normal=Math.sqrt(nx*nx+nz*nz+1),light=Math.max(.04,(nx*.64+.60-nz*.44)/normal),strata=Math.sin(99*y+z*2.7+2*Math.sin(x*8)),grain=hash(i,j)*5;
 const shaft=Math.pow(.5+.5*Math.sin(x*.8+z*.45),5);const shade=17+66*light+16*(y+2)+strata*6+grain+20*shaft;const mist=Math.min(.88,hit/21),off=(j*cw+i)*4;
 buf[off]=(shade*.61)*(1-mist)+14*mist;buf[off+1]=(shade*1.13)*(1-mist)+61*mist;buf[off+2]=(shade*1.14)*(1-mist)+69*mist;buf[off+3]=Math.min(255,(23-hit)*45);
 }surfaceCtx.putImageData(im,0,0);
 }
 ctx.drawImage(cache,0,0,w,h);
 const surface=x=>-(p.upper+3*(interfaceDepth(x*500,t,p,m,mission)-p.upper))/200;
 if(layer){let last=null;for(let j=0;j<=12;j++){const z=(ca>=0?-1:1)*(3-j*.5),points=[];for(let i=0;i<=100;i++){const x=-6+i*.12;points.push(project(x,surface(x),z))}
 if(last){ctx.beginPath();const strip=[...points,...last.slice().reverse()];if(strip.every(Boolean)){strip.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle='rgba(44,185,175,'+(.075+p.contrast*.038)+')';ctx.fill()}}line(points,j===12?'#8df7de':'rgba(138,239,215,.15)',j===12?2:1);last=points}}
 if(flow){for(let i=0;i<80;i++){let x=((i*.881+t*p.tide/500)%12)-6,z=Math.sin(i*21.3)*3;let y=surface(x)+.08+.12*hash(i,8);line([project(x,y,z),project(x+.07,y,z)],'#ddbf7b',1.6)}}
 if(mission===3&&layer&&m.ri<.25){for(let j=0;j<22;j++){const x=-4+j*.38,pts=[];for(let k=0;k<=26;k++){let a=k*.19,rad=.10*k/26;pts.push(project(x+Math.cos(a+t*.012)*rad,surface(x)+Math.sin(a+t*.012)*rad,1))}line(pts,'#efc076',1.7)}}
 if(mission===2){const x=p.distance/500;line([project(x,0,0),project(x,-bottom(p.distance,p.ridge)/200,0)],'#f2c276',2)}
 };
}
