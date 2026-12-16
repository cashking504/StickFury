/* Original monster voices only. No new impact graphics or combat changes. */
(function(root){
'use strict';
const seen=new WeakMap(),gates={};let lastClock=-1,activeNodes=0,voices=0;
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
function voice(audio,e,event,clock){
 const {ac,master,noise,muted,effectsLevel=1}=audio||{};
 if(muted||effectsLevel<=0||!ac||ac.state!=='running'||!master||activeNodes>=12)return false;
 const type=e.boss?'boss':e.kind==='bat'?'brute':e.kind==='gun'?'spitter':e.kind==='shield'?'armored':'crawler';
 const gate=type+event;if(clock-(gates[gate]??-100)<(event==='attack'?.7:event==='death'?.2:.15))return false;gates[gate]=clock;
 const key=event==='land'?'footstep':event==='death'?'monsterDown':event==='hurt'?'monsterHurt':e.boss?'bossRoar':e.kind==='gun'?'monsterWing':'monsterRoar';
 const pitch=type==='boss'?.76:type==='brute'?.87:type==='spitter'?1.17:type==='armored'?.91:1.07;
 if(root.SF_AUDIO_V38?.play(key,{rate:pitch,gain:event==='land'?.70:e.boss?1.32:.95})){voices++;return true}
 const profile={boss:[54,440,1300],brute:[77,570,1450],spitter:[134,1050,2650],armored:[66,390,940],crawler:[114,780,1930]}[type];
 const [base,lo,hi]=profile,death=event==='death',attack=event==='attack',land=event==='land',dur=land?.16:death?(e.boss?1.05:.5):attack?(e.boss?.85:.32):.21,now=ac.currentTime;
 try{
  const osc=ac.createOscillator(),body=ac.createBiquadFilter(),level=ac.createGain(),mod=ac.createOscillator(),modGain=ac.createGain();
  osc.type=type==='spitter'?'triangle':'sawtooth';osc.frequency.setValueAtTime(base*(attack?.85:1.30),now);osc.frequency.exponentialRampToValueAtTime(Math.max(25,base*(attack?1.25:death?.38:.55)),now+dur);
  mod.type='triangle';mod.frequency.value=type==='boss'?21:34;modGain.gain.value=base*.13;mod.connect(modGain);modGain.connect(osc.frequency);
  body.type='bandpass';body.frequency.setValueAtTime(lo*(attack?.78:1.2),now);body.frequency.exponentialRampToValueAtTime(Math.max(90,lo*(death?.5:.75)),now+dur);body.Q.value=1.25;osc.connect(body);body.connect(level);level.connect(master);
  level.gain.setValueAtTime(.001,now);level.gain.exponentialRampToValueAtTime((e.boss?.30:land?.11:.19)*effectsLevel,now+Math.min(.035,dur*.2));level.gain.exponentialRampToValueAtTime(.001,now+dur);
  mod.start(now);mod.stop(now+dur+.02);osc.start(now);osc.stop(now+dur+.02);activeNodes++;
  osc.onended=()=>{activeNodes=Math.max(0,activeNodes-1);try{osc.disconnect();mod.disconnect();body.disconnect();level.disconnect();modGain.disconnect()}catch{}};
  if(noise){const n=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();n.buffer=noise;f.type='bandpass';f.frequency.value=hi;f.Q.value=1.1;v.gain.setValueAtTime(.001,now);v.gain.linearRampToValueAtTime((land?.16:e.boss?.18:.09)*effectsLevel,now+.024);v.gain.exponentialRampToValueAtTime(.001,now+dur);n.connect(f);f.connect(v);v.connect(master);n.start(now);n.stop(now+dur+.01);n.onended=()=>{n.disconnect();f.disconnect();v.disconnect()}}
  voices++;return true;
 }catch{return false}
}
function reset(clock){if(clock<lastClock){for(const k of Object.keys(gates))delete gates[k]}lastClock=clock}
function hit(e,audio,clock){
 reset(clock);
 voice(audio,e,e.hp<=0?'death':'hurt',clock);
 const before=seen.get(e)||{};seen.set(e,{...before,hp:e.hp,wind:e.wind||0,down:e.down||0,bounce:e.flopBounce||0,phase:e.phase||1});
}
function observe(enemies,fallen,audio,clock,playerX){
 reset(clock);for(const e of [...enemies,...fallen]){
  const old=seen.get(e),wind=e.wind||0,down=e.down||0,bounce=e.flopBounce||0,phase=e.phase||1,near=Math.abs(e.x-playerX)<420||e.boss;
  if(near&&e.hp>0&&(!old||old.wind<=0)&&wind>0)voice(audio,e,'attack',clock);
  if(near&&old&&phase>old.phase&&e.boss)voice(audio,e,'attack',clock);
  if(near&&old&&((down>0&&old.down<=0)||bounce>old.bounce))voice(audio,e,'land',clock);
  seen.set(e,{hp:e.hp,wind,down,bounce,phase});
 }

}
root.SF_MONSTER_VOICES=Object.freeze({hit,observe,voice,stats:()=>({voices,activeNodes})});
})(typeof window==='object'?window:globalThis);
