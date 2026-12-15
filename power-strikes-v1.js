/* StickFury — power strike choreography. Visual only.
 * The combat rig's foot contact remains the authoritative strike point.
 * The original painted atlas is read, not modified. Walking and combat
 * movement/inputs/damage are not touched.
 */
(function(root){
'use strict';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=v=>Math.hypot(...v),ang=v=>Math.atan2(v[1],v[0]),rot=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a)];
const scale=(v,n)=>v.map(x=>x*n);
function track(keys,t){for(let i=1;i<keys.length;i++){if(t<=keys[i][0]){const a=keys[i-1],b=keys[i],u=ease((t-a[0])/(b[0]-a[0]));return a.slice(1).map((x,j)=>mix(x,b[j+1],u))}}return keys.at(-1).slice(1)}
// [time, hip shift x/y, torso pitch, hip yaw (projected width), rear and
// forward hand x/y relative to shoulder, support-heel pivot].
const TRACKS=[
 // COMPACT SNAP: upright guard and a sharp upward knee, quick toe snap.
 [[0,0,0,0,1,30,61,-3,58,0],[.13,-18,13,.03,.94,36,4,42,1,-.03],[.29,-32,-48,-.30,.94,62,-23,28,-7,-.16],[.39,-15,-35,-.18,.98,53,-15,40,0,-.18],[.44,21,-35,-.30,.96,-50,43,46,-17,-.23],[.52,24,-31,-.24,.98,-68,33,45,-5,-.23],[.68,-21,-38,-.21,.96,58,-8,28,-5,-.12],[.84,-10,3,-.09,1,28,48,12,46,0],[1,0,0,0,1,30,61,-3,58,0]],
 // SIDE THRUST: load the hip behind the support foot, then counter-lean
 // hard and sweep the near arm backward while the heel drives forward.
 [[0,0,0,0,1,30,61,-3,58,0],[.17,-33,12,-.12,.85,36,10,42,4,-.08],[.32,-42,-31,-.38,.75,48,-12,36,-10,-.19],[.49,32,-24,-1.0,.98,-104,29,36,-9,-.40],[.60,36,-16,-.94,.97,-103,16,39,10,-.34],[.77,-21,-22,-.43,.87,-35,51,40,21,-.13],[.90,-9,-7,-.14,.96,20,49,10,40,-.06],[1,0,0,0,1,30,61,-3,58,0]],
 // HIGH WHIP: counterwind the shoulders, turn the hips through the kick,
 // sweep the near arm across the body and finish with a wide reverse sweep.
 [[0,0,0,0,1,30,61,-3,58,0],[.16,-30,11,.23,.69,80,30,-20,45,.1],[.31,-42,-15,-.04,.61,90,-9,30,1,-.12],[.43,-10,-22,-.27,.79,30,-32,50,6,-.22],[.52,30,-43,-.75,.98,-79,-40,24,11,-.42],[.62,33,-30,-.68,.86,-101,16,35,24,-.32],[.75,-15,-28,-.15,.78,-23,45,35,14,-.13],[.90,-8,-9,.03,.94,23,55,17,44,0],[1,0,0,0,1,30,61,-3,58,0]]
];
const CONTACT=[.44,.49,.52];
// Jab, rear cross, rapid combination finisher, rising uppercut.
// The fist follows the combat rig exactly during the existing active window;
// only the planted stance, torso and return hand are independently posed.
const PUNCH=[
 [[0,0,0,0,1,20,27],[.18,-15,11,-.19,.91,39,13],[.31,-9,7,-.10,.96,31,4],[.43,9,-7,.16,.96,30,15],[.55,12,-5,.17,.99,37,14],[.71,8,4,.08,1,25,8],[.88,-8,4,-.06,1,23,25],[1,0,0,0,1,20,27]],
 [[0,0,0,0,1,20,27],[.21,-34,23,-.31,.70,44,-2],[.32,-22,16,-.16,.74,54,-13],[.43,4,-5,.20,.96,31,31],[.57,9,0,.23,.92,30,25],[.73,4,10,.13,.86,29,-8],[.88,-12,4,-.10,1,24,24],[1,0,0,0,1,20,27]],
 [[0,0,0,0,1,20,27],[.14,-10,8,-.10,.85,74,-3],[.23,-20,13,-.21,.76,88,-10],[.32,-4,1,.12,.83,40,-15],[.47,4,-12,.18,1,41,17],[.59,12,-7,.20,.93,39,17],[.72,-5,8,-.12,.83,68,-7],[.86,-8,4,-.08,.96,34,19],[1,0,0,0,1,20,27]],
 [[0,0,0,0,1,20,27],[.15,-19,40,.23,.90,40,10],[.24,-27,59,.36,.84,47,-3],[.34,8,28,.38,.90,33,-12],[.43,33,-23,.27,.98,29,23],[.53,30,-41,-.21,.94,20,20],[.64,9,-25,-.42,.86,41,5],[.79,-12,10,-.15,.93,37,15],[1,0,0,0,1,20,27]]
];
function punchGeometry(q,pose,contact,size){
 const k=size/444,r=1.4/k,t=q.t,style=q.act==='upper'?3:q.combo%3,world=v=>[222+v[0]*r,426+v[1]*r],v=track(PUNCH[style],t),w=ease(Math.min(t/.12,(1-t)/.16));
 const hip=lerp([232,244],add(world(pose.hip),[v[0],19+v[1]]),w),pitch=v[2]*w,yaw=mix(1,v[3],w);
 const project=p=>add(hip,rot([(p[0]-232)*yaw,p[1]-244],pitch));
 const rear=style===1||style===3,center=style===2?.47:.43;
 const farS=project([271,155]),nearS=project([181,146]),hit=world(contact[0]);
 const nearH=rear?lerp(project([205,210]),hit,w):lerp(project([205,210]),add(nearS,[v[4],v[5]]),w);
 const farH=rear?lerp(project([315,205]),add(farS,[v[4],v[5]]),w):lerp(project([315,205]),hit,w);
 const rearFoot=lerp([112,376],add(world(pose.footB),[8,-45]),w),
       frontFoot=lerp([307,375],add(world(pose.footA),[-7,-45]),w);
 const supportA=add(hip,[-21*yaw,8]),kickA=add(hip,[23*yaw,3]);
 const supportK=joint(supportA,rearFoot,95,94,1),kickK=joint(kickA,frontFoot,98,99,-1);
 // Near hand cross/uppercut, far hand jab/flurry. Non-striking hand is a
 // windup or feint, never a new damage event.
 return {hip,pitch,yaw,w,style,hit,supportA,supportK,support:rearFoot,kickA,kickK,kickB:frontFoot,nearS,nearH,farS,farH,project,rear,center,v,extension:ease(1-Math.abs(t-center)/.17)};
}

const LEG0=[
 {hip:[205,245],knee:[173,300],ankle:[112,376],toe:[148,407],sole:[105,423],thigh:[[166,236],[234,232],[237,260],[202,315],[154,332],[132,303]],shin:[[158,277],[205,290],[201,325],[158,371],[140,398],[81,387],[83,351],[116,316]],boot:[[91,352],[155,356],[163,408],[153,434],[57,436],[50,404],[64,377]]},
 {hip:[258,247],knee:[308,301],ankle:[307,375],toe:[369,404],sole:[311,423],thigh:[[230,229],[278,230],[316,263],[342,304],[319,329],[278,321],[246,288],[216,264]],shin:[[281,283],[332,276],[350,304],[337,378],[277,396],[256,354],[269,318]],boot:[[270,352],[340,352],[353,378],[378,395],[379,435],[251,435],[249,395]]}
];
const STAND={tile:3,hip:[195,238],knee:[185,300],ankle:[170,382],toe:[207,409],sole:[175,424],
 thigh:[[162,211],[221,209],[232,254],[220,291],[209,327],[165,335],[147,309],[156,271]],
 shin:[[157,280],[210,277],[221,309],[211,379],[187,399],[136,398],[133,353],[148,323]],
 boot:[[145,356],[194,353],[209,378],[219,432],[126,435],[126,402],[134,375]]};
const LONG={tile:3,hip:[202,191],knee:[294,156],ankle:[369,145],toe:[421,132],
 thigh:[[178,174],[212,156],[271,128],[313,126],[324,168],[283,199],[234,221],[184,235]],
 shin:[[280,127],[332,112],[370,108],[384,129],[387,169],[348,184],[290,202]],
 boot:[[352,108],[391,94],[429,88],[439,112],[434,155],[414,182],[371,184],[347,163]]};
const ARM={shoulder:[288,157],elbow:[351,151],wrist:[399,148],fist:[418,149],
 upper:[[276,142],[311,137],[348,128],[366,127],[373,170],[342,181],[288,181],[272,171]],
 lower:[[344,126],[392,113],[409,120],[411,180],[371,179],[345,177]],
 glove:[[394,115],[440,111],[444,113],[444,190],[403,193],[393,175]]};
const NEAR_CAP=[[147,124],[176,121],[199,127],[210,143],[207,157],[192,170],[160,167],[145,158]];
// Cut out the original idle arms along the armor seams. Keep the original
// helmet/scarf/belt/chest; redraw both gloves where the choreography needs them.
const CORE=[[0,0],[444,0],[444,164],[288,164],[281,183],[273,203],[272,228],[290,241],[274,253],[250,268],[224,268],[189,248],[170,238],[157,222],[161,187],[151,175],[150,160],[127,156],[0,235]];
const NEAR_REMOVE=[[132,166],[165,163],[195,169],[211,181],[240,191],[244,223],[226,240],[137,232],[119,205]];
const IDLE_TORSO=[[0,0],[444,0],[444,235],[290,235],[274,253],[250,268],[224,268],[189,248],[170,235],[0,235]];
// Contact point solver: both displayed leg lengths derive from the original
// armor proportions, and the toe is placed on the existing combat contact.
function joint(a,b,L1,L2,sign){const d=sub(b,a),raw=len(d)||.001,u=scale(d,1/raw),r=clamp(raw,Math.abs(L1-L2)+.01,L1+L2-.01),c=(r*r+L1*L1-L2*L2)/(2*r),h=Math.sqrt(Math.max(0,L1*L1-c*c));return add(a,[u[0]*c-u[1]*h*sign,u[1]*c+u[0]*h*sign])}
function geometry(q,pose,contact,size){
 const k=size/444,r=1.4/k,style=q.combo%3,t=q.t,world=v=>[222+v[0]*r,426+v[1]*r],v=track(TRACKS[style],t),w=ease(Math.min(t/.13,(1-t)/.15));
 const oldHip=[232,244],rigHip=world(pose.hip);
 // Lift the whole body out of the old crouched silhouette. Back foot remains
 // fixed on the ground; upper body pitch/turn has a separate visual track.
 const hip=lerp(oldHip,add(rigHip,[v[0],19+v[1]]),w),pitch=v[2]*w,yaw=mix(1,v[3],w);
 const project=p=>add(hip,rot([(p[0]-232)*yaw,p[1]-244],pitch));
 const hit=world(contact[0]);
 const G=pose.footB?world(pose.footB):[151,420],restSupport=[112,376],activeSupport=[G[0]+10,G[1]-45],support=lerp(restSupport,activeSupport,w);
 const supportA=add(hip,[-16*yaw,8]),kickA=add(hip,[19*yaw,3]);
 const groundA=pose.footB?G:[150,420]; // read-only, not a physics write
 const supportK=joint(supportA,support,95,94,1);
 const center=CONTACT[style],extension=ease(1-Math.abs(t-center)/(.22+(style===1?.04:0)));
 let footAngle=style===0?mix(.12,-.58,extension):style===1?mix(.30,-.10,extension):mix(.42,-.85,extension);
 if(q.spin)footAngle=mix(.18,-.35,extension);
 const painted=style!==0&&w>.60,part=painted?LONG:LEG0[1],toe=part.toe,bootVec=sub(toe,part.ankle),bootScale=painted?.91:.90,bootRot=mix(0,footAngle-ang(bootVec),w);
 const ankleHit=sub(hit,rot(scale(bootVec,bootScale),bootRot)),kickB=lerp([307,375],ankleHit,w);
 // Stay attached to the original contact, but make chamber/extension read
 // differently: knee up for snap, across hip for thrust, outward for whip.
 const natural=joint(kickA,kickB,98,99,-1),rigK=world(pose.kickJoint.k),bendWeight=style===0?.23:style===1?.15:.30;
 let kickK=lerp(natural,rigK,bendWeight*w);
 // A real snap/side/whip kick briefly extends through knee to ankle.
 // No early/late foot overshoot: the actual toe anchor still comes from
 // contact(); straighten the knee only during existing extension.
 const e=ease(1-Math.abs(t-center)/(style===0?.13:style===1?.16:.14)),axis=sub(kickB,kickA),n=len(axis)||1;
 const straight=add(lerp(kickA,kickB,.49),[axis[1]/n*5,-axis[0]/n*5]);
 kickK=lerp(kickK,straight,e*.96);
 if(w<1)kickK=lerp([308,301],kickK,w);
 const nearS=project([181,146]),farS=project([271,155]);
 const nearH=lerp(project([205,210]),add(nearS,[v[4],v[5]]),w);
 const farH=lerp(project([315,205]),add(farS,[v[6],v[7]]),w);
 return {hip,pitch,yaw,w,style,v,hit,supportA,supportK,support,kickA,kickK,kickB,painted,part,bootRot,bootScale,footAngle,nearS,nearH,farS,farH,project,groundA,extension};
}
function draw(g,img,size,q,pose,contact,eye,sample,drawWeapon){
 if(!q||!['kick','punch','upper'].includes(q.act)||!img||!img.width||!pose||!contact?.[0]||(q.act==='kick'&&!pose.kickJoint))return false;
 const punch=q.act!=='kick',k=size/444,sw=img.width/4,sh=img.height/2,t=q.t,m=punch?punchGeometry(q,pose,contact,size):geometry(q,pose,contact,size),style=m.style,spin=!!q.spin;
 if(q.weapon==='fists'&&!q.air&&!spin&&(t<.025||t>.975)){
  g.save();g.translate(q.x,q.y);g.scale(q.face*k,k);g.translate(-222,-426);g.drawImage(img,0,0,sw,sh,0,0,444,444);if(eye)eye();g.restore();return true;
 }
 const crop=(tile,poly)=>{g.beginPath();g.moveTo(...poly[0]);for(const v of poly.slice(1))g.lineTo(...v);g.closePath();g.clip();g.drawImage(img,tile%4*sw,Math.floor(tile/4)*sh,sw,sh,0,0,444,444)};
 const part=(tile,poly,a,A,turn=0,sx=1,sy=sx)=>{g.save();g.translate(...A);g.rotate(turn);g.scale(sx,sy);g.translate(-a[0],-a[1]);crop(tile,poly);g.restore()};
 const seg=(tile,poly,a,b,A,B,width=1)=>{const sv=sub(b,a),v=sub(B,A);g.save();g.translate(...A);g.rotate(ang(v));g.scale(len(v)/Math.max(1,len(sv)),width);g.rotate(-ang(sv));g.translate(-a[0],-a[1]);crop(tile,poly);g.restore()};
 function jointFill(A,K,B,width){g.save();g.lineCap='round';g.lineJoin='round';g.lineWidth=width;g.strokeStyle='#101827';g.beginPath();g.moveTo(...A);g.lineTo(...K);g.lineTo(...B);g.stroke();g.restore()}
 function arm(S,H,near,active=false){
   const d=sub(H,S),L=Math.min(111,len(d)),target=active?H:L<len(d)?add(S,scale(d,L/len(d))):H;
   const lengths=active?[77,76]:[56,59],wristOffset=active?25:14;
   let E=joint(S,target,lengths[0],lengths[1],near?1:-1),a=ang(sub(target,E)),W=sub(target,rot([wristOffset,0],a));
   E=joint(S,W,lengths[0],lengths[1],near?1:-1);
   if(active){const d=sub(W,S),L=len(d)||1,e=m.extension;
    E=lerp(E,add(lerp(S,W,.5),[d[1]/L*8,-d[0]/L*8]),e*.94);
   }
   a=ang(sub(target,E));W=sub(target,rot([wristOffset,0],a));
   jointFill(S,E,W,26);seg(2,ARM.upper,ARM.shoulder,ARM.elbow,S,E,.83);seg(2,ARM.lower,ARM.elbow,ARM.wrist,E,W,.83);
   if(near||q.weapon!=='katana')part(2,ARM.glove,active?[440,149]:ARM.fist,target,a,active?1.02:.85);
   return target;
 }
 function leg(P,A,K,B,active=false){
   const tile=P.tile||0; jointFill(A,K,B,34);
   seg(tile,P.thigh,P.hip,P.knee,A,K,.96);seg(tile,P.shin,P.knee,P.ankle,K,B,.94);
   if(active)part(tile,P.boot,P.ankle,B,m.bootRot,m.bootScale);
   else{
     const roll=punch?(active?0:(m.extension*.20)):m.v[8]*m.w,pivot=Math.abs(roll)*11;
     part(tile,P.boot,P.ankle,add(B,[0,pivot]),roll,.88);
   }
 }
 g.save();g.translate(q.x,q.y);g.scale(q.face*k*(spin?Math.max(.58,Math.abs(Math.cos(t*Math.PI*2))):1),k);g.translate(-222,-426);
 // Short, angular acceleration smears. These are not hit events.
 if(sample&&m.extension>.03){
   const r=1.4/k,world=v=>[222+v[0]*r,426+v[1]*r],center=punch?m.center:CONTACT[style],start=Math.max(0,t-(punch?.105:.17)),pts=[];
   for(let i=0;i<=9;i++){const a=sample(start+(t-start)*i/9);if(a?.[0])pts.push(world(a[0]))}
   g.save();g.globalCompositeOperation='lighter';g.lineCap='round';
   const col=q.accent==='#ffb34d'?'#aaff42':'#53dfff';
   for(let i=1;i<pts.length;i++){const u=i/(pts.length-1),a=pts[i-1],b=pts[i],d=sub(b,a),n=len(d);if(n<.7)continue;
    const normal=[-d[1]/n,d[0]/n],width=(punch?17:25)*u;
    g.globalAlpha=m.extension*u*.26;g.fillStyle=col;g.beginPath();g.moveTo(...add(a,scale(normal,-width*.42)));g.lineTo(...add(b,scale(normal,-width)));g.lineTo(...add(b,scale(normal,width*.6)));g.lineTo(...add(a,scale(normal,width*.25)));g.closePath();g.fill();
    g.globalAlpha=m.extension*u*.8;g.strokeStyle='#d8fcff';g.lineWidth=2.4;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();
   }
   // Two directional speed cuts at full acceleration, not a constant halo.
   const a=pts.at(-2),b=pts.at(-1);if(a&&b&&t>=center-.10&&t<=center+.03){
    const d=sub(b,a),n=len(d)||1,forward=scale(d,1/n),normal=[-forward[1],forward[0]];
    for(let i=0;i<3;i++){const offset=scale(normal,(i-1)*(punch?15:26)),end=add(sub(m.hit,scale(forward,9+i*9)),offset),begin=sub(end,scale(forward,52+i*19));g.globalAlpha=m.extension*(.5-i*.10);g.strokeStyle=col;g.lineWidth=3-i*.65;g.beginPath();g.moveTo(...begin);g.lineTo(...end);g.stroke()}
   }g.restore()
 }
 // The first and last fraction maintain the actual idle silhouette, rather
 // than a different frozen sprite. Mid-attack original armor is articulated.
 const supportPart=m.w>.25?STAND:LEG0[0];leg(supportPart,m.supportA,m.supportK,m.support);
 if(punch)leg(LEG0[1],m.kickA,m.kickK,m.kickB);
 // Far arm is behind the chest, with active near-arm counterbalance.
 const farGrip=punch&&!m.rear?null:arm(m.farS,m.farH,false,false);
 g.save();g.translate(...m.hip);g.rotate(m.pitch);g.scale(m.yaw,1);g.translate(-232,-244);
 g.beginPath();g.moveTo(...CORE[0]);for(const v of CORE.slice(1))g.lineTo(...v);g.closePath();g.clip();
 g.beginPath();g.rect(0,0,444,444);g.moveTo(...NEAR_REMOVE[0]);for(const v of NEAR_REMOVE.slice(1))g.lineTo(...v);g.closePath();g.clip('evenodd');
 g.drawImage(img,0,0,sw,sh,0,0,444,444);if(eye)eye();g.restore();
 arm(m.nearS,m.nearH,true,punch&&m.rear);
 if(punch&&!m.rear)arm(m.farS,m.farH,false,true);
 part(0,NEAR_CAP,[181,146],m.nearS,m.pitch,.98);
 // Striking leg is fully separated from the stance leg, and drawn last.
  // Active toe/ankle must use the same boot image as geometry. For
 // early/late recovery use the same source as the rest of that kick.
 if(!punch)leg(m.part,m.kickA,m.kickK,m.kickB,true);
 if(q.weapon==='katana'&&drawWeapon){const a=style===1?-1.3:style===2?-1.15:-1.05;drawWeapon(farGrip,a)}
 g.restore();return true;
}
root.SF_POWER_STRIKES=Object.freeze({draw,geometry,punchGeometry,tracks:TRACKS,version:'power-strikes-1.0'});
})(typeof window==='object'?window:globalThis);
