const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'apocalypse-v43.html','utf8');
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
 let rows=[],old=0,bosses=[],clearCount=0;
 for(let w=1;w<=50;w++){
  reset();state='play';enemies=[];fallen=[];pickups=[];wave=w-1;next();
  const count=spawnLeft+enemies.length,cap=campaignCap();let boss=enemies.find(e=>e.boss);
  if(w%5){if(count<=old)throw Error('count failed '+w);old=count}else{
   if(!boss)throw Error('boss missing '+w);
   bosses.push({wave:w,hp:boss.hp,height:SF_MONSTERS.metrics(boss,w).height,name:SF_CAMPAIGN.profile(w).name,art:SF_CAMPAIGN.profile(w).art??SF_CAMPAIGN.tier(w),escorts:spawnLeft});
  }
  rows.push({w,count,cap,pressure:SF_CHALLENGE.pressure(w)});
  // Actual spawn path + kill bookkeeping, cap checked each step. Simulated
  // player damage, not a claim about beating the whole game on a device.
  let spawned=enemies.length,killed=0,max=enemies.length,loops=0;
  while((spawnLeft>0||enemies.some(e=>e.hp>0))&&loops++<250){
   while(spawnLeft>0&&enemies.length<cap){spawnEnemy();spawned++;max=Math.max(max,enemies.length)}
   if(w%5===0){const e=enemies.find(e=>e.boss);hurt(e,e.hp,90,1,'gun');killed++;}else{
    const e=enemies.find(e=>e.hp>0);if(e){hurt(e,e.hp,90,1,'gun');killed++}
   }
   enemies=enemies.filter(e=>e.hp>0);
  }
  if(loops>=250||max>cap||spawnLeft!==0||enemies.length)throw Error('spawn loop '+w);
  if(w%5&&killed!==count)throw Error('count mismatch '+w+' '+killed);
  update(1/60);if(!stageClear)throw Error('stage not cleared '+w);clearCount++;
 }
 // Final wave cannot advance even when at the sector exit.
 p.x=sectorEnd;for(let i=0;i<60;i++)update(1/60);const final=wave;frame(1000);const victory=state;
 // Actual projectile collision, not a call to VFX module only.
 reset();state='play';enemies=[];fallen=[];spawnLeft=999;spawnT=999;sectorStart=0;sectorEnd=1600;p.x=500;p.y=F;cam=0;p.face=1;heroGait.x=p.x/HERO_SCALE;
 const e={x:670,y:F,hp:120,max:120,kind:'fist',boss:false,face:-1,cd:999,flash:0,vx:0,vy:0,stun:0,wind:0,walk:0};enemies=[e];lightningT=10;fireCD=0;fire();for(let i=0;i<20&&e.hp>0;i++)update(1/60);
 const shattered={hp:e.hp,fallen:fallen.length,kills,pieces:SF_SHATTER.inspect()[0]?.pieces||0};
 for(let i=0;i<50;i++)update(1/60);
 const grounded=SF_SHATTER.inspect();for(let i=0;i<90;i++)update(1/60);
 return {rows,bosses,clearCount,final,victory,shattered,grounded,expired:SF_SHATTER.inspect().length};
})()`);
assert.equal(result.clearCount,50);assert.equal(result.final,50);assert.equal(result.victory,'over');assert.equal(result.bosses.length,10);assert.equal(new Set(result.bosses.map(x=>x.name)).size,10);
assert(result.bosses.every((b,i)=>!i||b.height>result.bosses[i-1].height&&b.hp>result.bosses[i-1].hp));assert.equal(result.bosses.at(-1).name,'INFERNO WORLDBREAKER');assert.equal(result.rows[48].count,96);assert(result.rows.every(r=>r.cap<=9));
assert(result.shattered.hp<=0&&result.shattered.fallen===0&&result.shattered.kills===1&&result.shattered.pieces>0);assert(result.grounded.every(v=>v.maxY<=v.ground&&v.settled>0));assert.equal(result.expired,0);
console.log(JSON.stringify({cleared:result.clearCount,final:result.final,victory:result.victory,bosses:result.bosses,wave49:result.rows[48],shattered:result.shattered,grounded:result.grounded,expired:result.expired},null,2));
