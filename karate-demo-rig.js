// Existing campaign pose/contact and approved painted walking rendering (read-only).
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const HERO_SCALE=1.40;let clock=0;const heroSprint={on:false,skid:false,t:0};
const SF_RIG=(()=>{
 const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const cam=0,enemy={impactAge:0};
 function track(frames,t){for(let i=1;i<frames.length;i++)if(t<=frames[i][0]){const a=frames[i-1],b=frames[i],q=ease((t-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],q))}return frames.at(-1).slice(1)}
function ik(a,b,L1,L2,sign){const dx=b[0]-a[0],dy=b[1]-a[1],raw=Math.hypot(dx,dy)||.001,d=clamp(raw,Math.abs(L1-L2)+.01,L1+L2-.01),ux=dx/raw,uy=dy/raw,along=(L1*L1-L2*L2+d*d)/(2*d),bend=Math.sqrt(Math.max(0,L1*L1-along*along));return {k:[a[0]+ux*along+uy*bend*sign,a[1]+uy*along-ux*bend*sign],end:[a[0]+ux*d,a[1]+uy*d]}}
// Continuous original locomotion and attack choreography.
// Original fighting-game choreography: planted support foot, torso-led
// strikes, separate preparation/contact/follow-through/recovery.
// Distance-driven gait: stance-foot displacement cancels root motion.
 const {gaitParams,runMix,step,gaitCadence,locomotionPose}=SF_WALK;
const strikeTracks=[
 [[0,23,-111,0,0,0],[.18,15,-111,-3,1,-.08],[.39,57,-112,7,-1,.19],[.56,55,-112,7,-1,.17],[1,23,-111,0,0,0]],
 [[0,23,-111,0,0,0],[.23,-6,-100,-8,3,-.17],[.47,63,-109,12,0,.29],[.65,60,-108,11,0,.25],[1,23,-111,0,0,0]],
 [[0,23,-111,0,0,0],[.25,4,-123,-7,2,-.18],[.48,46,-120,10,-1,.35],[.65,37,-114,8,0,.25],[1,23,-111,0,0,0]]
];
// Original karate-inspired animation tracks. Angles are measured from
// vertical; thigh and shin lengths remain constant during every kick.
// Each track contains hip position, thigh angle, knee flex, body lean,
// hip turn and boot angle. Chamber -> extension -> rechamber -> stance.
// Distinct side-view silhouettes: rising front snap, horizontal side thrust,
// and high sweeping roundhouse. The foot stays connected to fixed-length bones.
// [time, pelvis x, pelvis y, thigh, knee flex, torso lean, hip turn, boot roll]
const kickNames=['FRONT KICK','SIDE KICK','ROUNDHOUSE'];
const kickContact=[.44,.49,.52];
const karateTracks=[
 [[0,-2,-67,.61,.55,.075,0,0],[.12,-7,-68,.68,.9,.025,.03,.02],[.28,-12,-68,1.88,2.35,-.07,.12,-.18],[.37,-10,-68,1.79,1.30,-.12,.15,-.22],[.44,-7,-68,1.50,.10,-.13,.15,-.50],[.53,-7,-68,1.52,.13,-.13,.12,-.48],[.66,-11,-68,1.83,2.27,-.08,.10,-.18],[.84,-6,-67,.88,1.12,.015,.03,0],[1,-2,-67,.61,.55,.075,0,0]],
 [[0,-2,-67,.61,.55,.075,0,0],[.15,-8,-69,.85,1.04,-.06,.18,-.06],[.32,-15,-68,1.63,2.42,-.24,.50,-.27],[.41,-14,-68,1.64,1.46,-.32,.65,-.20],[.49,-9,-69,1.65,.08,-.53,.75,-.12],[.62,-9,-69,1.65,.12,-.48,.68,-.12],[.75,-14,-68,1.65,2.29,-.25,.43,-.26],[.89,-6,-67,.80,1.12,-.03,.12,-.06],[1,-2,-67,.61,.55,.075,0,0]],
 [[0,-2,-67,.61,.55,.075,0,0],[.16,-9,-69,.62,1.09,-.08,-.34,-.08],[.31,-12,-68,1.68,2.42,-.14,.36,-.17],[.43,-11,-68,2.13,1.47,-.24,.77,-.20],[.52,-7,-68,2.32,.16,-.31,1.0,-.70],[.60,-7,-68,2.11,.18,-.30,.82,-.40],[.73,-11,-67,1.60,2.11,-.15,.42,-.20],[.88,-6,-67,.81,1.03,.01,.11,-.07],[1,-2,-67,.61,.55,.075,0,0]]
];
function karatePose(t,style,low=0,air=false){
 t=clamp(t,0,1);const v=track(karateTracks[style%3],t),q=ease(low),strike=Math.sin(PI*t),hip=[v[0]-3*q,v[1]+19*q],A=[hip[0]+4,hip[1]],thigh=v[2]-.58*q*strike,flex=v[3],shin=thigh-flex;
 let knee=[A[0]+35*Math.sin(thigh),A[1]+35*Math.cos(thigh)],end=[knee[0]+37*Math.sin(shin),knee[1]+37*Math.cos(shin)];
 const footRoll=v[6],sole=Math.max(-6*Math.sin(footRoll)+2*Math.cos(footRoll),10*Math.sin(footRoll)+2*Math.cos(footRoll));
 // Blend the exact normal stance into the first and final kick poses.
 const active=ease(Math.min(t/.13,(1-t)/.16,1)),ready=ik(A,[23,-2],35,37,1);
 if(active<1){const ang=(P,Q)=>Math.atan2(Q[0]-P[0],Q[1]-P[1]),u=ang(A,ready.k),l=ang(ready.k,ready.end),delta=(x,y)=>Math.atan2(Math.sin(y-x),Math.cos(y-x)),ua=u+delta(u,thigh)*active,la=l+delta(l,shin)*active;knee=[A[0]+35*Math.sin(ua),A[1]+35*Math.cos(ua)];end=[knee[0]+37*Math.sin(la),knee[1]+37*Math.cos(la)]}
 if(!air&&end[1]>-sole){const fixed=ik(A,[end[0],-sole],35,37,1);knee=fixed.k;end=fixed.end}
 const support=[-23,air?-17:-2],lean=v[4],sh=[hip[0]+Math.sin(lean)*36,hip[1]-Math.cos(lean)*36];
 // Counterbalance the torso without flailing the hands.
 const handA=[mix(23,sh[0]+18,active),mix(-111,sh[1]-7,active)],handB=[mix(8,sh[0]-5-(style===1?7:3)*strike,active),mix(-103,sh[1]+12,active)];
 return {hip,footA:end,footB:support,kickJoint:{k:knee,end},rollA:footRoll*active,rollB:0,lean,turn:v[5],handA,handB};
}
// A complete jump cycle, rather than a fixed tucked-leg silhouette.
function jumpPose(t,travel=0){
 const v=track([[0,0,-69,17,-3,-17,-4,.04,20,-109,4,-103],[.14,0,-69,13,-5,-19,-7,.05,20,-112,2,-105],[.42,0,-66,18,-12,-17,-8,.075,25,-112,4,-105],[.63,0,-67,19,-10,-16,-7,.055,23,-110,5,-104],[.88,0,-69,16,-4,-16,-4,.025,21,-108,6,-102],[1,0,-69,20,-2,-20,-2,.035,23,-111,8,-103]],clamp(t,0,1));
 return {hip:[v[0],v[1]],footA:[v[2]+travel*7,v[3]],footB:[v[4]+travel*4,v[5]],lean:v[6]+travel*.05,handA:[v[7],v[8]],handB:[v[9],v[10]],rollA:0,rollB:0,turn:0}
}
// Full extension is relative to the moving shoulder, not a fixed screen
// coordinate. The same target is used for drawing and contact.
function punchHands(a,t,combo,upper=false){
 const rear=!upper&&combo===1,sh=[a.hip[0]+Math.sin(a.lean)*36,a.hip[1]-Math.cos(a.lean)*36],tr=a.turn||0;
 const origin=rear?[sh[0]-4-tr*9,sh[1]+tr*3]:[sh[0]+5+tr*9,sh[1]-tr*3];
 const v=track(upper?[[0,16,-8],[.22,7,26],[.34,29,15],[.43,43,-7],[.53,35,-36],[.64,20,-47],[.77,17,-29],[1,16,-8]]:combo===2?[[0,16,-8],[.20,-9,-1],[.47,43,-8],[.59,42,-7],[1,16,-8]]:[[0,16,-8],[.21,2,5],[.43,51,-3],[.55,50,-3],[1,16,-8]],t);
 const target=[origin[0]+v[0],origin[1]+v[1]],guard=[sh[0]+12,sh[1]-8];
 a.handA=rear?guard:target;a.handB=rear?target:guard;
 return a
}
function pose(t,act,phase,speed,air,combo=0,low=0,blocking=false,walkBlend=-1,airTime=-1,travel=0){
 const run=runMix(speed),moving=speed>4,breath=Math.sin(clock*4),swing=Math.sin(phase);
 let a={hip:[-2,-67+breath*1.4],lean:.075+breath*.025,footA:[22,-2],footB:[-23,-2],rollA:0,rollB:0,handA:[23,-111+breath],handB:[8,-103-breath],turn:0};
 if(!act&&(moving||walkBlend>.01)){const q=locomotionPose(phase,run),w=walkBlend<0?1:ease(walkBlend);for(const key of ['hip','footA','footB','handA','handB'])a[key]=a[key].map((v,i)=>mix(v,q[key][i],w));for(const key of ['lean','rollA','rollB'])a[key]=mix(a[key],q[key],w)}
 if(air){Object.assign(a,jumpPose(airTime<0?.45:airTime,travel))}
 if(act==='guard'){a.hip=[-3,-62];a.lean=-.09;a.handA=[22,-127];a.handB=[8,-117];a.footA=[19,-2];a.footB=[-25,-2];if(moving){const q=locomotionPose(phase,0);a.hip=q.hip;a.footA=q.footA;a.footB=q.footB;a.rollA=q.rollA;a.rollB=q.rollB;a.lean=.025;}}
 if(act==='punch'||act==='upper'){const upper=act==='upper',q=Math.sin(PI*t),wind=track([[0,0,0],[.20,-5,-.10],[.43,7,.13],[.57,6,.10],[1,0,0]],t);a.hip[0]+=wind[0];a.lean=upper?track([[0,.075],[.22,.02],[.43,.20],[.60,-.10],[1,.075]],t)[0]:wind[1];a.turn=q*(upper?.12:combo===1?.32:.19);a.footB=[-23,-2];a.footA=[23,-2];a.rollB=.12*q;}
 if(act==='slash'){const v=track([[0,0,.075,0],[.22,-6,-.14,-.25],[.48,8,.18,.35],[.65,5,.12,.22],[1,0,.075,0]],t);a.hip[0]+=v[0];a.lean=v[1];a.turn=v[2];a.footA=[23,-2];a.footB=[-23,-2]}
 if(act==='kick')return karatePose(t,combo,low,air);
 if(!air&&low>0&&act!=='roll'){const q=ease(low),dy=24*q;a.hip[0]-=6*q;a.hip[1]+=dy;a.lean+=.075*q;a.footA=act==='kick'?[a.footA[0],Math.min(-2,a.footA[1]+dy)]:[23,-2];a.footB=[-21,-2];a.handA[1]+=dy;a.handB[1]+=dy;if(!act||act==='crouch'){a.handA=[23,a.hip[1]-(blocking?56:43)];a.handB=[8,a.hip[1]-(blocking?48:37)]}}
 if(act==='takeoff'){const q=ease(t);a.hip[1]+=12*q;a.lean=.08+.10*q;a.footA=[18,-2];a.footB=[-18,-2];a.handA=[18,-108+12*q];a.handB=[3,-102+12*q]}
 if(act==='land'){const q=Math.sin(PI*clamp(t,0,1));a.hip[1]+=11*q;a.lean=.035+.12*q;a.footA=[20,-2];a.footB=[-20,-2];a.handA[1]+=11*q;a.handB[1]+=11*q}
 if(air&&act!=='kick'&&act!=='roll'){const j=jumpPose(airTime<0?.45:airTime,travel);a.hip=j.hip;a.footA=j.footA;a.footB=j.footB;a.rollA=j.rollA;a.rollB=j.rollB;if(!act)a.lean=j.lean;}
 if(act==='roll'){a.hip=[0,-36];a.footA=[17,-23];a.footB=[-16,-24];a.handA=[18,-56];a.handB=[-15,-58]}
 if(act==='recoil'){a.hip[0]-=9*(1-t);a.lean=-.4*(1-t);a.handA=[27,-91];a.handB=[-19,-93]}
 // Keep the ground-contact leg within reach; don't stretch bones to meet the floor.
 if(!air&&act!=='roll'){for(const [foot,hx] of [[a.footA,4],[a.footB,-3]])if(foot[1]>-5){const dx=foot[0]-a.hip[0]-hx;a.hip[1]=Math.max(a.hip[1],foot[1]-Math.sqrt(Math.max(0,71.85**2-dx*dx)))}}
 if(act==='punch'||act==='upper')punchHands(a,t,combo,act==='upper');
 return a
}
function line(a,b,color,w){g.strokeStyle=color;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
function shape(points,color){g.fillStyle=color;g.beginPath();g.moveTo(...points[0]);for(const q of points.slice(1))g.lineTo(...q);g.closePath();g.fill()}
function circle(x,y,r,fill){g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()}
// Both hand anchors derive from the same rigid object transform. The
// targets stay inside the arm reach throughout the ready-to-guard transition.
function weaponGrip(shoulder,weapon,guard,recoil,act='',t=0,combo=0){
 let angle=weapon==='katana'?mix(-.95,-1.65,guard):mix(0,-.70,guard)-Math.sin(Math.PI*clamp(recoil/.18,0,1))*.13;
 let rear=[shoulder[0]+mix(14,8,guard)-recoil*17,shoulder[1]+mix(24,16,guard)];if(weapon==='katana'&&act==='slash'){const cuts=[[[0,-.95,14,24],[.23,-2.10,4,6],[.48,.40,29,18],[.63,.85,25,26],[1,-.95,14,24]],[[0,-.95,14,24],[.22,1.10,5,29],[.48,-.65,29,16],[.65,-1.35,19,5],[1,-.95,14,24]],[[0,-.95,14,24],[.22,1.45,9,32],[.48,-.30,28,15],[.66,-1.5,16,0],[1,-.95,14,24]]];const q=track(cuts[combo%3],t);angle=q[0];rear=[shoulder[0]+q[1],shoulder[1]+q[2]]}const dist=weapon==='rifle'||weapon==='rocket'?30:weapon==='pistol'?10:12,offset=weapon==='katana'?0:-7;
 const front=[rear[0]+Math.cos(angle)*dist-Math.sin(angle)*offset,rear[1]+Math.sin(angle)*dist+Math.cos(angle)*offset];
 return {rear,front,angle}
}
function drawLabWeapon(q,weapon,recoil){g.save();g.translate(...q.rear);g.rotate(q.angle);
 if(weapon==='katana'){line([-9,0],[16,0],'#0a121c',6);line([16,-6],[16,6],'#c9b284',3);const steel=g.createLinearGradient(0,-4,0,4);steel.addColorStop(0,'#e3f6ff');steel.addColorStop(.55,'#657d90');steel.addColorStop(1,'#f5ffff');g.fillStyle=steel;g.beginPath();g.moveTo(18,-3);g.quadraticCurveTo(48,-4,84,-10);g.lineTo(77,-2);g.quadraticCurveTo(46,5,18,3);g.closePath();g.fill()}
 else if(weapon==='rocket'){paintWeapon(4,1);}
 else{const rifle=weapon==='rifle',len=rifle?53:24;shape([[-8,-12],[len,-12],[len,-5],[-6,-5]],'#1b2937');line([-5,-11],[len-3,-11],'#a0b0bb',1.7);shape([[-4,-5],[4,-5],[2,6],[-4,6]],'#30404d');if(rifle){shape([[-25,-12],[-8,-12],[-8,-4],[-25,-2]],'#576471');shape([[12,-5],[19,-5],[24,9],[17,10]],'#384c5a');line([22,-8],[38,-8],'#9caeaf',5);line([len,-9],[len+9,-9],'#758997',4)}if(recoil>.11){g.fillStyle='#ffd399';g.beginPath();g.arc(len+(rifle?11:3),-9,3,0,2*PI);g.fill()}}
 g.restore()
}
function naturalArm(A,idle,phase,speed,front,blend){return SF_WALK.naturalArm(A,idle,phase,speed,front,blend,ik)}
function fighter(x,y,f,act,t,phase,speed,air,accent,angle=0,down=false,combo=0,weapon='fists',guardBlend=0,recoil=0,low=0,walkBlend=-1,airTime=-1,travel=0){let a=pose(t,act,phase,speed,air,combo,low,guardBlend>.5,walkBlend,airTime,travel);if(air&&Math.abs(angle)>.01){const w=Math.sin(enemy.impactAge*16)*Math.exp(-enemy.impactAge*1.7);a.footA=[33+w*8,-11];a.footB=[-30,-25-w*7];a.handA=[32,-90+w*14];a.handB=[-32,-112-w*9]}if(down){a.hip=[0,-60];a.footA=[14,-10];a.footB=[-24,-24];a.handA=[38,-98];a.handB=[-30,-84];a.lean=.1}
g.save();g.translate(x-cam,y);if(angle){g.translate(0,-65);g.rotate(angle);g.translate(0,down?0:65)}g.scale(f,1);
const hip=a.hip,shoulder=[hip[0]+Math.sin(a.lean)*36,hip[1]-Math.cos(a.lean)*36],head=[shoulder[0]+Math.sin(a.lean)*8,shoulder[1]-20];
const hasWeapon=weapon!=='fists',striking=act==='punch'||act==='upper',grip=hasWeapon?weaponGrip(shoulder,weapon,guardBlend,recoil,act,t,combo):null;if(grip){a.handB=grip.rear;if(!striking)a.handA=grip.front;else if(combo===1){a.handA=[a.handB[0]+34*Math.sin(Math.PI*t),a.handB[1]-8]}a.turn=0;}
const armWalk=!hasWeapon&&!act&&!air&&!down&&low<.01&&(speed>4||walkBlend>.01),armBlend=walkBlend<0?(speed>4?1:0):ease(walkBlend);
function limb(A,B,l1,l2,sign,leg,dark,roll=0){const r=leg&&!dark&&a.kickJoint?a.kickJoint:!leg&&armWalk?naturalArm(A,dark?[8,A[1]+9]:[23,A[1]-8],phase,speed,!dark,armBlend):ik(A,B,l1,l2,sign),K=r.k,E=r.end;line(A,K,'#060d16',leg?15:12);line(K,E,'#060d16',leg?14:11);line(A,K,dark?'#263746':'#435968',leg?10:8);line(K,E,dark?'#172b3b':'#304958',leg?9:7);line([A[0]-2,A[1]-1],[K[0]-2,K[1]-1],dark?'#405769':'#9eb2bd',2);circle(...K,leg?5:4,'#121e28');if(leg){g.save();g.translate(...E);g.rotate(roll);shape([[-6,-7],[3,-7],[10,-2],[10,2],[-6,2]],dark?'#1e3443':'#354b5a');line([-5,1],[9,1],'#9cb5bd',1);g.restore()}else{circle(...E,5.8,'#172b3a');circle(E[0]+1,E[1]-2,2.1,accent)}return E}
limb([hip[0]-3,hip[1]],a.footB,35,37,1,true,true,a.rollB);limb([shoulder[0]-4-(a.turn||0)*9,shoulder[1]+(a.turn||0)*3],a.handB,25,27,-1,false,true);
const scarf=8+Math.min(15,speed*.05),sway=Math.sin(clock*9+phase)*4;shape([[shoulder[0]-2,shoulder[1]-6],[shoulder[0]-scarf-14,shoulder[1]-6+sway],[shoulder[0]-scarf-26,shoulder[1]+6+sway],[shoulder[0]-scarf-13,shoulder[1]+2+sway],[shoulder[0]+2,shoulder[1]+3]],accent);
shape([[shoulder[0]-12,shoulder[1]-6],[shoulder[0]+13,shoulder[1]-6],[shoulder[0]+12,shoulder[1]+10],[hip[0]+7,hip[1]+2],[hip[0]-7,hip[1]+2],[shoulder[0]-12,shoulder[1]+10]],'#0b1722');shape([[shoulder[0]-8,shoulder[1]-3],[shoulder[0]+9,shoulder[1]-3],[hip[0]+5,hip[1]-5],[hip[0]-5,hip[1]-5]],'#354c5c');line([shoulder[0]-6,shoulder[1]+2],[shoulder[0]+7,shoulder[1]+2],accent,2);
limb([hip[0]+4,hip[1]],a.footA,35,37,1,true,false,a.rollA);limb([shoulder[0]+5+(a.turn||0)*9,shoulder[1]-(a.turn||0)*3],a.handA,25,27,-1,false,false);if(grip){drawLabWeapon(grip,weapon,recoil);for(const hand of striking?[grip.rear]:[grip.rear,grip.front]){circle(...hand,5.8,'#142736');line([hand[0]-2,hand[1]-2],[hand[0]+3,hand[1]-3],accent,1.5)}}circle(...head,16,'#060d16');circle(...head,13.5,'#314657');shape([[head[0]-11,head[1]-4],[head[0]+12,head[1]-6],[head[0]+10,head[1]+1],[head[0]-8,head[1]+3]],'#101d2b');line([head[0]-4,head[1]-1],[head[0]+10,head[1]-3],accent,2.8);g.restore()}

 function contact(q){
  const a=pose(q.t,q.act,q.phase,q.speed,q.air,q.combo,q.low,q.guard,q.blend,q.airTime,q.travel),hip=a.hip,sh=[hip[0]+Math.sin(a.lean)*36,hip[1]-Math.cos(a.lean)*36];let end;
  if(q.act==='slash'){const k=weaponGrip(sh,'katana',q.guardBlend,0,'slash',q.t,q.combo),pt=d=>[k.rear[0]+Math.cos(k.angle)*d,k.rear[1]+Math.sin(k.angle)*d];return [pt(17),pt(84)]}
  if(q.act==='kick'){end=a.kickJoint.end;return [[end[0]+8*Math.cos(a.rollA),end[1]+8*Math.sin(a.rollA)]]}
  const rear=q.act==='punch'&&q.combo===1&&q.weapon==='fists',tr=a.turn||0,target=rear?a.handB:a.handA,origin=rear?[sh[0]-4-tr*9,sh[1]+tr*3]:[sh[0]+5+tr*9,sh[1]-tr*3];end=ik(origin,target,25,27,-1).end;return [[end[0]+5,end[1]]]
 }
 function muzzle(q){const a=pose(q.t,q.act,q.phase,q.speed,q.air,q.combo,q.low,q.guard,q.blend,q.airTime,q.travel),sh=[a.hip[0]+Math.sin(a.lean)*36,a.hip[1]-Math.cos(a.lean)*36],k=weaponGrip(sh,q.weapon,q.guardBlend,0),d=q.weapon==='pistol'?27:q.weapon==='rocket'?58:63;return [k.rear[0]+Math.cos(k.angle)*d+Math.sin(k.angle)*9,k.rear[1]+Math.sin(k.angle)*d-Math.cos(k.angle)*9]}
 function render(q){g.save();g.translate(q.x,q.y);g.scale(HERO_SCALE,HERO_SCALE);fighter(0,0,q.face,q.act,q.t,q.phase,q.speed,q.air,q.accent,q.angle,false,q.combo,q.weapon,q.guardBlend,q.recoil,q.low,q.blend,q.airTime,q.travel);g.restore()}
 return Object.freeze({render,contact,muzzle,pose});
})();
const HERO_WALK_PARTS=Object.freeze({back:{hip:[205,245],knee:[173,300],ankle:[112,376],thigh:[[166,236],[234,232],[237,260],[202,315],[154,332],[132,303]],shin:[[158,277],[205,290],[201,325],[158,371],[140,398],[81,387],[83,351],[116,316]],boot:[[91,352],[155,356],[163,408],[153,434],[57,436],[50,404],[64,377]]},front:{hip:[258,247],knee:[308,301],ankle:[307,375],thigh:[[230,229],[278,230],[316,263],[342,304],[319,329],[278,321],[246,288],[216,264]],shin:[[281,283],[332,276],[350,304],[337,378],[277,396],[256,354],[269,318]],boot:[[270,352],[340,352],[353,378],[378,395],[379,435],[251,435],[249,395]]}});
function paintContinuousLegs(z,img,phase,speed,sw=img.width/4,sh=img.height/2){
 const run=SF_WALK.runMix(speed),t=phase/(2*Math.PI),a=SF_WALK.step(t,run),b=SF_WALK.step(t+.5,run),feet=[a,b].map(q=>({x:232+q[0]*2.6,y:380+(q[1]+2)*2.25,roll:q[2]}));
 let hy=218+run*3;const hips=[244,220];for(let i=0;i<2;i++){let f=feet[i];hy=Math.max(hy,f.y-Math.sqrt(Math.max(0,162**2-(f.x-hips[i])**2)))}
 function crop(poly){z.beginPath();z.moveTo(...poly[0]);for(const v of poly.slice(1))z.lineTo(...v);z.closePath();z.clip();z.drawImage(img,0,0,sw,sh,0,0,444,444)}
 function segment(poly,a,b,A,B){const sa=Math.atan2(b[1]-a[1],b[0]-a[0]),da=Math.atan2(B[1]-A[1],B[0]-A[0]),ratio=Math.hypot(B[0]-A[0],B[1]-A[1])/Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1]));z.save();z.translate(...A);z.rotate(da);z.scale(ratio,1);z.rotate(-sa);z.translate(-a[0],-a[1]);crop(poly);z.restore()}
 function leg(part,f,hx){const A=[hx,hy],B=[f.x,f.y],dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy)||1,L1=78,L2=86,along=(L1*L1-L2*L2+d*d)/(2*d),bend=Math.sqrt(Math.max(0,L1*L1-along*along)),K=[A[0]+dx/d*along+dy/d*bend,A[1]+dy/d*along-dx/d*bend];segment(part.thigh,part.hip,part.knee,A,K);segment(part.shin,part.knee,part.ankle,K,B);z.save();z.translate(...B);z.rotate(f.roll);z.scale(.88,.88);z.translate(-HERO_WALK_PARTS.front.ankle[0],-HERO_WALK_PARTS.front.ankle[1]);crop(HERO_WALK_PARTS.front.boot);z.restore()}
 leg(HERO_WALK_PARTS.back,feet[1],220);leg(HERO_WALK_PARTS.front,feet[0],244);return hy;
}
function paintContinuousBody(z,img,phase,speed){const hy=paintContinuousLegs(z,img,phase,speed);z.save();z.translate(0,hy-244);z.translate(222,244);z.rotate(heroSprint.skid?-.085:heroSprint.on?(.035+.12*clamp(heroSprint.t/.20,0,1)):SF_WALK.runMix(speed)*.035);z.translate(-222,-244);z.beginPath();const poly=[[0,0],[444,0],[444,236],[286,236],[280,250],[254,264],[221,263],[190,249],[170,236],[0,236]];z.moveTo(...poly[0]);for(const v of poly.slice(1))z.lineTo(...v);z.closePath();z.clip();z.drawImage(img,0,0,img.width/4,img.height/2,0,0,444,444);z.restore();return hy}
