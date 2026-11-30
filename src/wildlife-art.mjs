export const fauna=[
  {name:'Lanternfish', color:'#62f5ff', scan:0, note:'Small light organs called photophores can help hide its silhouette from predators below.'},
  {name:'Midwater jelly', color:'#f6a8ff', scan:1, note:'Pulses of its bell push it through the water. Some midwater jellies can make their own light.'},
  {name:'Brittle star', color:'#ffc779', scan:2, benthic:true, note:'This seafloor animal moves with five flexible arms. The amber light here comes from the illustrated expedition lamp.'},
  {name:'Siphonophore', color:'#84ffbd', scan:3, note:'What looks like one animal is a colony. Its connected individuals do different jobs, such as catching prey or moving.'},
  {name:'Bloody-belly comb jelly', color:'#ff7fc6', scan:1, note:'Tiny beating combs scatter the expedition light into a rainbow. That rainbow is a trick of the light.'},
  {name:'Vampire squid', color:'#ff906d', scan:2, note:'It gathers drifting food particles called marine snow. It can release a luminous cloud when threatened.'},
  {name:'Deep-sea anglerfish', color:'#caff81', scan:0, note:'A glowing lure can bring prey within reach of the female’s mouth. Look for the single light above its head.'},
  {name:'Glass squid', color:'#a2a7ff', scan:3, note:'Its transparent body helps it blend into open water. Some glass squid have light organs beneath their eyes.'},
  {name:'Dragonfish', color:'#ff647d', scan:2, note:'Some dragonfish can make red light, a color many deep-sea animals cannot see.'},
  {name:'Flapjack octopus', color:'#ffadbc', scan:1, benthic:true, note:'Small fins and a web between its arms help it swim near the bottom. Its rosy rim is colored expedition lighting.'}
];

const ring=2*Math.PI;
function shape(ctx,paint,body){
  ctx.beginPath();body();if(paint.includes('f'))ctx.fill();if(paint.includes('s'))ctx.stroke();
}
function dot(ctx,x,y,r){
  shape(ctx,'f',()=>ctx.arc(x,y,r,0,ring));
}

function fish(ctx,t){
  shape(ctx,'fs',()=>ctx.ellipse(4,0,15,7,.05,0,ring));
  shape(ctx,'fs',()=>{
    ctx.moveTo(-9,0);ctx.lineTo(-21,-7+Math.sin(t*5)*3);ctx.lineTo(-21,7+Math.sin(t*5)*3);ctx.closePath();
  });
  ctx.fillStyle='#dfffff';
  for(let i=0;i<5;i++)dot(ctx,-5+i*4,4,1);
  dot(ctx,13,-2,1.5);
}
const forms=[
  fish,
  (ctx,t)=>{
    const pulse=19+Math.sin(t*2.3)*3;
    shape(ctx,'fs',()=>ctx.ellipse(0,-4,pulse,13,0,Math.PI,ring));
    shape(ctx,'s',()=>ctx.ellipse(0,-4,pulse,3,0,0,ring));
    for(let j=-3;j<=3;j++)shape(ctx,'s',()=>{
      ctx.moveTo(j*4,-4);ctx.bezierCurveTo(j*6+Math.sin(t*2+j)*8,5,j*5,15,j*5+Math.cos(t*2+j)*5,22+Math.abs(j)*2);
    });
  },
  (ctx,t)=>{
    dot(ctx,0,0,4);
    for(let j=0;j<5;j++){
      ctx.rotate(ring/5);
      shape(ctx,'s',()=>{ctx.moveTo(0,0);ctx.quadraticCurveTo(7,-7,13,-5);ctx.quadraticCurveTo(19,2,24,Math.sin(t+j)*2);});
    }
  },
  (ctx,t)=>{
    for(let j=0;j<22;j++){
      const x=j*2.7-30,y=Math.sin(j*.43+t*2)*4;
      dot(ctx,x,y,j<7?2.6:1.5);
      if(j%2===0)shape(ctx,'s',()=>{ctx.moveTo(x,y);ctx.quadraticCurveTo(x+4,y+9,x-2,y+10+Math.sin(t+j)*3);});
    }
  },
  (ctx,t)=>{
    shape(ctx,'fs',()=>ctx.ellipse(0,0,14,22,.17,0,ring));
    const colors=['#ffc778','#97ffce','#92e5ff','#db9bff'];
    colors.forEach((color,j)=>{
      ctx.fillStyle=color;
      for(let i=0;i<8;i++){
        const y=((i*5+t*7+j*2)%40)-20;
        dot(ctx,(j-1.5)*6*Math.sqrt(1-(y/22)**2)-y*.12,y,1.35);
      }
    });
  },
  (ctx,t)=>{
    shape(ctx,'fs',()=>ctx.ellipse(0,-8,12,15,0,0,ring));
    shape(ctx,'fs',()=>{
      ctx.moveTo(-11,-5);ctx.quadraticCurveTo(-21,6,-17,21);
      for(let i=-2;i<=2;i++)ctx.quadraticCurveTo(i*6,12+Math.sin(t*3+i)*4,i*7+4,20-Math.abs(i));
      ctx.quadraticCurveTo(21,5,11,-5);
    });
    ctx.fillStyle='#d3edff';dot(ctx,-6,0,2);dot(ctx,6,0,2);
  },
  (ctx,t)=>{
    shape(ctx,'fs',()=>{
      ctx.moveTo(-27,2);ctx.lineTo(-15,0);ctx.bezierCurveTo(-10,-15,12,-18,20,-6);
      ctx.lineTo(8,1);ctx.lineTo(23,4);ctx.quadraticCurveTo(17,18,-3,14);ctx.closePath();
    });
    const lure=23+Math.sin(t*1.8)*3;
    shape(ctx,'s',()=>{ctx.moveTo(4,-12);ctx.quadraticCurveTo(13,-31,lure,-22);});
    ctx.fillStyle='#e5ffb9';dot(ctx,lure,-22,3.1);dot(ctx,13,-7,1.5);
  },
  (ctx,t)=>{
    shape(ctx,'fs',()=>{ctx.moveTo(-22,0);ctx.bezierCurveTo(-6,-17,14,-14,19,0);ctx.bezierCurveTo(14,14,-6,17,-22,0);});
    for(let j=-2;j<=2;j++)shape(ctx,'s',()=>{
      ctx.moveTo(16,j*2);ctx.quadraticCurveTo(26,j*3+Math.sin(t*3+j)*4,32+Math.abs(j)*-3,j*4+Math.sin(t*2+j)*4);
    });
    ctx.fillStyle='#dce9ff';dot(ctx,12,-3,2.7);
  },
  (ctx,t)=>{
    shape(ctx,'fs',()=>{
      ctx.moveTo(-34,Math.sin(t*3)*5);ctx.bezierCurveTo(-14,-10,3,-9,15,-8);
      ctx.quadraticCurveTo(29,-10,25,0);ctx.quadraticCurveTo(14,10,-1,5);
      ctx.quadraticCurveTo(-19,2,-34,Math.sin(t*3)*5);
    });
    shape(ctx,'s',()=>{ctx.moveTo(22,3);ctx.quadraticCurveTo(22,11,28,13);});
    ctx.fillStyle='#ffc1ab';dot(ctx,19,-1,2);dot(ctx,28,13,2);
  },
  (ctx,t)=>{
    const twitch=Math.sin(t*2.8)*5;
    shape(ctx,'fs',()=>{
      ctx.moveTo(-12,-4);ctx.quadraticCurveTo(-23,-22+twitch,-20,-1);ctx.lineTo(-12,1);
      ctx.bezierCurveTo(-13,-24,14,-24,13,0);ctx.quadraticCurveTo(21,-19-twitch,23,-5);
      ctx.quadraticCurveTo(17,1,14,0);ctx.bezierCurveTo(24,16,-23,18,-12,-4);
    });
    ctx.fillStyle='#fff0df';dot(ctx,-5,1,1.6);dot(ctx,5,1,1.6);
  }
];

export function drawAnimal(ctx, species, t, facing){
  const {color,benthic}=fauna[species];
  const halo=ctx.createRadialGradient(0,0,1,0,0,40);
  halo.addColorStop(0,color+'55');halo.addColorStop(.4,color+'22');halo.addColorStop(1,color+'00');
  ctx.fillStyle=halo;ctx.fillRect(-40,-40,80,80);
  // These light traces are artistic effects, independent of the flow model.
  if(!benthic){
    ctx.fillStyle=color;
    for(let j=1;j<=6;j++){
      ctx.globalAlpha=.56*(1-j/7);
      dot(ctx,-facing*(17+j*6),Math.sin(t*2-j*.55)*9,2.2-j*.21);
    }
  }
  ctx.globalAlpha=1;
  ctx.scale(facing,1);
  ctx.shadowColor=color;ctx.shadowBlur=10;
  ctx.fillStyle=color+'62';ctx.strokeStyle=color;ctx.lineWidth=1.5;
  forms[species](ctx,t);
}
