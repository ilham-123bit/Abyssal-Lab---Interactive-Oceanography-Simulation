import {bottom, depth, interfaceDepth, model} from './physics.mjs';
import {verticalFlow,profileAt} from './instruments.mjs';

function arrow(ctx,x,y,dx,dy){
  const a=Math.atan2(dy,dx),ex=x+dx,ey=y+dy;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);
  ctx.lineTo(ex-7*Math.cos(a-.5),ey-7*Math.sin(a-.5));
  ctx.moveTo(ex,ey);ctx.lineTo(ex-7*Math.cos(a+.5),ey-7*Math.sin(a+.5));ctx.stroke();
}

export function drawField(canvas,state,mission,wallTime){
  const box=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,1.5);
  const w=box.width,h=box.height;
  if(!w||!h)return;
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  }
  const ctx=canvas.getContext('2d');
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,w,h);
  const p=state.inputs,m=model(p),survey=mission===4?state.metric==='lift'?0:1:mission;
  const near=survey===0?-750:-450,far=survey===0?1200:3000;
  const x=meters=>(meters-near)/(far-near)*w;
  const y=meters=>h*(.12+.77*meters/depth);
  const modelTime=state.time;
  const showLayer=survey===1?state.separated:survey===2||survey===3||survey===0&&state.stage>=3;
  const ground=meters=>survey===0?bottom(meters,p.ridge):392-14*Math.exp(-((meters-850)**2)/380000);
  const boundary=meters=>{
    if(survey===3)return p.upper;
    if(survey===2&&!state.demo)return p.upper;
    return interfaceDepth(meters,modelTime,p,m,survey===2?2:1);
  };
  function path(fn){
    ctx.beginPath();
    for(let i=0;i<=120;i++){
      const meters=near+(far-near)*i/120;
      if(i===0)ctx.moveTo(x(meters),y(fn(meters)));else ctx.lineTo(x(meters),y(fn(meters)));
    }
  }
  if(showLayer){
    ctx.save();path(boundary);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();
    const water=ctx.createLinearGradient(0,y(p.upper),0,h);
    water.addColorStop(0,'#6bdacc3c');water.addColorStop(1,'#0a267833');
    ctx.fillStyle=water;ctx.fill();ctx.restore();
    path(boundary);ctx.strokeStyle='#9affed';ctx.lineWidth=2;
    ctx.shadowColor='#5dffda';ctx.shadowBlur=11;ctx.stroke();ctx.shadowBlur=0;
    if(survey===1){
      ctx.font='600 12px system-ui';ctx.fillStyle='#e7ffff';
      ctx.textAlign=w<500?'right':'left';
      const labelX=w<500?w-12:12;
      ctx.fillText('Lighter water',labelX,y(p.upper)-10);
      ctx.fillText('Denser water',labelX,y(p.upper)+20);
      ctx.textAlign='left';
    }
  }
  ctx.save();path(ground);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.clip();
  const rock=ctx.createLinearGradient(0,h*.63,0,h);
  rock.addColorStop(0,'#506d66cc');rock.addColorStop(1,'#101e25ec');
  ctx.fillStyle=rock;ctx.fillRect(0,0,w,h);
  for(let i=0;i<31;i++){
    ctx.beginPath();ctx.strokeStyle=i%3===0?'#c5caa63a':'#152d32b0';ctx.lineWidth=i%3===0?2:1;
    for(let j=0;j<=40;j++){
      const xx=j*w/40, yy=h*.52+i*4+Math.sin(j*.23+i*.26)*12+Math.sin(j*.8)*2;
      if(j===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);
    }
    ctx.stroke();
  }
  ctx.restore();
  path(ground);ctx.strokeStyle='#acc9ab';ctx.lineWidth=1.5;ctx.stroke();
  if(state.demo&&survey===0){
    ctx.strokeStyle='#ffd49b';ctx.lineWidth=2;
    for(let i=0;i<11;i++){
      const meters=-650+(i*150+wallTime*p.tide*78)%1650;
      const vertical=verticalFlow(meters,p);
      arrow(ctx,x(meters),y(ground(meters))-14,12+p.tide*9,-vertical*145);
    }
  }
  if(state.demo&&survey===3){
    ctx.lineWidth=3;
    const upperSpeed=profileAt(0,p,m).velocity,lowerSpeed=profileAt(depth,p,m).velocity;
    for(let i=0;i<5;i++){
      ctx.strokeStyle='#ffd29a';
      arrow(ctx,w*(.12+i*.18),y(p.upper)-19,7+upperSpeed*42,0);
      ctx.strokeStyle='#90d7ee';arrow(ctx,w*(.12+i*.18),y(p.upper)+24,7+lowerSpeed*42,0);
    }
    if(m.ri<.25){
      ctx.strokeStyle='#ffaf87';
      for(let i=0;i<6;i++){
        ctx.beginPath();ctx.arc(w*(.08+i*.17),y(p.upper)+Math.sin(wallTime*2+i)*4,8,.2,Math.PI*1.7);ctx.stroke();
      }
    }
  }
  if(state.demo&&survey===2){
    const pos=m.sol*modelTime;
    if(pos<=far){
      ctx.beginPath();ctx.fillStyle='#ffdc9f';ctx.arc(x(pos),y(boundary(pos)),4,0,Math.PI*2);ctx.fill();
    }
  }
  if(showLayer&&survey===1&&state.active){
    const position=m.c*modelTime-225;
    if(position>=near&&position<=far){
      ctx.beginPath();ctx.fillStyle='#ffdc9f';ctx.arc(x(position),y(boundary(position)),4,0,Math.PI*2);ctx.fill();
    }
  }
  ctx.fillStyle='#b7e4f495';
  for(let i=0;i<32;i++){
    const px=(i*97.1+wallTime*(2+i%3))%w,py=(i*43.1+(i%4+1)*wallTime)%h;
    ctx.fillRect(px,py,1.2,1.2);
  }
}
