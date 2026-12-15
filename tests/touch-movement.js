// Touch joystick crouch + sprint: `node tests/touch-movement.js <file.html>`
// Simulated: Chromium iPhone-13-landscape emulation with CDP touch events (not a physical iPhone).
// Reports heroLow / speed while a thumb drifts, a second finger taps buttons, weapons change, and the stick sits near the sprint edge.
const { chromium, devices } = require('playwright');const path=require('path');
const file=process.argv[2]||'movement-review-v307.html';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13 landscape']});const pg=await ctx.newPage();
 const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(__dirname,'..',file));await pg.waitForTimeout(1500);
 await (await pg.$('#start')).tap();await pg.waitForTimeout(600);
 await pg.evaluate(()=>{spawnLeft=0;enemies=[];window.__log=[];const u=update;update=function(dt){u(dt);if(state==='play'){spawnLeft=0;enemies=[];p.hp=100;__log.push({c:clock,low:heroLow,v:Math.abs(heroGait.v)})}}});
 const cdp=await ctx.newCDPSession(pg);
 const pad=await pg.evaluate(()=>{const r=$('#joystick').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,r:r.width*.46}});
 const at=async s=>pg.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}},s);
 const tp=(x,y,id)=>({x,y,id,radiusX:5,radiusY:5,force:1}),J=(fx,fy)=>tp(pad.x+pad.r*fx,pad.y+pad.r*fy,0);
 const send=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts}),wait=ms=>pg.waitForTimeout(ms);
 const window_=async(fn)=>{const c0=await pg.evaluate(()=>clock);await fn();const c1=await pg.evaluate(()=>clock);return (await pg.evaluate(()=>__log)).filter(r=>r.c>c0&&r.c<=c1)};
 const res={};
 // 1. thumb pushes to 75% down then relaxes to 32% over 3 s
 await send('touchStart',[J(.05,.75)]);
 let w=await window_(async()=>{for(let i=0;i<=30;i++){await send('touchMove',[J(.05,.75-.43*i/30)]);await wait(100)}});
 res.drift_minLow=+Math.min(...w.slice(20).map(r=>r.low)).toFixed(2);
 // 2. second finger taps punch, kick, then a weapon slot, while thumb holds 40% down
 const btns=['[data-k="punch"]','[data-k="kick"]','[data-weapon="0"]'];
 w=await window_(async()=>{for(const s of btns){const q=await at(s);if(!q)continue;await send('touchStart',[J(.05,.40),tp(q.x,q.y,1)]);await wait(120);await send('touchEnd',[tp(q.x,q.y,1)]);await wait(350)}});
 res.taps_endLow=+w[w.length-1].low.toFixed(2);
 // 3. release: crouch must end
 await send('touchEnd',[J(.05,.40)]);await wait(400);
 res.release_low=+(await pg.evaluate(()=>heroLow)).toFixed(2);
 // 4. sprint near the edge with jitter 82..92% horizontal
 await send('touchStart',[J(.95,0)]);await wait(500);
 w=await window_(async()=>{for(let i=0;i<24;i++){await send('touchMove',[J(i%2?.82:.92,0)]);await wait(60)}});
 const vs=w.slice(10).map(r=>r.v);res.edgeJitter_speed=[+Math.min(...vs).toFixed(0),+Math.max(...vs).toFixed(0)];
 // 5. diagonal full push (35 deg up) should sprint
 w=await window_(async()=>{await send('touchMove',[J(Math.cos(.61),-Math.sin(.61))]);await wait(700)});
 res.diagonal_speed=+w[w.length-1].v.toFixed(0);
 // 6. half push walk speed unchanged
 w=await window_(async()=>{await send('touchMove',[J(.5,0)]);await wait(700)});
 res.walk50_speed=+w[w.length-1].v.toFixed(1);
 // 7. stop from sprint
 await send('touchMove',[J(1,0)]);await wait(600);
 const x0=await pg.evaluate(()=>p.x);w=await window_(async()=>{await send('touchEnd',[J(1,0)]);await wait(500)});
 const x1=await pg.evaluate(()=>p.x);res.sprintStop_px=+Math.abs(x1-x0).toFixed(1);res.sprintStop_frames=w.findIndex(r=>r.v<1);
 res.errors=errs;console.log(file,JSON.stringify(res));await b.close()})();
