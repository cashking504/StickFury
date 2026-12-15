const { chromium } = require('playwright');
const file=process.argv[2]||'katana-review-v303.html';
(async()=>{
 const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:960,height:480}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+require('path').resolve(__dirname,'..',file)); await pg.waitForTimeout(1000);
 await pg.keyboard.press('Enter'); await pg.waitForTimeout(500);
 await pg.evaluate(()=>{window.requestAnimationFrame=()=>0});
 await pg.waitForTimeout(200);
 const res=await pg.evaluate(()=>{
  const out={};
  const moves={punch:()=>{history=[];comboAttack('punch')},kick:()=>{history=[];comboAttack('kick')},uppercut:()=>{melee('uppercut',48,135,.46,380)},sword:()=>{weapon=1;swordStrike()},spin:()=>spinKick(),
    cross2:()=>{history=['C'];historyT=1;comboAttack('punch')}};
  for(const [name,fn] of Object.entries(moves)){
    const hits=[];
    for(let d=30;d<=230;d+=10){
      spawnLeft=0;enemies=[];shots=[];bullets=[];pickups=[];weapon=0;p.x=cam+400;p.y=F;p.vy=0;p.face=1;p.cd=0;attackT=0;attackSpec=null;attackHit=false;spinT=0;dodgeT=0;jumpPrep=0;combo=0;comboT=0;counterT=0;dashT=0;
      enemies.push({x:p.x+d,y:F,hp:9999,max:9999,boss:false,kind:'fist',face:-1,cd:99,flash:0,vx:0,vy:0,stun:99,angle:0,wind:0,special:0,walk:0});
      const hp0=enemies[0].hp;
      fn();
      for(let i=0;i<70;i++){update(1/60);enemies[0].x=p.x+d;enemies[0].vx=0;enemies[0].stun=99}
      if(enemies[0].hp<hp0)hits.push(d);
    }
    out[name]=hits.length?[hits[0],hits[hits.length-1],hits.length]:[];
  }
  return out;
 });
 console.log(file,JSON.stringify(res),'errors',JSON.stringify(errs)); await b.close();
})();
