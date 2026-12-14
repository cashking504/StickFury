/* Stick Fury training locomotion, walk-1.0.0.
 * Candidate awaiting visual approval. Preserve this file; use a new version for changes.
 * Combat and input controls do not own the gait state. */
const SF_WALK=(()=>{
 const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const version='walk-1.0.0';
 function gaitParams(run){const q=clamp(Number(run),0,1);return {stance:mix(.64,.46,q),span:mix(24,36,q),lift:mix(8,21,q)}}
 function runMix(speed){return ease((speed-125)/100)}
 function step(t,run){
  t=(t%1+1)%1;const {stance,span,lift}=gaitParams(run);let x,roll,clear=0;
  if(t<stance){const q=t/stance;x=span*(1-2*q);roll=-.085*(1-ease(q/.18))+.12*ease((q-.8)/.2)}
  else{const q=(t-stance)/(1-stance),q2=q*q,q3=q2*q,v=-2*span*(1-stance)/stance;x=(2*q3-3*q2+1)*(-span)+(q3-2*q2+q)*v+(-2*q3+3*q2)*span+(q3-q2)*v;clear=lift*Math.pow(Math.sin(PI*q),1.35);roll=mix(.12,-.085,ease(q))}
  const sole=Math.max(-6*Math.sin(roll)+2*Math.cos(roll),10*Math.sin(roll)+2*Math.cos(roll));
  return [x,-sole-clear,roll];
 }
 function gaitCadence(run){const p=gaitParams(run);return 2*PI*p.stance/(2*p.span)}
 function locomotionPose(phase,run){
  const a=step(phase/(2*PI),run),b=step(phase/(2*PI)+.5,run);a[0]+=2;b[0]-=2;
  const q=Number(run),swing=Math.cos(phase);let hy=mix(-70.8,-67,q);
  for(const [foot,hx] of [[a,4],[b,-3]])if(foot[1]>-5)hy=Math.max(hy,foot[1]-Math.sqrt(Math.max(0,71.8**2-(foot[0]-hx)**2)));
  return {hip:[0,hy+mix(.18,.6,q)*(1-Math.cos(phase*2))],lean:mix(.012,.11,q),footA:a.slice(0,2),footB:b.slice(0,2),rollA:a[2],rollB:b[2],handA:[6-swing*17,-77],handB:[-5+swing*17,-77]};
 }
 function targetSpeed(input){const m=clamp(input,-1,1),a=Math.abs(m);if(a<.13)return 0;return Math.sign(m)*(a>=.88?255:mix(24,118,(a-.13)/.75))}
 function advance(p,requested,dt,enemy,collision,minX=40,maxX=6000){
  const before=p.x;let dx=requested*dt;
  if(collision){const gap=enemy.x-before,side=Math.sign(gap)||p.f;if(dx*side>0)dx=side*Math.min(Math.abs(dx),Math.max(0,Math.abs(gap)-38))}
  p.x=clamp(before+dx,minX,maxX);const moved=p.x-before,actual=dt>0?Math.min(255,Math.abs(moved)/dt):0;
  p.v=Math.sign(moved)*actual;
  const moving=actual>1&&p.act!=='roll'&&!p.crouch;
  p.gaitBlend=mix(p.gaitBlend,moving?1:0,1-Math.exp(-dt*(moving?18:25)));
  if(!moving&&p.gaitBlend<.015)p.gaitBlend=0;
  if(moving)p.phase=(p.phase+Math.abs(moved)*gaitCadence(runMix(actual))*Math.sign(moved*p.f)+2*PI)%(2*PI);
  return moved;
 }
 function naturalArm(A,idle,phase,speed,front,blend,ik){
  const run=runMix(speed),leg=step(phase/(2*PI)+(front?0:.5),run),span=gaitParams(run).span;
  const stride=clamp(leg[0]/span,-1.15,1.15),upper=-stride*mix(.28,.51,run)+.015,lower=upper+mix(.23,.86,run)+Math.max(0,upper)*.13;
  const base=ik(A,idle,25,27,-1),u0=Math.atan2(base.k[0]-A[0],base.k[1]-A[1]),l0=Math.atan2(base.end[0]-base.k[0],base.end[1]-base.k[1]),delta=(x,y)=>Math.atan2(Math.sin(y-x),Math.cos(y-x)),u=u0+delta(u0,upper)*blend,l=l0+delta(l0,lower)*blend;
  const k=[A[0]+Math.sin(u)*25,A[1]+Math.cos(u)*25],end=[k[0]+Math.sin(l)*27,k[1]+Math.cos(l)*27];return {k,end}
 }
 return Object.freeze({version,gaitParams,runMix,step,gaitCadence,locomotionPose,targetSpeed,advance,naturalArm});
})();