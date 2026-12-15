// Combo chain v1 mechanics: `node tests/combo-chain.js [file.html]` (headless Chromium, logic driven via update(); simulated, not a device test)
// Checks buffered 5-hit C/B chains, distinct finisher contact events, no double hits, hit-confirm recovery, hitstop,
// boss resistance, whiffs, interruption (hit/roll/guard), crouch, multitouch, katana contract and unchanged single taps.
const { chromium } = require('playwright');const path=require('path');
const file=process.argv[2]||'combat-review.html';
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:960,height:480}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.addInitScript(()=>{let x=7;Math.random=()=>((x=(x*9301+49297)%233280)/233280)});
 await pg.goto('file://'+path.resolve(__dirname,'..',file));await pg.waitForTimeout(1200);await pg.click('#start').catch(()=>pg.keyboard.press('Enter'));await pg.waitForTimeout(300);
 await pg.evaluate(()=>{window.requestAnimationFrame=()=>0});await pg.waitForTimeout(100);
 const r=await pg.evaluate(()=>{const out={},fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};
  const realHurt=hurt;let hits=[];window.hurt=function(e,n,f,d,k){hits.push({spec:attackSpec,e,kind:k,n});return realHurt.apply(this,arguments)};
  const events=[];window.addEventListener('sf-strike',ev=>events.push(ev.detail));
  const dummy=(dx=62,o={})=>Object.assign({x:p.x+dx,y:F,hp:1e6,max:1e6,kind:'fist',face:-1,cd:99,flash:0,vx:0,vy:0,stun:0,angle:0,wind:0,special:0,walk:0},o);
  const fresh=(withEnemy=true,o)=>{reset();state='play';spawnLeft=0;delay=0;wave=1;pickups=[];bullets=[];inputs=[];keys.clear();p.x=600;p.y=F;p.face=1;enemies=withEnemy?[dummy(62,o)]:[];hits=[];events.length=0;
   const e=enemies[0];if(e)e.home=e.x};
  const pin=()=>{p.hp=100;for(const e of enemies){e.x=e.home||e.x;e.y=F;e.vx=0;e.vy=0;e.cd=99;e.wind=0;e.down=0}};
  // Mash a sequence: each tap is buffered 0.12 s after the previous strike starts (faster than recovery).
  const mash=(seq,{gap=.12,pinEnemy=true,each}={})=>{const starts=[];let i=0,since=9,lastSpec=null,frame=0,hs=0;
   for(;frame<60*8;frame++){if(i<seq.length&&since>=gap&&inputs.every(a=>a.k!=='punch'&&a.k!=='kick')){inputs.push({k:seq[i]==='C'?'punch':'kick',t:clock});i++}
    const wasStop=hitStop>0;update(1/60);if(wasStop)hs++;if(pinEnemy)pin();each&&each();since+=1/60;
    if(attackSpec&&attackSpec!==lastSpec){lastSpec=attackSpec;starts.push({f:frame,action:attackSpec.action,chain:attackSpec.chain,finisher:!!attackSpec.finisher,max:+attackMax.toFixed(2),banner});since=0}
    if(i>=seq.length&&!attackSpec&&p.cd<=0&&hitStop<=0&&!inputs.length)break}
   return {starts,hsFrames:hs}};
  const perAttack=()=>{const m=new Map();for(const h of hits){const k=m.get(h.spec)||new Map();k.set(h.e,(k.get(h.e)||0)+1);m.set(h.spec,k)}let worst=0;for(const k of m.values())for(const c of k.values())worst=Math.max(worst,c);return worst};
  // 1. five-punch chain
  fresh();let c=mash('CCCCC');out.punch5=c.starts.map(s=>[s.action,s.chain,s.banner]);
  ok(c.starts.map(s=>s.action).join()==='punch,cross,flurry,cross,uppercut','punch chain actions '+c.starts.map(s=>s.action));
  ok(c.starts.map(s=>s.chain).join()==='1,2,3,4,5','punch chain steps');ok(c.starts[4].finisher&&c.starts[4].banner==='FURY UPPERCUT','punch finisher');
  ok(events.length===5&&events[4].finisher&&events[4].name==='FURY UPPERCUT','5 contact events, finisher identified: '+events.length);
  ok(perAttack()===1,'no double hits (punch chain)');out.punchHitstopFrames=c.hsFrames;ok(c.hsFrames>=6&&c.hsFrames<=9,'hitstop special+finisher ~120ms total, got '+c.hsFrames+' frames');
  out.punchChainSeconds=+((c.starts[4].f-c.starts[0].f)/60).toFixed(2);
  // 2. five-kick chain and mixed chain
  fresh();c=mash('BBBBB');out.kick5=c.starts.map(s=>[s.action,s.chain,s.banner]);
  ok(c.starts.map(s=>s.action).join()==='kick,kick,launcher,kick,kick'&&c.starts[4].banner==='FURY ROUNDHOUSE','kick chain '+c.starts.map(s=>s.action));ok(perAttack()===1,'no double hits (kick chain)');
  fresh();c=mash('CCBBC');out.mixed=c.starts.map(s=>s.banner);ok(c.starts.map(s=>s.chain).join()==='1,2,3,4,5'&&c.starts[2].banner==='THREE-HIT ROUNDHOUSE'&&c.starts[3].banner==='SPEAR KICK'&&c.starts[4].banner==='FURY UPPERCUT','mixed chain');
  // 3. whiffs: chain still advances, no hitstop/events/cancel
  fresh(false);c=mash('CCCCC');out.whiff={actions:c.starts.map(s=>s.action),hs:c.hsFrames,events:events.length,gap12:(c.starts[1].f-c.starts[0].f)};
  ok(c.starts.length===5&&c.hsFrames===0&&events.length===0,'whiff: chain advances without hitstop/events');
  // 4. hit-confirm recovery is faster than whiff recovery, never before contact
  fresh();c=mash('CC');const hitGap=c.starts[1].f-c.starts[0].f;out.recovery={hitFrames:hitGap,whiffFrames:out.whiff.gap12};
  ok(hitGap<out.whiff.gap12&&hitGap>=Math.ceil(.36*(.43+.19)*60)-1,'hit-confirm cancel after active window only');
  // 5. finisher force, launch, boss resistance and boss hitstop
  fresh();mash('CCCC');let e=enemies[0];inputs.push({k:'punch',t:clock});let vyReg=0,vxReg=0;for(let f=0;f<60&&!events.some(v=>v.finisher);f++){update(1/60);if(events.some(v=>v.finisher)){vyReg=e.vy;vxReg=e.vx}else pin()}
  out.finisherRegular={vy:Math.round(vyReg),vx:Math.round(vxReg),hitStop:+hitStop.toFixed(3)};ok(vyReg<-500&&Math.abs(hitStop-.075)<.001,'regular finisher launches with 75ms stop');
  fresh(true,{boss:true,kind:'boss',hp:1e6,max:1e6,phase:1});mash('CCCC');e=enemies[0];inputs.push({k:'punch',t:clock});let vyB=0;for(let f=0;f<60&&!events.some(v=>v.finisher);f++){update(1/60);if(events.some(v=>v.finisher))vyB=e.vy;else pin()}
  out.finisherBoss={vy:Math.round(vyB),hitStop:+hitStop.toFixed(4)};ok(vyB>vyReg*.7&&vyB<0&&Math.abs(hitStop-.0525)<.001,'boss resists finisher launch, shorter stop');
  // 6. hitstop freezes simulation but keeps a tap buffered
  fresh();mash('CC');inputs.push({k:'punch',t:clock});for(let f=0;f<60&&hitStop<=0;f++){update(1/60);pin()}const x0=enemies[0].x,c0=clock;inputs.push({k:'kick',t:clock});update(1/60);
  ok(hitStop>0&&clock===c0&&enemies[0].x===x0&&inputs.some(a=>a.k==='kick'),'hitstop freezes world, input stays buffered');for(let f=0;f<60&&!(attackSpec&&attackSpec.chain===4);f++){update(1/60);pin()}ok(attackSpec&&attackSpec.chain===4,'buffered tap resolves after hitstop');
  // 7. interruption: bullet hit, roll, guard, timeout
  const breakBy=(how)=>{fresh();mash('CC');how();return chain};
  out.breakBullet=breakBy(()=>{bullets.push({x:p.x+40,y:F-94,vx:-540,t:4,passed:false});for(let f=0;f<20;f++)update(1/60)});
  out.breakRoll=breakBy(()=>{inputs.push({k:'dodge',t:clock});update(1/60)});
  out.breakGuard=breakBy(()=>{keys.add('block');update(1/60);keys.delete('block');update(1/60)});
  out.breakTimeout=breakBy(()=>{for(let f=0;f<90;f++){update(1/60);pin()}});
  ok(!out.breakBullet&&!out.breakRoll&&!out.breakGuard&&!out.breakTimeout,'chain breaks on hit/roll/guard/timeout '+JSON.stringify([out.breakBullet,out.breakRoll,out.breakGuard,out.breakTimeout]));
  fresh();mash('CCC');for(let f=0;f<90;f++){update(1/60);pin()}c=mash('C');ok(c.starts[0].chain===1&&c.starts[0].action==='punch','expired window restarts at hit 1');
  // 8. crouch held: chain works, hero stands to strike, returns low after
  fresh();keys.add('crouch');for(let f=0;f<20;f++)update(1/60);const low0=heroLow;let maxLowInAttack=0;c=mash('CCCCC',{each:()=>{if(attackT>0)maxLowInAttack=Math.max(maxLowInAttack,heroLow)}});for(let f=0;f<30;f++)update(1/60);
  out.crouch={low0:+low0.toFixed(2),attacks:c.starts.length,lowAfter:+heroLow.toFixed(2)};ok(low0>.9&&c.starts.length===5&&heroLow>.9&&perAttack()===1,'crouch chain');keys.delete('crouch');
  // 9. multitouch: simultaneous C+B taps -> two sequential strikes, never on one frame
  fresh();inputs.push({k:'punch',t:clock},{k:'kick',t:clock});const fr=[];let ls=null;for(let f=0;f<90;f++){update(1/60);pin();if(attackSpec&&attackSpec!==ls){ls=attackSpec;fr.push([f,attackSpec.action])}}
  out.multitouch=fr;ok(fr.length===2&&fr[0][0]!==fr[1][0]&&fr[0][1]==='punch'&&fr[1][1]==='kick','multitouch: two ordered strikes');
  // 10. katana contract: slash untagged, no cancel; single taps keep original timing
  fresh();weapon=1;weaponOwned[1]=true;c=mash('CC');ok(c.starts.every(s=>s.action==='knife'&&!s.chain),'katana slash outside chain');weapon=0;
  fresh(false);c=mash('C');ok(c.starts[0].action==='punch'&&c.starts[0].max===.36,'single jab timing unchanged');
  fresh(false);c=mash('B');ok(c.starts[0].action==='kick'&&c.starts[0].max===.56,'single kick timing unchanged');
  draw();return {out,fail}});
 console.log(file,JSON.stringify(r.out));console.log('errors',JSON.stringify(errs));console.log(r.fail.length||errs.length?'FAIL: '+r.fail.join('; '):'PASS');await b.close();process.exit(r.fail.length||errs.length?1:0)})();
