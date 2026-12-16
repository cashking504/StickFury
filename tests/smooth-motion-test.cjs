const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'smooth-review.html','utf8');
const noop=()=>{},gradient={addColorStop:noop},g=new Proxy({}, {get(t,k){if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>gradient;if(k==='measureText')return ()=>({width:0});if(k==='createImageData')return (w,h)=>({data:new Uint8ClampedArray(w*h*4)});if(k==='getImageData')return ()=>({data:new Uint8ClampedArray(16)});return t[k]??noop},set(t,k,v){t[k]=v;return true}});
const listeners=new Map();
function target(name){return {addEventListener(type,fn){const key=name+':'+type;let a=listeners.get(key);if(!a)listeners.set(key,a=[]);a.push(fn)},removeEventListener:noop}}
function el(name='mock'){const e={style:{setProperty:noop,transform:''},dataset:{k:name.replace('btn-','')},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},getContext:()=>g,...target(name),setAttribute:noop,removeAttribute:noop,appendChild:noop,append:noop,querySelector:()=>el(),querySelectorAll:()=>[],getBoundingClientRect:()=>name==='#joystick'?{width:100,height:100,left:0,top:0}:{width:960,height:420,left:0,top:0},setPointerCapture:noop,releasePointerCapture:noop,hasPointerCapture:()=>true,width:960,height:420,hidden:false,children:[],textContent:'',innerHTML:'',value:'',toDataURL:()=>''};return e}
const elements=new Map(),buttons=['dodge','power','dash','block','fire','spin','upper','kick','punch'].map(k=>el('btn-'+k)),document={querySelector:s=>{if(!elements.has(s))elements.set(s,el(s));return elements.get(s)},querySelectorAll:s=>s==='[data-k]'?buttons:[],createElement:()=>el(),...target('document'),body:el(),documentElement:el(),getElementById:s=>document.querySelector('#'+s)};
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

const assert=require('node:assert/strict');
prep(); const cases=[];
function test(name,code){const result=run(code);assert.ok(result,name);cases.push(name)}
test('half-step hero/camera/gait and monster offsets; simulation identity restored',`(()=> {
 const originalDraw=draw;
 p.x=100;p.y=F;cam=60;heroGait.v=120;heroGait.phase=6.2;heroGait.gaitBlend=.7;
 const e={x:250,y:F};enemies=[e];captureRenderPrevious();
 p.x=104;p.y=F-2;cam=62;heroGait.phase=.1;heroGait.v=124;heroGait.gaitBlend=.8;e.x=254;e.y=F-4;clock+=1/60;
 const pp=p,gg=heroGait,ct=clock,rr=runPhase;
 accumulator=1/120;let ok=false;
 draw=()=>{const a=monsterRenderOffset(e);ok=Math.abs(p.x-102)<1e-8&&p.y===F-1&&cam===61&&Math.abs(heroGait.v-122)<1e-8&&Math.abs(Math.cos(heroGait.phase)-Math.cos(6.2+(.1+Math.PI*2-6.2)/2))<1e-8&&a.x===-2&&a.y===2&&e.x===254;};
 try{drawInterpolated()}finally{draw=originalDraw}
 return ok&&p===pp&&heroGait===gg&&p.x===104&&p.y===F-2&&cam===62&&clock===ct&&runPhase===rr&&e.x===254&&renderAlpha===1;
})()`);
test('teleports are not visually dragged across the map',`(()=> {
 const original=draw;captureRenderPrevious();p.x+=200;let seen;draw=()=>seen=p.x;
 try{drawInterpolated()}finally{draw=original}
 return seen===p.x;
})()`);
test('render exception restores authoritative state',`(()=> {
 const original=draw;captureRenderPrevious();p.x+=4;const pp=p,gg=heroGait;
 draw=()=>{throw new Error('test')};try{drawInterpolated()}catch{}finally{draw=original}
 return p===pp&&heroGait===gg&&renderAlpha===1;
})()`);
test('60 Hz pacing on 120Hz refresh, no duplicate paints',`(()=> {
 quality='performance';nextPaintAt=null;let count=0;
 for(let i=0;i<240;i++)if(shouldPaint(i*1000/120))count++;
 return count>=119&&count<=121;
})()`);
test('60 Hz display gets every frame',`(()=> {
 quality='performance';nextPaintAt=null;let count=0;
 for(let i=0;i<120;i++)if(shouldPaint(i*1000/60))count++;
 return count===120;
})()`);
test('90 Hz display averages 60 paints',`(()=> {
 quality='performance';nextPaintAt=null;let count=0;
 for(let i=0;i<180;i++)if(shouldPaint(i*1000/90))count++;
 return count>=119&&count<=121;
})()`);
test('full 120 Hz frame loop retains walk and simulation timing',`(()=> {
 reset();enemies=[];fallen=[];spawnLeft=999;spawnT=999;sectorStart=0;sectorEnd=3000;p.x=500;p.y=F;heroGait.x=p.x/HERO_SCALE; joy=.55;
 last=1000;const t=clock,orig=draw;let n=0,positions=[];draw=()=>{n++;positions.push(p.x)};
 try{for(let i=1;i<=240;i++)frame(1000+i*1000/120)}finally{draw=orig}
 return state==='play'&&!frameFault&&p.x>650&&n>=119&&n<=121&&Math.abs(clock-t-2)<.018&&positions.every((x,i)=>i===0||x>=positions[i-1]);
})()`);
test('reset clears old snapshots and frame schedule',`(()=>{reset();return renderPrevious===null&&nextPaintAt===null&&lastPaintAt===null})()`);
console.log(JSON.stringify({passed:cases.length,cases},null,2));
