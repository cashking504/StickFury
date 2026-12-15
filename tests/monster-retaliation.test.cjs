const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(__dirname,'..')+'/';
const html=fs.readFileSync(path+'invasion-cover-review.html','utf8');
const noop=()=>{},gradient={addColorStop:noop},g=new Proxy({}, {get(t,k){if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>gradient;if(k==='measureText')return ()=>({width:0});if(k==='getImageData')return ()=>({data:new Uint8ClampedArray(16)});return t[k]??noop},set(t,k,v){t[k]=v;return true}});
function el(){const e={style:{setProperty:noop},dataset:{},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},getContext:()=>g,addEventListener:noop,removeEventListener:noop,setAttribute:noop,removeAttribute:noop,appendChild:noop,append:noop,querySelector:()=>el(),querySelectorAll:()=>[],getBoundingClientRect:()=>({width:960,height:420,left:0,top:0}),width:960,height:420,hidden:false,children:[],textContent:'',innerHTML:'',value:'',toDataURL:()=>''};return e}
const elements=new Map(),document={querySelector:s=>{if(!elements.has(s))elements.set(s,el());return elements.get(s)},querySelectorAll:()=>[],createElement:()=>el(),addEventListener:noop,body:el(),documentElement:el(),getElementById:s=>document.querySelector('#'+s)};
function Image(){this.width=0;this.height=0;this.naturalWidth=0;this.complete=false;}
const ctx={console,document,Image,URLSearchParams,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem:noop},requestAnimationFrame:()=>0,cancelAnimationFrame:noop,addEventListener:noop,removeEventListener:noop,setTimeout:noop,clearTimeout:noop,devicePixelRatio:1,location:{search:'?safe=1'},navigator:{},innerWidth:960,innerHeight:420,Math,Date,Uint8Array,Uint8ClampedArray,Float32Array};ctx.window=ctx;ctx.globalThis=ctx;
vm.createContext(ctx);
for(const m of html.matchAll(/<script(?: src="([^"]+)")?[^>]*>([\s\S]*?)<\/script>/g)){
 const s=m[1]?fs.readFileSync(path+m[1].split('?')[0],'utf8'):m[2]; try{vm.runInContext(s,ctx)}catch(e){console.error('script failed',m[1]||'inline',e.stack);process.exit(1)}
}
const result=vm.runInContext(`(()=>{
 const out=[];
 for(const kind of ['fist','bat','runner','shield','gun','boss']){
  reset();muted=true;spawnLeft=0;spawnT=999;pickups=[];p.x=440;p.y=F;p.hp=100;
  let enemy={x:p.x+(kind==='gun'?230:kind==='boss'?95:65),y:F,hp:kind==='boss'?480:100,max:kind==='boss'?480:100,boss:kind==='boss',kind,face:-1,cd:.08,flash:0,vx:0,vy:0,stun:0,angle:0,wind:0,special:0,walk:0};
  enemies=[enemy];let wind=0,shots=0,first=null;
  for(let i=0;i<240&&state==='play';i++){update(1/60);if(enemy.wind>0)wind++;shots=Math.max(shots,bullets.length);if(first===null&&p.hp<100)first=(i+1)/60}
  out.push({kind,health:p.hp,windFrames:wind,bulletCount:shots,firstHit:first});
 }
 reset();spawnLeft=0;pickups=[];p.x=sectorStart+86;p.hp=100;
 const enemy={x:sectorStart+24,y:F,hp:100,max:100,boss:false,kind:'gun',face:1,cd:0,flash:0,vx:0,vy:0,stun:0,angle:0,wind:0,special:0,walk:0};
 enemies=[enemy];let wind=0,shots=0;
 for(let i=0;i<240;i++){update(1/60);if(enemy.wind>0)wind++;shots=Math.max(shots,bullets.length)}
 out.push({kind:'gun pinned against left edge',health:p.hp,windFrames:wind,bulletCount:shots,enemyX:enemy.x});
 return out;
})()`,ctx);console.log(JSON.stringify(result,null,2))
const assert=require('node:assert/strict');
assert(result.slice(0,6).every(e=>e.health<100&&e.firstHit!==null));
console.log('Existing six enemy types landed attacks; edge-pinned spitter observation:',result.at(-1));
