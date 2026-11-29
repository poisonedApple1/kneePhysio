import test from 'node:test';
import assert from 'node:assert/strict';
import {CycleTracker} from '../src/tracker.mjs';
import {kneeCountingRange,rangeStatus} from '../src/rehab-safety.mjs';

function signal(tracker){
 let time=0;
 return angle=>{for(let i=0;i<30;i++)tracker.observe(angle,time+=33)};
}
for(const exercise of ['Knee bend','Standing hamstring curl']){
 test(`${exercise}: complete cycles inside warning boundaries count once each`,()=>{
  const plan={min:115,max:160,reps:5};
  const old=new CycleTracker(exercise,{start:160,end:115});
  const fixed=new CycleTracker(exercise,kneeCountingRange(160,115));
  for(const tracker of [old,fixed]){
   const hold=signal(tracker);hold(158);
   for(let i=0;i<3;i++){hold(117);hold(158)}
  }
  assert.equal(old.reps,0,'reproduces exact-boundary integration failure');
  assert.equal(fixed.reps,3);
  for(const angle of [117,158])assert.equal(rangeStatus(angle,plan),'within');
  assert.equal(rangeStatus(114,plan),'outside','counting margin never widens safety limits');
 });
 test(`${exercise}: stationary noise, partial reps and interrupted cycles do not count`,()=>{
  const tracker=new CycleTracker(exercise,kneeCountingRange(160,115));
  const hold=signal(tracker);
  hold(158);hold(140);hold(158);assert.equal(tracker.reps,0);
  for(let i=0;i<5;i++){hold(157.5);hold(158.5)}
  assert.equal(tracker.reps,0);
  hold(117);hold(null);hold(158);assert.equal(tracker.reps,0);
  hold(117);hold(158);assert.equal(tracker.reps,1);
 });
}
test('narrow ranges retain distinct endpoint zones and count exact endpoints',()=>{
 const tracker=new CycleTracker('Knee bend',kneeCountingRange(150,140));
 const hold=signal(tracker);hold(150);hold(140);hold(150);
 assert.equal(tracker.reps,1);
 hold(145);hold(150);assert.equal(tracker.reps,1);
});
test('invalid margins cannot create overlapping zones',()=>{
 for(const tolerance of [-1,NaN,Infinity,6])assert.throws(()=>new CycleTracker('Knee bend',{start:150,end:130,tolerance}));
});
