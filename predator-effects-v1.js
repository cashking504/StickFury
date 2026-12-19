/* Attack presentation reads real wind/active state; never applies damage. */
window.SF_PREDATOR_FX=(()=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
 function style(e){
  if(e.boss)return null;
  if(e.visualVariant==='titan')return {name:'GROUND SMASH',color:'#ffbd69',type:'slam'};
  if(e.visualVariant==='scorpion')return {name:'TAIL STING',color:'#ffbd82',type:'tail'};
  if(e.visualVariant==='watcher')return {name:'VENOM LOB',color:'#bfacff',type:'lob'};
  if(e.kind==='bat')return {name:'KNUCKLE SWEEP',color:'#d5a2ff',type:'knuckle'};
  if(e.kind==='shield')return {name:'HORN BASH',color:'#b7ff65',type:'horn'};
  if(e.kind==='runner')return {name:'CLAW RUSH',color:'#ffb75f',type:'rush'};
  if(e.kind==='gun')return {name:'ACID SPIT',color:'#9aff56',type:'acid'};
  return {name:'CLAW RAKE',color:'#ff6a78',type:'claw'};
 }
 function draw(g,e,clock,ground,a){
  if(e.hp<=0||e.stun>0||e.airHit||e.down>0)return;const s=style(e);if(!s)return;
  const d=e.face||1,active=e.pAtk==='rush'&&e.pA>0||e.eAtk==='lunge'&&e.eA>0,release=Math.max(a.release||0,active?.75:0);
  let wind=a.wind>0;
  if(!wind&&!release)return;
  const c=s.color;g.save();
  if(wind){
   // Ground telegraph: attack-specific colour and a restrained pulse.
   const q=clamp(1-a.wind,0,1);g.globalAlpha=.38+.3*q;g.strokeStyle=c;g.lineWidth=2;
   if(s.type==='rush'&&e.pAtk==='rush'){const x=e.x+d*45,span=100;g.beginPath();g.moveTo(x,ground-5);g.lineTo(x+d*span,ground-5);g.lineTo(x+d*(span-14),ground-13);g.moveTo(x+d*span,ground-5);g.lineTo(x+d*(span-14),ground+3);g.stroke()}
   else if(s.type==='knuckle'||s.type==='horn'){g.beginPath();g.ellipse(e.x+d*24,ground-3,s.type==='knuckle'?70:53,6,0,0,TAU);g.stroke()}
  }
  if(release>0){
   g.globalCompositeOperation='lighter';g.globalAlpha=.82*Math.pow(release,1.2);g.strokeStyle=c;g.lineCap='round';g.lineWidth=3.6;
   const x=e.x,y=e.y;
   if(s.type==='knuckle'){g.beginPath();g.moveTo(x+d*5,y-139);g.quadraticCurveTo(x+d*119,y-165,x+d*130,y-59);g.stroke();g.globalAlpha*=.7;g.lineWidth=1.9;g.beginPath();g.moveTo(x+d*12,y-128);g.quadraticCurveTo(x+d*112,y-149,x+d*120,y-50);g.stroke()}
   if(s.type==='horn'){for(let i=0;i<3;i++){g.beginPath();g.moveTo(x+d*(42-i*8),y-127+i*17);g.lineTo(x+d*(117-i*9),y-111+i*17);g.stroke()}}
   if(s.type==='slam'&&e.eAtk==='rec'){const r=20+(1-release)*135;g.beginPath();g.ellipse(x,ground-3,r,Math.max(4,r*.10),0,0,TAU);g.stroke();g.globalAlpha*=.65;for(let i=0;i<5;i++){g.beginPath();g.moveTo(x+(i-2)*r*.38,ground-3);g.lineTo(x+(i-2)*r*.44,ground-22-i%2*9);g.stroke()}}
   if(s.type==='tail'&&active){g.beginPath();g.moveTo(x-d*58,y-136);g.quadraticCurveTo(x+d*93,y-157,x+d*96,y-50);g.stroke()}
   if(s.type==='rush'&&active){for(let i=0;i<3;i++){g.beginPath();g.moveTo(x-d*(96-i*12),y-67-i*17);g.lineTo(x-d*17,y-70-i*17);g.stroke()}}
   if(s.type==='lob'&&e.eX!==undefined){let from=window.SF_SPECIES.mouthWorld(e),to=e.eX;g.globalAlpha=.7*release;g.beginPath();g.moveTo(from[0],from[1]);g.quadraticCurveTo((from[0]+to)*.5,from[1]-65,to,ground-10);g.stroke()}
   if(s.type==='acid'&&a.close){g.beginPath();g.moveTo(x+d*64,y-139);g.quadraticCurveTo(x+d*107,y-126,x+d*91,y-87);g.stroke()}
  }
  g.restore()
 }
 return Object.freeze({style,draw});
})();
