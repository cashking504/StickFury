const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'apocalypse-v43.html','utf8');
const {createCanvas,Image:NativeImage,loadImage}=require('@napi-rs/canvas');
const canvas=createCanvas(960,420),g=canvas.getContext('2d'),noop=()=>{};
function el(){const e={style:{setProperty:noop},dataset:{},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},getContext:()=>g,addEventListener:noop,removeEventListener:noop,setAttribute:noop,removeAttribute:noop,appendChild:noop,append:noop,querySelector:()=>el(),querySelectorAll:()=>[],getBoundingClientRect:()=>({width:960,height:420,left:0,top:0}),width:960,height:420,hidden:false,children:[],textContent:'',innerHTML:'',value:'',toDataURL:()=>''};return e}
const elements=new Map(),document={querySelector:s=>{if(!elements.has(s))elements.set(s,el());return elements.get(s)},querySelectorAll:()=>[],createElement:t=>t==='canvas'?createCanvas(1,1):el(),addEventListener:noop,body:el(),documentElement:el(),getElementById:s=>document.querySelector('#'+s)};
function Image(){const i=new NativeImage(),d=Object.getOwnPropertyDescriptor(NativeImage.prototype,'src');Object.defineProperty(i,'src',{set(v){const file=path+String(v).split('?')[0];if(typeof v==='string'&&fs.existsSync(file))d.set.call(i,fs.readFileSync(file));}});return i}
const ctx={console,document,Image,URLSearchParams,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem:noop},requestAnimationFrame:()=>0,cancelAnimationFrame:noop,addEventListener:noop,removeEventListener:noop,setTimeout:noop,clearTimeout:noop,devicePixelRatio:1,location:{search:'?safe=1'},navigator:{},innerWidth:960,innerHeight:420,Math,Date,Uint8Array,Uint8ClampedArray,Float32Array};ctx.window=ctx;ctx.globalThis=ctx;
vm.createContext(ctx);
for(const m of html.matchAll(/<script(?: src="([^"]+)")?[^>]*>([\s\S]*?)<\/script>/g)){
 const s=m[1]?fs.readFileSync(path+m[1].split('?')[0],'utf8'):m[2]; try{vm.runInContext(s,ctx)}catch(e){console.error('script failed',m[1]||'inline',e.stack);process.exit(1)}
}




const assert=require('node:assert/strict');
(async()=>{
 const originalHero=await loadImage(path+'sprites-hd.webp');ctx.originalHero=originalHero;ctx.g=g;await vm.runInContext('SF_MONSTER_FRAMES.prepare(8).decode()',ctx);
 const res=vm.runInContext(`(()=>{
  reset();const stats=[];
  const ent=(kind,variant=null,boss=false)=>({x:480,y:F,kind,visualVariant:variant,boss,hp:100,max:100,face:1,mv:140,walk:.85,walking:true,flash:0,stun:0,cd:2,wind:0,phase:1});
  for(const [kind,variant] of [['fist',null],['gun',null],['bat',null],['shield',null],['bat','titan'],['runner','scorpion'],['gun','watcher']]){
   const e=ent(kind,variant);for(let j=0;j<8;j++){
    g.clearRect(0,0,960,420);e.walk=j*Math.PI/4;SF_MONSTERS.observe([e],clock,F,1);SF_MONSTERS.draw(g,e,clock,F,1);
    const data=g.getImageData(0,0,960,420).data;let bottom=-1;for(let y=359;y>=0&&bottom<0;y--)for(let x=200;x<760;x++)if(data[(y*960+x)*4+3]>100){bottom=y;break}
    stats.push({kind,variant,phase:j,bottom});
   }
  }
  g.clearRect(0,0,960,420);g.fillStyle='#101c2d';g.fillRect(0,0,960,420);g.fillStyle='#334250';g.fillRect(0,F,960,60);
  sourceAtlas=illustrated=originalHero;vectorActive=false;weapon=0;heroLow=0;p.x=140;p.y=F;p.face=1;heroGait.v=118;heroGait.phase=1.1;heroGait.gaitBlend=1;runMode=false;
  withHeroVisualScale(p.x,p.y,drawOriginalHero);
  const boss=ent('boss',null,true);boss.x=645;boss.face=-1;boss.visualBossChapter=9;boss.walking=false;boss.mv=0;boss.phase=2;boss.max=boss.hp=3257;
  SF_MONSTERS.observe([boss],clock,F,50);SF_MONSTERS.draw(g,boss,clock,F,50);
  const e=ent('gun');e.x=340;e.walking=false;e.mv=0;
  const m=SF_MONSTERS.metrics(e,50),ok=SF_SHATTER.explode(e,F,clock,1,m,c=>SF_MONSTERS.draw(c,e,clock,F,50),'balanced');
  for(let i=0;i<13;i++)SF_SHATTER.update(1/60);SF_SHATTER.draw(g,0,960,clock);
  SF_MONSTERS.bossHUD(g,boss,960,50);
  return {stats,ok,shards:SF_SHATTER.inspect()};
 })()`,ctx);
 const min=Math.min(...res.stats.map(x=>x.bottom)),max=Math.max(...res.stats.map(x=>x.bottom));
 assert(res.ok&&res.shards[0].pieces>=6);
 assert(min>=350&&max<=359,'monster ground contacts '+min+'..'+max);
 console.log(JSON.stringify({sampled:res.stats.length,bottomRange:[min,max],shards:res.shards}));
 fs.writeFileSync('/tmp/apocalypse-v43-native.png',canvas.toBuffer('image/png'));
})().catch(e=>{console.error(e);process.exit(1)});
