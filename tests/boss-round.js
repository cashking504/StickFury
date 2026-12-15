// Boss-round mechanics: `node tests/boss-round.js [file.html]` (headless Chromium, logic driven via update(); simulated, not a device test)
// Checks wave 4 -> 5 (dedicated Warden encounter) -> 6, phase escorts, boss death rewards, no stuck transition, tier-2 scaling, one-shot kill, restart.
const { chromium } = require('playwright');const path=require('path');
const file=process.argv[2]||'monster-review.html';
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:960,height:480}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.addInitScript(()=>{let x=7;Math.random=()=>((x=(x*9301+49297)%233280)/233280)});
 await pg.goto('file://'+path.resolve(__dirname,'..',file));await pg.waitForTimeout(1200);await pg.click('#start').catch(()=>pg.keyboard.press('Enter'));await pg.waitForTimeout(300);
 await pg.evaluate(()=>{window.requestAnimationFrame=()=>0});await pg.waitForTimeout(100);
 const r=await pg.evaluate(()=>{const out={},fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};
  const step=(sec,f)=>{for(let t=0;t<sec;t+=1/60){p.hp=100;update(1/60);f&&f();if(state!=='play')break}};
  const goto=w=>{enemies=[];fallen=[];spawnLeft=0;wave=w-1;next()};
  const clearWave=()=>{let guard=0;while((enemies.length||spawnLeft>0)&&guard++<4000){for(const e of enemies)if(e.hp>0&&!e.boss)hurt(e,999,200,1,'punch');step(1/60)}};
  const advance=()=>{const w=wave;for(let i=0;i<300&&wave===w;i++){p.x=sectorEnd-5;p.y=F;step(1/60)}return wave>w};
  // wave 4 regular
  goto(4);step(.5);out.w4={spawnLeft:spawnLeft+enemies.length,boss:enemies.some(e=>e.boss)};ok(!out.w4.boss&&out.w4.spawnLeft>=10,'wave 4 should be a regular swarm');
  clearWave();ok(advance(),'wave 4 -> 5 stuck');
  // wave 5 boss
  ok(wave===5,'expected wave 5');step(.2);const boss=enemies.find(e=>e.boss);
  out.w5start={enemies:enemies.map(e=>e.kind),spawnLeft,bossHp:boss&&boss.max,ahead:boss&&boss.x>p.x};
  ok(boss&&enemies.length===1&&spawnLeft===0,'wave 5 should open with the Warden only');
  let maxEnemies=0,phases=[],adds=[];const track=()=>{maxEnemies=Math.max(maxEnemies,enemies.length);for(const e of enemies)if(!e.boss&&!adds.includes(e))adds.push(e)};
  step(1.5,track);ok(enemies.filter(e=>!e.boss).length===0,'no regular swarm before phase 2');
  hurt(boss,boss.max*.36,10,1,'punch');boss.stun=0;phases.push([boss.phase,spawnLeft+adds.length]);step(3,track);
  hurt(boss,boss.max*.32,10,1,'punch');boss.stun=0;phases.push([boss.phase,spawnLeft]);step(3,track);
  out.phases={phases,addKinds:adds.map(e=>e.kind),maxEnemies,special:boss.special>0||threats.length>=0};
  ok(boss.phase===3,'boss should be in enrage phase');ok(adds.length>=2&&adds.length<=5,'expected 2-5 escorts total, got '+adds.length);ok(maxEnemies<=7,'enemy cap');
  const before={score,hp:(p.hp=60,60),pick:pickups.length};hurt(boss,9999,10,1,'punch');
  out.death={scoreGain:score-before.score,hp:p.hp,newPickups:pickups.slice(before.pick).map(x=>x.kind),enemiesLeft:enemies.filter(e=>e.hp>0).length,spawnLeft,banner};
  ok(out.death.enemiesLeft===0&&spawnLeft===0,'escorts should collapse on boss death');ok(out.death.scoreGain>=500,'boss score reward');ok(p.hp===95,'boss heal');ok(out.death.newPickups.includes('rocket')&&out.death.newPickups.includes('health'),'boss drops');
  step(.3);ok(stageClear===1,'stage clear after boss');ok(advance(),'wave 5 -> 6 stuck');
  step(.5);out.w6={wave,spawnLeft:spawnLeft+enemies.length,boss:enemies.some(e=>e.boss)};ok(wave===6&&!out.w6.boss&&out.w6.spawnLeft>=12,'wave 6 should be a regular swarm');
  // one-shot boss: no escorts queued
  clearWave();goto(10);step(.2);const b2=enemies.find(e=>e.boss);out.w10={bossHp:b2&&b2.max};ok(b2&&b2.max===630,'tier 2 hp');
  hurt(b2,9999,10,1,'rocket');step(.2);ok(enemies.length===0&&spawnLeft===0,'one-shot boss leaves no escorts');
  // render a boss frame + restart mid-boss
  goto(15);step(.3);draw();ok(enemies[0].boss&&enemies[0].max===780,'tier 3 hp');hurt(enemies[0],enemies[0].max*.5,10,1,'punch');reset();ok(bossAdds.length===0&&wave===1,'restart clears boss state');
  // idle hero vs Warden (no god mode): survival seconds
  goto(5);let t=0;for(;t<60&&p.hp>0;t+=1/60)update(1/60);out.idleSurvive5=+t.toFixed(1);
  return {out,fail}});
 console.log(file,JSON.stringify(r.out,null,1));console.log('errors',JSON.stringify(errs));console.log(r.fail.length||errs.length?'FAIL: '+r.fail.join('; '):'PASS');await b.close();process.exit(r.fail.length||errs.length?1:0)})();
