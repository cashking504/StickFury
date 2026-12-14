// Crouch gameplay: `node tests/crouch.js <file.html>` (simulated; logic only, no rendering)
const { chromium } = require('playwright');
const file=process.argv[2]||'combat-movement-v305.html';
(async()=>{
 const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:960,height:480}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+require('path').resolve(__dirname,'..',file)); await pg.waitForTimeout(1000);
 await pg.keyboard.press('Enter'); await pg.waitForTimeout(500);
 await pg.evaluate(()=>{window.requestAnimationFrame=()=>0}); await pg.waitForTimeout(200);
 const res=await pg.evaluate(()=>{
  const out={},orig=pressed;
  const reset=()=>{spawnLeft=0;enemies=[];shots=[];bullets=[];pickups=[];p.x=cam+400;p.y=F;p.vy=0;p.face=1;p.hp=100;p.cd=0;attackT=0;attackSpec=null;hitGrace=0;dodgeT=0;dashT=0;spinT=0;jumpPrep=0;guardTap=0;heroLow=0;weapon=0;};
  const mk=(kind,d)=>({x:p.x+d,y:F,hp:9999,max:9999,boss:false,kind,face:-1,cd:0,flash:0,vx:0,vy:0,stun:0,angle:0,wind:0,special:0,walk:0});
  const run=(kind,d,crouch,frames)=>{reset();const e=mk(kind,d);enemies.push(e);e.cd=9;pressed=k=>k==='crouch'?crouch:orig(k);
    for(let i=0;i<20;i++){update(1/60);e.x=p.x+d;e.cd=9;e.wind=0}
    e.wind=kind==='bat'?.33:kind==='gun'?.48:.17;
    for(let i=0;i<frames;i++){update(1/60);e.x=p.x+d;e.stun=0;e.down=0;e.hp=9999;if(e.cd<9&&e.wind<=0)e.cd=9;}
    pressed=orig;return p.hp};
  for(const kind of ['gun','bat','fist'])for(const c of [false,true])out[kind+(c?'_crouched':'_standing')]=run(kind,kind==='gun'?250:kind==='bat'?90:60,c,kind==='gun'?120:40);
  return out;
 });
 console.log(file,JSON.stringify(res),'errors',JSON.stringify(errs)); await b.close();
})();
