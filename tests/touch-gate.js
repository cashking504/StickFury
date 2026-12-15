// Acceptance gate (simulated real browser): `node tests/touch-gate.js <file.html> [shotdir]`
// Chromium iPhone 13 portrait + landscape, live requestAnimationFrame loop, CDP multi-touch.
// 10 s held crouch with 75→32% drift while a 2nd finger taps punch/kick/fire and all 5 weapon slots; then release, sprint start/stop.
const { chromium, devices } = require('playwright');const path=require('path');
const file=process.argv[2]||'quality-review.html',shots=process.argv[3];
(async()=>{const b=await chromium.launch();const all={};
for(const dev of ['iPhone 13 landscape','iPhone 13']){
 const ctx=await b.newContext({...devices[dev]});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
 await pg.goto('file://'+path.resolve(__dirname,'..',file));await pg.waitForTimeout(1800);
 const startVis=await pg.evaluate(()=>{const s=$('#start');if(!s)return false;const r=s.getBoundingClientRect();return r.width>0&&r.height>0});
 if(startVis)await (await pg.$('#start')).tap();await pg.waitForTimeout(700);
 const tag=dev.includes('landscape')?'landscape':'portrait',R={state:await pg.evaluate(()=>state),atlas:await pg.evaluate(()=>({vector:typeof vectorActive!=='undefined'?vectorActive:null,source:typeof sourceAtlas!=='undefined'&&sourceAtlas?[sourceAtlas.width,sourceAtlas.height]:null}))};
 await pg.evaluate(()=>{spawnLeft=0;enemies=[];weaponOwned=[true,true,true,true,true];ammo=[0,0,99,99,99];window.__f=[];let last=performance.now();const raf=requestAnimationFrame;window.__frames=[];const tickF=t=>{__frames.push(t-last);last=t;raf(tickF)};raf(tickF);const u=update;update=function(dt){u(dt);if(state==='play'){spawnLeft=0;enemies=[];p.hp=100;__f.push({c:clock,low:heroLow,w:weapon,r:typeof heroCrouchRenderer!=='undefined'?heroCrouchRenderer:'',v:Math.abs(heroGait.v),a:attackT>0,rc:recoilT>0})}}});
 const cdp=await ctx.newCDPSession(pg);
 const pad=await pg.evaluate(()=>{const r=$('#joystick').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,r:r.width*.46,vis:r.width>0}});R.pad=pad;
 const at=async s=>pg.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return r.width?{x:r.left+r.width/2,y:r.top+r.height/2}:null},s);
 const tp=(x,y,id)=>({x,y,id,radiusX:5,radiusY:5,force:1}),J=(fx,fy)=>tp(pad.x+pad.r*fx,pad.y+pad.r*fy,0);
 const send=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts}),wait=ms=>pg.waitForTimeout(ms);
 const c0=await pg.evaluate(()=>clock);await send('touchStart',[J(.05,.75)]);
 const taps=['[data-k="punch"]','[data-weapon="1"]','[data-k="punch"]','[data-weapon="2"]','[data-k="fire"]','[data-weapon="3"]','[data-k="fire"]','[data-weapon="4"]','[data-k="kick"]','[data-weapon="0"]','[data-k="kick"]'];
 let ti=0,missing=[],shot=0;const t0=Date.now();
 while(Date.now()-t0<10000){const k=(Date.now()-t0)/10000,fy=.75-.43*Math.min(1,k*1.5);await send('touchMove',[J(.05,fy)]);
  if((Date.now()-t0)>ti*850+400&&ti<taps.length){const q=await at(taps[ti]);if(q){await send('touchStart',[J(.05,fy),tp(q.x,q.y,1)]);await wait(90);await send('touchEnd',[tp(q.x,q.y,1)])}else missing.push(taps[ti]);
   if(shots&&q){await wait(60);await pg.screenshot({path:path.join(shots,`${tag}-crouch-${ti}-${taps[ti].replace(/\W+/g,'')}.png`)})}ti++}
  await wait(50)}
 const c1=await pg.evaluate(()=>clock);await send('touchEnd',[J(.05,.32)]);await wait(500);
 const f=(await pg.evaluate(()=>__f)).filter(r=>r.c>c0+.3&&r.c<=c1);
 R.held_s=+(c1-c0).toFixed(1);R.held_minLow=+Math.min(...f.map(r=>r.low)).toFixed(2);R.held_framesBelow06=f.filter(r=>r.low<.6).length;
 // Since crouch-attack option A, melee/recoil stand the hero up; only idle held frames (no action in the last 6 frames) must stay ducked.
 R.held_idleFramesNotDucking=f.filter((r,i)=>!f.slice(Math.max(0,i-6),i+1).some(q=>q.a||q.rc)&&r.low<.6).length;R.weaponsSeen=[...new Set(f.map(r=>r.w))];R.attacksSeen=f.filter(r=>r.a).length;R.recoilSeen=f.filter(r=>r.rc).length;
 R.rendererCounts=f.reduce((o,r)=>(o[r.r||'none']=(o[r.r||'none']||0)+1,o),{});R.missingButtons=missing;
 R.release_low=+(await pg.evaluate(()=>heroLow)).toFixed(2);
 // sprint start / stop
 await pg.evaluate(()=>{weapon=0});await send('touchStart',[J(1,0)]);const s0=await pg.evaluate(()=>clock);await wait(700);if(shots)await pg.screenshot({path:path.join(shots,`${tag}-sprint.png`)});
 const g=(await pg.evaluate(()=>__f)).filter(r=>r.c>s0);R.sprint_reach255_s=+((g.find(r=>r.v>=254)||{c:NaN}).c-s0).toFixed(2);
 await send('touchEnd',[J(1,0)]);await wait(40);if(shots)await pg.screenshot({path:path.join(shots,`${tag}-skid.png`)});await wait(400);
 const fr=(await pg.evaluate(()=>__frames)).slice(5).sort((a,b)=>a-b);R.frame_ms_p50_p95_max=[fr[fr.length>>1],fr[Math.floor(fr.length*.95)],fr[fr.length-1]].map(x=>+x.toFixed(1));
 R.errors=errs;all[tag]=R;await ctx.close()}
console.log(file,JSON.stringify(all,null,1));await b.close()})();
