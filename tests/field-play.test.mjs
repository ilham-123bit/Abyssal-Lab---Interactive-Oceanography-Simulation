import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,model,bottom} from '../src/physics.mjs';
import {verticalFlow,initialStations} from '../src/instruments.mjs';
import {controlValue,handles,updateControl,nextSighting} from '../src/field-play.mjs';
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
 assert.equal(handles(0,s,bottom)[0].z,250);
 updateControl(s,'distance',1800);
 assert.equal(handles(2,s,bottom)[0].x,1800);
});
test('encounters can be missed and benthic animals are limited to seabed scenes',()=>{
 assert.equal(nextSighting(0,.8,.2),null);
 assert.equal(nextSighting(0,.2,.4),2);
 assert.notEqual(nextSighting(1,.2,.4),2);
});
