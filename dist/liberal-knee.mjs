import {knee} from './tracker.mjs';

// Demo-only fallback: retain a single leg/reference throughout the session.
// A missing hip can use a cached thigh direction; a missing ankle can use heel.
// Proxy angles must never be presented as validated knee range measurements.
export class PartialKneePose {
 constructor(side){this.side=side;this.reference=null;this.lastTime=null;this.source=null;this.dimensions=null}
 observe(points,width,height,time){
  if(!Number.isFinite(width)||!Number.isFinite(height)||width<32||height<32)return null;
  const visible=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1&&p.visibility>=.25;
  const px=p=>({x:p.x*width,y:p.y*height});
  let offset=this.side==='right'?1:0;
  // Choose the visible leg once, never alternate legs mid-cycle.
  if(!this.locked){if(!visible(points?.[25+offset])&&!visible(points?.[25+1-offset]))return null;if(!visible(points?.[25+offset]))offset=1-offset;this.side=offset?'right':'left';this.locked=true}
  const hip=points?.[23+offset],joint=points?.[25+offset];
  const ankle=points?.[27+offset],heel=points?.[29+offset];
  if(!visible(joint)||(!visible(ankle)&&!visible(heel)))return null;
  const b=px(joint),c=px(visible(ankle)?ankle:heel);
  let a;
  const dimensions=width+':'+height;
  if(this.dimensions!==dimensions||this.lastTime!==null&&time-this.lastTime>1200)this.reference=null;
  this.dimensions=dimensions;
  const source=visible(hip)?(visible(ankle)?'joints':'heel'):'shin';
  if(visible(hip)){a=px(hip);this.reference={x:a.x-b.x,y:a.y-b.y}}
  else{this.reference??={x:(c.x>=b.x?-1:1)*width*.2,y:0};a={x:b.x+this.reference.x,y:b.y+this.reference.y}}
  const ux=a.x-b.x,uy=a.y-b.y,vx=c.x-b.x,vy=c.y-b.y;
  if(Math.min(Math.hypot(ux,uy),Math.hypot(vx,vy))<Math.min(width,height)*.025)return null;
  const angle=Math.atan2(Math.abs(ux*vy-uy*vx),ux*vx+uy*vy)*180/Math.PI;
  const strict=source==='joints'&&[hip,joint,ankle].every(p=>p.visibility>=.45);
  const reset=this.source!==null&&this.source!==source&&Math.abs(angle-this.lastAngle)>20;
  this.source=source;this.lastTime=time;this.lastAngle=angle;
  const original=strict?knee(points,this.side,width,height,'Knee bend'):null;
  return {...(original||{angle,pixels:[a,b,c],secondary:null}),estimated:!strict,reset,source};
 }
}

// An intentionally forgiving DEMO motion counter, not clinical form assessment.
// Count a visible excursion and return, without fixed angle endpoints or holds.
export class LiberalKneeTracker {
 constructor(range){this.range=range;this.tolerance=0;this.reps=0;this.min=null;this.max=null;this.liberal=true;this.calibration=null;this.resetSignal()}
 resetSignal(){this.angle=null;this.phase='waiting';this.last=null;this.baseline=null;this.peak=0;this.direction=0;this.cycleStart=null}
 observe(value,time){
  if(!Number.isFinite(value)){this.angle=null;if(this.last!==null&&time-this.last>1200)this.resetSignal();return}
  if(this.last!==null&&(time<=this.last||time-this.last>1200))this.resetSignal();
  const prior=this.angle;
  this.angle=prior===null?value:prior+(value-prior)*(1-Math.exp(-(time-this.last)/70));
  this.last=time;this.min=this.min===null?Math.round(value):Math.min(this.min,Math.round(value));this.max=this.max===null?Math.round(value):Math.max(this.max,Math.round(value));
  if(this.baseline===null){this.baseline=this.angle;this.phase='extended';this.cycleStart=time;return}
  const delta=this.angle-this.baseline;
  if(this.phase==='extended'){
   if(this.direction&&delta*this.direction<0){this.baseline=this.angle;return}
   if((this.direction?delta*this.direction:Math.abs(delta))>=12){this.direction||=Math.sign(delta);this.peak=Math.abs(delta);this.phase='bent'}
   return;
  }
  const excursion=delta*this.direction;this.peak=Math.max(this.peak,excursion);
  if(excursion<=Math.max(4,this.peak*.4)&&time-this.cycleStart>=500){
   this.reps++;this.phase='extended';this.baseline=this.angle;this.peak=0;this.cycleStart=time;
  }
 }
}
