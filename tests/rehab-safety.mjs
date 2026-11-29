import test from 'node:test';
import assert from 'node:assert/strict';
import {validatePlan,rangeStatus} from '../src/rehab-safety.mjs';
const plan={min:115,max:160,reps:5};
test('clinician range includes boundaries and flags excursions',()=>{
 assert.equal(rangeStatus(115,plan),'within');
 assert.equal(rangeStatus(160,plan),'within');
 assert.equal(rangeStatus(114.9,plan),'outside');
 assert.equal(rangeStatus(160.1,plan),'outside');
});
test('missing pose or plan never reports a within-range result',()=>{
 for(const a of [null,undefined,NaN,Infinity])assert.equal(rangeStatus(a,plan),'unseen');
 assert.equal(rangeStatus(140,null),'unconfigured');
});
test('reject invalid clinician limits and rep targets',()=>{
 assert.ok(validatePlan(plan));
 for(const p of [{...plan,min:-1},{...plan,max:181},{...plan,min:155},{...plan,reps:0},{...plan,reps:1.5},{...plan,reps:101}])assert.equal(validatePlan(p),false);
});
