const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'roundhouse-v35.html','utf8');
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
function test(name,code){const v=run(code);assert(v.ok,name+' '+JSON.stringify(v));results.push({name,...v})}
test('continuous turn with chamber, extended heel and recovery',`(()=>{
const a=SF_SPIN.pose(0),b=SF_SPIN.pose(.25),c=SF_SPIN.pose(.5),d=SF_SPIN.pose(.8),z=SF_SPIN.pose(1);
let finite=true,last=a.angle;for(let i=1;i<=60;i++){const q=SF_SPIN.pose(i/60);finite=finite&&q.angle>=last&&q.heel.every(Number.isFinite);last=q.angle}
return {ok:finite&&Math.abs(z.angle-2*Math.PI)<1e-8&&a.open===0&&b.open>.95&&c.open>.95&&d.open>.45&&z.open===0&&c.heel[0]<-150,angle:z.angle,extents:[a.open,b.open,c.open,d.open,z.open],midHeel:c.heel}
})()`);
test('spin renderer preserves player and enemies and draws both facings',`(()=>{
reset();const before=JSON.stringify({p,enemies,heroGait,spinT,weapon});let draws=0;
const art={width:1776,height:888};for(const face of [-1,1])for(let i=0;i<30;i++){const fake={...p,face};if(SF_SPIN.paint(g,art,false,fake,i/29,clock,i%2===0,i%3===0))draws++}
return {ok:draws===60&&before===JSON.stringify({p,enemies,heroGait,spinT,weapon}),draws}
})()`);
test('original spin startup and enemy hit rules remain in force',`(()=>{
reset();p.x=500;heroGait.x=p.x/HERO_SCALE;p.y=F;sectorEnd=1600;pickups=[];spawnLeft=99;spawnT=999;const [a,b]=enemies;Object.assign(a,{x:600,y:F,hp:200,max:200,cd:999,stun:0,vx:0,vy:0});Object.assign(b,{x:400,y:F,hp:200,max:200,cd:999,stun:0,vx:0,vy:0});enemies=[a,b];spinKick();const initial=[spinT,p.cd,p.vy];spinDamage();const hit=[a.hp,b.hp];spinDamage();return {ok:initial[0]===.62&&initial[1]===.78&&initial[2]===-520&&hit[0]===136&&hit[1]===136&&a.hp===136&&b.hp===136&&spinHit.size===2,initial,hit,after:[a.hp,b.hp]}
})()`);
test('out-of-range monsters are not hit',`(()=>{reset();p.x=500;p.y=F;const e=enemies[0];enemies=[e];e.x=655;e.hp=200;e.y=F;spinKick();spinDamage();return {ok:e.hp===200&&!spinHit.has(e),hp:e.hp}})()`);
test('every frame uses exactly one complete atlas tile, including both boots',`(()=>{
 const art={width:1776,height:888};let tiles=0,wrong=0,maxErr=0;
 for(const face of [-1,1])for(let i=0;i<=120;i++){
  const t=i/120,p=SF_SPIN.pose(t),draws=[],transforms=[];
  const spy=new Proxy({globalAlpha:1},{get(o,k){if(k==='drawImage')return(...a)=>draws.push(a);if(k==='transform')return(...a)=>transforms.push(a);return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true}});
  SF_SPIN.paint(spy,art,false,{x:0,y:0,face},t,1,false,false,444);
  const d=draws[0],m=transforms[0];tiles+=draws.length;
  if(draws.length!==1||transforms.length!==1||!d||d[0]!==art||d[1]!==p.cell%4*444||d[2]!==Math.floor(p.cell/4)*444||d[3]!==444||d[4]!==444||d[7]!==444||d[8]!==444||d[5]!==-p.anchor[0]||d[6]!==-p.anchor[1])wrong++;
  const dx=p.boot[0]-p.anchor[0],dy=p.boot[1]-p.anchor[1];
  maxErr=Math.max(maxErr,Math.hypot(p.center[0]+m[0]*dx+m[2]*dy-p.heel[0],p.center[1]+m[1]*dx+m[3]*dy-p.heel[1]));
 }
 return {ok:tiles===242&&wrong===0&&maxErr<1e-8,tiles,wrong,maxErr}
})()`);
test('strike always uses the original uncut high-kick sprite',`(()=>{
 let count=0,wrong=0;
 for(let i=0;i<=240;i++){const p=SF_SPIN.pose(i/240);if(p.striking){count++;if(p.cell!==3)wrong++}else if(p.cell!==4)wrong++}
 return {ok:count>140&&wrong===0,count,wrong}
})()`);
console.log(JSON.stringify({passed:results.length,results},null,2))
