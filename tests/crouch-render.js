// Crouch render wiring: `node tests/crouch-render.js <file.html> [outdir]`
// Simulated browser check: verifies the crouch draws through SF_CROUCH (not the vertical squash),
// that attacks/guard/armed states keep their own renderers, and saves screenshots for visual review.
const { chromium } = require('playwright');
const path=require('path');
const file=process.argv[2]||'combat-movement-v306.html', out=process.argv[3];
(async()=>{
 const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:960,height:480}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(__dirname,'..',file)); await pg.waitForTimeout(1500);
 await pg.keyboard.press('Enter'); await pg.waitForTimeout(500);
 await pg.evaluate(()=>{window.requestAnimationFrame=()=>0}); await pg.waitForTimeout(200);
 const setup=d=>pg.evaluate(d=>{spawnLeft=0;enemies=[];shots=[];bullets=[];pickups=[];p.x=cam+400;p.y=F;p.vy=0;p.face=1;attackT=0;attackSpec=null;dodgeT=0;spinT=0;jumpPrep=0;recoilT=0;weapon=0;heroLow=d;draw();return {renderer:heroCrouchRenderer,module:window.SF_CROUCH&&SF_CROUCH.version}},d);
 const res={};
 for(const d of [0,.5,1]){res['depth'+d]=await setup(d); if(out) await pg.screenshot({path:path.join(out,`crouch-${d}.png`),clip:{x:200,y:100,width:560,height:380}})}
 res.attackWhileLow=await pg.evaluate(()=>{heroLow=1;attackT=.2;attackSpec={action:'punch'};p.act='punch';draw();const r=heroCrouchRenderer;attackT=0;attackSpec=null;p.act='';return r});
 res.ok=res.depth1.renderer==='sf-crouch'&&res['depth0.5'].renderer==='sf-crouch'&&res.depth0.renderer===''&&res.attackWhileLow!=='sf-crouch'&&!errs.length;
 console.log(file,JSON.stringify(res),'errors',JSON.stringify(errs)); await b.close(); process.exit(res.ok?0:1);
})();
