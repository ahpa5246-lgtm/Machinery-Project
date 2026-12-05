import assert from 'node:assert/strict';
import { fresh, tick, angle } from './process.mjs';
const all=Array(6).fill(true);
function run(present=all,tank=5000,target=500,rate=50){
 const s=fresh(tank);
 for(let i=0;i<100000&&!s.done&&!s.fault;i++)tick(s,.05,present,target,rate);
 assert.ok(s.done||s.fault,'process must terminate');
 assert.ok(Math.abs(tank-s.tank-s.vol.reduce((a,b)=>a+b,0))<1e-5,'water conserved');
 return s;
}
let s=run();assert.equal(s.capped.filter(Boolean).length,6);assert.equal(Math.round(s.tank),2000);
s=run([true,false,true,true,true,true]);assert.equal(s.capped.filter(Boolean).length,5);assert.equal(s.vol[1],0);
s=run(all,100);assert.ok(s.fault);assert.equal(s.tank,0);assert.equal(Math.round(s.vol[0]),100);assert.equal(s.flow,0);
s=run(all,5000,250,20);assert.equal(s.capped.filter(Boolean).length,6);assert.equal(Math.round(s.tank),3500);
s=fresh();s.phase='index';s.elapsed=.6;assert.ok(Math.abs(angle(s)-Math.PI/6)<1e-9);
console.log('All process tests passed');
