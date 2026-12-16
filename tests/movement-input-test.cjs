const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'input-review.html','utf8');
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
const tests=[];function check(ok,caseName,extra){tests.push({caseName,ok,extra});}
const t=(id,x,y=50)=>({identifier:id,clientX:x,clientY:y});
prep();send('#joystick','pointerdown',{pointerType:'touch',clientX:78});let walk=tick(30);check(walk.x>515&&walk.v>20&&walk.v<150&&!walk.run,'touch-pointer walking',walk);
send('window','pointermove',{pointerType:'touch',clientX:98});let sprint=tick(30);check(sprint.x>walk.x+75&&sprint.v>150&&sprint.run,'touch-pointer sprint',sprint);
send('window','pointerup',{pointerType:'touch',buttons:0});tick(24);check(run('joy===0&&Math.abs(heroGait.v)<2'),'touch-pointer release stops');
prep();const first=t(7,23);send('#joystick','touchstart',{touches:[first],changedTouches:[first]});let left=tick(30);check(left.x<485&&left.v< -20,'legacy touch walking left',left);
const max=t(7,2);send('document','touchmove',{touches:[max],changedTouches:[max]});let fast=tick(30);check(fast.x<left.x-75&&fast.run,'legacy sprint left',fast);
const second=t(8,250,100);send('btn-fire','touchstart',{touches:[max,second],changedTouches:[second]});send('document','touchend',{touches:[max],changedTouches:[second]});check(run('joy<-.88&&touchID===7'),'other finger release preserves joystick');
send('document','touchend',{touches:[],changedTouches:[max]});tick(24);check(run('joy===0&&Math.abs(heroGait.v)<2'),'legacy touch release stops');
prep();send('#joystick','pointerdown',{pointerId:11,clientX:95});let matching=t(33,95);send('#joystick','touchstart',{touches:[matching],changedTouches:[matching]});tick(15);send('#joystick','lostpointercapture',{pointerId:11});matching=t(33,91);send('document','touchmove',{touches:[matching],changedTouches:[matching]});let recovery=tick(20);check(recovery.x>540&&recovery.v>150,'paired legacy stream survives lost capture',recovery);
send('document','touchend',{touches:[],changedTouches:[matching]});check(run('joy===0&&joyID===null&&touchID===null'),'paired touch ends cleanly');
prep();send('window','keydown',{key:'d'});let keyboard=tick(30);check(keyboard.x>550&&keyboard.run,'keyboard movement unchanged',keyboard);send('window','keyup',{key:'d'});tick(25);check(run('Math.abs(heroGait.v)<2'),'keyboard release stops');
prep();send('#joystick','pointerdown',{pointerType:'mouse',pointerId:22,clientX:75});let mouse=tick(30);check(mouse.x>515&&mouse.v>20,'mouse walking',mouse);send('window','pointerup',{pointerType:'mouse',pointerId:22});tick(30);check(run('joy===0'),'mouse release');
prep();send('#joystick','pointerdown',{pointerType:'touch',pointerId:44,clientX:3});let reverse=tick(30);check(reverse.x<440&&reverse.run,'touch-pointer sprint left',reverse);
send('window','pointerup',{pointerType:'touch',pointerId:45});check(run('joy<-.88&&joyID===44'),'independent pointer release preserves movement');
send('window','pointerup',{pointerType:'touch',pointerId:44});tick(25);check(run('Math.abs(heroGait.v)<2'),'left sprint release stops');
prep();send('#joystick','pointerdown',{pointerType:'touch',pointerId:46,clientX:50,clientY:95});tick(20);check(run('heroLow>.8&&heroDucking()'),'touch-pointer crouch preserved');
send('window','pointermove',{pointerType:'touch',pointerId:46,clientX:96,clientY:50});tick(30);check(run('heroLow<.12&&runMode&&p.x>530'),'crouch releases into sprint');
send('window','pointerup',{pointerType:'touch',pointerId:46});
prep();send('#joystick','pointerdown',{pointerType:'touch',pointerId:71,clientX:94});
const frameLoop=run("last=1000;for(let i=1;i<=75;i++)frame(1000+i*1000/60);({x:p.x,v:heroGait.v,state,frameFault,phase:heroGait.phase,renderScale})");
check(frameLoop.state==='play'&&!frameLoop.frameFault&&frameLoop.x>700&&frameLoop.v>150,'full draw/update frame loop movement',frameLoop);send('window','pointerup',{pointerType:'touch',pointerId:71});
console.log(JSON.stringify({passed:tests.filter(t=>t.ok).length,total:tests.length,failed:tests.filter(t=>!t.ok),tests},null,2));if(tests.some(t=>!t.ok))process.exitCode=1
