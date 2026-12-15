// Enemy locomotion: `node tests/enemy-movement.js <file.html>` (simulated; logic only)
// 3 fist + 1 bat + 1 runner approach from the right, 1 gunner on the left; hero stands still (HP pinned).
// Reports stop/start stutter, facing flips, crowding, arrival time and attack wind-ups over 8 s.
const { chromium } = require('playwright');const path=require('path');
const file=process.argv[2]||'movement-review-v307.html';
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:960,height:480}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(__dirname,'..',file));await pg.waitForTimeout(1200);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
 await pg.evaluate(()=>{window.requestAnimationFrame=()=>0});await pg.waitForTimeout(100);
 const r=await pg.evaluate(()=>{spawnLeft=0;enemies=[];shots=[];bullets=[];pickups=[];p.x=cam+480;p.y=F;p.face=1;weapon=0;wave=1;
  const mk=(kind,d)=>({x:p.x+d,y:F,hp:9999,max:9999,boss:false,kind,face:-1,cd:.6,flash:0,vx:0,vy:0,stun:0,angle:0,wind:0,special:0,walk:0});
  const list=[mk('fist',260),mk('fist',330),mk('fist',400),mk('bat',470),mk('runner',560),mk('gun',-420)];enemies.push(...list);
  const st=list.map(()=>({toggles:0,flips:0,walking:false,face:-1,arrive:null,winds:0,wind:0}));let minGap=1e9,stepJerk=0,prevX=list.map(e=>e.x),prevV=list.map(()=>0);
  for(let f=0;f<480;f++){p.hp=100;hitGrace=0;update(1/60);bullets=[];
   list.forEach((e,i)=>{const s=st[i];if(e.walking!==s.walking){s.toggles++;s.walking=e.walking}if(e.face!==s.face){s.flips++;s.face=e.face}if(e.wind>s.wind)s.winds++;s.wind=e.wind;
    if(s.arrive===null&&e.kind!=='gun'&&Math.abs(e.x-p.x)<=(e.kind==='bat'?111:72))s.arrive=+(f/60).toFixed(2);
    const v=(e.x-prevX[i])*60;stepJerk=Math.max(stepJerk,Math.abs(v-prevV[i]));prevV[i]=v;prevX[i]=e.x});
   const g=list.filter(e=>e.kind!=='gun').map(e=>e.x).sort((a,b)=>a-b);for(let k=1;k<g.length;k++)minGap=Math.min(minGap,g[k]-g[k-1])}
  return {kinds:list.map(e=>e.kind),walkToggles:st.map(s=>s.toggles),faceFlips:st.map(s=>s.flips),arrive_s:st.map(s=>s.arrive),windups:st.map(s=>s.winds),minGap:+minGap.toFixed(1),maxFrameSpeedChange:+stepJerk.toFixed(0),states:list.map(e=>e.moveState||'')}});
 console.log(file,JSON.stringify(r),'errors',JSON.stringify(errs));await b.close()})();
