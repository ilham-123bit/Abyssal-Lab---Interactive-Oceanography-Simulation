const palettes=[
  ['#82cbff','#748cff','#b4d9ff'],
  ['#85eee9','#5e97ee','#95c7ff'],
  ['#a7a0ff','#73bbff','#ba9aff'],
  ['#879fff','#9b87ea','#8acbfb'],
  ['#6bbde9','#8cd8e8','#abb4ff']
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
    sheen.addColorStop(.53,color+'8a');
    sheen.addColorStop(.82,color+'56');
    sheen.addColorStop(1,color+'00');
    ctx.strokeStyle=sheen;
    ctx.lineWidth=1.15+depth*1.1;
    ctx.globalAlpha=.17+.39*(.5+.5*Math.sin(phase*.56))**2;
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
    shimmer.addColorStop(0,colors[i%3]+'31');
    shimmer.addColorStop(.38,colors[i%3]+'17');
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
  for(let i=0;i<4;i++){
    const start=w*(.09+i*.24+Math.sin(time*.13+i*.81)*.12);
    const angle=.13+sweep*.29+Math.sin(time*.17+i*.53)*.13;
    const span=w*(.058+i%3*.022);
    ctx.save();
    ctx.transform(1,0,angle*w/h,1,start,0);
    const shaft=ctx.createLinearGradient(0,0,0,h*.88);
    const tone=colors[i%3];
    shaft.addColorStop(0,tone+'13');
    shaft.addColorStop(.22,tone+'35');
    shaft.addColorStop(.61,tone+'15');
    shaft.addColorStop(1,tone+'00');
    ctx.fillStyle=shaft;
    for(let blend=0;blend<5;blend++){
      const width=span*(1-.16*blend);
      ctx.globalAlpha=(.14+blend*.065)*(.72+.28*Math.cos(time*.48+i));
      ctx.beginPath();ctx.moveTo(-width*.28,0);ctx.lineTo(width*.28,0);
      ctx.lineTo(width*1.52,h*.88);ctx.lineTo(-width*1.52,h*.88);ctx.closePath();ctx.fill();
    }
    ctx.restore();
  }
  // Slow, asynchronous glints read as suspended marine snow.
  for(let i=0;i<36;i++){
    const pulse=.5+.5*Math.sin(time*(.7+i%6*.42)+i*2.07);
    const x=(i*.618034+time*(.0011+i%5*.00045))%1*w;
    const y=(i*.381966+time*(.0015+i%3*.00048))%1*h;
    const radius=i%8===0?1.55:.45+(i%5)*.16;
    ctx.fillStyle=colors[i%3];
    ctx.globalAlpha=.055+.35*pulse**3;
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
