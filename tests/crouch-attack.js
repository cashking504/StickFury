// Crouch + attack honesty: `node tests/crouch-attack.js <file.html>` (simulated; logic + renderer path, headless Chromium)
// Holds crouch, starts each action, and fires a head-height bullet timed to reach the hero on every frame offset of the action.
// A hit means the hero was not ducking. Also checks resume after the action, release mid-attack, repeated attacks, and renderer/duck agreement.
const { chromium } = require('playwright');const path=require('path');
const file=process.argv[2]||'quality-review.html';
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:960,height:480}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(process.cwd(),file));await pg.waitForTimeout(1200);await pg.keyboard.press('Enter');await pg.waitForTimeout(400);
 await pg.evaluate(()=>{window.requestAnimationFrame=()=>0});await pg.waitForTimeout(100);
 const r=await pg.evaluate(()=>{const orig=pressed;let hold=false,tap=null;pressed=k=>k==='crouch'?hold:k===tap?true:orig(k);
  const ducks=()=>typeof heroDucking==='function'?heroDucking():heroLow>.6&&p.y>=F-1;
  const reset=w=>{spawnLeft=0;enemies=[];shots=[];bullets=[];pickups=[];p.x=cam+400;p.y=F;p.vy=0;p.face=1;p.hp=100;p.cd=0;attackT=0;attackSpec=null;recoilT=0;fireCD=0;hitGrace=0;dodgeT=0;dashT=0;spinT=0;jumpPrep=0;guardTap=0;heroLow=0;inputs=[];weaponOwned=[true,true,true,true,true];ammo=[0,0,99,99,99];weapon=w;hold=true;tap=null;for(let i=0;i<30;i++)step()};
  const frames=[];const step=()=>{update(1/60);draw();frames.push({standDrawn:(attackT>0||recoilT>0)&&heroCrouchRenderer!=='sf-crouch',ducks:ducks(),low:heroLow})};
  const actions=[['punch',0,'punch'],['kick',0,'kick'],['upper',0,'upper'],['katana',1,'punch'],['pistol',2,'fire'],['ak47',3,'fire'],['rpg',4,'fire']];
  const out={};
  for(const [name,w,key] of actions){let hits=0,offs=0,standDuck=0,maxStand=0;
   for(let off=0;off<14;off++){reset(w);frames.length=0;inputs.push({k:key,t:clock});
    for(let i=0;i<off;i++)step();const hp0=p.hp;hitGrace=0;bullets.push({x:p.x+30,y:F-94,vx:-540,t:4,passed:false});step();
    const f=frames[frames.length-1];if(f.standDrawn){offs++;if(p.hp<hp0)hits++;}if(f.standDrawn&&f.ducks)standDuck++;bullets=[]}
   // resume + full action trace
   reset(w);frames.length=0;inputs.push({k:key,t:clock});for(let i=0;i<90;i++)step();
   standDuck+=frames.filter(f=>f.standDrawn&&f.ducks).length;const acted=frames.filter(f=>f.standDrawn).length;
   const lastAct=frames.map(f=>f.standDrawn).lastIndexOf(true),resume=frames.slice(lastAct+1).findIndex(f=>f.ducks);
   out[name]={standingFramesHitWhenShot:hits+'/'+offs,standingFramesThatDuck:standDuck,actionFrames:acted,minLowDuringAct:+Math.min(...frames.filter(f=>f.standDrawn).map(f=>f.low)).toFixed(2),resumeDuck_frames:resume,endLow:+heroLow.toFixed(2)}}
  // release mid-attack
  reset(0);inputs.push({k:'punch',t:clock});for(let i=0;i<6;i++)step();hold=false;for(let i=0;i<60;i++)step();out.releaseMidAttack_endLow=+heroLow.toFixed(2);
  // repeated attacks (tap punch held 1.2 s)
  reset(0);frames.length=0;tap='punch';for(let i=0;i<72;i++)step();tap=null;const during=frames.slice();for(let i=0;i<60;i++)step();
  out.repeated={standingFramesThatDuck:during.filter(f=>f.standDrawn&&f.ducks).length,actionFrames:during.filter(f=>f.standDrawn).length,resumedLow:+heroLow.toFixed(2)};
  // idle crouch still ducks
  reset(0);hitGrace=0;const hp0=p.hp;bullets.push({x:p.x+30,y:F-94,vx:-540,t:4,passed:false});step();out.idleCrouchDucksBullet=p.hp===hp0;
  pressed=orig;return out});
 console.log(file,JSON.stringify(r,null,1),'errors',JSON.stringify(errs));await b.close()})();
