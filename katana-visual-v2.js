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
function glow(g,clock,power,attacking=false){
 // The painted blade is left intact. Illuminate its actual cutting edge,
 // with a small traveling glint and soft reflected light on the hilt.
 const pulse=.72+.28*Math.sin(clock*5),col=power?'#b6ff4a':'#6fe8ff',bright=power?'#e8ffc9':'#e9ffff';
 g.save();g.globalCompositeOperation='lighter';g.lineCap='round';g.shadowColor=col;g.shadowBlur=attacking?22:13;
 g.strokeStyle=col;g.globalAlpha=(attacking?.52:.26)*pulse;g.lineWidth=attacking?10:7;
 g.beginPath();g.moveTo(40,-9);g.quadraticCurveTo(136,-9,230,-32);g.stroke();
 g.shadowBlur=0;g.globalAlpha=.68;g.strokeStyle=bright;g.lineWidth=1.9;g.stroke();
 const glow=g.createRadialGradient(50,0,0,50,0,58);glow.addColorStop(0,power?'#cfff7055':'#80eaff47');glow.addColorStop(1,'#54e8ff00');g.fillStyle=glow;g.globalAlpha=.68;g.fillRect(-8,-58,116,116);
 const t=(clock*.45)%1,x=42+t*179,y=-9-23*t*t;g.globalAlpha=.86*Math.sin(Math.PI*t);g.lineWidth=1.6;g.strokeStyle=bright;g.beginPath();g.moveTo(x-9,y+1);g.lineTo(x+9,y-1);g.moveTo(x,y-6);g.lineTo(x,y+6);g.stroke();g.restore();
}
root.SF_KATANA=Object.freeze({arm,glove,glow,geometry});
})(typeof window==='object'?window:globalThis);
