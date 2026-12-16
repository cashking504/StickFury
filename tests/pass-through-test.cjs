const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'combat-flow-v30.html','utf8');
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
function test(name,code){const result=run(code);assert(result.ok, name+' '+JSON.stringify(result));results.push({name,...result})}
test('surrounded hero walks in both directions',`(()=>{
 reset();W=418;p.x=500;p.y=F;heroGait.x=p.x/HERO_SCALE;sectorStart=0;sectorEnd=1600;spawnLeft=99;spawnT=999;
 const a=enemies[0],b=enemies[1];a.x=455;b.x=545;a.cd=b.cd=99;a.engaged=b.engaged=true;a.stun=b.stun=99;a.vx=b.vx=a.vy=b.vy=0;
 joy=1;for(let i=0;i<60;i++)update(1/60);const right=p.x;
 p.x=heroGait.x=500/HERO_SCALE;p.x=500;heroGait.v=0;joy=-1;for(let i=0;i<60;i++)update(1/60);
 return {ok:right>750&&p.x<250,right,left:p.x,monsters:enemies.map(e=>e.x)}
})()`);
test('enemy melee can still damage a moving player',`(()=>{
 reset();p.x=500;p.y=F;p.hp=100;heroGait.x=p.x/HERO_SCALE;sectorStart=0;sectorEnd=1600;spawnLeft=99;spawnT=999;
 const e=enemies[0];enemies=[e];Object.assign(e,{x:535,y:F,kind:'fist',face:-1,stun:0,cd:99,wind:.03,vx:0,vy:0,engaged:true});
 joy=1;for(let i=0;i<5;i++)update(1/60);return {ok:p.hp<100&&p.x>500,hp:p.hp,x:p.x}
})()`);
test('wave boundary remains solid',`(()=>{
 reset();enemies=[];spawnLeft=99;spawnT=999;sectorStart=0;sectorEnd=1600;p.x=1596;p.y=F;heroGait.x=p.x/HERO_SCALE;joy=1;for(let i=0;i<60;i++)update(1/60);return {ok:p.x>=1596&&p.x<=1600.001,x:p.x}
})()`);
test('health and fury pickups retain rules and display actual gains',`(()=>{
 reset();enemies=[];spawnLeft=99;spawnT=999;p.hp=90;energy=80;pickups=[{x:p.x,y:F,kind:'health',t:10},{x:p.x,y:F,kind:'energy',t:10}];update(1/60);
 return {ok:p.hp===100&&energy===100&&popups.some(v=>v.n==='+10 HP')&&popups.some(v=>v.n==='+20 FURY'),hp:p.hp,energy,notices:popups.map(v=>v.n)}
})()`);
test('claw and wing windups and releases have different rooted poses',`(()=>{
 const a=SF_SPECIES;let ok=true;for(const kind of ['gun','fist']){const e={kind,face:1,x:500,y:F};const m=a.geometry(e,'strike'),p=a.attackPose(m,{wind:0,release:1}),q=a.attackPose(m,{wind:0,release:.3});ok=ok&&p.xs[3]===0&&q.xs[3]===0&&p.ys[3]===0&&q.ys[3]===0&&p.xs[0]!==q.xs[0]&&p.ys[1]!==q.ys[1];if(kind==='gun'){const w=a.mouthWorld(e),pt=a.mapPoint(m,p,m.x+m.w*.942,m.y+m.h*.405);ok=ok&&Math.abs(w[0]-e.x-pt[0])<.001&&Math.abs(w[1]-e.y+1-pt[1])<.001;}}return {ok}
})()`);
test('original soundtrack changes at boss and fight and stays finite',`(()=>{
 const normal=[],boss=[];const collect=a=>(...x)=>a.push(x);for(let i=0;i<128;i++){SF_FEEDBACK.score(i,true,false,false,collect(normal),collect(normal));SF_FEEDBACK.score(i,true,true,false,collect(boss),collect(boss));}return {ok:boss.length>normal.length&&normal.every(a=>a.slice(0,4).every(Number.isFinite)),normalEvents:normal.length,bossEvents:boss.length}
})()`);
console.log(JSON.stringify({passed:results.length,results},null,2));
