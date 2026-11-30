const palettes=[
  ['#71fff1','#a69cff','#e1bd7d'],
  ['#99efbf','#55d7fa','#bc9fff'],
  ['#8db9ff','#85f7ea','#ffe1a1'],
  ['#c5a5fa','#68dcef','#f598a7']
];

export function drawUnderwaterLight(ctx,w,h,time,survey){
  const colors=palettes[survey];
  ctx.save();
  ctx.globalCompositeOperation='screen';
  for(let i=0;i<3;i++){
    const x=w*(.14+i*.34+Math.sin(time*.16+i)*.09);
    const spread=w*(.13+i*.045);
    const glow=ctx.createRadialGradient(x,h*.09,0,x,h*.09,Math.max(spread,h*.6));
    glow.addColorStop(0,colors[i]+'32');
    glow.addColorStop(.58,colors[i]+'14');
    glow.addColorStop(1,colors[i]+'00');
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h*.8);
  }
  ctx.translate(w*.5,0);
  const beam=ctx.createLinearGradient(0,0,0,h*.72);
  beam.addColorStop(0,'#c9f4ff0c');
  beam.addColorStop(.28,'#a7eeff12');
  beam.addColorStop(1,'#85c7fb00');
  ctx.fillStyle=beam;
  for(let i=0;i<5;i++){
    const start=w*(-.37+i*.16+Math.sin(time*.14+i)*.023);
    const end=start+w*(.25+Math.cos(time*.13+i)*.07);
    ctx.beginPath();
    ctx.moveTo(start,-4);ctx.lineTo(start+w*.021,-4);
    ctx.lineTo(end+w*.11,h*.72);ctx.lineTo(end,h*.72);
    ctx.closePath();ctx.fill();
  }
  ctx.restore();
}
