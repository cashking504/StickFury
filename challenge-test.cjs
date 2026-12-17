const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname))+'/';
const html=fs.readFileSync(process.argv[2]||path+'challenge-v40.html','utf8');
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
const trial=run(`(()=>{let old=0,rows=[];for(let w=1;w<=25;w++){reset();state='play';enemies=[];fallen=[];pickups=[];wave=w-1;next();const total=spawnLeft+enemies.length,cap=campaignCap();if(w%5!==0){if(total<=old)throw Error('nonboss not strictly increasing '+w);old=total}rows.push({wave:w,total,cap,initial:enemies.map(e=>e.kind),plannedBossAdds:bossAdds.slice()});while(spawnLeft>0)spawnEnemy();if(enemies.length!==total)throw Error('spawn count mismatch '+w);if(w%5===0&&enemies.filter(e=>e.boss).length!==1)throw Error('boss count');}return rows})()`);
assert.equal(trial[23].total,46);assert.equal(trial[24].total,5);assert(trial.every(r=>r.cap<=7));
console.log('25 spawn budgets and boss escorts verified',trial.map(r=>r.total).join(', '));
const types=run(`(()=>{let result={};for(const w of [2,3,6,12,24]){reset();state='play';enemies=[];wave=w-1;next();while(spawnLeft>0)spawnEnemy();result[w]=[...new Set(enemies.map(e=>e.visualVariant).filter(Boolean))]}return result})()`);
assert(types[2].includes('titan'));assert(types[3].includes('scorpion'));assert(types[6].includes('watcher'));assert.equal(types[24].length,3);
console.log('New variants really appear in planned waves',types);
const pressure=run(`(()=>{reset();state='play';enemies=[];fallen=[];pickups=[];wave=23;next();let max=0,steps=0;for(let i=0;i<5000&&spawnLeft+enemies.length>0;i++){p.hp=100;hitGrace=100;update(1/60);max=Math.max(max,enemies.length);if(i%42===0&&enemies.length){const e=enemies.find(x=>x.hp>0);if(e)hurt(e,99999,0,1,'punch')}steps++;}return {max,steps,left:spawnLeft,active:enemies.length,wave,kills}})()`);
assert.equal(pressure.left,0);assert(pressure.active===0);assert(pressure.max<=7);assert.equal(pressure.kills,46);console.log('late-wave simulation cap and all 46 enemies killed',pressure);
const aim=run(`(()=>{const e={kind:'gun',visualVariant:'watcher',x:480,y:360,face:1,hp:100,max:100,wind:0};const p=SF_ELITES.frame(e,0,{wind:0,release:1}),m=SF_SPECIES.mouthWorld(e);return {actual:m,paint:[e.x+(p.f.mouth[0]-p.root)*p.sx,e.y+p.y+p.f.mouth[1]*p.sy]}})()`);
assert(Math.abs(aim.actual[0]-aim.paint[0])<.001);assert(Math.abs(aim.actual[1]-aim.paint[1])<.001);console.log('Void Watcher mouth aligns to original acid launch point',aim);
