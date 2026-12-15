const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:960,height:480}});
 await pg.goto('file://'+require('path').resolve(__dirname,'..',process.argv[2]||'combat-review-v304.html')); await pg.waitForTimeout(1000);
 await pg.keyboard.press('Enter'); await pg.waitForTimeout(500);
 await pg.evaluate(()=>{window.requestAnimationFrame=()=>0}); await pg.waitForTimeout(200);
 const r=await pg.evaluate(()=>{const out=[];
  for(let k=0;k<16;k++){clock=k*0.4;spawnLeft=0;enemies=[];shots=[];pickups=[];p.x=cam+400;p.y=F;p.face=1;p.cd=0;attackT=0;fireCD=0;recoilT=0;weapon=2;weaponOwned=[true,true,true,true,true];ammo=[0,0,12,24,3];
   const e={x:p.x+500,y:F,hp:9999,max:9999,boss:false,kind:'fist',face:-1,cd:99,flash:0,vx:0,vy:0,stun:99,angle:0,wind:0,special:0,walk:0};enemies.push(e);
   fire();const sy=shots[0].y;let d=0;for(let i=0;i<120;i++){update(1/60);e.x=p.x+500;e.stun=99;if(e.hp<9999){d=9999-e.hp;break}}
   out.push([+(clock%6.28).toFixed(1),Math.round(sy-F),Math.round(d)])}
  return out});
 console.log(JSON.stringify(r)); await b.close();
})();
