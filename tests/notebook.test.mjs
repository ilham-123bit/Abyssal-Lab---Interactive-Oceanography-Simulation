import test from 'node:test';
import assert from 'node:assert/strict';
import {load,persist,resetNotebook} from '../src/notebook.mjs';

function useStorage(t,storage){
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage});
 t.after(()=>{
  if(original)Object.defineProperty(globalThis,'localStorage',original);
  else delete globalThis.localStorage;
 });
}

test('reset clears saved runs, progress and preferences and preserves unrelated data',t=>{
 const entries=new Map([['unrelated','keep this']]);
 useStorage(t,{
  getItem:key=>entries.get(key)??null,
  setItem:(key,value)=>entries.set(key,value),
  removeItem:key=>entries.delete(key)
 });
 const saved={runs:[{id:1}],completed:[0],drafts:{1:'prediction'},lessons:{0:{stage:5,archived:true}},sightings:['Lanternfish'],narrator:true,metric:'lift'};
 assert.equal(persist(saved),true);
 assert.deepEqual(load(),saved);
 const fresh={runs:[],completed:[],drafts:{}};
 assert.deepEqual(resetNotebook(),fresh);
 assert.deepEqual(load(),fresh);
 assert.deepEqual([...entries],[['unrelated','keep this']]);
});

test('reset reports a storage deletion failure',t=>{
 useStorage(t,{removeItem(){throw new Error('storage unavailable')}});
 assert.equal(resetNotebook(),null);
});
