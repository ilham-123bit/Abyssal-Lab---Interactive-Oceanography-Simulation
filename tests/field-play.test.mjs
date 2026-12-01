import {discoveries,nextDiscovery,discoveryProgress,discoveryGap,discoveryLifetime} from '../src/discoveries.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,model} from '../src/physics.mjs';
import {verticalFlow,initialStations} from '../src/instruments.mjs';
import {controlValue,handles,updateControl,spawnWildlife,wildlifePosition,seedFish} from '../src/field-play.mjs';
const session=()=>({stage:2,inputs:{...defaults},stations:initialStations(),direction:1,rate:1});
test('reversing the selected current changes the sign at a fixed meter',()=>{
 const s=session(),x=s.stations.meter,up=verticalFlow(x,s.inputs);
 assert.equal(updateControl(s,'direction',-1),true);
 assert.equal(verticalFlow(x,{...s.inputs,tide:s.direction*s.inputs.tide}),-up);
 assert.ok(model(s.inputs).lift>0);
});
test('layer speeds alter shear independently',()=>{
 const s=session(),upper=controlValue(s,'slow'),ri=model(s.inputs).ri;
 updateControl(s,'fast',.85);
 assert.equal(controlValue(s,'slow'),upper);
 assert.ok(model(s.inputs).ri<ri);
});
test('seabed and receiver drag handles follow the physical inputs',()=>{
 const s=session();updateControl(s,'ridge',150);
 assert.equal(handles(0,s)[0].z,250);
 updateControl(s,'distance',1800);
 assert.equal(handles(2,s)[0].x,1800);
});
test('all 30 discoveries are reachable and unseen local entries are prioritised',()=>{
 const observed=new Set();
 for(let mission=0;mission<5;mission++){
  const collected=[];
  let previous;
  for(let n=0;n<6;n++){
   const index=nextDiscovery(mission,collected,previous,.5);
   assert.notEqual(index,previous);
   const name=discoveries[index].name;
   assert.ok(!collected.includes(name));
   collected.push(name);
   observed.add(name);
   previous=index;
  }
 }
 assert.equal(observed.size,30);
 assert.deepEqual(discoveryProgress([...observed,'Lanternfish','unknown']),[
  {found:20,total:20},{found:10,total:10}
 ]);
 assert.equal(discoveryGap,5000);
 assert.ok(discoveryLifetime>0);
});

test('sequential encounters move to a different part of the window',()=>{
 const first=spawnWildlife(1,null,0,80,()=>.4);
 const next=spawnWildlife(1,first.x,0,80,()=>.4);
 assert.ok(Math.abs(first.x-next.x)>.15);
 assert.notDeepEqual(wildlifePosition(first,0),wildlifePosition(first,2.1));
});
test('the brittle star stays on the ridge surface while schools span several depths',()=>{
 const star=spawnWildlife(2,null,0,80,()=>.5);
 assert.deepEqual(wildlifePosition(star,0),wildlifePosition(star,3));
 const sequence=[.18,.23,.3,.91,.28,.32,.18,.63,.72,.18,.38,.62,.18,.45,.53,.8,.18,.64,.18,.75,.14,.14,.82,.13];
 const schools=seedFish(()=>sequence.shift());
 assert.ok(new Set(schools.map(s=>s.y)).size>=3);
 assert.ok(new Set(schools.map(s=>s.direction)).size>1);
});
