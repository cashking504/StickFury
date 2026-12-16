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
function check(ok,name,extra){results.push({name,ok:!!ok,extra})}
prep();run("navigator.maxTouchPoints=5;quality='performance';safeMode=false;adaptiveCap=1.72;combatHeavy=false;enemies=[{x:800,y:F,hp:10}];syncCombatBudget()");
check(run('combatHeavy&&adaptiveCap===1.18'),'touch-device combat instantly reduces render backing cap');
run("adaptiveCap=1.38;renderN=renderLate=renderGood=0;renderCheck=0;for(let i=1;i<=12;i++)adaptRenderSurface(170,i*170,25)");
check(run('adaptiveCap===1.18&&renderN===0'),'severe late frames are counted and reduce work promptly');
run("adaptiveCap=1;combatPaintHz=60;renderN=renderLate=0;for(let i=1;i<=12;i++)adaptRenderSurface(100,3000+i*100,15)");
check(run('combatPaintHz===30'),'sustained severe overload uses 30 paint target while preserving fixed update');
run("nextPaintAt=null;globalThis.paintCount=0;for(let i=0;i<120;i++)if(shouldPaint(i*1000/60))paintCount++");
check(run('paintCount>=59&&paintCount<=61'),'30 target skips paint only, at 60Hz callbacks');
run("enemies=[];syncCombatBudget()");check(run('!combatHeavy&&combatPaintHz===60'),'empty area restores normal paint target');
prep();run("adaptiveCap=1.38;quality='performance';W=960;cam=123;renderPrevious={};fitArena()");
check(run('cam===123&&renderPrevious!==null'),'quality-only resize keeps camera position (same logical width)');
console.log(JSON.stringify({passed:results.filter(r=>r.ok).length,total:results.length,failed:results.filter(r=>!r.ok),results},null,2));if(results.some(r=>!r.ok))process.exitCode=1;
