import {CycleTracker} from './tracker.mjs';

// Reuses the existing geometry and rep state machine. Calibration supplies
// attainable endpoints rather than using warning boundaries as rep targets.
export class KneeSessionTracker extends CycleTracker {
 constructor(range){super('Knee bend',range);this.calibration='start';this.samples=[];this.lastVisible=null;this.bounds={min:range.end,max:range.start}}
 observe(value,time){
  if(!Number.isFinite(value)){
   this.samples=[];this.angle=null;
   // An isolated dropped frame should not erase an otherwise complete cycle.
   // Never carry endpoint dwell across an unseen interval.
   this.zone=null;this.since=0;
   if(this.lastVisible!==null&&time-this.lastVisible>350)this.resetSignal();
   return;
  }
  if(this.lastVisible!==null&&time-this.lastVisible>350){this.resetSignal();this.samples=[]}
  this.lastVisible=time;
  this.samples=this.samples.filter(s=>time-s.time<=600);this.samples.push({value,time});
  if(this.calibration){this.angle=value;this.min=this.min===null?Math.round(value):Math.min(this.min,Math.round(value));this.max=this.max===null?Math.round(value):Math.max(this.max,Math.round(value));return}
  if(value<this.bounds.min||value>this.bounds.max){this.resetSignal();this.angle=value;this.min=this.min===null?Math.round(value):Math.min(this.min,Math.round(value));this.max=this.max===null?Math.round(value):Math.max(this.max,Math.round(value));return}
  super.observe(value,time);
 }
 capture(){
  const values=this.samples.map(s=>s.value).sort((a,b)=>a-b);
  if(values.length<3||this.samples.at(-1).time-this.samples[0].time<300||Math.max(...values)-Math.min(...values)>8)throw Error('Hold your knee steady and visible for a moment, then try again.');
  const angle=values[Math.floor(values.length/2)];
  if(angle<this.bounds.min||angle>this.bounds.max)throw Error('Position is outside the configured warning limits. Do not force the movement.');
  if(this.calibration==='start'){this.startAngle=angle;this.calibration='bend';this.samples=[];return}
  if(this.calibration!=='bend')return;
  const span=this.startAngle-angle;
  if(span<20)throw Error('The camera needs at least 20° of visible movement for this demo. Check the side view; do not exceed prescribed limits.');
  const margin=Math.min(5,span*.15);
  this.range={start:this.startAngle-margin,end:angle+margin};this.tolerance=0;
  this.calibration=null;this.samples=[];this.resetSignal();
 }
}
