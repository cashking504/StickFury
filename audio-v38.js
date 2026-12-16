/* Stick Fury original soundtrack + sound bank. Audio only; no gameplay state mutations. */
(function(root){
'use strict';
const trks=['menu','combat','boss'],mix={menu:.37,combat:.37,boss:.38},assets='audio-v38/';
const cues={"punch":[0.0,0.26],"cross":[0.38,0.29],"uppercut":[0.79,0.39],"flurry":[1.3,0.276984],"kick":[1.696984,0.39],"spinHit":[2.206984,0.43],"spin":[2.756984,0.49],"swing":[3.366984,0.13],"kickSwing":[3.616984,0.28],"knife":[4.016984,0.353991],"scratch":[4.490975,0.36],"acid":[4.970975,0.65],"gun":[5.740975,0.32],"rifle":[6.180975,0.16],"rocket":[6.460975,0.6],"boom":[7.180975,0.76],"empty":[8.060975,0.1],"footstep":[8.280975,0.13],"jump":[8.530975,0.19],"dash":[8.840975,0.28],"dodge":[9.240975,0.23],"block":[9.590975,0.31],"guard":[10.020975,0.22],"bat":[10.360975,0.31],"wave":[10.790975,0.92],"matrix":[11.830975,0.62],"power":[12.570975,1.0],"over":[13.690975,1.06],"lightning":[14.870975,0.33],"lightningImpact":[15.320975,0.49],"monsterHurt":[15.930975,0.42],"monsterDown":[16.470975,0.78],"monsterRoar":[17.370975,0.94],"bossRoar":[18.430975,1.12],"monsterWing":[19.670975,0.38],"combo":[20.170975,0.32],"pickup":[20.610975,0.5],"test":[21.230975,1.26]};
const levels={punch:.65,cross:.72,uppercut:.78,flurry:.65,kick:.82,spinHit:.85,spin:.45,swing:.28,kickSwing:.36,knife:.58,scratch:.62,acid:.53,gun:.72,rifle:.62,rocket:.76,boom:.86,empty:.26,footstep:.16,jump:.25,dash:.35,dodge:.35,block:.59,guard:.27,bat:.64,wave:.62,matrix:.59,power:.77,over:.64,lightning:.75,lightningImpact:.85,monsterHurt:.33,monsterDown:.46,monsterRoar:.38,bossRoar:.58,monsterWing:.38,combo:.45,pickup:.46,test:.72};
let ctx=null,fx=null,score=null,duck=null,buffers={},failed={},pending=null,voices=0,serial=0,playing=null,retiring=new Set(),origin=null,effectsLevel=.85,musicLevel=.8;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function level(g,n){if(!ctx||!g)return;g.gain.setTargetAtTime(n,ctx.currentTime,.025)}
function setLevels(m,e){musicLevel=clamp(Number(m)||0,0,1);effectsLevel=clamp(Number(e)||0,0,1);level(score,musicLevel);level(fx,effectsLevel)}
function init(ac,master){
 if(!ac||!master)return Promise.resolve(false);if(ctx===ac&&pending)return pending;
 ctx=ac;buffers={};failed={};voices=0;playing=null;retiring=new Set();origin=null;
 fx=ac.createGain();score=ac.createGain();duck=ac.createGain();fx.gain.value=effectsLevel;score.gain.value=musicLevel;duck.gain.value=1;fx.connect(master);score.connect(duck);duck.connect(master);
 const owner=ac;
 const load=async(name)=>{try{
  const r=await fetch(assets+name+'.mp3',{cache:'force-cache'});if(!r.ok)throw Error('audio '+r.status);
  const b=await owner.decodeAudioData(await r.arrayBuffer());if(ctx===owner)buffers[name]=b;return true;
 }catch{if(ctx===owner)failed[name]=true;return false}};
 // Effects are fetched first; tracks decode concurrently without generating waveforms on the device.
 pending=Promise.all(['effects',...trks].map(load)).then(()=>!!buffers.effects);return pending;
}
function play(k,opts={}){
 const cue=cues[k],b=buffers.effects;if(!cue||!b||!ctx||ctx.state!=='running')return false;
 // A bounded number of one-shot sources; low-priority events are dropped under pressure.
 if(voices>=16||voices>=12&&['footstep','monsterHurt','monsterWing','swing','kickSwing'].includes(k))return true;
 const volume=clamp((levels[k]||.5)*(opts.gain??1),0,1);
 if(!volume||effectsLevel===0)return true;
 const now=ctx.currentTime,s=ctx.createBufferSource(),v=ctx.createGain();
 const variance=k==='test'||k==='combo'||k==='pickup'||k==='wave'?0:((serial++%7)-3)*.019,rate=clamp((opts.rate??1)+variance,.70,1.32);
 s.buffer=b;s.playbackRate.value=rate;v.gain.value=volume;s.connect(v);let pan=null;
 if(ctx.createStereoPanner&&Number.isFinite(opts.pan)){pan=ctx.createStereoPanner();pan.pan.value=clamp(opts.pan,-.8,.8);v.connect(pan);pan.connect(fx)}else v.connect(fx);
 voices++;s.onended=()=>{voices=Math.max(0,voices-1);try{s.disconnect();v.disconnect();pan?.disconnect()}catch{}};
 const length=Math.min(cue[1],b.duration-cue[0]);if(length<=0){s.onended();return false}
 try{s.start(now,cue[0],length)}catch{s.onended();return false}
 if(['spinHit','kick','uppercut','boom','lightningImpact','power'].includes(k)){
  duck.gain.cancelScheduledValues(now);duck.gain.setTargetAtTime(.60,now,.012);duck.gain.setTargetAtTime(1,now+.13,.12);
 }
 return true;
}
function retire(entry,immediate=false){
 if(!entry)return;const t=ctx.currentTime,g=entry.g.gain;
 try{g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+(immediate?0:.48));entry.s.stop(t+(immediate?.005:.50))}catch{}
 retiring.add(entry);
}
function music(mode){
 if(!ctx||ctx.state!=='running')return false;
 if(mode==='off'||!trks.includes(mode)){if(playing){retire(playing,true);playing=null}return true}
 if(!buffers[mode])return !!playing||!failed[mode]; // loading (do not double-play the fallback score)
 if(playing?.mode===mode)return true;
 const now=ctx.currentTime;if(origin===null)origin=now;
 const old=playing;const b=buffers[mode],s=ctx.createBufferSource(),g=ctx.createGain();
 s.buffer=b;s.loop=true;s.loopStart=0;s.loopEnd=b.duration;g.gain.value=0;s.connect(g);g.connect(score);
 const entry={mode,s,g};s.onended=()=>{retiring.delete(entry);try{s.disconnect();g.disconnect()}catch{}};
 try{s.start(now,((now-origin)%b.duration+b.duration)%b.duration);g.gain.linearRampToValueAtTime(mix[mode],now+.54)}catch{s.onended();return false}
 playing=entry;if(old)retire(old); // avoid accumulating stale sources on rapid transitions
 if(retiring.size>2){const stale=retiring.values().next().value;try{stale.s.stop(now+.005)}catch{}retiring.delete(stale)}
 return true;
}
function status(){return {effects:!!buffers.effects,tracks:trks.filter(k=>!!buffers[k]).length,failed:Object.keys(failed),mode:playing?.mode||'off',voices}}
root.SF_AUDIO_V38=Object.freeze({init,setLevels,play,music,status,ready:()=>!!buffers.effects});
})(typeof window==='object'?window:globalThis);
