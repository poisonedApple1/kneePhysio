import test from 'node:test';
import assert from 'node:assert/strict';
import {KneeSessionTracker} from '../src/knee-session.mjs';
import {knee} from '../src/tracker.mjs';
import {Workout} from '../src/workout.mjs';

function setup(step=40){
 const tracker=new KneeSessionTracker({start:180,end:60});let time=0;
 const frame=angle=>{
  time+=step;
  if(angle===null){tracker.observe(null,time);return}
  // Camera-landmark geometry -> existing angle detector -> session counter.
  const points=[];const rad=angle*Math.PI/180;
  points[23]={x:.2,y:.5,visibility:.99};points[25]={x:.5,y:.5,visibility:.99};
  points[27]={x:.5-.25*Math.cos(rad),y:.5+.25*Math.sin(rad),visibility:.99};
  tracker.observe(knee(points,'left',600,600).angle,time);
 };
 const hold=(angle,duration=650)=>{for(let i=0;i<Math.ceil(duration/step);i++)frame(angle)};
 const calibrate=()=>{hold(143);tracker.capture();hold(103);tracker.capture()};
 return {tracker,frame,hold,calibrate};
}
test('calibrated landmark sequence completes five reps and the workout',()=>{
 const {tracker,hold,calibrate}=setup();
 const workout=new Workout({reps:5,countdown:0});workout.positioned(true,0);workout.positioned(true,1000);workout.tick(1000);
 hold(143);hold(103);hold(143);assert.equal(tracker.reps,0,'setup movements never count');
 calibrate();assert.equal(tracker.calibration,null);
 hold(143);assert.equal(tracker.reps,0,'initial return after setup is not a rep');
 for(let i=1;i<=5;i++){hold(104);hold(142);assert.equal(tracker.reps,i);workout.completeSet(tracker.reps,i*2000)}
 assert.equal(workout.state,'complete');assert.equal(workout.total,5);
});
test('one dropped frame preserves a cycle; sustained loss requires a fresh start',()=>{
 const {tracker,hold,frame,calibrate}=setup();calibrate();hold(143);hold(103);
 frame(null);hold(143);assert.equal(tracker.reps,1);
 hold(103);hold(null,500);hold(143);assert.equal(tracker.reps,1);
 hold(103);hold(143);assert.equal(tracker.reps,2);
});
test('partial movements, stationary noise, and out-of-bounds cycles are rejected',()=>{
 const {tracker,hold,calibrate}=setup();calibrate();hold(143);
 for(let i=0;i<5;i++){hold(122);hold(142);hold(143)}assert.equal(tracker.reps,0);
 hold(103);hold(55);hold(143);assert.equal(tracker.reps,0);
 hold(103);hold(143);assert.equal(tracker.reps,1);
});
test('calibration rejects invisible, unstable, reversed and too-small movements',()=>{
 const {tracker,hold,frame}=setup();assert.throws(()=>tracker.capture());
 for(let i=0;i<20;i++)frame(i%2?140:160);assert.throws(()=>tracker.capture());
 hold(140);tracker.capture();hold(145);assert.throws(()=>tracker.capture());
 hold(130);assert.throws(()=>tracker.capture());
 hold(null);assert.throws(()=>tracker.capture());
 hold(105);tracker.capture();assert.equal(tracker.calibration,null);
});
test('low frame rate still counts deliberate full cycles',()=>{
 const {tracker,hold,calibrate}=setup(200);calibrate();hold(143);hold(103);hold(143);
 assert.equal(tracker.reps,1);
});
