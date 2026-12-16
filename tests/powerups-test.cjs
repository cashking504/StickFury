const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'power-review-v31.html','utf8');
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
function test(name,code){const result=run(code);assert(result.ok, name+' '+JSON.stringify(result));results.push({name,...result})}
const setup="reset();p.x=500;p.y=F;p.hp=100;heroGait.x=p.x/HERO_SCALE;sectorStart=0;sectorEnd=1600;spawnLeft=99;spawnT=999;";
const melee="const e=enemies[0];enemies=[e];Object.assign(e,{x:535,y:F,kind:'fist',face:-1,stun:0,cd:99,wind:.03,vx:0,vy:0,engaged:true});";
test('baseline: no power-up, melee damage unchanged',`(()=>{${setup}${melee}for(let i=0;i<5;i++)update(1/60);return {ok:p.hp===91,hp:p.hp}})()`);
test('shield pickup collects, absorbs the same hit fully',`(()=>{${setup}pickups=[{x:p.x,y:F,kind:'shield',t:10}];update(1/60);const got=pu.shieldT>7.9&&pu.shieldHP===45&&popups.some(v=>v.n==='SHIELD UP');${melee}for(let i=0;i<5;i++)update(1/60);return {ok:got&&p.hp===100&&pu.shieldHP===36,hp:p.hp,shield:pu.shieldHP}})()`);
test('shield overflow passes through and breaks the shield',`(()=>{${setup}SF_POWERUPS.grant(pu,'shield');pu.shieldHP=4;${melee}for(let i=0;i<5;i++)update(1/60);return {ok:p.hp===95&&pu.shieldT===0&&pu.shieldHP===0,hp:p.hp,shield:pu}})()`);
test('shield stacks with Fury damage reduction (Fury first)',`(()=>{${setup}SF_POWERUPS.grant(pu,'shield');pu.shieldHP=3;powerT=10;${melee}for(let i=0;i<5;i++)update(1/60);return {ok:Math.abs(p.hp-(100-(9*.65-3)))<1e-9,hp:p.hp}})()`);
test('shield expires after 8 s',`(()=>{${setup}enemies=[];SF_POWERUPS.grant(pu,'shield');for(let i=0;i<8.05*60;i++)update(1/60);return {ok:pu.shieldT===0&&pu.shieldHP===0,pu}})()`);
test('zero damage (guarded hit) does not consume shield',`(()=>{${setup}SF_POWERUPS.grant(pu,'shield');const before=pu.shieldHP;return {ok:SF_POWERUPS.absorb(pu,0)===0&&pu.shieldHP===before}})()`);
test('rapid pickup shortens melee recovery x0.72',`(()=>{${setup}enemies=[];melee('punch',30,120,.2);const base=p.cd;p.cd=0;attackT=0;pickups=[{x:p.x,y:F,kind:'rapid',t:10}];update(1/60);melee('punch',30,120,.2);return {ok:Math.abs(p.cd-base*.72)<1e-9&&pu.rapidT>6.9&&popups.some(v=>v.n==='RAPID STRIKES'),base,rapid:p.cd}})()`);
test('rapid + Fury floor is .55, not .468',`(()=>{${setup}enemies=[];pu.rapidT=5;powerT=5;melee('kick',30,120,.2);const k=p.cd;return {ok:Math.abs(k-.56*.55)<1e-9,k}})()`);
test('rapid does not change damage, range or gun cooldowns',`(()=>{${setup}enemies=[];melee('punch',30,120,.2);const a={...attackSpec};pu.rapidT=5;melee('punch',30,120,.2);const b={...attackSpec};return {ok:a.n===b.n&&a.range===b.range&&a.force===b.force&&!/rapidT/.test(fire.toString())}})()`);
test('10-hit chain grants 4 s rapid once',`(()=>{${setup}const e=enemies[0];enemies=[e];e.hp=1e6;e.maxHp=1e6;combo=8;comboT=2;hurt(e,1);const at9=pu.rapidT;hurt(e,1);const at10=pu.rapidT;pu.rapidT=0;hurt(e,1);return {ok:at9===0&&at10===4&&pu.rapidT===0,at9,at10}})()`);
test('drop table: every 7th kill alternates shield/rapid, existing drops win',`(()=>{const d=[7,14,21,35,6].map(SF_POWERUPS.dropFor);return {ok:d.join()==='shield,rapid,shield,shield,',d}})()`);
test('7th plain kill drops a shield pickup',`(()=>{${setup}const e=enemies[0];enemies=[e];pickups=[];kills=6;Object.assign(e,{kind:'fist',boss:false,hp:1,x:700});hurt(e,50);update(1/60);const k7=pickups.map(i=>i.kind);return {ok:k7.includes('shield'),k7,kills}})()`);
test('reset clears power-ups',`(()=>{pu.rapidT=3;SF_POWERUPS.grant(pu,'shield');reset();return {ok:pu.rapidT===0&&pu.shieldT===0&&pu.shieldHP===0}})()`);
test('surrounded hero still walks both directions (PR #30 bypass retained)',`(()=>{reset();W=418;p.x=500;p.y=F;heroGait.x=p.x/HERO_SCALE;sectorStart=0;sectorEnd=1600;spawnLeft=99;spawnT=999;const a=enemies[0],b=enemies[1];a.x=455;b.x=545;a.cd=b.cd=99;a.engaged=b.engaged=true;a.stun=b.stun=99;a.vx=b.vx=a.vy=b.vy=0;joy=1;for(let i=0;i<60;i++)update(1/60);const r=p.x;p.x=500;heroGait.x=500/HERO_SCALE;heroGait.v=0;joy=-1;for(let i=0;i<60;i++)update(1/60);return {ok:r>750&&p.x<250,r,l:p.x}})()`);
console.log(JSON.stringify({passed:results.length,results:results.map(r=>r.name)},null,1));
