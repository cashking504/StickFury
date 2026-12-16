const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'impact-review.html','utf8');
const noop=()=>{},gradient={addColorStop:noop},g=new Proxy({}, {get(t,k){if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>gradient;if(k==='measureText')return ()=>({width:0});if(k==='createImageData')return (w,h)=>({data:new Uint8ClampedArray(w*h*4)});if(k==='getImageData')return ()=>({data:new Uint8ClampedArray(16)});return t[k]??noop},set(t,k,v){t[k]=v;return true}});
const listeners=new Map();
function target(name){return {addEventListener(type,fn){const key=name+':'+type;let a=listeners.get(key);if(!a)listeners.set(key,a=[]);a.push(fn)},removeEventListener:noop}}
function el(name='mock'){const e={style:{setProperty:noop,transform:''},dataset:{k:name.replace('btn-','')},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},getContext:()=>g,...target(name),setAttribute:noop,removeAttribute:noop,appendChild:noop,append:noop,querySelector:()=>el(),querySelectorAll:()=>[],getBoundingClientRect:()=>name==='#joystick'?{width:100,height:100,left:0,top:0}:{width:960,height:420,left:0,top:0},setPointerCapture:noop,releasePointerCapture:noop,hasPointerCapture:()=>true,width:960,height:420,hidden:false,children:[],textContent:'',innerHTML:'',value:'',toDataURL:()=>''};return e}
const leftButton=el('direct-left'),rightButton=el('direct-right');leftButton.dataset.move='-1';rightButton.dataset.move='1';const elements=new Map(),buttons=['dodge','power','dash','block','fire','spin','upper','kick','punch'].map(k=>el('btn-'+k)),document={querySelector:s=>{if(!elements.has(s))elements.set(s,el(s));return elements.get(s)},querySelectorAll:s=>s==='[data-k]'?buttons:s==='[data-move]'?[leftButton,rightButton]:[],createElement:()=>el(),...target('document'),body:el(),documentElement:el(),getElementById:s=>document.querySelector('#'+s)};
function Image(){this.width=0;this.height=0;this.naturalWidth=0;this.complete=false;Object.defineProperty(this,'src',{set(v){if(/campaign-.*webp|monster-atlas-v1.webp|sharp-[0-8].webp|species-(wing|claw)-v1.webp/.test(v)){this.complete=true;this.naturalWidth=v.includes('arenas')?1536:1024;this.width=this.naturalWidth;this.height=1536;}}});}
const ctx={console,document,Image,URLSearchParams,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem:noop},requestAnimationFrame:()=>0,cancelAnimationFrame:noop,...target('window'),setTimeout:noop,clearTimeout:noop,devicePixelRatio:2,location:{search:''},navigator:{},innerWidth:960,innerHeight:420,Math,Date,Uint8Array,Uint8ClampedArray,Float32Array};ctx.window=ctx;ctx.globalThis=ctx;
vm.createContext(ctx);
for(const m of html.matchAll(/<script(?: src="([^"]+)")?[^>]*>([\s\S]*?)<\/script>/g)){
 const s=m[1]?fs.readFileSync(path+m[1].split('?')[0],'utf8'):m[2]; try{vm.runInContext(s,ctx)}catch(e){console.error('script failed',m[1]||'inline',e.stack);process.exit(1)}
}


// Impact physics v1 regression (Claude). VM simulation only — not a browser, visual or iPhone test.
const run=code=>vm.runInContext(code,ctx);
const results=[];const check=(ok,name,extra)=>results.push({name,ok:!!ok,extra});
run(`reset();enemies=[];fallen=[];spawnLeft=999;spawnT=999;sectorStart=0;sectorEnd=1600;p.x=500;p.y=F;
function mk(o={}){return Object.assign({x:600,y:F,hp:500,max:500,boss:false,kind:'fist',face:-1,cd:9,flash:0,vx:0,vy:0,stun:0,angle:0,wind:0,special:0,walk:0},o)}
function sim(e,dead=false,secs=2.5){let peak=0,x0=e.x,maxDx=0,wentDown=false,bounces=0,lastVy=e.vy,landAt=-1;for(let i=0;i<secs*60;i++){enemyMotion(e,1/60,dead);if(!dead&&e.stun>0)e.stun=Math.max(0,e.stun-1/60);peak=Math.max(peak,F-e.y);maxDx=Math.max(maxDx,Math.abs(e.x-x0));if(e.down>0)wentDown=true;if(lastVy>0&&e.vy<0)bounces++;lastVy=e.vy;if(landAt<0&&e.down>0)landAt=i/60}return {peak:+peak.toFixed(1),slide:+maxDx.toFixed(1),wentDown,bounces,landAt,downNow:e.down,y:e.y,x:e.x,vx:e.vx,impact:e.impact}}
function hit(o,n,force,kind,setup){const e=mk(o);enemies=[e];powerT=0;if(setup)setup();const hp=e.hp;hurt(e,n,force,1,kind);const dmg=hp-e.hp;const r=sim(e);r.dmg=dmg;r.stun=0;return r}
`);
const R=code=>run(code);
const punch=R("hit({},28,190,'punch')"),cross=R("hit({},34,270,'cross')"),flurry=R("hit({},58,350,'flurry')"),gun=R("hit({},42,220,'gun')");
for(const [n,r] of [['punch',punch],['cross',cross],['flurry',flurry],['bullet',gun]]){check(r.impact==='stagger'&&r.peak===0&&!r.wentDown&&r.slide<=32,n+' = grounded short stagger',r)}
check(punch.dmg===28&&cross.dmg===34,'damage unchanged',{punch:punch.dmg,cross:cross.dmg});
for(const f of [310,385,350]){const r=R(`hit({},40,${f},'kick')`);check(r.impact==='stumble'&&r.peak===0&&!r.wentDown&&r.slide>Math.max(punch.slide,1)&&r.slide<=48,'ordinary kick '+f+' = weighted grounded stumble',r)}
const stunP=R("(()=>{const e=mk();hurt(e,28,190,1,'punch');return e.stun})()"),stunK=R("(()=>{const e=mk();hurt(e,40,385,1,'kick');return e.stun})()");
check(stunK>stunP+.12,'stumble keeps a longer follow-up window than stagger',{stunP,stunK});
for(const [f,k] of [[480,'kick'],[680,'kick'],[490,'spin'],[540,'rocket']]){const r=R(`hit({},40,${f},'${k}')`);check(r.impact==='knockdown'&&r.peak<=20&&r.wentDown&&r.bounces===0&&r.slide<=105&&r.downNow===0&&r.y===run("F"),'heavy '+k+' '+f+' = low knockdown, no bounce, short travel, recovers',r)}
const fury=R("hit({},40,385,'kick',()=>{powerT=3})");check(fury.impact==='knockdown','FURY ordinary kick becomes knockdown',fury);
for(const f of [420,460,610]){const r=R(`hit({},58,${f},'uppercut')`);check(r.impact==='launch'&&r.peak>=120&&r.wentDown,'uppercut '+f+' still deliberately launches',r)}
const dl=R("hit({},85,610,'launcher')");check(dl.impact==='launch'&&dl.peak>=120,'DRAGON LAUNCH launches',dl);
const B={boss:true,kind:'boss',hp:5000,max:5000};
const bp=R(`hit(${JSON.stringify(B)},28,190,'punch')`),bk=R(`hit(${JSON.stringify(B)},76,680,'kick')`),bs=R(`hit(${JSON.stringify(B)},64,490,'spin')`),bu=R(`hit(${JSON.stringify(B)},58,460,'uppercut')`),bl=R(`hit(${JSON.stringify(B)},85,620,'launcher')`),bf=R(`hit(${JSON.stringify(B)},40,385,'kick',()=>{powerT=3})`);
check(bp.peak===0&&bp.slide<=12&&!bp.wentDown,'boss: punch barely moves',bp);
for(const [n,r] of [['heavy kick',bk],['360',bs],['FURY kick',bf]])check(r.peak===0&&!r.wentDown&&r.slide<=30,'boss resists '+n+' (grounded, no knockdown)',r);
check(bu.peak===0&&!bu.wentDown,'boss: ordinary uppercut does not launch',bu);
check(bl.impact==='hop'&&bl.peak<=12&&!bl.wentDown,'boss: strong launcher only lifts a few px',bl);
// Deaths
const death=code=>R(`(()=>{const e=mk({hp:10,max:10});enemies=[e];fallen=[];powerT=0;${code};const b=fallen[fallen.length-1];return sim(b,true,3)})()`);
const dp=death("hurt(e,28,190,1,'punch')"),dk=death("hurt(e,40,385,1,'kick')"),dh=death("hurt(e,76,680,1,'kick')"),du=death("hurt(e,85,610,1,'launcher')"),db=R(`(()=>{const e=mk(${JSON.stringify({...B,hp:10,max:10})});enemies=[e];fallen=[];hurt(e,28,190,1,'punch');const b=fallen[fallen.length-1];return sim(b,true,3)})()`);
for(const [n,r] of [['punch',dp],['kick',dk],['boss punch',db]])check(r.peak<=10&&r.slide<=45&&r.bounces===0&&r.downNow===99,'death by '+n+' = collapse in place, no fling/slide',r);
check(dh.peak<=20&&dh.slide<=105&&dh.bounces===0&&dh.downNow===99,'death by heavy kick = short knockdown landing',dh);
check(du.peak>=120&&du.downNow===99,'death by launcher keeps deliberate launch',du);
// Bounds
const lb=R("(()=>{const e=mk({x:20});enemies=[e];sectorStart=0;hurt(e,40,680,-1,'kick');sim(e);return e.x})()"),rb=R("(()=>{const e=mk({x:1700});enemies=[e];sectorEnd=1600;hurt(e,40,680,1,'kick');sim(e);return e.x})()");
check(lb>=12&&rb<=1720,'impact travel stays within sector bounds',{lb,rb});
// Spawn spacing (iPhone portrait W=418 and landscape W=1101): no wave-1 monster at the wall behind the hero
for(const w of [418,1101,960]){const s=R(`(()=>{W=${w};reset();enemies=[];spawnLeft=4;spawnIndex=0;spawnEnemy();spawnEnemy();const gap=Math.max(180,W*.48)+50;return {px:p.x,xs:enemies.map(e=>Math.round(e.x)),gap}})()`);check(s.xs.every(x=>Math.abs(x-s.px)>=s.gap*.8-1),'W='+w+' wave-1 spawns keep full gap (no wall spawn behind hero)',s)}
const mid=R("(()=>{W=960;reset();sectorStart=0;sectorEnd=3000;p.x=1500;enemies=[];spawnLeft=4;spawnIndex=0;spawnEnemy();spawnEnemy();return enemies.map(e=>Math.sign(e.x-p.x))})()");check(mid[0]===-1&&mid[1]===1,'mid-sector spawns still come from both sides',mid);
run("W=960;reset()");
const failed=results.filter(r=>!r.ok);console.log(JSON.stringify({passed:results.length-failed.length,failed:failed.length,failures:failed},null,1));process.exit(failed.length?1:0);
