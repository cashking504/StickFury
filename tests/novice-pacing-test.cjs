const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'pacing-review-v38.html','utf8');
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



const assert=require("node:assert/strict");
// Pacing 38 (Claude, mechanics lane): novice wave-1/2 melee telegraph.
const results=[];
function test(name,code){const v=run(code);assert(v.ok,name+' '+JSON.stringify(v));results.push({name,...v})}
const seeded=seed=>`let s=${seed};Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};`;
// Starts a real wave; returns the windup an engaged monster of `kind` chooses.
const tell=(w,kind)=>`(()=>{reset();state='play';enemies=[];pickups=[];wave=${w-1};next();delay=0;spawnLeft=0;spawnT=999;p.x=500;p.y=F;p.hp=100;const e={x:540,y:F,vx:0,vy:0,kind:'${kind}',hp:999,max:999,cd:0,stun:0,face:-1,engaged:true,wind:0,special:0,flash:0,aggr:1};enemies=[e];let w=0;for(let i=0;i<30&&!w;i++){update(1/60);if(e.wind>0)w=e.wind+1/60}return w})()`;
test('wave 1 fist/runner tell is .32 s, wave 2 is .28 s',`(()=>{const a=${tell(1,'fist')},b=${tell(2,'fist')},c=${tell(2,'runner')};const n=(x,y)=>Math.abs(x-y)<.02;return {ok:n(a,.32)&&n(b,.28)&&n(c,.28),a,b,c}})()`);
test('waves 3, 4 and 6 keep the .17 s tell; bat stays .33 s',`(()=>{const a=${tell(3,'fist')},b=${tell(4,'runner')},c=${tell(6,'fist')},d=${tell(1,'bat')},e=${tell(7,'bat')};const n=(x,y)=>Math.abs(x-y)<.02;return {ok:n(a,.17)&&n(b,.17)&&n(c,.17)&&n(d,.33)&&n(e,.33),a,b,c,d,e}})()`);
test('fist damage unchanged (9 per unguarded hit)',`(()=>{reset();state='play';enemies=[];pickups=[];wave=0;next();delay=0;spawnLeft=0;spawnT=999;p.x=500;p.y=F;p.hp=100;hitGrace=0;const e={x:540,y:F,vx:0,vy:0,kind:'fist',hp:999,max:999,cd:0,stun:0,face:-1,engaged:true,wind:0,special:0,flash:0,aggr:1};enemies=[e];for(let i=0;i<40;i++)update(1/60);return {ok:p.hp===91,hp:p.hp}})()`);
// Guard-only novice: holds block 0.25 s after seeing a windup begin (typical human visual reaction).
const novice=(w,seed)=>`(()=>{${seeded(seed)}reset();state='play';enemies=[];pickups=[];wave=${w-1};next();p.hp=100;const seen=new Map();let t=0;for(let i=0;i<1800;i++){t+=1/60;let want=false;for(const e of enemies){if(e.hp<=0)continue;if(e.wind>0&&!seen.has(e))seen.set(e,t);if(e.wind<=0)seen.delete(e);else if(t-seen.get(e)>=.25)want=true}want?keys.add('block'):keys.delete('block');update(1/60);if(p.hp<=0)break}keys.delete('block');return p.hp})()`;
for(const w of [1,2])test(`wave ${w}: a guard-only player with .25 s reaction survives 30 s (5 seeds)`,`(()=>{const hp=[${[1,7,42,99,1234].map(s=>novice(w,s)).join(',')}];return {ok:hp.every(h=>h>0),hp}})()`);
console.log(JSON.stringify({passed:results.length,results},null,1));
