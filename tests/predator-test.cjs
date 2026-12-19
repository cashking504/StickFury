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


const assert=require('node:assert/strict'),run=s=>vm.runInContext(s,ctx);
const result=run(`(()=>{
 function base(w=3){reset();state='play';wave=w;enemies=[];fallen=[];pickups=[];spawnLeft=999;spawnT=999;sectorStart=0;sectorEnd=1800;p.x=500;p.y=F;p.hp=100;p.face=1;cam=0;heroGait.x=p.x/HERO_SCALE;heroGait.v=0;attackT=0;hitGrace=0;powerT=0;keys.clear();joy=0}
 function foe(kind,x,hp=150,variant=null){return{x,y:F,hp,max:hp,kind,boss:false,visualVariant:variant,face:-1,cd:0,flash:0,vx:0,vy:0,stun:0,wind:0,walk:0}}
 const attacks={};for(const [kind,d] of [['fist',65],['bat',98],['shield',77],['runner',65],['gun',245]]){
  base();const e=foe(kind,p.x+d);enemies=[e];let elapsed=0;while(p.hp===100&&elapsed++<140)update(1/60);attacks[kind]={damage:100-p.hp,frames:elapsed}}
 function rush(mode){base();const e=foe('runner',p.x+155);e.rushCD=0;enemies=[e];let active=false,tell=false,minX=e.x;for(let i=0;i<90;i++){
   if(mode==='guard')keys.add('block');if(mode==='interrupt'&&i===8)hurt(e,1,0,1,'punch');
   update(1/60);tell||=e.pAtk==='rush'&&e.pT>0;active||=e.pAtk==='rush'&&e.pA>0;minX=Math.min(minX,e.x);
   if(e.pAtk==='recover'||mode==='interrupt'&&i===35)break}
  return {damage:100-p.hp,tell,active,travel:655-minX,atk:e.pAtk||''}}
 base();const a=foe('fist',680,70),b=foe('shield',745,65),c=foe('bat',790,250);for(const e of [a,b,c]){e.cd=999;e.stun=.5}enemies=[a,b,c];weapon=4;weaponOwned[4]=true;ammo[4]=3;fireCD=0;lightningT=0;fire();
 for(let i=0;i<65&&a.hp>0;i++)update(1/60);
 const rocket={hp:[a.hp,b.hp,c.hp],kills,fallen:fallen.length,shards:SF_SHATTER.inspect(),ammo:ammo[4]};
 for(let i=0;i<65;i++)update(1/60);const landed=SF_SHATTER.inspect();for(let i=0;i<95;i++)update(1/60);const expired=SF_SHATTER.inspect().length;
 base();const l=foe('fist',670,150);l.stun=.5;enemies=[l];lightningT=10;fireCD=0;fire();for(let i=0;i<30&&l.hp>0;i++)update(1/60);const lightning={hp:l.hp,kills,fallen:fallen.length,shards:SF_SHATTER.inspect()};
 return{attacks,rush:rush('normal'),guard:rush('guard'),interrupt:rush('interrupt'),rocket,landed,expired,lightning}
})()`);
console.log(JSON.stringify(result,null,2));
assert.equal(result.attacks.fist.damage,9);assert.equal(result.attacks.bat.damage,14);assert.equal(result.attacks.shield.damage,12);assert.equal(result.attacks.runner.damage,9);assert.equal(result.attacks.gun.damage,16);
assert(result.rush.tell&&result.rush.active&&result.rush.travel>90&&result.rush.damage===11);assert.equal(result.guard.damage,0);assert.equal(result.interrupt.damage,0);assert.equal(result.interrupt.active,false);
assert(result.rocket.hp[0]<=0&&result.rocket.hp[1]<=0&&result.rocket.hp[2]>0&&result.rocket.hp[2]<250);
assert.equal(result.rocket.kills,2);assert.equal(result.rocket.fallen,0);assert.equal(result.rocket.shards.length,2);assert(result.rocket.shards.every(s=>s.element==='rocket'&&s.pieces>0));assert.equal(result.rocket.ammo,2);assert(result.landed.every(s=>s.maxY<=s.ground));assert.equal(result.expired,0);assert(result.lightning.hp<=0&&result.lightning.shards[0].element==='lightning');
