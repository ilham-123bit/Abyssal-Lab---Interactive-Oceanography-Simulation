export const fauna=[
  {name:'Lanternfish', color:'#62f5ff', note:'Small light organs called photophores can help hide its silhouette from predators below.'},
  {name:'Midwater jelly', color:'#f6a8ff', note:'Pulses of its bell push it through the water. Some midwater jellies can make their own light.'},
  {name:'Brittle star', color:'#ffc779', benthic:true, note:'This seafloor animal moves with five flexible arms. The amber light here comes from the illustrated expedition lamp.'},
  {name:'Siphonophore', color:'#84ffbd', note:'What looks like one animal is a colony. Its connected individuals do different jobs, such as catching prey or moving.'},
  {name:'Bloody-belly comb jelly', color:'#ff7fc6', note:'Tiny beating combs scatter the expedition light into a rainbow. That rainbow is a trick of the light.'},
  {name:'Vampire squid', color:'#ff906d', note:'It gathers drifting food particles called marine snow. It can release a luminous cloud when threatened.'},
  {name:'Deep-sea anglerfish', color:'#caff81', note:'A glowing lure can bring prey within reach of the female’s mouth. Look for the single light above its head.'},
  {name:'Glass squid', color:'#a2a7ff', note:'Its transparent body helps it blend into open water. Some glass squid have light organs beneath their eyes.'},
  {name:'Dragonfish', color:'#ff647d', note:'Some dragonfish can make red light, a color many deep-sea animals cannot see.'},
  {name:'Flapjack octopus', color:'#ffadbc', benthic:true, note:'Small fins and a web between its arms help it swim near the bottom. Its rosy rim is colored expedition lighting.'},
  {name:'Barreleye fish',color:'#8dfff0',note:'Its upward-looking eyes sit inside a transparent head shield and can rotate to face forward.'},
  {name:'Fangtooth',color:'#ffb28f',note:'This small fish has unusually large teeth for its size.'},
  {name:'Pacific viperfish',color:'#b2ceff',note:'Its long teeth interlock when the jaw closes. Light organs run along its body.'},
  {name:'Sea pig',color:'#ffa8dd',benthic:true,note:'This sea cucumber walks on tube feet and feeds on organic material in seabed sediment.'},
  {name:'Giant tubeworm',color:'#ff707f',benthic:true,note:'Bacteria inside the worm use chemicals from vent fluids to make food for the partnership.'},
  {name:'Bamboo coral',color:'#e4baff',benthic:true,note:'Its branching skeleton has alternating hard sections and flexible joints.'},
  {name:'Bigfin squid',color:'#a2daff',note:'The squid holds its unusually long arms and tentacles out at sharp angles below its broad fins.'},
  {name:'Basket star',color:'#ffcc8a',benthic:true,note:'It unfolds branching arms into the current to catch drifting food.'},
  {name:'Balloon worm',color:'#c2ffd2',note:'This midwater worm can use a mucus net to gather sinking particles.'},
  {name:'Rattail fish',color:'#acbcfd',note:'Its large head tapers to a long narrow tail. Many rattails live near the bottom.'}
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

// Silhouettes for the second set of species.
const extraForms=[
 'M-27 2L-17 -5Q-5 -13 9 -9Q24 -26 28 -1Q21 12 -8 7L-27 9Z M11 -9Q16 -16 23 -5 M17 -9L17 -2',
 'M-25 0L-17 -5Q3 -19 24 -8L10 0L25 4Q14 19 -8 11L-25 7Z M13 0L15 5L19 1',
 'M-33 4Q-15 -5 5 -6Q20 -17 28 -7L19 -1L29 4Q17 12 -1 4Z M20 -1L22 4L25 0',
 'M-22 0Q-19 -15 3 -13Q20 -12 22 1Q13 10 -19 8Z M-15 7L-17 16M-7 8L-8 16M1 8L1 16M9 7L12 15M18 5L21 13',
 'M-15 13L-14 -9M-4 15L-5 -17M8 15L8 -8M16 13L18 -13 M-19 -10Q-15 -20 -10 -10 M-11 -18Q-4 -29 2 -18 M4 -9Q8 -20 13 -9 M13 -14Q17 -24 22 -14',
 'M0 15L0 -20 M0 4Q-16 0 -22 -11 M-7 1L-10 -12 M0 0Q16 -2 22 -19 M12 -7L14 -20 M1 -6L-10 -18 M3 8L20 2',
 'M0 -20Q-11 -19 -19 -6L-10 -2Q-8 7 0 7Q9 7 10 -2L19 -6Q14 -19 0 -20Z M-6 4L-17 13L-15 30 M-2 7L-8 16L-6 33 M3 7L9 17L8 34 M7 4L17 14L15 31',
 'M0 1Q-4 -11 -14 -12L-22 -21 M-14 -12L-25 -12 M0 1L-13 5L-27 1 M-13 5L-23 12 M0 1Q9 -13 14 -12L22 -21 M14 -12L26 -10 M0 1L16 6L26 3 M16 6L23 14 M0 1Q0 10 11 17 M3 9L-7 18',
 'M-8 -13Q-25 -12 -22 2Q-18 16 -2 12Q17 9 15 -4Q12 -15 -8 -13Z M13 1Q26 8 32 0 M14 5Q25 13 34 9',
 'M-31 6Q-15 3 -4 -5Q7 -14 20 -9Q29 -7 26 1Q25 9 13 9Q1 10 -31 6Z M1 -8L-3 -14L8 -10'
];

const extraPaths=[];
function drawExtra(ctx,species,t){
  const index=species-10;
  const silhouette=extraPaths[index]??=new Path2D(extraForms[index]);
  if(!fauna[species].benthic)ctx.rotate(.07*Math.sin(t*2));
  ctx.fill(silhouette);ctx.stroke(silhouette);
  if([10,11,12,19].includes(species)){
    ctx.fillStyle='#ecffff';dot(ctx,species===10?20:19,-5,1.5);
  }
}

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
  if(species<forms.length)forms[species](ctx,t);else drawExtra(ctx,species,t);
}
