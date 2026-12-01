import {fauna} from './wildlife-art.mjs?v=field-discovery';

export const features=[
 {name:'Hydrothermal vent',color:'#ffba87',note:'Seawater heated inside the crust rises through cracks. Minerals can build chimneys around the hot flow.'},
 {name:'Cold seep',color:'#8af1c6',note:'Methane-rich fluids seep out of the seabed. Microbes can use chemicals from the seep for energy.'},
 {name:'Brine pool',color:'#86ceff',note:'Extra-salty water is dense enough to collect in a hollow on the seafloor.'},
 {name:'Submarine canyon',color:'#afa7ff',note:'Steep valleys cut into the continental margin can channel sediment toward deeper water.'},
 {name:'Seamount',color:'#a9f4e7',note:'This underwater mountain rises from the seabed without reaching the surface.'},
 {name:'Abyssal plain',color:'#c3b3ff',note:'Fine sediment blankets large, nearly flat stretches of the deep seafloor.'},
 {name:'Manganese nodule field',color:'#ffc997',note:'Metal-rich minerals can slowly accumulate in layers around small objects on the seabed.'},
 {name:'Whale fall',color:'#f5ddaf',note:'A whale carcass that reaches the seabed can feed scavengers and support communities around its bones.'},
 {name:'Marine snow',color:'#e0f7ff',benthic:false,note:'Bits of organic material drift down from above, carrying food to life in the deep ocean.'},
 {name:'Pillow lava',color:'#ffad9a',note:'Underwater eruptions can leave rounded lobes when the outer surface of fresh lava cools quickly.'}
].map(feature=>({benthic:true,...feature,feature:true}));
export const discoveries=[...fauna,...features];
export const discoveryGap=5000;
export const discoveryLifetime=8500;

// Each mission has four animals and two features; every item is reachable.
const habitats=[
 [0,2,9,19,0,9],
 [1,4,10,18,2,8],
 [3,5,7,16,3,4],
 [6,8,11,12,1,7],
 [13,14,15,17,5,6]
].map(items=>items.map((index,position)=>position<4?index:index+fauna.length));

export function nextDiscovery(mission,sightings,previous,pick=Math.random()){
 const pool=habitats[mission].filter(index=>index!==previous);
 const undiscovered=pool.filter(index=>!sightings.includes(discoveries[index].name));
 const available=undiscovered.length?undiscovered:pool;
 return available[Math.floor(pick*available.length)];
}

export function discoveryProgress(sightings=[]){
 return [fauna,features].map(items=>({
  found:items.filter(item=>sightings.includes(item.name)).length,
  total:items.length
 }));
}

export function progressLabel(sightings){
 const [a,f]=discoveryProgress(sightings);
 return `${a.found}/${a.total} animals discovered · ${f.found}/${f.total} features discovered`;
}

const featureForms=[
 'M-22 9L-18 -11L-11 -11L-8 9M-5 9L-3 -20L5 -20L8 9M9 9L13 -7L20 -7L23 9M0 -23Q-8 -29 2 -36',
 'M-23 10Q0 3 23 10M-14 5Q-18 -3 -12 -6M0 5Q6 -3 0 -13M12 5Q9 0 17 -7',
 'M-25 4Q-14 -9 0 -7Q18 -9 25 4Q14 15 0 15Q-18 14 -25 4Z M-15 4Q0 -3 16 5',
 'M-27 -12L-15 2L-9 13L10 13L16 2L26 -12M-24 -7L-12 6M23 -7L12 6',
 'M-28 11L-13 4L-4 -14L6 -14L14 2L27 11Z M-11 5L11 5',
 'M-27 -1L-12 0L10 -1L27 0M-26 7L-13 8L12 7L26 8M-20 13L20 13',
 'M-24 5Q-23 -2 -14 -1Q-8 0 -11 7Q-20 11 -24 5Z M-7 1Q-8 -8 2 -9Q12 -6 8 2Z M10 7Q10 0 22 0Q28 4 23 10Z',
 'M-26 4Q-4 -3 24 4M-16 1Q-15 18 -8 11M-7-1Q-3 16 2 10M3 0Q8 16 11 8M13 1Q18 14 21 6',
 'M-15 -12a2 2 0 1 0 0 4a2 2 0 1 0 0 -4M0 -4a3 3 0 1 0 0 6a3 3 0 1 0 0 -6M16 -14a2 2 0 1 0 0 4a2 2 0 1 0 0 -4M-15 13a2 2 0 1 0 0 4a2 2 0 1 0 0 -4M13 11a2 2 0 1 0 0 4a2 2 0 1 0 0 -4',
 'M-27 9Q-25 -6 -11 -2Q-6 -1 -3 9ZM-9 9Q-8 -11 8 -10Q20 -10 21 9ZM10 9Q15 -2 23 1Q29 4 29 9Z'
];
const forms=[];
export function drawFeature(ctx,index,time){
 const feature=features[index];
 const shape=forms[index]??=new Path2D(featureForms[index]);
 ctx.lineWidth=1.65;ctx.strokeStyle=feature.color;ctx.fillStyle=feature.color+'35';
 ctx.shadowColor=feature.color;ctx.shadowBlur=10+Math.sin(time*2)*3;
 ctx.fill(shape);ctx.stroke(shape);
}
