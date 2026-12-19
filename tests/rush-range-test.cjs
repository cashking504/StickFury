const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'predator-v44.html','utf8');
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

// Claude mechanics regression: a runner that rushes on its own natural approach
// must be able to connect with a standing hero (trigger band <= travel + reach),
// while walking away or guarding still avoid all rush damage.
const assert=require('node:assert/strict'),run=s=>vm.runInContext(s,ctx);
const r=run(`(()=>{
 function base(w){reset();state='play';wave=w;enemies=[];fallen=[];pickups=[];spawnLeft=999;spawnT=999;sectorStart=0;sectorEnd=1800;p.x=500;p.y=F;p.hp=100;p.face=1;cam=0;heroGait.x=p.x/HERO_SCALE;heroGait.v=0;attackT=0;hitGrace=0;powerT=0;keys.clear();joy=0}
 function foe(x){return{x,y:F,hp:999,max:999,kind:'runner',boss:false,visualVariant:null,face:-1,cd:0,flash:0,vx:0,vy:0,stun:0,wind:0,walk:0,rushCD:0}}
 const t=SF_PREDATOR_AI.tune,out={reachable:t.rushSpeed*t.rushTime+t.rushReach>=t.max,natural:[]};
 for(const w of [3,10,25]){base(w);const e=foe(p.x+600);enemies=[e];let trig=0,dmg=0;for(let i=0;i<240;i++){const h=p.hp;update(1/60);if(!trig&&e.pAtk==='rush')trig=e.x-p.x;if(e.pAtk==='rush'&&e.pA>0||e.pAtk==='recover')dmg+=h-p.hp;if(trig&&!e.pAtk)break}out.natural.push({w,trig,dmg})}
 for(const mode of ['away','guard']){base(3);const e=foe(p.x+600);enemies=[e];let seen=0;for(let i=0;i<240;i++){if(e.pAtk==='rush'){seen=1;keys.add(mode==='away'?'left':'block')}update(1/60);if(seen&&!e.pAtk)break}keys.clear();out[mode]=100-p.hp}
 return out})()`);
console.log(JSON.stringify(r));
assert(r.reachable);for(const n of r.natural){assert(n.trig>0&&n.trig<=150);assert.equal(n.dmg,11)}
assert.equal(r.away,0);assert.equal(r.guard,0);console.log('rush range: ok');
