const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'controls-v28.html','utf8');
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

const results=[];
function check(ok,name,extra){results.push({name,ok:!!ok,extra})}
function frameTick(n=40){return run("for(let i=0;i<"+n+";i++){syncDirectMove();update(1/60);checkControlReadout(1/60)}({x:p.x,v:heroGait.v,joy,check:controlCheck,owner:directOwner?.dir})")}
const t=(id,x=0,y=0)=>({identifier:id,clientX:x,clientY:y});
prep();send('direct-right','pointerdown',{pointerId:88,pointerType:'touch'});let r=frameTick(12);
check(r.x>505&&r.v>10&&r.v<150,'pointer-only right button starts walking',r);
r=frameTick(30);check(r.x>650&&r.v>150&&r.owner===1,'hold right sprints',r);
send('window','pointerup',{pointerId:88});frameTick(25);check(run('directOwner===null&&Math.abs(heroGait.v)<2'),'pointer release stops');
prep();send('direct-left','touchstart',{changedTouches:[t(89)],touches:[t(89)]});r=frameTick(40);check(r.x<380&&r.v< -150,'legacy-only left button sprints',r);
send('document','touchend',{changedTouches:[t(89)],touches:[]});frameTick(25);check(run('directOwner===null&&Math.abs(heroGait.v)<2'),'legacy release stops');
prep();send('direct-right','pointerdown',{pointerId:90});send('direct-right','touchstart',{touches:[t(91)],changedTouches:[t(91)]});
r=frameTick(40);check(r.x>620&&r.v>150&&run('directOwner.pid===90&&directOwner.tid===91'),'paired streams move once and share ownership');
send('window','pointerup',{pointerId:90});check(run('directOwner!==null'),'paired touch remains until legacy release');
send('document','touchend',{touches:[],changedTouches:[t(91)]});check(run('directOwner===null&&joy===0'),'paired release cleans both streams');
prep();send('direct-left','pointerdown',{pointerId:92});frameTick(10);send('direct-right','pointerdown',{pointerId:93});send('window','pointerup',{pointerId:92});r=frameTick(40);check(r.x>600&&r.owner===1,'old release cannot stop newer directional press');
send('#joystick','pointerdown',{pointerId:94,clientX:5});r=frameTick(40);check(r.owner===undefined&&r.v< -150,'analog thumb can regain control',r);
run('clear()');check(run('directOwner===null&&joy===0&&joyID===null'),'clear resets both sources');
run('startControlCheck()');check(run('controlCheck&&enemies.length===0&&spawnT>1e8&&p.x===900'),'no-enemy check starts safely');
send('direct-right','pointerdown',{pointerId:95});r=frameTick(60);check(r.x>1100&&run("$('#controlReadout').textContent.includes('TRAVEL')"),'control check shows measured travel',r);
send('window','pointerup',{pointerId:95});run('start()');check(run('!controlCheck&&wave===1&&enemies.length===2&&p.x===180'),'start mission restores real wave unchanged');
console.log(JSON.stringify({passed:results.filter(r=>r.ok).length,total:results.length,failed:results.filter(r=>!r.ok),results},null,2));if(results.some(r=>!r.ok))process.exitCode=1;
