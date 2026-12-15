/* SF_MONSTERS 1.0: original painted enemy sprites, visual-only.
   Read-only enemy movement, windup, cooldown, ragdoll state. No damage,
   movement, attack timing, collision, input, spawn, wave or scoring changes. */
window.SF_MONSTERS=(()=>{
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const image=src=>{const i=new Image();i.src=src;return i};
 const regular=image('monster-atlas-v1.webp'),boss=image('boss-atlas-v1.webp');
 // Native alpha bounding boxes of the 16 regular and 4 boss poses.
 const rows=[
  [[22,10,321,258],[366,9,694,258],[744,10,1048,258],[1074,13,1441,258]],
  [[22,277,327,530],[373,278,693,528],[738,281,1029,530],[1067,276,1448,529]],
  [[25,547,307,795],[376,547,692,794],[749,552,1022,792],[1057,555,1443,793]],
  [[11,813,313,1063],[364,818,656,1062],[707,820,1022,1062],[1035,822,1447,1062]]
 ];
 const bossFrames=[[10,11,573,570],[644,10,1244,568],[5,626,561,1170],[566,640,1312,1169]];
 const hues=['#ff4657','#c08aff','#ffac46','#baff62'];
 function kindOf(e){return e.boss?-1:e.kind==='bat'?1:e.kind==='gun'?2:e.kind==='shield'?3:0}
 function frameOf(e){
  if(e.airHit||e.down>0)return 0;
  if(e.stun>0)return e.flash>.075?3:0;
  // Anticipation then extension. Retain a short visual follow-through after
  // the authoritative wind timer reaches zero; no action state is written.
  const wind=e.wind||0,cd=e.cd||0,attackCD=e.boss?2.3:e.kind==='gun'?2.1:e.kind==='runner'?.73:1.12;
  if(wind>0)return wind<(e.kind==='gun'?.34:e.boss?.23:.14)?3:0;
  const since=attackCD-cd;
  const duration=e.boss?.65:e.kind==='gun'?.48:e.kind==='bat'?.33:.17;
  if(cd>0&&since>=duration-.04&&since<duration+.14&&!e.walking)return 3;
  if(e.walking&&Math.abs(e.mv||0)>6){
   return [0,1,0,2][Math.floor(((e.walk||0)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)/(Math.PI*.5))];
  }
  return 0;
 }
 function fallback(g,color,h){
  // A non-human silhouette while artwork is loading. Never substitute the hero.
  g.fillStyle='#172029';g.strokeStyle=color;g.lineWidth=2;
  g.beginPath();g.moveTo(-h*.45,-h*.14);g.lineTo(-h*.30,-h*.55);g.lineTo(-h*.23,-h*.78);g.lineTo(-h*.1,-h*.98);g.lineTo(0,-h*.81);g.lineTo(h*.13,-h*.9);g.lineTo(h*.22,-h*.65);g.lineTo(h*.47,-h*.52);g.lineTo(h*.29,-h*.13);g.lineTo(h*.20,0);g.lineTo(0,0);g.lineTo(-h*.04,-h*.2);g.lineTo(-h*.19,0);g.lineTo(-h*.35,0);g.closePath();g.fill();g.stroke();
  g.fillStyle=color;g.beginPath();g.ellipse(h*.13,-h*.69,h*.052,h*.021,-.2,0,Math.PI*2);g.fill();
 }
 function draw(g,e,clock,ground){
  const type=kindOf(e),big=type<0,frames=big?bossFrames:rows[type],atlas=big?boss:regular;
  const color=big?'#ff743c':hues[type],frame=frameOf(e),b=frames[frame],sw=b[2]-b[0],sh=b[3]-b[1];
  const h=big?211:e.kind==='bat'?163:e.kind==='runner'?140:151;
  const k=h/(big?559:253),w=sw*k,dh=sh*k;
  const flop=!!(e.airHit||e.down>0),moving=!!e.walking&&!flop,wind=e.wind||0,impact=Math.max(0,Math.min(1,(e.flash||0)/.14)),stagger=!flop&&e.stun>0,hitDir=e.hitDir||-(e.face||1),rage=big&&(e.phase||1)>=3;
  const walkPhase=e.walk||0,breath=Math.sin(clock*3+(e.x||0)*.017);
  const bob=moving?Math.abs(Math.sin(walkPhase*2))*2.4:0;
  let sx=1,dx=-w*(frame===3?(big?.44:.43):.50);
  // The spitter's extended cannon is visually kept near the existing
  // projectile origin, rather than changing any shot coordinates.
  if(type===2&&frame===3){sx=.68;dx=58/sx-w;}
  g.save();
  g.translate(e.x,e.y-1-bob);
  if(flop){const angle=e.angle||0;const rest=e.down>0&&e.y>=ground-2;g.translate(0,-h*.43+(rest?h*.30:0));g.rotate(angle);g.translate(0,h*.43)}
  else if(stagger){const recoil=.16*impact+.10*Math.sin((e.stun||0)*17)*Math.min(1,e.stun/.28);g.translate(0,-h*.39);g.rotate(hitDir*recoil);g.scale(1+.055*impact,1-.065*impact);g.translate(0,h*.39)}
  else if(moving){g.rotate(clamp((e.mv||0)/1450,-.095,.095))}
  else if(wind>0&&frame===0){const charge=clamp(wind/(big?.65:e.kind==='bat'?.33:.2),0,1);g.translate(0,-h*.2);g.rotate(-e.face*(.045+.08*charge));g.scale(1+.05*charge,1-.04*charge);g.translate(0,h*.2)}
  g.scale(e.face||1,1);
  if(!flop&&!moving&&frame===0)g.scale(1+.008*breath,1-.012*breath);
  if(frame===3&&!flop)g.scale(sx,1);
  if(atlas.complete&&atlas.naturalWidth>0){
    if(rage){g.shadowColor='#ff593a';g.shadowBlur=13;g.filter='saturate(1.3) brightness(1.12)'}
    if(e.flash>0){g.filter='brightness('+(1+impact*.60).toFixed(2)+') saturate(.92)';g.shadowColor='#ffd2aa';g.shadowBlur=5*impact}

    g.drawImage(atlas,b[0],b[1],sw,sh,dx,-dh,w,dh);
    if(rage&&!flop){g.shadowBlur=0;g.filter='none';g.globalCompositeOperation='lighter';g.globalAlpha*=.13+.08*Math.sin(clock*8);const glow=g.createRadialGradient(w*.1,-dh*.55,1,w*.1,-dh*.55,dh*.45);glow.addColorStop(0,'#ff6c24');glow.addColorStop(1,'#ff481b00');g.fillStyle=glow;g.fillRect(-w*.5,-dh,w,dh)}

  }else fallback(g,color,h);
  g.restore();
 }
 function bossHUD(g,e,W,wave){
  const bw=Math.min(440,W-30),x=(W-bw)/2,y=6,ratio=clamp(e.hp/e.max,0,1);
  g.save();
  g.fillStyle='#0a0b14ed';g.fillRect(x-4,y-2,bw+8,27);
  g.strokeStyle='#f2743c';g.lineWidth=1.5;g.strokeRect(x-4,y-2,bw+8,27);
  g.fillStyle='#38242b';g.fillRect(x,y+13,bw,9);
  const grad=g.createLinearGradient(x,0,x+bw,0);grad.addColorStop(0,'#f33b55');grad.addColorStop(1,'#ffb85d');g.fillStyle=grad;g.fillRect(x,y+13,bw*ratio,9);
  g.fillStyle='#f7c48d';for(const v of [1/3,2/3])g.fillRect(x+bw*v-1,y+12,2,11);

  g.fillStyle='#fff2d8';g.font='900 10px system-ui';g.textAlign='left';g.fillText('INFERNO WARDEN · '+((e.phase||1)>=3?'ENRAGED':'PHASE '+(e.phase||1)),x,y+9);
  g.textAlign='right';g.fillText('BOSS ROUND '+wave,x+bw,y+9);
  g.restore();
 }
 return Object.freeze({version:'2.0.0',draw,bossHUD,frameOf,kindOf,ready:()=>regular.complete&&regular.naturalWidth>0&&boss.complete&&boss.naturalWidth>0});
})();
