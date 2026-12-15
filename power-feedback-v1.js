/* Confirmed-hit feedback only. Never writes to combat objects or game state. */
(function(root){
'use strict';
const impacts=[],reactions=new WeakMap();let last=-1,active=0,lastSound=-100;
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const profiles={punch:[.72,45,.20],cross:[1.15,62,.27],flurry:[1.2,68,.29],uppercut:[1.48,82,.34],kick:[1.40,84,.33],launcher:[1.7,100,.39],spin:[1.8,105,.38],slam:[1.65,95,.38]};
function bass(audio,mag,kind,clock){
 const {ac,master,noise,muted}=audio||{};if(muted||!ac||ac.state!=='running'||!master||active>8||clock-lastSound<.05)return;
 lastSound=clock;const now=ac.currentTime,heavy=mag>1.25,dur=heavy?.21:.13;
 try{
   const o=ac.createOscillator(),gain=ac.createGain();o.type='sine';
   o.frequency.setValueAtTime(heavy?138:180,now);o.frequency.exponentialRampToValueAtTime(heavy?36:53,now+dur);
   gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(Math.min(.32,.19*mag),now+.007);gain.gain.exponentialRampToValueAtTime(.001,now+dur);
   o.connect(gain);gain.connect(master);o.start();o.stop(now+dur+.01);active++;o.onended=()=>{active--;o.disconnect();gain.disconnect()};
   if(noise){const src=ac.createBufferSource(),low=ac.createBiquadFilter(),v=ac.createGain();src.buffer=noise;low.type='bandpass';low.frequency.value=heavy?540:1400;low.Q.value=.76;v.gain.setValueAtTime(.001,now);v.gain.linearRampToValueAtTime(Math.min(.22,.11*mag),now+.005);v.gain.exponentialRampToValueAtTime(.001,now+dur*.52);src.connect(low);low.connect(v);v.connect(master);src.start();src.stop(now+dur*.55);src.onended=()=>{src.disconnect();low.disconnect();v.disconnect()}}
 }catch{}
}
function hit(e,kind,dir,point,audio,clock,powered=false){
 if(clock<last){impacts.length=0;lastSound=-100}last=clock;
 if(!profiles[kind])return false;
 const [base,r,life]=profiles[kind],mag=base*(powered?1.17:1),x=point?.[0]??e.x-dir*15,y=point?.[1]??(e.y-88);
 impacts.push({x,y,dir:dir||1,kind,clock,mag,r:r*(powered?1.14:1),life,powered});if(impacts.length>14)impacts.shift();
 reactions.set(e,{clock,mag,dir:dir||1,kind});bass(audio,mag,kind,clock);return true;
}
function monster(g,e,clock,paint){
 const a=reactions.get(e),dt=a?clock-a.clock:1;
 if(!a||dt<0||dt>.22||e.airHit||e.down>0||e.hp<=0){paint();return}
 // Slight paint-only torso recoil; original hitbox, position, enemy AI and
 // ragdoll remain unchanged. Bosses use a smaller effect.
 const z=Math.pow(1-dt/.22,2),weight=e.boss?.42:1;
 g.save();g.translate(e.x,e.y);g.rotate(a.dir*.15*a.mag*z*weight);g.scale(1-.085*z*weight,1+.055*z*weight);g.translate(-e.x,-e.y);
 try{paint()}finally{g.restore()}
}
function draw(g,clock,power){
 if(clock<last){impacts.length=0;lastSound=-100}last=clock;
 while(impacts.length&&clock-impacts[0].clock>.45)impacts.shift();
 for(const h of impacts){
  const t=(clock-h.clock)/h.life;if(t<0||t>=1)continue;
  const decay=Math.pow(1-t,1.8),r=h.r*(.38+.95*t),color=h.powered?'#a2ff32':h.mag>1.25?'#ffd080':'#7fe8ff';
  g.save();g.translate(h.x,h.y);g.scale(h.dir,1);g.globalCompositeOperation='lighter';
  // bright star for a few frames, then split into angular shock waves
  if(t<.29){
   const a=(1-t/.29)*.92;g.globalAlpha=a;g.fillStyle='#f7ffff';g.beginPath();g.moveTo(-r*.58,0);g.lineTo(-r*.13,-r*.13);g.lineTo(0,-r*.68);g.lineTo(r*.16,-r*.16);g.lineTo(r*.77,0);g.lineTo(r*.22,r*.13);g.lineTo(0,r*.65);g.lineTo(-r*.17,r*.13);g.closePath();g.fill();
  }
  g.globalAlpha=decay*.72;g.strokeStyle=color;g.lineWidth=2.7+1.8*h.mag;g.lineCap='round';
  // Wavefronts point away from the connected fist/boot.
  for(let i=0;i<(h.mag>1.25?3:2);i++){let d=r*(.25+i*.22),ry=r*(.60+i*.17);g.beginPath();g.ellipse(d,0,r*(.31+i*.09),ry,0,-1.25,1.25);g.stroke();g.globalAlpha*=.65}
  const count=h.mag>1.25?11:7;
  for(let i=0;i<count;i++){
   const a=(i/(count-1)-.5)*2.65+(h.kind==='uppercut'||h.kind==='launcher'?-.50:0),d=r*(.38+(i%4)*.12),end=d+(14+h.mag*13)*(1-t);
   const x=Math.cos(a),y=Math.sin(a);g.globalAlpha=decay*(.42+(i%3)*.18);g.strokeStyle=i%3?'#fff1c9':color;g.lineWidth=i%3?1.8:3.3;g.beginPath();g.moveTo(x*d,y*d);g.lineTo(x*end,y*end);g.stroke();
  }
  g.restore();
 }
}
root.SF_POWER_FEEDBACK=Object.freeze({hit,draw,monster,stats:()=>({impacts:impacts.length,active})});
})(typeof window==='object'?window:globalThis);
