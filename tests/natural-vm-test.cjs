const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'natural-review.html','utf8');
const noop=()=>{},gradient={addColorStop:noop},g=new Proxy({}, {get(t,k){if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>gradient;if(k==='measureText')return ()=>({width:0});if(k==='createImageData')return (w,h)=>({data:new Uint8ClampedArray(w*h*4)});if(k==='getImageData')return ()=>({data:new Uint8ClampedArray(16)});return t[k]??noop},set(t,k,v){t[k]=v;return true}});
function el(){const e={style:{setProperty:noop},dataset:{},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},getContext:()=>g,addEventListener:noop,removeEventListener:noop,setAttribute:noop,removeAttribute:noop,appendChild:noop,append:noop,querySelector:()=>el(),querySelectorAll:()=>[],getBoundingClientRect:()=>({width:960,height:420,left:0,top:0}),width:960,height:420,hidden:false,children:[],textContent:'',innerHTML:'',value:'',toDataURL:()=>''};return e}
const elements=new Map(),document={querySelector:s=>{if(!elements.has(s))elements.set(s,el());return elements.get(s)},querySelectorAll:()=>[],createElement:()=>el(),addEventListener:noop,body:el(),documentElement:el(),getElementById:s=>document.querySelector('#'+s)};
function Image(){this.width=0;this.height=0;this.naturalWidth=0;this.complete=false;Object.defineProperty(this,'src',{set(v){if(/campaign-.*webp|monster-atlas-v1.webp|natural-[0-8].webp/.test(v)){this.complete=true;this.naturalWidth=v.includes('arenas')?1536:1024;this.width=this.naturalWidth;this.height=1536;}}});}
const ctx={console,document,Image,URLSearchParams,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem:noop},requestAnimationFrame:()=>0,cancelAnimationFrame:noop,addEventListener:noop,removeEventListener:noop,setTimeout:noop,clearTimeout:noop,devicePixelRatio:1,location:{search:'?safe=1'},navigator:{},innerWidth:960,innerHeight:420,Math,Date,Uint8Array,Uint8ClampedArray,Float32Array};ctx.window=ctx;ctx.globalThis=ctx;
vm.createContext(ctx);
for(const m of html.matchAll(/<script(?: src="([^"]+)")?[^>]*>([\s\S]*?)<\/script>/g)){
 const s=m[1]?fs.readFileSync(path+m[1].split('?')[0],'utf8'):m[2]; try{vm.runInContext(s,ctx)}catch(e){console.error('script failed',m[1]||'inline',e.stack);process.exit(1)}
}



const result=vm.runInContext("(()=>{\nconst out=[];\nfor(const w of [1,5,10,15,20,25]){\n reset();enemies=[];wave=w-1;next();const e=enemies.find(x=>x.boss)||enemies[0];const before=JSON.stringify(e);\n SF_MONSTERS.observe(enemies,clock,F,wave);\n const id=e.boss?4+SF_CAMPAIGN.tier(wave):SF_MONSTERS.kindOf(e);\n if(!SF_MONSTER_FRAMES.ready(id))throw Error('rig unavailable '+id);\n for(const mode of ['walk','idle','wind','strike','recoil','fall'])if(!SF_MONSTER_FRAMES.paint(g,SF_MONSTERS.kindOf(e)<0?id:0,mode,.71,0,0,180,200))throw Error(mode);\n SF_MONSTERS.draw(g,e,clock,F,wave);draw();\n if(JSON.stringify(e)!==before)throw Error('visual state mutated');\n out.push({wave,rig:id});\n}\nreset();enemies=[];wave=24;next();let e=enemies[0];for(const power of ['lunge','acid','frost','void','lava','shock']){e.power=power;e.powerT=.5;e.powerA=0;draw();e.powerT=0;e.powerA=.2;draw()}\nhazards=[{kind:'tell',of:'acid',x:300,r:68,t:.5},{kind:'acid',x:200,r:68,t:2},{kind:'lava',x:400,r:68,t:2},{kind:'shock',x:500,r:26,t:1,vx:380}];const before=JSON.stringify(hazards);draw();if(JSON.stringify(hazards)!==before)throw Error('hazard state mutated');\nreturn out;\n})()",ctx);console.log(JSON.stringify(result,null,2));

const checks=vm.runInContext(`(()=>{
 reset();enemies=[];wave=24;next();
 const e=enemies.find(e=>e.boss);let n=0;
 for(const patch of [{stun:.3,flash:.1},{stun:.07,flash:0},{airHit:true,y:F-45,angle:1.25,flopAge:.2},{airHit:false,y:F,down:1.02,flopAge:.1},{down:.16,flopAge:.8},{hp:0,down:99,flopAge:.5}]){
  const m={...e,...patch};let old=JSON.stringify(m);SF_MONSTERS.draw(g,m,clock,F,wave);if(old!==JSON.stringify(m))throw Error('reaction visual mutated enemy');n++;
 }
 reset();for(const k of ['punch','cross','flurry','uppercut','kick','launcher']){
  p.act=k;attackSpec={action:k};attackMax=.6;attackT=.32;draw();n++;
 }
 powerT=4;draw();attackT=0;spinT=.3;draw();
 return {reactionAndStrikeDraws:n+2};
})()`,ctx);console.log(checks);
