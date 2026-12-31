import assert from 'node:assert/strict';
import { fresh, tick, angle, calculateMechanicalDesign } from './process.mjs';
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


const rotary = calculateMechanicalDesign({
  mode: 'rotary', containerHeightMm: 115, topDiameterMm: 66,
  bottomDiameterMm: 66, tareMassG: 15, fillVolumeMl: 330,
  positions: 6, drivePulleyDiameterMm: 16, drivenPulleyDiameterMm: 40,
  centerDistanceMm: 100, stepsPerRev: 200, microsteps: 16
});
assert.equal(rotary.indexAngleDeg, 60);
assert.equal(rotary.pulsesRounded, 1333);
assert.ok(Math.abs(rotary.beltLengthMm - 289.4) < 0.2);
assert.ok(rotary.tableDiameterMm > 200);
assert.ok(rotary.motorTorqueDesignNm > 0);

const linear = calculateMechanicalDesign({
  mode: 'linear', containerHeightMm: 168, topDiameterMm: 66,
  bottomDiameterMm: 66, tareMassG: 24, fillVolumeMl: 500,
  containersOnLine: 6, beltMassKg: 1, beltSpeedMps: 0.1
});
assert.ok(linear.pulsesRounded > 0);
assert.ok(linear.motorRpm > 0);
assert.equal(linear.nozzleHeightMm, 183);
assert.ok(linear.motorTorqueDesignNm > 0);

const paperCup = calculateMechanicalDesign({
  mode: 'rotary', containerHeightMm: 90, topDiameterMm: 80,
  bottomDiameterMm: 55, tareMassG: 8, fillVolumeMl: 200,
  positions: 6
});
const ceramicCup = calculateMechanicalDesign({
  mode: 'rotary', containerHeightMm: 90, topDiameterMm: 80,
  bottomDiameterMm: 55, tareMassG: 150, fillVolumeMl: 150,
  positions: 6
});
assert.ok(paperCup.tableDiameterMm > 0);
assert.ok(ceramicCup.motorTorqueDesignNm > paperCup.motorTorqueDesignNm);
assert.ok(paperCup.warnings.some(w => w.includes('مخروطية')));
console.log('Mechanical sizing tests passed');

// Exercise the current browser entry point as well as the legacy process model.
await import('./ui-startup.test.mjs');
