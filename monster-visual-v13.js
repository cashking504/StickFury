/* SF_MONSTERS 9.0: original painted enemy sprites, visual-only.
   Read-only enemy movement, windup, cooldown, ragdoll state. No damage,
   movement, attack timing, collision, input, spawn, wave or scoring changes. */
window.SF_MONSTERS=(()=>{
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const image=src=>{const i=new Image();i.src=src;return i};
 const regular=image('monster-atlas-v1.webp'),boss=image('campaign-boss-atlas-v1.webp');
 // Native alpha bounding boxes of the 16 regular and 4 boss poses.
 const rows=[
  [[22,10,321,258],[366,9,694,258],[744,10,1048,258],[1074,13,1441,258]],
  [[22,277,327,530],[373,278,693,528],[738,281,1029,530],[1067,276,1448,529]],
  [[25,547,307,795],[376,547,692,794],[749,552,1022,792],[1057,555,1443,793]],
  [[11,813,313,1063],[364,818,656,1062],[707,820,1022,1062],[1035,822,1447,1062]]
 ];
 // Exact isolated alpha bounds for five distinctive boss pairs (idle, lunge).
 const pairs=[
  [[55,5,451,249],[530,8,1002,247]],
  [[76,257,433,545],[518,256,1007,543]],
  [[61,545,441,830],[518,547,1018,828]],
  [[61,831,429,1118],[516,839,1022,1116]],
  [[12,1118,445,1530],[465,1128,1009,1530]]
 ];
 const bossIds=new WeakMap();
 const bossId=(e,wave=1)=>e.visualBossChapter??bossIds.get(e)??SF_CAMPAIGN.tier(wave);
 const bossProfile=(e,wave=1)=>SF_CAMPAIGN.stages[bossId(e,wave)];
 const bossArt=(e,wave=1)=>bossProfile(e,wave).art??bossId(e,wave);
 const hues=['#ff4657','#c08aff','#ffac46','#baff62'];
 function kindOf(e){return e.boss?-1:e.kind==='bat'?1:e.kind==='gun'?2:e.kind==='shield'?3:0}
 // Read-only attack presentation: watch the existing simulation wind timer
 // instead of inventing a hit or modifying enemy AI, position or damage.
 const attacks=new WeakMap();
 function observe(enemies,clock,ground=360,wave=1){
  for(const e of enemies){
   if(e.boss&&!bossIds.has(e))bossIds.set(e,SF_CAMPAIGN.tier(wave));
   if(e.boss)SF_MONSTER_FRAMES.prepare(4+bossArt(e,wave));else window.SF_PREDATOR_GAIT?.prepare(window.SF_PREDATOR_GAIT.key(e));
   let last=attacks.get(e),wind=Math.max(0,e.wind||0),interrupted=e.hp<=0||e.stun>0||e.airHit||e.down>0||e.y<ground-5;
   if(!last||clock<last.clock)last={wind:0,release:-100,started:clock,span:0,special:false,close:false,clock};
   if(interrupted){last.release=-100;last.wind=0;last.special=false;last.close=false}
   else{
    if(wind>0&&last.wind<=0){last.started=clock;last.span=wind;last.special=!!(e.boss&&e.special>0);last.close=!!e.close;last.release=-100}
    if(last.wind>0&&wind<=0){last.release=clock;}
    last.wind=wind;
   }
   last.clock=clock;attacks.set(e,last)
  }
 }
 function attackState(e,clock){
  if(e.airHit||e.down>0||e.stun>0||e.hp<=0)return {wind:0,release:0,special:false,close:false};
  const last=attacks.get(e),wind=e.wind>0?clamp(e.wind/(last?.span||e.wind),0,1):0;
  const after=last?clock-last.release:10,release=after>=0&&after<.30?1-after/.30:0;
  return {wind,release,special:!!(last?.special&&((e.wind||0)>0||release>0)),close:!!(last?.close&&((e.wind||0)>0||release>0))};
 }
 function frameOf(e,clock=attacks.get(e)?.clock||0){
  if(e.airHit||e.down>0)return 0;
  if(e.stun>0)return e.flash>.075?3:0;
  const a=attackState(e,clock);
  if(a.release>0)return 3;
  if(a.wind>0)return a.wind<.22&&(e.kind!=='gun'||a.close)?3:0;
  if(e.walking&&Math.abs(e.mv||0)>6)return [0,1,0,2][Math.floor(((e.walk||0)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)/(Math.PI*.5))];
  return 0;
 }
  function fallback(g,color,h){
  // A non-human silhouette while artwork is loading. Never substitute the hero.
  g.fillStyle='#172029';g.strokeStyle=color;g.lineWidth=2;
  g.beginPath();g.moveTo(-h*.45,-h*.14);g.lineTo(-h*.30,-h*.55);g.lineTo(-h*.23,-h*.78);g.lineTo(-h*.1,-h*.98);g.lineTo(0,-h*.81);g.lineTo(h*.13,-h*.9);g.lineTo(h*.22,-h*.65);g.lineTo(h*.47,-h*.52);g.lineTo(h*.29,-h*.13);g.lineTo(h*.20,0);g.lineTo(0,0);g.lineTo(-h*.04,-h*.2);g.lineTo(-h*.19,0);g.lineTo(-h*.35,0);g.closePath();g.fill();g.stroke();
  g.fillStyle=color;g.beginPath();g.ellipse(h*.13,-h*.69,h*.052,h*.021,-.2,0,Math.PI*2);g.fill();
 }
 // Larger monsters, feet anchored. Sizes are deliberate visual proportions only.
 function metrics(e,wave=1){
  const b=bossProfile(e,wave);
  return e.boss?{height:b.h,shadowRadius:Math.round(b.h*.20),aspect:.86}:{
   height:({bat:219,runner:202,gun:222,shield:211,fist:210})[e.kind]||194,
   shadowRadius:37,aspect:.90
  };
 }
 function draw(g,e,clock,ground,wave=1){
  const type=kindOf(e),big=type<0,bp=bossProfile(e,wave),frames=big?pairs[bossArt(e,wave)]:rows[type],atlas=big?boss:regular;
  const color=big?bp.col:e.kind==='runner'?'#ff547f':hues[type],a=attackState(e,clock);
  if(!big&&window.SF_PREDATOR_GAIT?.draw(g,e,clock,ground,a))return;
  if(!big&&e.visualVariant&&window.SF_ELITES?.draw(g,e,clock,ground,a)){window.SF_PREDATOR_FX?.draw(g,e,clock,ground,a);return;}
  if(!big&&(type===0||type===2)&&window.SF_SPECIES){const pose=e.pAtk==='rush'&&e.pA>0?{...a,release:Math.max(a.release,.82),wind:0}:a;if(SF_SPECIES.draw(g,e,clock,ground,pose)){window.SF_PREDATOR_FX?.draw(g,e,clock,ground,pose);return;}}
  const flop0=!!(e.airHit||e.down>0),stagger0=e.stun>0,walking=!!(e.walking||e.moveState==='dodge')&&!flop0&&!stagger0;
  const powered=big&&e.power&&e.powerA>0&&e.power!=='void'&&!(e.powerT>0);
  const charging=!flop0&&!stagger0&&(a.wind>0||e.powerT>0);
  const striking=!flop0&&!stagger0&&!charging&&(a.release>0||powered);
  const mode=flop0?'fall':stagger0?'recoil':striking?'strike':charging?'wind':walking?'walk':'idle';
  const rigId=big?4+bossArt(e,wave):type,rigReady=SF_MONSTER_FRAMES.ready(rigId);
  const frame=rigReady?(striking?3:0):frameOf(e,clock),b=frames[big?(frame===3?1:0):frame],sw=b[2]-b[0],sh=b[3]-b[1];
  const m=metrics(e,wave),h=m.height;
  const k=h/(big?sh:253),w=big?Math.min(sw*k*m.aspect,h*(bossArt(e,wave)===4?1.34:1.35)):sw*k*m.aspect,dh=sh*k;
  const flop=!!(e.airHit||e.down>0),moving=!!e.walking&&!flop,wind=e.wind||0,impact=Math.max(0,Math.min(1,(e.flash||0)/.14)),stagger=!flop&&e.stun>0,hitDir=e.hitDir||-(e.face||1),rage=big&&(e.phase||1)>=3;
  const walkPhase=e.walk||0,breath=Math.sin(clock*3+(e.x||0)*.017);
  // More legible gait: two phases per step, contact compression and stride lean.
  const pace=Math.min(1,Math.abs(e.mv||0)/(big?150:210)),step=Math.sin(walkPhase*2);
  const bob=0; // actual contact frame is grounded; no whole body suspension
  const phase=mode==='walk'?(e.moveState==='dodge'?clamp(1-(e.dodgeT||0)/.28,0,.999):((walkPhase/(Math.PI*2))%1+1)%1):
   mode==='fall'?(e.down>0?(e.hp>0&&e.down<.28?clamp(e.down/.28,0,.999):clamp(.80+(e.flopAge||0)*.9,0,.999)):clamp((e.flopAge||0)/.50,0,.999)):mode==='recoil'?(e.flash>0?clamp((1-e.flash/.14)*.65,0,.65):clamp(.65+(1-clamp(e.stun/.27,0,1))*.35,0,.999)):mode==='wind'?clamp(1-a.wind,0,.999):mode==='strike'?clamp(powered?1-e.powerA/({lunge:.38,acid:.2,lava:.2,frost:.3,shock:.35}[e.power]||.35):1-a.release,0,.999):((clock*.39+e.x*.003)%1+1)%1;
  if(moving&&Math.abs(e.y-ground)<6){
   g.save();g.translate(e.x,e.y+1);g.globalAlpha=.22*pace;g.fillStyle=color;
   for(let i=0;i<3;i++){const z=(clock*3+i*.33)%1,xx=-Math.sign(e.mv||e.face)*(10+z*(25+30*pace));g.beginPath();g.ellipse(xx,-z*12,4+z*9,2+z*4,0,0,Math.PI*2);g.fill()}g.restore();
  }
  let sx=1,dx=-w*(frame===3?(big?.44:.43):.50);
  // The spitter's extended cannon is visually kept near the existing
  // projectile origin, rather than changing any shot coordinates.
  if(type===2&&frame===3&&!a.close){sx=.68;dx=58/sx-w;}
  g.save();
  g.translate(e.x,e.y-1-bob);
  // First fold the legs and upper body, then roll only as the ground catches
  // the enemy. No airborne rigid spin; recovering creatures unfold in place.
  if(flop){
   const down=e.down>0&&e.y>=ground-2,age=e.flopAge||0,ease=x=>x*x*(3-2*x);
   const angle=down?(e.hp>0&&e.down<.28?hitDir*1.44*ease(clamp(e.down/.28,0,1)):hitDir*(.57+.87*ease(clamp(age/.22,0,1)))):clamp((e.angle||0)*.42,-.67,.67);
   const centerX=dx+w*.50,centerY=-dh*.50,extent=Math.abs(Math.cos(angle))*dh*.50+Math.abs(Math.sin(angle))*w*.45;
   g.translate(0,-extent);g.rotate(angle);g.translate(-centerX*(e.face||1),-centerY);
  }
  else if(stagger){g.rotate(hitDir*(rigReady?.026:.09)*impact)}
  else if(moving){const lean=clamp((e.mv||0)/(big?4800:3900),-.05,.05)+.009*Math.sin(walkPhase);g.transform(1,0,-lean,1,0,0)}
  else if(a.wind>0){g.rotate(-e.face*.025*(1-a.wind))}
  else if(a.release>0){g.rotate(e.face*.035*Math.sin(Math.PI*a.release))}
  g.scale(e.face||1,1);
  if(big&&e.blink>0)g.globalAlpha*=1-.76*clamp(e.blink,0,1);
  if(!rigReady&&!flop&&!moving&&frame===0)g.scale(1+.008*breath,1-.012*breath);
  if(frame===3&&!flop)g.scale(sx,1);
  if(atlas.complete&&atlas.naturalWidth>0){
    // No per-enemy Canvas filter/shadow surface: high-detail art is baked.

    if(!(rigReady&&SF_MONSTER_FRAMES.paint(g,rigId,mode,phase,dx,-dh,w,dh,SF_JAW.profile(rigId,mode,SF_JAW.openness(e,a,clock,mode)))))g.drawImage(atlas,b[0],b[1],sw,sh,dx,-dh,w,dh);
    if(impact>.1&&!flop){g.save();g.globalAlpha=.54*impact;g.fillStyle='#ffcc83';g.beginPath();g.ellipse(w*.14,-dh*.54,5+3*impact,2.6,-.35,0,Math.PI*2);g.fill();g.restore()}

  }else fallback(g,color,h);
  if(big&&bp.ascended&&!flop){
   g.save();g.globalCompositeOperation='lighter';g.strokeStyle=bp.col;g.fillStyle=bp.light;g.lineWidth=2;
   const pulse=.45+.20*Math.sin(clock*4.1),r=h*.35;
   g.globalAlpha=pulse;g.beginPath();g.ellipse(0,-3,r,9,0,0,Math.PI*2);g.stroke();
   for(let i=0;i<5;i++){const q=(clock*.54+i/5)%1,x=Math.sin(i*2.4+clock*.8)*r,y=-q*h*.91;g.globalAlpha=(1-q)*.67;g.beginPath();g.moveTo(x,y+9);g.lineTo(x+4,y+3);g.lineTo(x-2,y);g.lineTo(x+6,y-10);g.stroke()}
   g.globalAlpha=.74;g.beginPath();g.ellipse(w*.06,-h*.48,3.3,3.3,0,0,Math.PI*2);g.fill();g.restore();
  }
  if(big&&!flop&&(e.phase||1)>1){
   g.save();g.globalCompositeOperation='screen';g.globalAlpha=.28+.10*Math.sin(clock*5);g.strokeStyle=color;g.lineWidth=2;
   g.beginPath();g.ellipse(0,-3,h*.38,8,0,0,Math.PI*2);g.stroke();
   for(let i=0;i<9;i++){const q=(clock*.6+i/9)%1,x=Math.sin(i*3.9+clock)*h*.4,y=-q*h*.92;g.globalAlpha=(1-q)*.36;g.fillStyle=color;g.beginPath();g.arc(x,y,1.3+(i%3)*.5,0,Math.PI*2);g.fill()}
   g.restore();
  }
  // Telegraph actual windup without showing false contact. A short swipe/
  // discharge exists only after the real wind timer releases normally.
  if(!flop&&!stagger&&(a.wind>0||a.release>0)){
   g.save();g.globalCompositeOperation='lighter';
   if(a.wind>0){
    const charge=1-a.wind,xx=(type===2?.39:.18)*h,yy=-h*.59,r=h*(.10+.05*charge);
    const halo=g.createRadialGradient(xx,yy,1,xx,yy,r);halo.addColorStop(0,color);halo.addColorStop(1,color+'00');g.globalAlpha=.20+.30*charge;g.fillStyle=halo;g.fillRect(xx-r,yy-r,r*2,r*2);
   }
   if(a.release>0){
    const f=Math.pow(a.release,1.8);
    // No drawn hit spark on the hero unless the game itself records damage.
    if(type===2&&!a.close){const xx=Math.min(58,w*.35),yy=-94;g.globalAlpha=.72*f;g.fillStyle='#ffd99b';g.beginPath();g.moveTo(xx-5,yy);g.lineTo(xx+18,yy-12);g.lineTo(xx+9,yy);g.lineTo(xx+26,yy+7);g.lineTo(xx+1,yy+8);g.closePath();g.fill()}
    else if(!a.special&&big){
     const reach=big?100:type===1?111:type===2?80:72,xx=reach*.58,yy=-h*.54;
     g.lineCap='round';
     for(let i=0;i<(type===0?3:2);i++){g.globalAlpha=f*(.7-i*.16);g.strokeStyle=big?color:type===0?'#ff7587':type===1?'#dcacff':type===3?'#d0ff8b':'#ffbd6b';g.lineWidth=4.2-i*.6;
      g.beginPath();g.ellipse(xx-i*5,yy+i*9,reach*.43,h*.28,type===1?.38:type===3?-.13:-.25,-1.21,1.22);g.stroke()}
    }
   }
   g.restore()
  }
  g.restore();
  if(big)SF_MONSTER_POWER_FX.boss(g,e,ground,clock,h);else window.SF_PREDATOR_FX?.draw(g,e,clock,ground,a);
 }
 function bossHUD(g,e,W,wave){
  const bp=bossProfile(e,wave),bw=Math.min(440,W-30),x=(W-bw)/2,y=6,ratio=clamp(e.hp/e.max,0,1);
  g.save();
  g.fillStyle='#0a0b14ed';g.fillRect(x-4,y-2,bw+8,27);
  g.strokeStyle=bp.col;g.lineWidth=1.5;g.strokeRect(x-4,y-2,bw+8,27);
  g.fillStyle='#38242b';g.fillRect(x,y+13,bw,9);
  const grad=g.createLinearGradient(x,0,x+bw,0);grad.addColorStop(0,bp.col);grad.addColorStop(1,bp.light);g.fillStyle=grad;g.fillRect(x,y+13,bw*ratio,9);
  g.fillStyle='#f7c48d';for(const v of [1/3,2/3])g.fillRect(x+bw*v-1,y+12,2,11);

  g.fillStyle='#fff2d8';g.font='900 10px system-ui';g.textAlign='left';g.fillText(bp.name+' · '+((e.phase||1)>=3?'RAGE':'PHASE '+(e.phase||1)),x,y+9);
  g.textAlign='right';g.fillText(wave===50?'FINAL BOSS':'WAVE '+wave,x+bw,y+9);
  g.restore();
 }
 return Object.freeze({version:'9.0.0',draw,bossHUD,frameOf,kindOf,observe,attackState,metrics,ready:()=>regular.complete&&regular.naturalWidth>0&&boss.complete&&boss.naturalWidth>0});
})();
