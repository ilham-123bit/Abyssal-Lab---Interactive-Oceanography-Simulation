import test from 'node:test';import assert from 'node:assert/strict';
import {model,defaults,bottom,interfaceDepth,halfWidth} from '../src/physics.mjs';
const calc=over=>model({...defaults,...over}), m=calc({});
test('two equal layers recover the analytical speed',()=>assert.ok(Math.abs(calc({upper:200}).c-Math.sqrt(m.gp*100))<1e-12));
test('density scaling and symmetry',()=>{assert.equal(calc({contrast:4*defaults.contrast}).c,2*m.c);assert.equal(calc({upper:310}).c,m.c)});
test('ridge derivative and zero tide',()=>{const x=halfWidth/Math.sqrt(2);assert.ok(Math.abs(defaults.tide*(bottom(x+.01,80)-bottom(x-.01,80))/.02-m.lift)<1e-8);assert.equal(calc({tide:0}).lift,0)});
test('pulse reaches the receiver at predicted arrival',()=>{assert.equal(interfaceDepth(defaults.distance,m.arrival,defaults,m,2),defaults.upper+defaults.amplitude);assert.ok(calc({amplitude:9}).arrival<m.arrival);assert.ok(m.width>0)});
test('doubling shear quarters Ri',()=>assert.equal(calc({shear:.7}).ri,m.ri/4));
