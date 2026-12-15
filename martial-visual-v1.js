/* StickFury: painted martial-arts animation. Render-only; the shared combat rig
   remains authoritative for attack progress, style, foot/hand contact and crouch. */
(function(root){
'use strict';
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n)),mix=(a,b,t)=>a+(b-a)*t;
const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const rot=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a)];
const len=v=>Math.hypot(...v),angle=v=>Math.atan2(v[1],v[0]);
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const LEG={
 back:{hip:[205,245],knee:[173,300],ankle:[112,376],thigh:[[166,236],[219,232],[238,257],[202,315],[154,332],[132,303]],shin:[[158,277],[205,290],[201,325],[158,371],[140,398],[81,387],[83,351],[116,316]],boot:[[91,352],[155,356],[163,408],[153,434],[57,436],[50,404],[64,377]]},
 front:{hip:[258,247],knee:[308,301],ankle:[307,375],thigh:[[230,229],[278,230],[316,263],[342,304],[319,329],[278,321],[246,288],[216,264]],shin:[[281,283],[332,276],[350,304],[337,378],[277,396],[256,354],[269,318]],boot:[[270,352],[340,352],[353,378],[378,395],[379,435],[251,435],[249,395]]}
};
const ARM={shoulder:[288,157],elbow:[351,151],wrist:[399,148],knuckle:[439,149],
 upper:[[276,142],[311,137],[348,128],[366,127],[373,170],[342,181],[288,181],[272,171]],
 lower:[[344,126],[392,113],[409,120],[411,180],[371,179],[345,177]],
 fist:[[394,115],[440,111],[444,113],[444,193],[403,193],[393,175]]};
const body=[[0,0],[444,0],[444,165],[287,166],[280,185],[274,212],[280,229],[281,247],[254,263],[221,263],[190,248],[166,235],[0,235]];
const rearArm=[[132,169],[150,151],[192,151],[205,175],[235,189],[242,220],[225,239],[137,232],[120,204]];
const frontGuard=[[263,164],[287,167],[304,174],[333,171],[351,188],[353,222],[332,242],[279,238],[260,217]];
function joint(A,B,L1,L2,side){const d=sub(B,A),raw=len(d)||.0001,dist=clamp(raw,Math.abs(L1-L2)+.01,L1+L2-.01),u=[d[0]/raw,d[1]/raw],c=(dist*dist+L1*L1-L2*L2)/(2*dist),h=Math.sqrt(Math.max(0,L1*L1-c*c));return add(A,[u[0]*c-u[1]*h*side,u[1]*c+u[0]*h*side])}
function draw(g,img,size,q,pose,contact,eye){
 if(!img||!img.width||!img.height||!pose||!contact||!['punch','upper','kick'].includes(q.act)||q.weapon!=='fists')return false;
 const k=size/444,r=1.40/k,sw=img.width/4,sh=img.height/2,t=q.t,style=q.combo%3,kick=q.act==='kick',rear=q.act==='punch'&&q.combo===1;
 const world=p=>[222+p[0]*r,426+(p[1])*r];
 // Feet are anchored at the floor by their boot soles, not by the ankle.
 const hip=add(world(pose.hip),[0,19]),lean=pose.lean-.075;
 const torso=p=>add(hip,rot(sub(p,[232,244]),lean));
 const eyeLocal=()=>{if(eye)eye()};
 function crop(tile,poly){g.beginPath();g.moveTo(...poly[0]);for(const p of poly.slice(1))g.lineTo(...p);g.closePath();g.clip();g.drawImage(img,tile%4*sw,Math.floor(tile/4)*sh,sw,sh,0,0,444,444)}
 function part(tile,poly,a,A,turn=0,sx=1,sy=sx){g.save();g.translate(...A);g.rotate(turn);g.scale(sx,sy);g.translate(-a[0],-a[1]);crop(tile,poly);g.restore()}
 function seg(tile,poly,a,b,A,B,width=1){const source=sub(b,a),dest=sub(B,A);g.save();g.translate(...A);g.rotate(angle(dest));g.scale(len(dest)/Math.max(1,len(source)),width);g.rotate(-angle(source));g.translate(-a[0],-a[1]);crop(tile,poly);g.restore()}
 const hit=world(contact[0]);
 g.save();g.translate(q.x,q.y);g.scale(q.face*k,k);g.translate(-222,-426);
 // Short motion ribbons follow the active limb. They peak only in the
 // existing contact window and never pretend that a hit actually landed.
 const center=kick?[.44,.49,.52][style]:q.act==='upper'?.43:q.combo===2?.47:.43;
 const energy=clamp(1-Math.abs(t-center)/.17,0,1);
 if(energy>.01){
   g.save();g.globalAlpha=.33*energy;g.strokeStyle='#6fffea';g.lineCap='round';g.lineWidth=kick?9:6;
   g.shadowColor='#48fff4';g.shadowBlur=15;g.beginPath();
   if(kick){const h=hip;g.moveTo(h[0]+30, h[1]+67);g.quadraticCurveTo(hit[0]-8,hit[1]+72,hit[0],hit[1]);}
   else if(q.act==='upper'){g.moveTo(hit[0]-36,hit[1]+100);g.quadraticCurveTo(hit[0]+55,hit[1]+45,hit[0],hit[1]);}
   else{g.moveTo(hit[0]-100,hit[1]+9);g.quadraticCurveTo(hit[0]-40,hit[1]+19,hit[0],hit[1]);}
   g.stroke();g.shadowBlur=0;g.lineWidth=2.6;g.globalAlpha=.72*energy;g.strokeStyle='#d0fff9';g.stroke();g.restore();
 }
 function leg(p,foot,front,active){
   const A=torso(front?[252,246]:[210,245]);
   let B=add(world(foot),[0,-42]),roll=front?pose.rollA:pose.rollB;
   // Use the authoritative boot-tip contact during a kick. Keep the toe
   // attached as the shoe rotates; the ankle is offset from that tip.
   let K;
   if(active){roll=pose.rollA-.12*Math.sin(Math.PI*t);const toeOffset=rot([48,17],roll);const hitAnkle=sub(hit,toeOffset);const w=smooth(Math.min(t/.15,(1-t)/.16));B=lerp(B,hitAnkle,w);const rigK=world(pose.kickJoint.k);const natural=joint(A,B,95,100,-1);K=lerp(natural,rigK,w*.82)}
   else K=joint(A,B,91,98,front?-1:1);
   seg(0,p.thigh,p.hip,p.knee,A,K,.92);seg(0,p.shin,p.knee,p.ankle,K,B,.91);
   part(0,p.boot,p.ankle,B,roll||0,.86);
 }
 leg(LEG.back,pose.footB,false,false);
 if(!kick)leg(LEG.front,pose.footA,true,false);
 // Far-side straight arm lives behind the torso. The near-side cross and
 // uppercut pass in front. The guarding fist and helmet remain original art.
 function strike(near){
   const A=torso(near?[182,145]:[271,157]),rest=torso(near?[205,210]:[311,204]);
   const active=smooth(Math.min(t/.12,(1-t)/.13)),F=lerp(rest,hit,active);
   let K=joint(A,F,77,85,near?1:1);
   let a=angle(sub(F,K));const wrist=sub(F,rot([32,0],a));
   K=joint(A,wrist,77,72,1);
   a=angle(sub(F,K));const W=sub(F,rot([34,0],a));
   seg(2,ARM.upper,ARM.shoulder,ARM.elbow,A,K,1.02);
   seg(2,ARM.lower,ARM.elbow,ARM.wrist,K,W,.94);
   part(2,ARM.fist,ARM.knuckle,F,a,.92);
 }
 if(!kick&&!rear&&q.act!=='upper')strike(false);
 g.save();g.translate(...hip);g.rotate(lean);g.translate(-232,-244);
 // Remove only the limb being independently redrawn. Retain the scarf,
 // armored chest, belt, helmet and the opposite guard arm.
 if(rear||q.act==='upper'){
   g.beginPath();g.moveTo(...body[0]);for(const p of body.slice(1))g.lineTo(...p);g.closePath();g.clip();
   g.beginPath();g.rect(0,0,444,444);g.moveTo(...rearArm[0]);for(const p of rearArm.slice(1))g.lineTo(...p);g.closePath();g.clip('evenodd');
   g.drawImage(img,0,0,sw,sh,0,0,444,444);
 }else if(kick){
   crop(0,[[0,0],[444,0],[444,236],[281,236],[281,247],[254,263],[221,263],[190,248],[166,235],[0,235]]);
 }else crop(0,body);
 eyeLocal();g.restore();
 if(rear||q.act==='upper'){part(0,frontGuard,[232,244],hip,lean);strike(true)}
 if(kick)leg(LEG.front,pose.footA,true,true);
 g.restore();return true;
}
root.SF_MARTIAL=Object.freeze({draw});
})(typeof window==='object'?window:globalThis);
