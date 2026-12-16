const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'species-review.html','utf8');
const noop=()=>{},gradient={addColorStop:noop},g=new Proxy({}, {get(t,k){if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>gradient;if(k==='measureText')return ()=>({width:0});if(k==='createImageData')return (w,h)=>({data:new Uint8ClampedArray(w*h*4)});if(k==='getImageData')return ()=>({data:new Uint8ClampedArray(16)});return t[k]??noop},set(t,k,v){t[k]=v;return true}});
function el(){const e={style:{setProperty:noop},dataset:{},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},getContext:()=>g,addEventListener:noop,removeEventListener:noop,setAttribute:noop,removeAttribute:noop,appendChild:noop,append:noop,querySelector:()=>el(),querySelectorAll:()=>[],getBoundingClientRect:()=>({width:960,height:420,left:0,top:0}),width:960,height:420,hidden:false,children:[],textContent:'',innerHTML:'',value:'',toDataURL:()=>''};return e}
const elements=new Map(),document={querySelector:s=>{if(!elements.has(s))elements.set(s,el());return elements.get(s)},querySelectorAll:()=>[],createElement:()=>el(),addEventListener:noop,body:el(),documentElement:el(),getElementById:s=>document.querySelector('#'+s)};
function Image(){this.width=0;this.height=0;this.naturalWidth=0;this.complete=false;Object.defineProperty(this,'src',{set(v){if(/campaign-.*webp|monster-atlas-v1.webp|sharp-[0-8].webp|species-(wing|claw)-v1.webp/.test(v)){this.complete=true;this.naturalWidth=v.includes('arenas')?1536:1024;this.width=this.naturalWidth;this.height=1536;}}});}
const ctx={console,document,Image,URLSearchParams,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem:noop},requestAnimationFrame:()=>0,cancelAnimationFrame:noop,addEventListener:noop,removeEventListener:noop,setTimeout:noop,clearTimeout:noop,devicePixelRatio:1,location:{search:'?safe=1'},navigator:{},innerWidth:960,innerHeight:420,Math,Date,Uint8Array,Uint8ClampedArray,Float32Array};ctx.window=ctx;ctx.globalThis=ctx;
vm.createContext(ctx);
for(const m of html.matchAll(/<script(?: src="([^"]+)")?[^>]*>([\s\S]*?)<\/script>/g)){
 const s=m[1]?fs.readFileSync(path+m[1].split('?')[0],'utf8'):m[2]; try{vm.runInContext(s,ctx)}catch(e){console.error('script failed',m[1]||'inline',e.stack);process.exit(1)}
}




const result=vm.runInContext(`(()=>{
 const checks=[];
 function assert(ok,msg){if(!ok)throw Error(msg);checks.push(msg)}
 function newEnemy(kind,x,face){reset();enemies=[];fallen=[];p.x=400;p.y=F;p.hp=100;cam=0;sectorStart=0;sectorEnd=1600;spawnLeft=0;let e={x,y:F,face,kind,hp:80,max:80,cd:1,wind:.001,close:0,boss:false,flash:0,vx:0,vy:0,stun:0,angle:0,walk:0,special:0};enemies=[e];return e}
 for(const facing of [-1,1]){
  const e=newEnemy('gun',400-200*facing,facing);
  assert(SF_SPECIES.ready('wing'),'wing image ready');
  SF_MONSTERS.observe(enemies,clock,F,wave);
  update(1/60);
  assert(bullets.length===1&&bullets[0].kind==='acid','acid fired with existing gun windup');
  const b=bullets[0],m=SF_SPECIES.mouthWorld(e);
  assert(Math.abs(b.y-m[1])<.001&&Math.abs(b.x-b.vx/60-m[0])<.01,'acid starts at drawn mouth, facing '+facing);
  SF_MONSTERS.observe(enemies,clock,F,wave);const old=JSON.stringify(e);SF_MONSTERS.draw(g,e,clock,F,wave);paintProjectile(b,true);assert(old===JSON.stringify(e),'render does not mutate enemy');
  // Allow the existing real projectile to cross the standing hero.
  e.cd=20;for(let i=0;i<40&&p.hp===100;i++)update(1/60);
  assert(p.hp===84,'acid standing hit retains 16 damage');
  const c=newEnemy('gun',400-200*facing,facing);heroLow=1;keys.add('crouch');update(1/60);c.cd=20;for(let i=0;i<40;i++)update(1/60);keys.delete('crouch');assert(p.hp===100,'crouch evades acid');
 }
 let e=newEnemy('fist',345,1);SF_MONSTERS.observe(enemies,clock,F,wave);update(1/60);SF_MONSTERS.observe(enemies,clock,F,wave);
 assert(p.hp===91,'long claw attack keeps existing damage');assert(SF_MONSTERS.attackState(e,clock).release>0,'scratch visual bound to real wind release');
 const before=JSON.stringify(e);SF_MONSTERS.draw(g,e,clock,F,wave);assert(before===JSON.stringify(e),'scratch read only');
 for(const k of ['wing','claw'])for(const mode of ['idle','walk','wind','strike','recoil','fall']){const c={kind:k==='wing'?'gun':'fist',x:130,y:F,face:1,hp:50,walk:2,mv:30,walking:mode==='walk',wind:mode==='wind'?.2:0,airHit:mode==='fall',stun:mode==='recoil'?.2:0};const a={wind:mode==='wind'?.5:0,release:mode==='strike'?.8:0};assert(SF_SPECIES.state(c,a,1).mode===mode,'state '+k+' '+mode);assert(SF_SPECIES.draw(g,c,1,F,a),'draw '+k+' '+mode)}
 return checks;
})()`,ctx);
console.log(JSON.stringify({passed:result.length,checks:result},null,2));
