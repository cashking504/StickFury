const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'power-review-v36.html','utf8');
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



const assert=require("node:assert/strict");
// Power 36 (Claude, mechanics lane): #31 shield/rapid rules combined with #32 lightning on the #35 build.
const results=[];
function test(name,code){const v=run(code);assert(v.ok,name+' '+JSON.stringify(v));results.push({name,...v})}
const setup=`reset();enemies=[];pickups=[];fallen=[];spawnLeft=999;spawnT=999;sectorStart=0;sectorEnd=3000;p.x=500;p.y=F;p.face=1;p.hp=100;heroGait.x=p.x/HERO_SCALE;cam=Math.max(0,p.x-W*.46);`;
const foe=(x,extra='')=>`(()=>{const e={x:${x},y:F,vx:0,vy:0,kind:'fist',hp:200,max:200,cd:999,stun:99,face:-1,engaged:false,wind:0,special:0,flash:0${extra}};enemies.push(e);return e})()`;
test('lightning kills a visible monster but not one beyond the right screen edge',`(()=>{${setup}lightningT=10;const near=${foe('cam+W-40')},far=${foe('cam+W+160')};fire();for(let i=0;i<40;i++)update(1/60);const k1=near.hp<=0;fire();for(let i=0;i<90;i++){fireCD=1;update(1/60)}return {ok:k1&&far.hp===200&&shots.filter(s=>s.lightning).length===0,near:near.hp,far:far.hp}})()`);
test('portrait width: bolt expires at view edge, off-screen monster untouched',`(()=>{const oldW=W;W=418;${setup}lightningT=10;const far=${foe('cam+W+120')};fire();let life=0;for(let i=0;i<90;i++){update(1/60);if(shots.some(s=>s.lightning))life++}const r={ok:far.hp===200&&life<40,life,far:far.hp};W=oldW;return r})()`);
test('left-facing visible kill still works',`(()=>{${setup}p.face=-1;lightningT=10;const e=${foe('p.x-200')};fire();for(let i=0;i<20;i++)update(1/60);return {ok:e.hp<=0,hp:e.hp}})()`);
test('shield absorbs monster damage while lightning is active',`(()=>{${setup}lightningT=10;SF_POWERUPS.grant(pu,'shield');const e=${foe('p.x+40')};const hit=enemyStrike(e,40,72,16,false,'punch');return {ok:hit&&p.hp===100&&pu.shieldHP===29&&lightningT===10,hp:p.hp,shield:pu.shieldHP}})()`);
test('lightning kills count toward the 7th-kill power-up drop',`(()=>{${setup}lightningT=10;kills=6;const e=${foe('p.x+200')};fire();for(let i=0;i<20;i++)update(1/60);const d=pickups.find(i=>SF_POWERUPS.is(i.kind));return {ok:kills===7&&!!d&&d.kind==='shield',kills,drop:d&&d.kind}})()`);
test('ten lightning hits in one chain grant combo Rapid Strikes',`(()=>{${setup}lightningT=10;let n=0;for(let k=0;k<10;k++){const e=${foe('p.x+220')};fireCD=0;fire();for(let i=0;i<14;i++)update(1/60);if(e.hp<=0)n++}return {ok:n===10&&combo>=10&&pu.rapidT>0,n,combo,rapid:pu.rapidT}})()`);
test('rapid strikes leave lightning fire rate and duration unchanged',`(()=>{${setup}lightningT=10;SF_POWERUPS.grant(pu,'rapid');fire();const cd=fireCD;for(let i=0;i<60;i++)update(1/60);return {ok:Math.abs(cd-.28)<1e-9&&Math.abs(lightningT-9)<1e-6,cd,t:lightningT}})()`);
test('fury + lightning remains exactly lethal on a boss',`(()=>{${setup}wave=4;next();const b=enemies.find(e=>e.boss);enemies=[b];spawnLeft=999;spawnT=999;Object.assign(b,{x:p.x+200,stun:99,cd:999});powerT=5;lightningT=10;fire();for(let i=0;i<20;i++)update(1/60);return {ok:b.hp<=0,hp:b.hp}})()`);
test('collecting shield/rapid does not cancel lightning; reset clears all powers',`(()=>{${setup}lightningT=6;pickups.push({x:p.x,y:F-13,kind:'shield',t:14},{x:p.x,y:F-13,kind:'rapid',t:14});update(1/60);const mid={l:lightningT,s:pu.shieldT,r:pu.rapidT};reset();return {ok:mid.l>5.9&&mid.s>7.9&&mid.r>6.9&&lightningT===0&&pu.shieldT===0&&pu.rapidT===0&&pu.shieldHP===0,mid}})()`);
console.log(JSON.stringify({passed:results.length,results},null,2));
