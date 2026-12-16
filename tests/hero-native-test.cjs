const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'polish-review.html','utf8');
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




(async()=>{ctx.originalHero=await loadImage(path+'sprites-hd.webp');ctx.normalFire=await loadImage(path+'visor-normal.png');ctx.furyFire=await loadImage(path+'visor-fury.png');
const result=vm.runInContext(`(()=>{
 sourceAtlas=illustrated=originalHero;vectorActive=false;fireTextures.set(false,normalFire);fireTextures.set(true,furyFire);
 const results=[];
 for(const face of [-1,1])for(const n of [2,3,4])for(const crouch of [0,.65])for(const moving of [false,true]) {
  reset();sourceAtlas=illustrated=originalHero;vectorActive=false;
  p.x=400;p.y=F;p.face=face;weapon=n;weaponOwned[n]=true;ammo[n]=10;heroLow=crouch;clock=1.1;heroGait.v=moving?170:0;heroGait.gaitBlend=moving?.8:0;heroGait.phase=.9;runMode=moving;
  const original=paintWeapon;let barrel;
  paintWeapon=function(n,k){const m=weaponVisualMount(n,1),bx=(n===2?26:n===4?57:48)*k,by=(n===2?-3:-.5)*k,t=g.getTransform();barrel=[t.a*bx+t.c*by+t.e,t.b*bx+t.d*by+t.f];original(n,k)};
  fire();g.setTransform(1,0,0,1,0,0);withHeroVisualScale(p.x,p.y,drawOriginalHero);paintWeapon=original;
  if(!barrel||Math.hypot(barrel[0]-shots[0].x,barrel[1]-shots[0].y)>.05)throw Error('muzzle mismatch '+JSON.stringify({n,face,crouch,barrel,shot:shots[0]}));
  results.push({n,face,crouch,error:Math.hypot(barrel[0]-shots[0].x,barrel[1]-shots[0].y)});
 }
 reset();sourceAtlas=illustrated=originalHero;vectorActive=false;g.setTransform(1,0,0,1,0,0);g.fillStyle='#18202d';g.fillRect(0,0,960,420);p.y=360;clock=2;
 const samples=[['punch',.45,125],['kick',.5,350],['uppercut',.48,580],['kick',.50,800]];
 for(let i=0;i<samples.length;i++){const [k,t,x]=samples[i];p.x=x;p.face=i===3?-1:1;p.act=k;attackSpec={action:k};attackMax=.6;attackT=.6*(1-t);powerT=i===3?4:0;withHeroVisualScale(p.x,p.y,drawOriginalHero)}
 return results;
})()`,ctx);
console.log(JSON.stringify({muzzleCases:result.length,maxError:Math.max(...result.map(r=>r.error))}));fs.writeFileSync('/tmp/sf-hero-flame-native.png',canvas.toBuffer('image/png'));

})().catch(e=>{console.error(e);process.exit(1)});
