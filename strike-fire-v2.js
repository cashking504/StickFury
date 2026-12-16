/* Sprite-local effect. Anchors are measured on the original painted 444px
 * hero cells, NOT the invisible combat rig. Called inside the exact sprite
 * transform (mirror, crouch, lift, kick style, tilt, and visual scale). */
window.SF_STRIKE_FIRE=(()=>{
 const point={2:[.944,.347],3:[.924,.310],5:[.850,.386],7:[.675,.085]};
 function anchor(i,size,ax,ay){const a=point[i];return a?[size*(a[0]-ax),size*(a[1]-ay)]:null}
 function paint(g,{i,size,ax,ay,progress,clock,power,act}){
  if(!['punch','cross','flurry','uppercut','kick','launcher','spin'].includes(act)||!point[i])return null;
  const a=anchor(i,size,ax,ay),q=Math.max(0,Math.min(1,progress)),kick=i===3||i===5;
  const r=size*(kick?.09:.072),gain=.72+.22*Math.sin(Math.PI*q),hot=power?'#3ee326':'#ff4c0a',mid=power?'#a9ff46':'#ffb52b',core=power?'#f0ffd4':'#fff4c0';
  g.save();g.translate(...a);g.rotate(i===7?-Math.PI/2:i===3?-.13:0);g.globalCompositeOperation='lighter';g.globalAlpha=gain;
  // Flame root overlaps the armored fist / boot, while the tongues curl
  // rearward in local space. No large detached ellipse around the hero.
  const glow=g.createRadialGradient(0,0,r*.10,0,0,r*1.6);glow.addColorStop(0,core);glow.addColorStop(.30,mid+'bb');glow.addColorStop(.66,hot+'77');glow.addColorStop(1,hot+'00');g.fillStyle=glow;g.fillRect(-r*1.6,-r*1.6,r*3.2,r*3.2);
  for(let j=0;j<5;j++){
   const yy=(j-2)*r*.32,w=Math.sin(clock*27+j*3.7),len=r*(1.55+j*.22+.38*w),sp=r*(.43+.10*w);
   g.fillStyle=j===2?mid:hot;g.globalAlpha=gain*(.66+j*.055);
   g.beginPath();g.moveTo(r*.75,yy);g.quadraticCurveTo(-r*.3,yy-sp,-len,yy+sp*w);g.quadraticCurveTo(-r*.48,yy+sp,r*.75,yy);g.fill();
  }
  g.globalAlpha=gain*.80;g.fillStyle=core;g.beginPath();g.ellipse(r*.13,0,r*.49,r*.30,0,0,Math.PI*2);g.fill();
  for(let j=0;j<4;j++){const z=(clock*6+j*.237)%1;g.globalAlpha=gain*(1-z);g.fillStyle=mid;g.beginPath();g.arc(-r*(.7+z*1.9),Math.sin(j*7.2+clock*4)*r*(.3+z),r*(.04+.08*(1-z)),0,Math.PI*2);g.fill()}
  g.restore();return a
 }
 return Object.freeze({anchor,paint});
})();
