const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'blue-blade-v42.html','utf8');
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




(async()=>{
ctx.originalHero=await loadImage(path+'sprites-hd.webp');ctx.normalFire=await loadImage(path+'visor-normal.png');ctx.furyFire=await loadImage(path+'visor-fury.png');
const results=vm.runInContext(`(()=>{
 sourceAtlas=illustrated=originalHero;vectorActive=false;fireTextures.set(false,normalFire);fireTextures.set(true,furyFire);
 const out=[];const original=paintGrippedKatana;
 for(const face of [-1,1])for(const style of [0,1,2,3])for(const moving of [false,true]){
  reset();sourceAtlas=illustrated=originalHero;vectorActive=false;fireTextures.set(false,normalFire);
  p.x=400;p.y=F;p.face=face;weapon=1;heroLow=0;clock=2;heroGait.v=moving?170:0;heroGait.gaitBlend=moving?1:0;heroGait.phase=.9;runMode=moving;
  swordStyle=style;attackSpec={action:'knife',dir:face};p.act='knife';attackMax=.6;attackT=.6*(1-.49);
  let point;paintGrippedKatana=function(){const m=g.getTransform();point=[m.a*230+m.c*(-32)+m.e,m.b*230+m.d*(-32)+m.f];original()};
  g.setTransform(1,0,0,1,0,0);withHeroVisualScale(p.x,p.y,drawOriginalHero);paintGrippedKatana=original;
  const tip=katanaVisualWorld(.49)[1],error=Math.hypot(point[0]-tip[0],point[1]-tip[1]);if(error>.05)throw Error('tip mismatch '+JSON.stringify({style,face,moving,point,tip,error}));out.push({style,face,moving,error});
 }
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#0a1522';g.fillRect(0,0,960,420);g.fillStyle='#536779';g.fillRect(0,374,960,2);
 for(let i=0;i<4;i++){
  reset();sourceAtlas=illustrated=originalHero;vectorActive=false;weapon=1;heroLow=0;p.x=105+i*230;p.y=374;p.face=1;heroGait.v=i?180:0;heroGait.gaitBlend=i?1:0;heroGait.phase=.9;runMode=!!i;swordStyle=i;attackSpec={action:'knife',dir:1};p.act='knife';attackMax=.6;attackT=.6*(1-.49);clock=2+i;
  // Build real past samples at slightly earlier positions to show travel.
  SF_KATANA.resetFx();const x=p.x;for(let j=0;j<7;j++){clock=2+i+j*.0167;p.x=x-(6-j)*3;const t=.26+j*.036;SF_KATANA.drawTrail(g,clock,true,attackSpec,katanaVisualWorld(t),t)}p.x=x;clock=2+i+.13;paintBladeTrail();withHeroVisualScale(p.x,p.y,drawOriginalHero);
 }
 return out;
})()`,ctx);
console.log(JSON.stringify({cases:results.length,maxError:Math.max(...results.map(x=>x.error))}));fs.writeFileSync('/tmp/blue-blade-v42.png',canvas.toBuffer('image/png'));
})().catch(e=>{console.error(e);process.exit(1)});
