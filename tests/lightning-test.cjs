const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'lightning-v31.html','utf8');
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





function send(target,type,props={}){
 const e={cancelable:true,preventDefault(){this.defaultPrevented=true},pointerId:1,pointerType:'touch',buttons:1,clientX:50,clientY:50,touches:[],changedTouches:[],...props};
 for(const f of listeners.get(target+':'+type)||[])f(e);return e
}
const run=code=>vm.runInContext(code,ctx),prep=()=>run("reset();enemies=[];fallen=[];spawnLeft=999;spawnT=999;sectorStart=0;sectorEnd=1600;p.x=500;p.y=F;p.hp=100;cam=0;heroGait.x=p.x/HERO_SCALE;");
const tick=(n=40)=>run("for(let i=0;i<"+n+";i++)update(1/60);({x:p.x,v:heroGait.v,joy,joyY,joyID,touchID,run:runMode,phase:heroGait.phase,frameFault})");



const assert=require('node:assert/strict'),results=[];
function test(name,code){const v=run(code);assert(v.ok,name+' '+JSON.stringify(v));results.push({name,...v})}
test('wave one pickup and single charge duration without altering health',`(()=>{reset();const q=pickups.find(x=>x.kind==='lightning');p.x=q.x;heroGait.x=p.x/HERO_SCALE;p.hp=73;enemies=[];spawnLeft=99;spawnT=999;update(1/60);return {ok:q.t===0&&lightningT===10&&p.hp===73&&!pickups.some(i=>i.kind==='lightning'),t:lightningT,hp:p.hp}})()`);
test('active lightning uses original palm, consumes no weapon ammo, and one-hit kills',`(()=>{reset();p.x=500;p.y=F;heroGait.x=p.x/HERO_SCALE;sectorEnd=1600;spawnLeft=99;spawnT=999;lightningT=10;weapon=2;weaponOwned[2]=true;ammo[2]=18;const e=enemies[0];enemies=[e];Object.assign(e,{x:660,y:F,kind:'fist',hp:200,max:200,cd:999,stun:99,engaged:true,vx:0,vy:0});const palm=SF_LIGHTNING.palm(p,HERO_VISUAL_SCALE,heroLow);fire();const shot=shots[0],same=shot.lightning&&shot.x===palm[0]&&shot.y===palm[1];for(let i=0;i<20;i++)update(1/60);return {ok:same&&e.hp<=0&&kills===1&&ammo[2]===18&&weapon===2,enemyHP:e.hp,ammo:ammo[2],kills}})()`);
test('point-blank left-sided hit kills nearest monster, no damage to next enemy',`(()=>{reset();p.x=500;p.y=F;p.face=-1;heroGait.x=p.x/HERO_SCALE;sectorEnd=1600;spawnLeft=99;spawnT=999;lightningT=10;const [a,b]=enemies;Object.assign(a,{x:483,y:F,hp:180,max:180,cd:999,stun:99,vx:0,vy:0});Object.assign(b,{x:385,y:F,hp:180,max:180,cd:999,stun:99,vx:0,vy:0});enemies=[b,a];fire();for(let i=0;i<15;i++)update(1/60);return {ok:a.hp<=0&&b.hp===180&&kills===1,near:a.hp,far:b.hp}})()`);
test('lightning expires at 600 gameplay ticks and normal weapon resumes',`(()=>{reset();enemies=[];pickups=[];spawnLeft=99;spawnT=999;p.x=500;heroGait.x=p.x/HERO_SCALE;lightningT=10;weapon=2;weaponOwned[2]=true;ammo[2]=18;for(let i=0;i<599;i++)update(1/60);const before=lightningT;update(1/60);const after=lightningT;fire();return {ok:before>0&&before<.02&&after===0&&shots.length===1&&!shots[0].lightning&&shots[0].kind===2&&ammo[2]===17,before,after,ammo:ammo[2]}})()`);
test('boss hit is lethal and awards existing boss clear',`(()=>{reset();wave=4;enemies=[];pickups=[];next();const e=enemies.find(e=>e.boss);enemies=[e];spawnLeft=99;spawnT=999;p.x=500;heroGait.x=p.x/HERO_SCALE;sectorEnd=1600;e.x=680;e.stun=99;e.cd=999;lightningT=10;const original=e.hp;fire();for(let i=0;i<25;i++)update(1/60);return {ok:e.hp<=0&&kills===1,original,hp:e.hp,kills}})()`);
test('paused timer and reset do not leak power',`(()=>{reset();lightningT=8;state='pause';for(let i=0;i<120;i++)update(1/60);const paused=lightningT;reset();return {ok:paused===8&&lightningT===0&&lightningCastT===0,paused,reset:lightningT}})()`);
test('jaws open during windup and close during release on original species sprites',`(()=>{const a=SF_JAW;let ok=true;for(const k of ['wing','claw',1,3,4,5,6,7,8]){const rest=a.profile(k,'idle',0),open=a.profile(k,'idle',1),release=a.profile(k,'strike',1),close=a.profile(k,'strike',0);ok=ok&&rest.delta<0&&open.delta>0&&release.delta===0&&close.delta<0;}return {ok}})()`);
console.log(JSON.stringify({passed:results.length,results},null,2));
