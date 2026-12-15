/* Optional visual rehearsal. Plays the game's renderer and power-feedback
 * on a dummy target; not a balance test or extra gameplay mechanic. */
(function(){
'use strict';
if(new URLSearchParams(location.search).get('power')!=='1')return;
const moves=[
 {label:'Jab',act:'punch',combo:0,kind:'punch',peak:.43,dur:.36},
 {label:'Heavy cross',act:'punch',combo:1,kind:'cross',peak:.43,dur:.42},
 {label:'Combo finisher',act:'punch',combo:2,kind:'flurry',peak:.47,dur:.42},
 {label:'Uppercut',act:'upper',combo:0,kind:'uppercut',peak:.43,dur:.46},
 {label:'Front kick',act:'kick',combo:0,kind:'kick',peak:.44,dur:.56},
 {label:'Power side kick',act:'kick',combo:1,kind:'kick',peak:.49,dur:.66},
 {label:'Roundhouse',act:'kick',combo:2,kind:'kick',peak:.52,dur:.61},
 {label:'360° kick',act:'kick',combo:2,kind:'spin',peak:.52,dur:.62,spin:true}
];
const panel=document.createElement('section');panel.id='power-lab';
panel.innerHTML=`<style>
#power-lab{position:fixed;inset:0;z-index:999999;background:#090f1b;color:#effaff;font:600 14px system-ui;display:flex;flex-direction:column;align-items:center;overflow:auto;gap:12px;padding:max(14px,env(safe-area-inset-top)) 14px max(14px,env(safe-area-inset-bottom));touch-action:pan-y}
#power-lab *{touch-action:pan-y}#power-lab .pl-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;width:min(100%,760px)}
#power-lab h1{font-size:clamp(22px,4vw,36px);margin:0;font-weight:900;font-style:italic;letter-spacing:-.03em}
#power-lab a,#power-lab button{font:800 13px system-ui;border:1px solid #52687d;color:#dff4ff;border-radius:8px;padding:12px;background:#17283c;cursor:pointer;text-decoration:none}
#power-lab a{color:#8affd9;border-color:#6ee7b7}#power-lab button[aria-pressed=true]{background:#5c321c;color:#fff2ce;border-color:#ffbb67}
#power-lab .pl-actions{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;width:min(100%,760px)}
#power-lab canvas{width:min(100%,760px);height:auto;max-height:57vh;object-fit:contain;background:#111d2b;border:1px solid #34495d;border-radius:12px}
#power-lab .pl-foot{display:flex;width:min(100%,760px);align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#power-lab small{color:#9db1c3}#power-lab input{touch-action:pan-x;width:min(160px,36vw);accent-color:#ffad5b}
@media(max-width:540px){#power-lab{gap:8px}#power-lab .pl-actions{grid-template-columns:repeat(2,minmax(0,1fr))}#power-lab button{padding:9px;font-size:12px}#power-lab canvas{max-height:42vh}}
</style><div class="pl-head"><div><h1>POWER STRIKE LAB</h1><small>Tap an attack to see the animation and impact on a practice monster.</small></div><a href="./">PLAY MISSION</a></div>
<canvas width="760" height="435" aria-label="Power strike animation and practice monster"></canvas>
<div class="pl-actions">${moves.map((m,i)=>'<button data-move="'+i+'" aria-pressed="false">'+m.label+'</button>').join('')}</div>
<div class="pl-foot"><button id="pl-speed" aria-pressed="false">SLOW MOTION</button><button id="pl-sound" aria-pressed="false">SOUND OFF</button><label>Frame <input id="pl-scrub" type="range" min="0" max="100" value="0"></label></div>
<small>Visual rehearsal only · actual damage and timing remain the game's existing combat system.</small>`;
document.body.append(panel);
const z=panel.querySelector('canvas').getContext('2d'),img=new Image();img.src='sprites-hd.webp';
const buttons=Array.from(panel.querySelectorAll('[data-move]')),speed=panel.querySelector('#pl-speed'),sound=panel.querySelector('#pl-sound'),scrub=panel.querySelector('#pl-scrub');
let move=moves[0],t=0,age=0,wall=performance.now(),running=false,slow=false,played=false,localAudio=null,withSound=false,target={x:490,y:354,face:-1,kind:'fist',hp:100,max:100},impactAt=-1;
function audio(){
 if(!withSound)return {};
 try{if(!localAudio){const ac=new (window.AudioContext||window.webkitAudioContext)(),master=ac.createGain(),noise=ac.createBuffer(1,ac.sampleRate*.25,ac.sampleRate),arr=noise.getChannelData(0);for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1;master.gain.value=.55;master.connect(ac.destination);localAudio={ac,master,noise,muted:false}}localAudio.ac.resume().catch(()=>{});return localAudio}catch{return {}}
}
function qAt(t){
 return {x:302,y:354-(move.spin?Math.sin(t*Math.PI)*50:0),face:move.spin&&Math.cos(t*Math.PI*2)<0?-1:1,act:move.act,t,phase:0,speed:0,air:!!move.spin,combo:move.combo,low:0,guard:false,blend:0,airTime:0,travel:0,weapon:'fists',spin:!!move.spin,accent:'#5fffd0'};
}
function hitAt(t){const q=qAt(t);const v=SF_RIG.contact(q)[0];return [q.x+q.face*v[0]*1.4,q.y+v[1]*1.4]}
function start(i){move=moves[i];t=age=0;running=true;played=false;impactAt=-1;const h=hitAt(move.peak);target={x:h[0]+(move.spin?-1:1)*58,y:354,face:move.spin?1:-1,kind:'fist',hp:100,max:100,flash:0,stun:0};buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));audio()}
buttons.forEach((b,i)=>b.onclick=()=>start(i));
speed.onclick=()=>{slow=!slow;speed.setAttribute('aria-pressed',String(slow))};
sound.onclick=()=>{withSound=!withSound;sound.setAttribute('aria-pressed',String(withSound));sound.textContent=withSound?'SOUND ON':'SOUND OFF';audio()};
scrub.oninput=()=>{running=false;t=Number(scrub.value)/100;age=t*(move.dur*(slow?2.8:1));played=true;impactAt=-1};
function frame(now){
 const dt=Math.min(.04,(now-wall)/1000);wall=now;const clock=now/1000,dur=move.dur*(slow?2.8:1);
 if(running){age+=dt;t=Math.min(1,age/dur);if(t>=move.peak&&!played){played=true;impactAt=clock;SF_POWER_FEEDBACK.hit(target,move.kind,move.spin?-1:1,hitAt(move.peak),withSound?localAudio:{},clock);if(withSound)SF_MONSTER_FEEDBACK.voice(localAudio,target,'hurt',clock)}if(age>dur+.48)running=false}
 scrub.value=String(Math.round(t*100));z.clearRect(0,0,760,435);
 const bg=z.createLinearGradient(0,0,0,435);bg.addColorStop(0,'#152a40');bg.addColorStop(1,'#0a121d');z.fillStyle=bg;z.fillRect(0,0,760,435);
 z.fillStyle='#243949';z.fillRect(0,354,760,81);z.strokeStyle='#456176';z.lineWidth=2;z.beginPath();z.moveTo(0,354);z.lineTo(760,354);z.stroke();
 const q=qAt(t),sample=t=>SF_RIG.contact({...q,t}),pose=SF_RIG.pose(t,move.act,0,0,q.air,move.combo,0,false,0,0,0);
 z.save();z.translate(380,354);z.scale(1.35,1.35);z.translate(-380,-354);
 let reaction=impactAt<0?0:Math.max(0,1-(clock-impactAt)/.30);target.flash=.14*reaction;target.stun=.30*reaction;target.hitDir=move.spin?-1:1;
 // Rehearsal-only target visual translation. The real game uses actual
 // Claude knockback and ragdoll.
 z.save();z.translate(target.hitDir*(move.kind==='punch'?10:34)*reaction,-(move.kind==='uppercut'?18:4)*reaction);SF_POWER_FEEDBACK.monster(z,target,clock,()=>SF_MONSTERS.draw(z,target,clock,354));z.restore();
 if(img.complete&&img.naturalWidth){SF_POWER_STRIKES.draw(z,img,1.88*108,q,pose,sample(t),null,sample)}
 SF_POWER_FEEDBACK.draw(z,clock,false);z.restore();
 z.fillStyle='#cbe8f2';z.font='800 17px system-ui';z.textAlign='left';z.fillText(move.label.toUpperCase(),18,29);
 z.fillStyle='#92afc6';z.font='600 12px system-ui';z.fillText(t<move.peak-.1?'WINDUP':t<move.peak+.15?'STRIKE':'RECOVERY',18,50);
 if(reaction>.03){z.fillStyle='#ffd99c';z.textAlign='right';z.font='900 18px system-ui';z.fillText('IMPACT',742,29)}
 requestAnimationFrame(frame);
}
start(5);requestAnimationFrame(frame);
})();
