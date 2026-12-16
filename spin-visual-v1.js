/* Original-art articulated aerial roundhouse. This module only draws.
   Existing spinT, spinDamage, jump, cooldown and SF_WALK remain untouched.
   No replacement hero assets: individual armor pieces come from the same
   atlas as the approved walking system. */
window.SF_SPIN=(()=>{
 const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,
  ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 const parts={
  rear:{hip:[205,245],knee:[173,300],ankle:[112,376],thigh:[[166,236],[234,232],[237,260],[202,315],[154,332],[132,303]],shin:[[158,277],[205,290],[201,325],[158,371],[140,398],[81,387],[83,351],[116,316]],boot:[[91,352],[155,356],[163,408],[153,434],[57,436],[50,404],[64,377]]},
  front:{hip:[258,247],knee:[308,301],ankle:[307,375],thigh:[[230,229],[278,230],[316,263],[342,304],[319,329],[278,321],[246,288],[216,264]],shin:[[281,283],[332,276],[350,304],[337,378],[277,396],[256,354],[269,318]],boot:[[270,352],[340,352],[353,378],[378,395],[379,435],[251,435],[249,395]]}
 };
 const torso=[[0,0],[350,0],[350,177],[277,177],[254,181],[230,186],[210,200],[185,215],[168,205],[155,186],[121,219],[0,230]];
 const heelBoot=[[346,119],[365,106],[394,93],[420,90],[440,105],[440,140],[428,162],[406,174],[374,172],[350,157]];
 function pose(t){
  t=clamp(t,0,1);
  // A quick chamber, one complete accelerated turn, then a controlled
  // retract. The horizontal rotation is projected into a shallow ellipse.
  const open=ease((t-.025)/.19)*(1-ease((t-.78)/.20)),
   angle=TAU*(.10*t+.90*ease(t)),c=Math.cos(angle),sn=Math.sin(angle),
   center=[0,-190+20*Math.sin(t*Math.PI)],side=c<0?-1:1,torsoWidth=.63+.37*Math.abs(c);
  const project=(r,y,offset=0)=>[center[0]+r*c+offset,center[1]+y+r*sn*.245];
  const hip=project(17,0),knee=project(mix(77,127,open),mix(59,-19,open)),ankle=project(mix(40,228,open),mix(108,-22,open));
  // The tucked leg trails the rotation; the torso and shin do not rotate
  // as a flat card. Keep the knees and boots connected at every phase.
  const backHip=project(-18,6),backKnee=project(mix(-56,-82,open),74+12*open),
   backAnkle=project(mix(-21,-52,open),mix(160,112,open));
  const a=Math.atan2(ankle[1]-knee[1],ankle[0]-knee[0]),bootAngle=a+.10;
  const heel=[ankle[0]+Math.cos(bootAngle)*47,ankle[1]+Math.sin(bootAngle)*47];
  return {t,open,angle,c,sn,center,side,torsoWidth,hip,knee,ankle,backHip,backKnee,backAnkle,bootAngle,heel};
 }
 function cut(g,img,cell,poly){
  const sw=img.width/4,sh=img.height/2;g.beginPath();g.moveTo(...poly[0]);for(const p of poly.slice(1))g.lineTo(...p);g.closePath();g.clip();g.drawImage(img,cell%4*sw,Math.floor(cell/4)*sh,sw,sh,0,0,444,444)
 }
 function limb(g,img,poly,a,b,A,B,thick=1){
  const orig=Math.atan2(b[1]-a[1],b[0]-a[0]),angle=Math.atan2(B[1]-A[1],B[0]-A[0]),ratio=Math.max(.035,Math.hypot(B[0]-A[0],B[1]-A[1])/Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1])));
  g.save();g.translate(...A);g.rotate(angle);g.scale(ratio,thick);g.rotate(-orig);g.translate(-a[0],-a[1]);cut(g,img,0,poly);g.restore();
 }
 function kickBoot(g,img,p){
  g.save();g.translate(...p.ankle);g.rotate(p.bootAngle);g.scale(.86+.11*p.sn,.88);g.translate(-375,-141);cut(g,img,3,heelBoot);g.restore();
 }
 function leg(g,img,part,A,K,B,isKick,p){
  const thick=isKick?.88+.13*p.sn:.88;
  limb(g,img,part.thigh,part.hip,part.knee,A,K,thick);
  limb(g,img,part.shin,part.knee,part.ankle,K,B,thick);
  if(isKick){kickBoot(g,img,p);return}
  g.save();g.translate(...B);const angle=Math.atan2(B[1]-K[1],B[0]-K[0]);g.rotate(angle-Math.PI/2);g.scale(.86,.86);g.translate(-parts.front.ankle[0],-parts.front.ankle[1]);cut(g,img,0,parts.front.boot);g.restore();
 }
 function ribbon(g,pts,colors,front){
  if(pts.length<2)return;
  for(let layer=0;layer<3;layer++){
   g.beginPath();
   const side=(i,sign)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],vx=b.x-a.x,vy=b.y-a.y,d=Math.hypot(vx,vy)||1,age=(i+1)/pts.length,
    width=(layer===0?25:layer===1?12.5:4.4)*Math.pow(age,.65)*(.55+.45*pts[i].open);
    return [pts[i].x-vy/d*width*sign,pts[i].y+vx/d*width*sign]};
   g.moveTo(...side(0,1));for(let i=1;i<pts.length;i++)g.lineTo(...side(i,1));for(let i=pts.length-1;i>=0;i--)g.lineTo(...side(i,-1));g.closePath();
   g.fillStyle=colors[layer];g.globalAlpha=(layer===0?.24:layer===1?.76:.94)*(front?1:.57);g.fill();
  }
 }
 function trail(g,p,colors,front){
  const start=Math.max(.025,p.t-.31),samples=17;let arc=[];
  for(let i=0;i<samples;i++){
   const q=pose(mix(start,p.t,i/(samples-1)));
   if(q.open>.12&&(q.sn>=0)===front){arc.push({x:q.heel[0],y:q.heel[1],open:q.open})}
   else{ribbon(g,arc,colors,front);arc=[]}
  }
  ribbon(g,arc,colors,front);g.globalAlpha=1;
 }
 function flame(g,p,colors,clock){
  if(p.open<.13)return;
  g.save();g.translate(...p.heel);
  const v=pose(Math.max(0,p.t-.018)).heel,rot=Math.atan2(p.heel[1]-v[1],p.heel[0]-v[0]);g.rotate(Number.isFinite(rot)?rot:p.bootAngle);
  const r=22*p.open;g.globalAlpha=.75;g.fillStyle=colors[0];g.beginPath();g.ellipse(0,0,r*1.5,r*.88,0,0,TAU);g.fill();
  for(let j=0;j<5;j++){const y=(j-2)*r*.29,len=r*(1.1+j*.18+.27*Math.sin(clock*28+j));g.fillStyle=j===2?colors[2]:colors[1];g.beginPath();g.moveTo(r*.48,y);g.quadraticCurveTo(-r*.3,y-r*.37,-len,y+Math.sin(j*3+clock*15)*r*.36);g.quadraticCurveTo(-r*.4,y+r*.45,r*.48,y);g.fill()}
  // Short hot sparks continue backward from the actual heel.
  for(let j=0;j<4;j++){const q=(clock*5+j*.24)%1;g.globalAlpha=(1-q)*p.open*.85;g.fillStyle=j%2?colors[2]:colors[1];g.beginPath();g.ellipse(-r*(.7+q*2.2),Math.sin(j*2.4+clock*15)*r*(.38+q*.7),2.5+q*3,1.4+q*.7,0,0,TAU);g.fill()}
  g.restore();
 }
 function paint(g,img,vector,player,t,clock,powered,electric,size=1.88*108){
  if(!img||vector||img.width<400||img.height<200)return false;
  const p=pose(t),colors=powered?['#22b84d','#98ff50','#f0ffbd']:electric?['#1d88ff','#74e9ff','#ffffff']:['#ff4b14','#ffb82b','#fff0b1'];
  g.save();g.translate(player.x,player.y-2);g.scale((player.face||1)*size/444,size/444);
  trail(g,p,colors,false);if(p.sn<0)flame(g,p,colors,clock);
  // Draw the receding leg first, then the torso and nearer leg. The
  // perspective depth switches at a narrow, foreshortened part of the spin.
  if(p.sn>=0){leg(g,img,parts.rear,p.backHip,p.backKnee,p.backAnkle,false,p);leg(g,img,parts.front,p.hip,p.knee,p.ankle,true,p)}
  else{leg(g,img,parts.front,p.hip,p.knee,p.ankle,true,p);leg(g,img,parts.rear,p.backHip,p.backKnee,p.backAnkle,false,p)}
  g.save();g.translate(...p.center);g.rotate(-.12*p.open*p.side+.04*p.sn);g.scale(p.side*p.torsoWidth,1+.025*p.open);g.translate(-212,-202);cut(g,img,4,torso);g.restore();
  trail(g,p,colors,true);if(p.sn>=0)flame(g,p,colors,clock);g.restore();return true;
 }
 function landing(g,x,y,t,power,electric){const u=1-clamp(t/.18,0,1);g.save();g.strokeStyle=power?'#b8ff70':electric?'#93edff':'#ffce7c';g.globalAlpha=.58*(1-u);g.lineWidth=2.2;g.beginPath();g.ellipse(x,y-2,23+u*52,5+u*8,0,0,TAU);g.stroke();g.restore()}
 return Object.freeze({pose,paint,landing});
})();
