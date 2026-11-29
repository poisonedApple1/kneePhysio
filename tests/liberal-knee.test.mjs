import test from 'node:test';
import assert from 'node:assert/strict';
import {PartialKneePose,LiberalKneeTracker} from '../src/liberal-knee.mjs';

function landmarks(angle,{hip=true,ankle=true,confidence=.9,shift=0}={}){
 const rad=angle*Math.PI/180,points=[];
 points[23]={x:.2+shift,y:.5,visibility:hip?confidence:0};
 points[25]={x:.5+shift,y:.5,visibility:confidence};
 const foot={x:.5-.25*Math.cos(rad)+shift,y:.5+.25*Math.sin(rad),visibility:confidence};
 points[27]={...foot,visibility:ankle?confidence:0};points[29]=foot;
 return points;
}
function run(options={}){
 const pose=new PartialKneePose('left'),tracker=new LiberalKneeTracker({start:180,end:60});let time=0;
 const frame=angle=>{time+=50;const obs=angle===null?null:pose.observe(landmarks(angle,options),600,600,time);if(obs?.reset)tracker.resetSignal();tracker.observe(obs?.angle,time);return obs};
 const move=(from,to)=>{for(let i=0;i<=20;i++)frame(from+(to-from)*i/20)};
 return {tracker,frame,move};
}
for(const options of [{},{hip:false},{ankle:false},{confidence:.3}]){
 test('continuous bend-return counts without capture or endpoint holds: '+JSON.stringify(options),()=>{
  const {tracker,move}=run(options);
  for(let i=1;i<=5;i++){move(145,105);move(105,145);assert.equal(tracker.reps,i)}
 });
}
test('small jitter and whole-body translation do not count',()=>{
 const pose=new PartialKneePose('left'),tracker=new LiberalKneeTracker({start:180,end:60});
 for(let i=0;i<200;i++){const obs=pose.observe(landmarks(140+(i%3)-1,{hip:false,shift:(i%10)*.004}),600,600,i*50);tracker.observe(obs?.angle,i*50)}
 assert.equal(tracker.reps,0);
});
test('short occlusion preserves motion; long absence resets the unfinished rep',()=>{
 const {tracker,move,frame}=run({hip:false});move(145,105);
 for(let i=0;i<10;i++)frame(null);move(105,145);assert.equal(tracker.reps,1);
 move(145,105);for(let i=0;i<30;i++)frame(null);move(105,145);assert.equal(tracker.reps,1);
});
test('partial pose is explicitly marked and cannot track with no lower-leg landmarks',()=>{
 const pose=new PartialKneePose('left');assert.equal(pose.observe(landmarks(130,{hip:false}),600,600,0).estimated,true);
 assert.equal(pose.observe(landmarks(130),600,600,50).estimated,false);
 assert.equal(pose.observe([],600,600,100),null);
 const points=landmarks(130);points[27].visibility=0;points[29].visibility=0;
 assert.equal(pose.observe(points,600,600,150),null);
 assert.equal(pose.observe(landmarks(130),0,600,200),null);
});
test('counter handles a first movement in either direction without double counting return',()=>{
 const tracker=new LiberalKneeTracker({start:180,end:60});let time=0;
 for(let rep=1;rep<=3;rep++){
  for(let i=0;i<=30;i++)tracker.observe(95+i*1.5,time+=40);
  for(let i=0;i<=30;i++)tracker.observe(140-i*1.5,time+=40);
  assert.equal(tracker.reps,rep);
 }
});
