const palettes=[
  ['#ffb86b','#ffe6b1','#7cffd8'],
  ['#76ffbe','#daff9f','#69e8ff'],
  ['#c599ff','#84c5ff','#f9b4e8'],
  ['#ff916f','#e1a2ff','#ffc77c'],
  ['#ebee8a','#82f3c9','#ceb3ff']
];
export const experimentLight=[
  {ridge:'#ffc26b',boundary:'#9cffe0'},
  {ridge:'#a8eed1',boundary:'#f0ffaf'},
  {ridge:'#b6a7f0',boundary:'#e4beff'},
  {ridge:'#ffb88c',boundary:'#ffa8d7'}
];

// Perspective-compressed ripple fragments suggest the surface well above the model.
function drawSurfaceShimmer(ctx,w,h,time,colors){
  const ceiling=h*.20;
  ctx.save();
  ctx.globalCompositeOperation='screen';
  for(let i=0;i<16;i++){
    const seed=i*.618034%1;
    const depth=(i*.381966)%1;
    const drift=((seed+time*(.013+i%4*.004))%1)*1.22-.11;
    const centerX=w*drift;
    const centerY=ceiling*(.05+.91*depth**1.55);
    const width=w*(.045+.11*depth)*(1+.17*Math.sin(time+i));
    const phase=time*(1.4+.13*(i%3))+i*2.18;
    const color=colors[i%3];
    const sheen=ctx.createLinearGradient(centerX-width/2,0,centerX+width/2,0);
    sheen.addColorStop(0,color+'00');
    sheen.addColorStop(.27,color+'3a');
    sheen.addColorStop(.53,color+'c8');
    sheen.addColorStop(.82,color+'56');
    sheen.addColorStop(1,color+'00');
    ctx.strokeStyle=sheen;
    ctx.lineWidth=1.15+depth*1.1;
    ctx.globalAlpha=.25+.57*(.5+.5*Math.sin(phase*.56))**2;
    ctx.beginPath();
    for(let j=0;j<=10;j++){
      const u=j/10;
      const x=centerX+width*(u-.5);
      const y=centerY+Math.sin(phase+u*6.6)*(1.3+depth*3)+Math.sin(u*12.5-phase)*1.2;
      if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.stroke();
    if(i%3===0){
      ctx.fillStyle=color;
      const gleam=width*.09;
      ctx.fillRect(centerX-gleam/2,centerY,gleam,1);
    }
  }
  ctx.restore();
}

export function drawRefractedLight(ctx,w,h,time,mission){
  const colors=palettes[mission];
  ctx.save();
  ctx.globalCompositeOperation='screen';
  for(let i=0;i<4;i++){
    const x=w*(.12+i*.24+Math.sin(time*.18+i*1.7)*.16);
    const y=h*(.82+Math.sin(time*.24+i*2)*.09);
    const reach=w*(.095+i*.018);
    const shimmer=ctx.createRadialGradient(x,y,0,x,y,reach);
    shimmer.addColorStop(0,colors[i%3]+'58');
    shimmer.addColorStop(.38,colors[i%3]+'22');
    shimmer.addColorStop(1,colors[i%3]+'00');
    ctx.fillStyle=shimmer;
    ctx.globalAlpha=.52+.3*Math.sin(time*.55+i);
    ctx.fillRect(x-reach,y-reach,reach*2,reach*2);
  }
  ctx.restore();
}

export function drawUnderwaterLight(ctx,w,h,time,mission){
  const colors=palettes[mission];
  const sweep=Math.sin(time*.25);
  ctx.save();
  for(let i=0;i<3;i++){
    const x=w*(.16+i*.34+Math.sin(time*.21+i*1.9)*.2);
    const y=h*(.10+i*.19);
    const glow=ctx.createRadialGradient(x,y,0,x,y,Math.max(w*.35,h*.52));
    glow.addColorStop(0,colors[i]+'65');
    glow.addColorStop(.42,colors[i]+'25');
    glow.addColorStop(1,colors[i]+'00');
    ctx.globalAlpha=.68+.27*Math.sin(time*.32+i*2.1);
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  }
  ctx.globalAlpha=1;
  for(let i=0;i<7;i++){
    const off=i%2===0;
    const start=w*(-.10+i*.194+Math.sin(time*.12+i*.44)*.14);
    const angle=.22+sweep*.39+Math.sin(time*.16+i*.41)*.14;
    const span=(off?.063:.14)*w;
    ctx.save();
    ctx.transform(1,0,angle*w/h,1,start,0);
    const depth=ctx.createLinearGradient(0,0,0,h*.83);
    const tone=off?colors[i%3]:'#030412';
    depth.addColorStop(0,tone+'00');
    depth.addColorStop(.22,tone+(off?'4b':'62'));
    depth.addColorStop(.65,tone+(off?'22':'38'));
    depth.addColorStop(1,tone+'00');
    ctx.fillStyle=depth;
    ctx.beginPath();ctx.moveTo(-span*.48,0);ctx.lineTo(span*.48,0);
    ctx.lineTo(span*1.4,h*.83);ctx.lineTo(-span*1.45,h*.83);ctx.closePath();ctx.fill();
    ctx.restore();
  }
  // Slow, asynchronous glints read as suspended marine snow.
  for(let i=0;i<47;i++){
    const pulse=.5+.5*Math.sin(time*(.7+i%6*.42)+i*2.07);
    const x=(i*.618034+time*(.0011+i%5*.00045))%1*w;
    const y=(i*.381966+time*(.0015+i%3*.00048))%1*h;
    const radius=i%8===0?1.55:.45+(i%5)*.16;
    ctx.fillStyle=colors[i%3];
    ctx.globalAlpha=.11+.5*pulse**3;
    ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
    if(i%8===0&&pulse>.75){
      ctx.globalAlpha=(pulse-.75)*1.7;
      ctx.fillRect(x-3.5,y-.35,7,.7);
      ctx.fillRect(x-.35,y-3.5,.7,7);
    }
  }
  ctx.restore();
  drawSurfaceShimmer(ctx,w,h,time,colors);
}

export function glowContour(ctx,color,sharpness){
  ctx.save();
  ctx.lineJoin='round';
  ctx.strokeStyle=color+'36';
  ctx.lineWidth=11*sharpness;
  ctx.stroke();
  ctx.shadowColor=color;
  ctx.shadowBlur=16*sharpness;
  ctx.strokeStyle=color;
  ctx.lineWidth=2.7*sharpness;
  ctx.stroke();
  ctx.shadowBlur=0;
  ctx.strokeStyle='#fff6dc';
  ctx.globalAlpha=.64*sharpness;
  ctx.lineWidth=.85;
  ctx.stroke();
  ctx.restore();
}
