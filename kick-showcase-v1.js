/* Optional, read-only animation comparison. Uses the same game contact rig
   and production-candidate render functions; no alternate combat mechanics. */
(function(){
'use strict';
if(new URLSearchParams(location.search).get('kicks')!=='1')return;
const panel=document.createElement('section');panel.id='kick-review-panel';panel.innerHTML=`
<style>
#kick-review-panel{position:fixed;inset:0;z-index:999999;background:#090f1b;color:#ecfaff;display:flex;flex-direction:column;overflow:auto;touch-action:pan-y;font-family:system-ui,sans-serif;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));gap:12px}
#kick-review-panel header{display:flex;align-items:start;justify-content:space-between;gap:12px;background:none;border:none;padding:0;flex-wrap:wrap}
#kick-review-panel h1{font-size:clamp(24px,5vw,41px);font-style:italic;letter-spacing:-.03em;margin:0;line-height:1.03}
#kick-review-panel a{padding:10px 12px;border:1px solid #54eccc;text-decoration:none;color:#7dffea;border-radius:8px;font-weight:800;white-space:nowrap}
#kick-review-panel .kr-controls{display:flex;flex-wrap:wrap;gap:7px;align-items:center}
#kick-review-panel button{border:1px solid #45576d;border-radius:8px;background:#152338;color:#d5eaf6;padding:10px 12px;font:800 12px system-ui;cursor:pointer}
#kick-review-panel button[aria-pressed=true]{border-color:#78ffe8;background:#235e63;color:white}
#kick-review-panel .kr-view{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;max-width:1020px;width:100%;margin:auto}
#kick-review-panel .kr-cell{overflow:hidden;background:linear-gradient(180deg,#15283d,#0b1828);border:1px solid #34465b;border-radius:12px}
#kick-review-panel .kr-cell:last-child{border-color:#56d6c8}
#kick-review-panel .kr-caption{display:flex;justify-content:space-between;padding:10px 12px;font-size:11px;letter-spacing:.07em;color:#b6cce0;font-weight:800}
#kick-review-panel .kr-cell:last-child .kr-caption{color:#87ffe2}
#kick-review-panel canvas{display:block;width:100%;height:auto;aspect-ratio:1.25}
#kick-review-panel .kr-foot{color:#a8bac8;font-size:12px;max-width:1020px;margin:0 auto;line-height:1.5}
#kick-review-panel input{width:min(270px,40vw);accent-color:#65f7d8}
@media(max-width:600px){#kick-review-panel .kr-view{grid-template-columns:1fr;max-width:375px}#kick-review-panel canvas{aspect-ratio:1.7}#kick-review-panel{gap:8px;padding:12px}#kick-review-panel button{padding:8px}}
</style>
<header><div><h1>KICK ANIMATION REVIEW</h1><div style="color:#a7bbce;font-size:12px;margin-top:5px">Same hero and contact timing. Different full-body motion.</div></div><a href="./">PLAY STICKFURY</a></header>
<div class="kr-controls"><button data-style="0" aria-pressed="true">FRONT KICK</button><button data-style="1" aria-pressed="false">SIDE KICK</button><button data-style="2" aria-pressed="false">ROUNDHOUSE</button><button data-style="3" aria-pressed="false">360° SPIN</button><button id="kr-speed" aria-pressed="true">SLOW MOTION</button><button id="kr-pause" aria-pressed="false">PAUSE</button></div>
<div class="kr-view"><div class="kr-cell"><div class="kr-caption"><span>BEFORE</span><span>Previous build</span></div><canvas width="560" height="448" id="kr-old" aria-label="Previous kick animation"></canvas></div><div class="kr-cell"><div class="kr-caption"><span>AFTER</span><span>Full-body kick</span></div><canvas width="560" height="448" id="kr-new" aria-label="New kick animation"></canvas></div></div>
<div class="kr-controls" style="max-width:1020px;width:100%;margin:auto"><label for="kr-scrub" style="font-size:12px;color:#aecbdb">Attack progress</label><input id="kr-scrub" type="range" min="0" max="100" step="1" value="0"><span id="kr-phase" style="font-size:12px;color:#88ffee"></span></div>
<p class="kr-foot">The target contact dot is unchanged. See how the shoulder, hip, supporting leg and striking leg now move together. The 360° uses the existing gameplay hit range rather than a precise toe-contact test.</p>`;
document.body.append(panel);
const canvases=[panel.querySelector('#kr-old'),panel.querySelector('#kr-new')],img=new Image();img.src='sprites-hd.webp';
let style=0,slow=true,paused=false,progress=0,age=0,last=performance.now(),raf=0;
const speed=panel.querySelector('#kr-speed'),pause=panel.querySelector('#kr-pause'),scrub=panel.querySelector('#kr-scrub'),phase=panel.querySelector('#kr-phase');
panel.querySelectorAll('[data-style]').forEach(el=>el.onclick=()=>{style=Number(el.dataset.style);for(const b of panel.querySelectorAll('[data-style]'))b.setAttribute('aria-pressed',String(b===el));age=progress=0;});
speed.onclick=()=>{slow=!slow;speed.textContent=slow?'SLOW MOTION':'GAME SPEED';speed.setAttribute('aria-pressed',String(slow))};
pause.onclick=()=>{paused=!paused;pause.textContent=paused?'RESUME':'PAUSE';pause.setAttribute('aria-pressed',String(paused))};
scrub.oninput=()=>{progress=Number(scrub.value)/100;paused=true;pause.textContent='RESUME';pause.setAttribute('aria-pressed','true');age=progress};
function paint(canvas,newer,t){
 const z=canvas.getContext('2d');const sx=canvas.width,sy=canvas.height;
 z.clearRect(0,0,sx,sy);const bg=z.createLinearGradient(0,0,0,sy);bg.addColorStop(0,'#14273c');bg.addColorStop(1,'#0b1726');z.fillStyle=bg;z.fillRect(0,0,sx,sy);
 const ground=sy-40;z.strokeStyle='#45627b';z.lineWidth=2;z.beginPath();z.moveTo(0,ground);z.lineTo(sx,ground);z.stroke();
 z.fillStyle='#070e19';z.beginPath();z.ellipse(246,ground+5,63,10,0,0,Math.PI*2);z.fill();
 const s=style===3?2:style,spin=style===3,y=ground-(spin?Math.sin(t*Math.PI)*72:0),q={x:246,y,face:spin&&Math.cos(t*Math.PI*2)<0?-1:1,act:'kick',t,phase:0,speed:0,air:spin,combo:s,low:0,guard:false,blend:0,airTime:0,travel:0,weapon:'fists',spin};
 const pose=SF_RIG.pose(t,'kick',0,0,q.air,s,0,false,0,0,0),sample=t=>SF_RIG.contact({...q,t}),hit=sample(t),zoom=1.45,size=1.88*108;
 z.save();z.translate(q.x,q.y);z.scale(zoom,zoom);z.translate(-q.x,-q.y);
 if(newer)SF_KICKS.draw(z,img,size,q,pose,hit,null,sample);else SF_MARTIAL.draw(z,img,size,q,pose,hit,null,sample);
 if(!spin&&t>.16&&t<.78){const point=hit[0];z.fillStyle='#e6fff0';z.strokeStyle='#37dfb6';z.lineWidth=1;z.beginPath();z.arc(q.x+q.face*point[0]*1.4,q.y+point[1]*1.4,2.6,0,Math.PI*2);z.stroke();z.fill()}
 z.restore();
}
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;const duration=[.56,.66,.61,.62][style]*(slow?2.9:1),gap=slow?.75:.55;
 if(!paused){age=(age+dt)%(duration+gap);progress=Math.min(1,age/duration)}
 const t=progress;phase.textContent=Math.round(t*100)+'% · '+(t<.32?'CHAMBER':t<.60?'EXTENSION':t<.85?'FOLLOW-THROUGH':'RECOVERY');scrub.value=String(Math.round(t*100));
 if(img.complete&&img.naturalWidth)for(let j=0;j<canvases.length;j++)paint(canvases[j],j===1,t);
 raf=requestAnimationFrame(frame);
}
raf=requestAnimationFrame(frame);
})();
