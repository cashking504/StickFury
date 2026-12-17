const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'blue-blade-v42.html','utf8');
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



const assert=require('node:assert/strict'),run=s=>vm.runInContext(s,ctx);
const movement=run(`(()=>{const out={};
function setup(){reset();state='play';enemies=[];spawnLeft=0;spawnT=999;pickups=[];p.x=500;p.y=F;p.vy=0;heroGait.x=p.x/HERO_SCALE;heroGait.v=0;heroGait.phase=0;heroLow=0;keys.clear();joy=0;weapon=1;attackT=0;attackSpec=null;SF_ELITE_AI.clear()}
for(const d of [-1,1]){setup();p.face=d;swordStrike();keys.add(d===1?'right':'left');let dist=0,frames=0,phases=[];for(let i=0;i<24;i++){let before=p.x;update(1/60);if(attackT>0){dist+=Math.abs(p.x-before);frames++;phases.push(heroGait.phase)}}out['dir'+d]={x:p.x,dist,frames,phase:phases.at(-1),face:p.face,attackT}}
setup();p.face=1;swordStrike();keys.add('left');for(let i=0;i<12;i++)update(1/60);out.reverse={x:p.x,face:p.face,dir:attackSpec.dir};for(let i=0;i<40;i++)update(1/60);out.turnAfter={face:p.face};
setup();weapon=0;melee('punch',18,90,.36,155);keys.add('right');for(let i=0;i<12;i++)update(1/60);out.punch={x:p.x,attackT};
setup();swordStrike();for(let i=0;i<16;i++)update(1/60);out.stopped={x:p.x,attackT};
setup();p.face=1;keys.add('right');swordStrike();const e={x:610,y:F,hp:200,max:200,boss:false,kind:'fist',face:-1,cd:99,flash:0,vx:0,vy:0,stun:90,angle:0,wind:0,special:0,walk:0};enemies=[e];for(let i=0;i<31;i++)update(1/60);out.hit={hp:e.hp,kills,attackHit,x:p.x,combo};
return out})()`);
console.log(JSON.stringify(movement,null,1));
for(const d of [-1,1])assert(movement['dir'+d].dist>65&&movement['dir'+d].frames>10&&movement['dir'+d].phase!==0,'katana should move with walking phase in both directions');
assert(movement.reverse.x<480&&movement.reverse.face===movement.reverse.dir&&movement.turnAfter.face===-1,'backpedal keeps strike direction then faces input');
assert.equal(movement.punch.x,500,'ordinary punch remains rooted');
assert.equal(movement.stopped.x,500,'no input means no sword movement');
assert(movement.hit.hp<200&&movement.hit.combo===1,'moving slash connects exactly once');
console.log('PASS: left/right sword travel, gait phase, reversal, ordinary attack unchanged, one moving hit');
