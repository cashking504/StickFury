/* Original artwork articulated at the grip. This module reads the existing
   swordPose() and retains the exact blade guard/tip coordinates. */
(function(root){
'use strict';
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mag=a=>Math.hypot(...a),ang=a=>Math.atan2(a[1],a[0]),rot=(a,t)=>[a[0]*Math.cos(t)-a[1]*Math.sin(t),a[0]*Math.sin(t)+a[1]*Math.cos(t)];
const ARM={shoulder:[288,157],elbow:[351,151],wrist:[399,148],
 upper:[[276,142],[311,137],[348,128],[366,127],[373,170],[342,181],[288,181],[272,171]],
 lower:[[344,126],[392,113],[409,120],[411,180],[371,179],[345,177]],
 glove:[[394,115],[440,111],[444,114],[444,192],[403,193],[393,175]],center:[418,149]};
function crop(g,img,tile,poly){g.beginPath();g.moveTo(...poly[0]);for(const p of poly.slice(1))g.lineTo(...p);g.closePath();g.clip();const sw=img.width/4,sh=img.height/2;g.drawImage(img,tile%4*sw,Math.floor(tile/4)*sh,sw,sh,0,0,444,444)}
function segment(g,img,poly,a,b,A,B,width=1){const sv=sub(b,a),v=sub(B,A);g.save();g.translate(...A);g.rotate(ang(v));g.scale(mag(v)/Math.max(1,mag(sv)),width);g.rotate(-ang(sv));g.translate(-a[0],-a[1]);crop(g,img,2,poly);g.restore()}
function elbow(A,B){const v=sub(B,A),raw=mag(v)||.001,d=Math.min(raw,116),u=v.map(x=>x/raw),L1=61,L2=57,c=(d*d+L1*L1-L2*L2)/(2*d),bend=Math.sqrt(Math.max(0,L1*L1-c*c));return add(A,[u[0]*c-u[1]*bend,u[1]*c+u[0]*bend]);}
function geometry(hand,a){const shoulder=[273,157];let E=elbow(shoulder,hand);let dir=ang(sub(hand,E)),W=sub(hand,rot([15,0],dir));E=elbow(shoulder,W);dir=ang(sub(hand,E));W=sub(hand,rot([13,0],dir));return {shoulder,elbow:E,wrist:W,hand:hand.slice(),angle:a};}
function arm(g,img,hand,a){const v=geometry(hand,a),S=v.shoulder,E=v.elbow,W=v.wrist;g.save();g.lineCap='round';g.lineJoin='round';g.strokeStyle='#08121e';g.lineWidth=29;g.beginPath();g.moveTo(...S);g.lineTo(...E);g.lineTo(...W);g.stroke();g.strokeStyle='#273545';g.lineWidth=20;g.stroke();segment(g,img,ARM.upper,ARM.shoulder,ARM.elbow,S,E,1);segment(g,img,ARM.lower,ARM.elbow,ARM.wrist,E,W,.96);g.restore();return v}
function glove(g,img,hand,a){g.save();g.translate(...hand);g.rotate(a+Math.PI/2);g.scale(.90,.90);g.translate(-ARM.center[0],-ARM.center[1]);crop(g,img,2,ARM.glove);g.restore()}
// Blue combustion follows the actual curved cutting edge, never the hand.
function edgeY(u){return -9-23*u*u}
function blaze(g,clock,attacking,progress,jet){
 const rise=attacking?Math.sin(Math.PI*Math.max(0,Math.min(1,progress))):0;
 g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<6;i++){
  const u=(i+.40)/6,x=39+191*u,y=edgeY(u),w=34+13*rise;
  const flicker=.88+.12*Math.sin(clock*16+i*2.3);
  const h=(32+8*Math.sin(u*Math.PI)+35*rise)*flicker;
  // Original blue combustion atlas, rooted on the blade with a backward lick.
  jet(x,y+4,w,h,-.38-.22*rise,false,i*3,.77+.18*rise);
  if(attacking&&i%2===0)jet(x,y-1,w*.65,h*.62,.40,false,i*3+7,.72);
 }
 g.restore();
}
function glow(g,clock,power,attacking=false){
 const pulse=.80+.20*Math.sin(clock*7),hot=attacking?1:.55;
 g.save();g.globalCompositeOperation='lighter';g.lineCap='round';
 g.strokeStyle='#0069ff';g.globalAlpha=.36*hot*pulse;g.lineWidth=15;g.beginPath();g.moveTo(40,-9);g.quadraticCurveTo(136,-9,230,-32);g.stroke();
 g.strokeStyle='#28c6ff';g.globalAlpha=.72*hot;g.lineWidth=6;g.stroke();g.strokeStyle='#e6fdff';g.globalAlpha=.86;g.lineWidth=1.7;g.stroke();
 const t=(clock*.9)%1,x=42+t*179,y=edgeY(t);g.globalAlpha=.95*Math.sin(Math.PI*t);g.lineWidth=1.6;g.strokeStyle='#e6fdff';g.beginPath();g.moveTo(x-9,y+1);g.lineTo(x+9,y-1);g.moveTo(x,y-6);g.lineTo(x,y+6);g.stroke();g.restore()
}
// Bounded world-space ribbon. Its vertices are the actual painted sword
// endpoints, so the fire follows the blade as the hero travels.
let history=[],sparks=[],serial=null,lastTime=-1;
function resetFx(){history=[];sparks=[];serial=null;lastTime=-1}
function recordHit(x,y,dir,t){if(!Number.isFinite(x+y+t))return;sparks.push({x,y,dir,t});if(sparks.length>8)sparks.shift()}
function drawTrail(g,t,active,token,blade,progress){
 if(t<lastTime)resetFx();lastTime=t;
 if(active&&token!==serial){history=[];serial=token}
 history=history.filter(v=>t-v.t<=.19);
 if(active&&blade&&progress>.19&&progress<.87&&(!history.length||t-history.at(-1).t>.009)){
  history.push({a:blade[0],b:blade[1],t});if(history.length>13)history.shift();
 }
 g.save();g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';
 for(let i=0;i<history.length-1;i++){
  const u=history[i],v=history[i+1],a=Math.max(0,1-(t-u.t)/.19);
  if(Math.hypot(u.b[0]-v.b[0],u.b[1]-v.b[1])>100)continue;
  const q=(p,r,f)=>[p[0]+(r[0]-p[0])*f,p[1]+(r[1]-p[1])*f];
  const ua=q(u.a,u.b,.23),va=q(v.a,v.b,.23),ub=q(u.a,u.b,.62),vb=q(v.a,v.b,.62);
  g.globalAlpha=.35*a*a;g.fillStyle='#075dff';g.beginPath();g.moveTo(...ua);g.lineTo(...u.b);g.lineTo(...v.b);g.lineTo(...va);g.closePath();g.fill();
  g.globalAlpha=.56*a*a;g.fillStyle='#27caff';g.beginPath();g.moveTo(...ub);g.lineTo(...u.b);g.lineTo(...v.b);g.lineTo(...vb);g.closePath();g.fill();
  g.globalAlpha=.89*a;g.strokeStyle='#e2fcff';g.lineWidth=2.3;g.beginPath();g.moveTo(...u.b);g.lineTo(...v.b);g.stroke();
  if(i%2===0){const x=u.b[0]+Math.sin(i*4.6)*3,y=u.b[1]-5-12*(1-a);g.globalAlpha=.68*a;g.fillStyle='#38cfff';g.beginPath();g.arc(x,y,1.1+a,0,Math.PI*2);g.fill()}
 }
 sparks=sparks.filter(s=>t-s.t<.24);
 for(const s of sparks){const age=Math.max(0,t-s.t),fade=1-age/.24;for(let i=0;i<9;i++){
  const a=i*2.4,dx=Math.cos(a)*(12+70*age)+s.dir*26*age,dy=Math.sin(a)*(10+80*age)-age*25;
  g.globalAlpha=.86*fade;g.strokeStyle=i%3===0?'#e7fbff':'#35bcff';g.lineWidth=1.4+fade;
  g.beginPath();g.moveTo(s.x+dx*.68,s.y+dy*.68);g.lineTo(s.x+dx,s.y+dy);g.stroke();
 }}
 g.restore();
}
root.SF_KATANA=Object.freeze({arm,glove,glow,geometry,blaze,drawTrail,recordHit,resetFx});
})(typeof window==='object'?window:globalThis);
