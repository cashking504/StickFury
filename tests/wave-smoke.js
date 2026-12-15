// Full-wave smoke: `node tests/wave-smoke.js <file.html>` (simulated, logic only)
// Idle hero with normal spawning, 5 seeded runs: seconds survived (cap 60) and enemy attack wind-ups started. Detects errors and large difficulty shifts.
const { chromium } = require('playwright');const path=require('path');
const file=process.argv[2]||'movement-review-v307.html';
(async()=>{const b=await chromium.launch();const out=[];const errs=[];
 for(let seed=1;seed<=5;seed++){const pg=await b.newPage({viewport:{width:960,height:480}});pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(s=>{let x=s*9301+49297;Math.random=()=>((x=(x*9301+49297)%233280)/233280)},seed);
  await pg.goto('file://'+path.resolve(__dirname,'..',file));await pg.waitForTimeout(1200);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
  await pg.evaluate(()=>{window.requestAnimationFrame=()=>0});await pg.waitForTimeout(100);
  out.push(await pg.evaluate(()=>{let winds=0,prev=new Map();let t=0;for(;t<60&&p.hp>0&&state==='play';t+=1/60){update(1/60);for(const e of enemies){if(e.wind>(prev.get(e)||0))winds++;prev.set(e,e.wind)}}return [+t.toFixed(1),winds]}));await pg.close()}
 console.log(file,JSON.stringify({survived_s_and_windups:out}),'errors',JSON.stringify(errs));await b.close()})();
