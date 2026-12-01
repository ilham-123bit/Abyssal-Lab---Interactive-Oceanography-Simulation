const colors=['#77dcff','#a2fbd5','#baa6ff','#efadff','#68afff','#f4dbaf'];
const unit=n=>n-Math.floor(n);
const random=n=>unit(Math.sin(n*78.233+19.81)*43758.5453);
const fields=[
  {vents:[.17,.73],clusters:[.07,.29,.48,.61,.86,.96]},
  {vents:[.43],clusters:[.05,.19,.29,.57,.71,.93]},
  {vents:[.22,.83],clusters:[.10,.35,.49,.65,.79,.94]},
  {vents:[.31,.56,.78],clusters:[.07,.18,.43,.67,.91]},
  {vents:[.21,.63],clusters:[.08,.33,.51,.75,.84,.96]}
];

const biota=fields.map((field,mission)=>{
  const points=Array.from({length:1120},(_,i)=>{
    const seed=i+mission*1343;
    const x=field.clusters[i%field.clusters.length]+(random(seed)-.5)*.24;
    return {x,depth:random(seed+12)**1.7,size:.44+random(seed+7)*.78,color:i%colors.length,seed};
  });
  const colonies=field.clusters.flatMap((x,i)=>Array.from({length:3},(_,j)=>({
    x:x+(j-1)*.043,height:8+random(i+j*9+mission*13)*24,form:(i+j+mission)%3,color:colors[(i+j*2+mission)%5]
  })));
  return {...field,points,colonies};
});

function flicker(time,x,depth=0){
  return (.5+.5*Math.sin(x*21-time*1.4+depth*5))**5;
}

function paintColony(ctx,x,y,colony,t,scale){
  const {color,height,form}=colony;
  const size=height*scale;
  const surge=flicker(t,x/460);
  ctx.save();ctx.translate(x,y);ctx.strokeStyle=color;ctx.fillStyle=color;
  ctx.lineWidth=.72;ctx.shadowColor=color;ctx.shadowBlur=5;
  for(let j=-2;j<=2;j++){
    const bend=j*size*.25+Math.sin(t*.82+j)*size*.13;
    const tip=-size*(1-Math.abs(j)*.16);
    ctx.globalAlpha=.21+surge*.65;
    ctx.beginPath();ctx.moveTo(0,0);
    if(form===0){
      ctx.quadraticCurveTo(bend*.22,tip*.56,bend,tip);
      ctx.quadraticCurveTo(bend*.8,tip*.7,bend*.65,tip*.58);
    }else if(form===1){
      ctx.quadraticCurveTo(bend*.47,tip*.39,bend,tip);
      ctx.moveTo(bend*.47,tip*.58);ctx.quadraticCurveTo(bend*.91,tip*.66,bend*1.45,tip*.74);
    }else{
      ctx.quadraticCurveTo(-bend*.23,tip*.45,bend,tip);
      ctx.moveTo(bend-2.2,tip);ctx.quadraticCurveTo(bend,tip-3.8,bend+2.2,tip);
    }
    ctx.stroke();
    ctx.globalAlpha=.6+surge*.4;
    ctx.beginPath();ctx.arc(bend,tip,.82+scale*.45,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}

function paintVent(ctx,x,y,time,scale){
  ctx.save();ctx.translate(x,y);
  for(let j=-1;j<=1;j++){
    const height=(j===0?22:14)*scale;
    const base=j*8*scale;
    ctx.fillStyle='#10172c';ctx.strokeStyle='#576a9f';ctx.lineWidth=.7;
    ctx.beginPath();ctx.moveTo(base-4*scale,0);ctx.lineTo(base-2*scale,-height);
    ctx.lineTo(base+2.4*scale,-height);ctx.lineTo(base+3.8*scale,0);ctx.closePath();
    ctx.fill();ctx.stroke();
    ctx.shadowColor='#ffcb9a';ctx.shadowBlur=8;
    ctx.fillStyle='#f9cbaf';ctx.globalAlpha=.45+.34*Math.sin(time*1.5+j)**2;
    ctx.fillRect(base-1.5*scale,-height,3*scale,1.25);
    ctx.shadowBlur=0;ctx.globalAlpha=1;
  }
  for(let i=0;i<14;i++){
    const age=unit(i/14+time*.105);
    const x=Math.sin(age*5+time*.85)*(3+age*13)*scale;
    const y=(-22-age*61)*scale;
    ctx.globalAlpha=.26*Math.sin(age*Math.PI);
    ctx.fillStyle=i%3===0?'#ffc4ad':'#8197f4';
    ctx.beginPath();ctx.ellipse(x,y,1+age*5,1+age*4,0,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}

export function drawSeafloorLife(ctx,w,h,t,mission,heightAt){
  const {points,colonies,vents}=biota[mission];
  const scale=Math.max(.65,Math.min(1.6,w/590));
  const stride=w<550?2:1;
  ctx.save();
  for(let i=0;i<points.length;i+=stride){
    const {x,depth,size,color,seed}=points[i];
    if(x<0||x>1)continue;
    const px=w*x;
    const py=heightAt(x)+(depth*.90+.02)*(h-heightAt(x));
    const wave=flicker(t,x,depth);
    ctx.fillStyle=colors[color];
    ctx.globalAlpha=.065+.7*wave+random(seed+41)*.07;
    const speck=size*scale*(.72+wave*.65);
    ctx.fillRect(px,py,speck,speck*.79);
    if(wave>.72&&i%11===0){
      ctx.globalAlpha=.15*wave;
      ctx.fillRect(px-speck,py,speck*3.3,speck*.55);
    }
  }
  ctx.restore();
  for(const x of vents)paintVent(ctx,x*w,heightAt(x)+h*.037,t+x*6,scale);
  for(const colony of colonies){
    const {x}=colony;
    paintColony(ctx,w*x,heightAt(x)+h*.045,colony,t,scale);
  }
}
