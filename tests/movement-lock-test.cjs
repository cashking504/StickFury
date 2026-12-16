const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'movement-lock-review.html','utf8');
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

const assert=require('node:assert/strict'),results=[];
function check(ok,name,extra){results.push({name,ok:!!ok,extra});}
const t=(id,x,y=50)=>({identifier:id,clientX:x,clientY:y});
prep();send('#joystick','pointerdown',{pointerId:51,clientX:94,clientY:78});
let x=tick(40);check(x.x>650&&x.run&&!run('joyCrouch'),'right/down diagonal walks or sprints instead of incorrectly crouching',x);
send('window','pointerup',{pointerId:51});
prep();send('#joystick','pointerdown',{pointerId:52,clientX:6,clientY:78});x=tick(40);check(x.x<350&&x.run&&!run('joyCrouch'),'left/down diagonal walks',x);send('window','pointerup',{pointerId:52});
prep();send('#joystick','pointerdown',{pointerId:53,clientX:50,clientY:95});tick(20);
check(run('heroDucking()&&joyCrouch'),'straight down crouch still works');
send('window','pointermove',{pointerId:53,clientX:96,clientY:65});x=tick(40);
check(x.x>650&&!run('joyCrouch')&&run('heroLow<.12'),'sideways/downward thumb releases latched crouch',x);send('window','pointerup',{pointerId:53});
prep();send('#joystick','pointerdown',{pointerId:54,clientX:52,clientY:94});tick(20);send('window','pointermove',{pointerId:54,clientX:53,clientY:65});tick(10);
check(run('joyCrouch'),'vertical crouch hysteresis remains active');send('window','pointerup',{pointerId:54});
prep();send('#joystick','pointerdown',{pointerId:40,clientX:50});tick(6);send('#joystick','pointerdown',{pointerId:41,clientX:98,isPrimary:true});x=tick(30);
check(x.x>600&&x.joyID===41,'new thumb recovers from missed terminal pointer event',x);
send('window','pointerup',{pointerId:40});check(run('joyID===41&&joy>.88'),'late old pointer release cannot stop new thumb');send('window','pointerup',{pointerId:41});
prep();let j=t(70,96);let a=t(71,240);
send('#joystick','touchstart',{touches:[j],changedTouches:[j]});
send('btn-punch','touchstart',{touches:[j,a],changedTouches:[a]});
tick(35);check(run("pressed('punch')"),'attack finger tracked while actually held');
// Simulate missing touchend: following touchmove includes only the joystick.
send('document','touchmove',{touches:[j],changedTouches:[j]});let y=tick(100);
check(!run("pressed('punch')")&&y.x>900&&y.run,'lost attack touch reconciled and walking resumes',y);
send('document','touchend',{touches:[],changedTouches:[j]});
prep();j=t(72,96);a=t(73,240);
send('#joystick','touchstart',{touches:[j],changedTouches:[j]});
send('btn-punch','touchstart',{touches:[j,a],changedTouches:[a]});
send('document','touchmove',{touches:[j,a],changedTouches:[j]});
check(run("pressed('punch')&&touchID===72&&joy>.88"),'genuine two-finger attack and move remain active');
send('document','touchend',{touches:[j],changedTouches:[a]});check(run("!pressed('punch')&&touchID===72"),'releasing attack keeps movement');
send('document','touchend',{touches:[],changedTouches:[j]});
prep();run("p.x=sectorEnd;heroGait.x=p.x/HERO_SCALE;joy=1;moveSpeed=0;for(let i=0;i<50;i++)movementStatus(1/60)");
check(run("!$('#moveStatus').hidden&&$('#moveStatus').textContent.includes('WAVE GATE')"),'wave-gate explanation appears only after sustained block');
run("joy=0;movementStatus(1/60)");check(run("$('#moveStatus').hidden"),'movement explanation hides immediately after release');
prep();run("joy=1;moveSpeed=0;enemies=[{x:p.x+30,y:F,hp:10,down:0}];for(let i=0;i<50;i++)movementStatus(1/60)");
check(run("!$('#moveStatus').hidden&&$('#moveStatus').textContent.includes('MONSTER BLOCKING')"),'monster collision distinguished from control lock');
console.log(JSON.stringify({passed:results.filter(r=>r.ok).length,total:results.length,failed:results.filter(r=>!r.ok),results},null,2));if(results.some(r=>!r.ok))process.exitCode=1;
