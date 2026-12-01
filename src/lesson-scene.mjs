import {drawRefractedLight,drawUnderwaterLight,experimentLight,glowContour} from './underwater-light.mjs?v=spectral-tides';
import {fieldKind,bounds,drawWildlife} from './field-play.mjs?v=spectral-tides';
import {bottom, depth, interfaceDepth, model} from './physics.mjs';
import {verticalFlow,profileAt} from './instruments.mjs';

function arrow(ctx,x,y,dx,dy){
  const a=Math.atan2(dy,dx),ex=x+dx,ey=y+dy;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);
  ctx.lineTo(ex-7*Math.cos(a-.5),ey-7*Math.sin(a-.5));
  ctx.moveTo(ex,ey);ctx.lineTo(ex-7*Math.cos(a+.5),ey-7*Math.sin(a+.5));ctx.stroke();
}

export function drawField(canvas,state,mission,wallTime,encounter,schools){
  const box=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,1.5);
  const w=box.width,h=box.height;
  if(!w||!h)return;
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  }
  const ctx=canvas.getContext('2d');
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,w,h);
  const p=state.inputs,m=model(p),survey=fieldKind(mission,state);
  drawUnderwaterLight(ctx,w,h,wallTime,mission);
  const lights=experimentLight[survey];
  const [near,far]=bounds(survey);
  const x=meters=>(meters-near)/(far-near)*w;
  const y=meters=>h*(.12+.77*meters/depth);
  const modelTime=state.time;
  const showLayer=state.view.layers&&(survey===1?state.separated:survey===2||survey===3||survey===0&&state.stage>=2);
  const ground=meters=>survey===0?bottom(meters,p.ridge):392-14*Math.exp(-((meters-850)**2)/380000);
  const boundary=meters=>{
    if(survey===3)return p.upper;
    if(survey===2&&!state.demo)return p.upper;
    return interfaceDepth(survey===0?meters*state.direction:meters,modelTime,p,m,survey===2?2:1);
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
    path(boundary);glowContour(ctx,lights.boundary,1);
    if(survey===1&&state.view.labels){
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
  rock.addColorStop(0,lights.ridge+'39');rock.addColorStop(1,'#080d19da');
  ctx.fillStyle=rock;ctx.fillRect(0,0,w,h);
  for(let i=0;i<31;i++){
    ctx.beginPath();ctx.strokeStyle=i%3===0?'#c5caa63a':'#152d32b0';ctx.lineWidth=i%3===0?2:1;
    for(let j=0;j<=40;j++){
      const xx=j*w/40, yy=h*.52+i*4+Math.sin(j*.23+i*.26)*12+Math.sin(j*.8)*2;
      if(j===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);
    }
    ctx.stroke();
  }
  drawRefractedLight(ctx,w,h,wallTime,mission);
  ctx.restore();
  path(ground);glowContour(ctx,lights.ridge,survey===0?1:.52);
  if(state.demo&&survey===0&&state.view.currents){
    ctx.strokeStyle='#ffd49b';ctx.lineWidth=2;
    for(let i=0;i<11;i++){
      const meters=state.direction<0?1060-(i*150+wallTime*p.tide*78)%1650:-650+(i*150+wallTime*p.tide*78)%1650;
      const vertical=verticalFlow(meters,{...p,tide:state.direction*p.tide});
      arrow(ctx,x(meters),y(ground(meters))-14,state.direction*(12+p.tide*9),-vertical*145);
    }
  }
  if(state.demo&&survey===3&&state.view.currents){
    ctx.lineWidth=3;
    const upperSpeed=profileAt(0,p,m).velocity,lowerSpeed=profileAt(depth,p,m).velocity;
    for(let i=0;i<5;i++){
      ctx.strokeStyle='#ffd29a';
      arrow(ctx,w*(.12+i*.18),y(p.upper)-19,upperSpeed*62,0);
      ctx.strokeStyle='#90d7ee';arrow(ctx,w*(.12+i*.18),y(p.upper)+24,lowerSpeed*62,0);
    }
    if(m.ri<.25){
      ctx.strokeStyle='#ffaf87';
      for(let i=0;i<6;i++){
        ctx.beginPath();ctx.arc(w*(.08+i*.17),y(p.upper)+Math.sin(wallTime*2+i)*4,8,.2,Math.PI*1.7);ctx.stroke();
      }
    }
  }
  if(state.demo&&survey===2&&state.view.tracers){
    const pos=m.sol*modelTime;
    if(pos<=far){
      ctx.beginPath();ctx.fillStyle='#ffdc9f';ctx.arc(x(pos),y(boundary(pos)),4,0,Math.PI*2);ctx.fill();
    }
  }
  if(showLayer&&survey===1&&state.active&&state.view.tracers){
    const position=m.c*modelTime-225;
    if(position>=near&&position<=far){
      ctx.beginPath();ctx.fillStyle='#ffdc9f';ctx.arc(x(position),y(boundary(position)),4,0,Math.PI*2);ctx.fill();
    }
  }
  drawWildlife(ctx,w,h,wallTime,encounter,schools);
  if(survey===3&&state.view.tracers&&state.demo){
    const speeds=[profileAt(0,p,m).velocity,profileAt(depth,p,m).velocity];
    speeds.forEach((speed,j)=>{
      ctx.fillStyle=j?'#85dffb99':'#ffc68a99';
      for(let n=0;n<18;n++){
        const wrap=w+20,pos=((n*30+wallTime*speed*65)%wrap+wrap)%wrap;
        const at=y(p.upper)+(j?22:-18)+Math.sin(wallTime*2+n)*(m.ri<.25?6:2);
        ctx.beginPath();ctx.arc(pos-10,at,2,0,7);ctx.fill();
      }
    });
  }
  if(!state.view.tracers)return;
  ctx.fillStyle='#b7e4f495';
  for(let i=0;i<32;i++){
    const px=(i*97.1+wallTime*(2+i%3))%w,py=(i*43.1+(i%4+1)*wallTime)%h;
    ctx.fillRect(px,py,1.2,1.2);
  }
}
