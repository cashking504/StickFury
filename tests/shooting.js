const { chromium } = require('playwright');
const file=process.argv[2]||'katana-review-v303.html';
(async()=>{
 const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:960,height:480}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+require('path').resolve(__dirname,'..',file)); await pg.waitForTimeout(1000);
 await pg.keyboard.press('Enter'); await pg.waitForTimeout(500);
 await pg.evaluate(()=>{window.requestAnimationFrame=()=>0}); await pg.waitForTimeout(200);
 const res=await pg.evaluate(()=>{
  const out={};
  const setup=(w,d,face=1,eh=9999)=>{spawnLeft=0;enemies=[];shots=[];bullets=[];pickups=[];p.x=cam+400;p.y=F;p.vy=0;p.face=face;p.cd=0;attackT=0;attackSpec=null;fireCD=0;recoilT=0;weapon=w;weaponOwned=[true,true,true,true,true];ammo=[0,0,12,24,3];
    enemies.push({x:p.x+face*d,y:F,hp:eh,max:eh,boss:false,kind:'fist',face:-face,cd:99,flash:0,vx:0,vy:0,stun:99,angle:0,wind:0,special:0,walk:0});return enemies[0]};
  for(const [w,name] of [[2,'pistol'],[3,'rifle'],[4,'rocket']]) for(const face of [1,-1]){
    const e=setup(w,500,face);fire();const a0=ammo[w];let hit=false;
    for(let i=0;i<120;i++){update(1/60);e.x=p.x+face*500;e.stun=99;if(e.hp<9999){hit=true;break}}
    out[name+(face>0?'R':'L')]={hit,ammoAfter:a0,shotsLeft:shots.length,dmg:9999-e.hp};
  }
  // out of range far enemy offscreen
  const e=setup(2,1500);fire();for(let i=0;i<200;i++){update(1/60);e.x=p.x+1500;e.stun=99}out.farPistol={hp:e.hp};
  // ammo exhaustion
  setup(2,500);ammo[2]=1;fire();const a=ammo[2];fireCD=0;recoilT=0;attackT=0;fire();out.ammoOut={after1:a,after2:ammo[2],shots:shots.length};
  // rocket kill adjacency: two enemies splash
  return out;
 });
 console.log(file,JSON.stringify(res,null,1),'errors',JSON.stringify(errs)); await b.close();
})();
