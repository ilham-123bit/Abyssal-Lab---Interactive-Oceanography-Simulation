import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,halfWidth,model} from '../src/physics.mjs';
import {initialStations,verticalFlow,pairedProbes,trace,profileAt,sampleEvidence,readyEvidence} from '../src/instruments.mjs';
const p=defaults, s=initialStations(), m=model(p);
test('ridge meter reads opposite signs and reaches the analytical maximum',()=>{
 const peak=-halfWidth/Math.SQRT2;
 assert.ok(Math.abs(verticalFlow(peak,p)-m.lift)<1e-12);
 assert.equal(verticalFlow(-peak,p),-verticalFlow(peak,p));
 const up={x:peak,w:verticalFlow(peak,p)},down={x:-peak,w:verticalFlow(-peak,p)};
 assert.equal(readyEvidence(0,[up],p),false);
 assert.equal(readyEvidence(0,[up,down],p),true);
});
test('two probes require arrival at B and recover theory to sampling precision',()=>{
 const pair=pairedProbes(s.a,s.b,p);
 assert.equal(sampleEvidence(1,p,s,pair.second-1,null,'c'),null);
 const result=sampleEvidence(1,p,s,pair.second+1,null,'c');
 assert.ok(Math.abs(result.speed-m.c)<.002);
});
test('receiver rejects early and incorrect picks, trace peaks at model arrival',()=>{
 const peak=trace(p).reduce((a,b)=>a.displacement>b.displacement?a:b);
 assert.ok(Math.abs(peak.time-m.arrival)<=5);
 assert.equal(sampleEvidence(2,p,s,m.arrival-1,peak.time,'arrival'),null);
 assert.equal(sampleEvidence(2,p,s,m.arrival+100,peak.time-100,'arrival'),null);
 assert.equal(sampleEvidence(2,p,s,m.arrival+100,peak.time,'arrival').time,peak.time);
});
test('shear profiler distinguishes in-layer and outside samples',()=>{
 assert.equal(profileAt(p.upper,p).ri,m.ri);
 assert.equal(profileAt(p.upper+20,p).ri,null);
 assert.equal(readyEvidence(3,[profileAt(p.upper,p),profileAt(p.upper+20,p)],p),true);
});
