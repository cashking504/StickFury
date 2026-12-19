const fs=require('fs'),vm=require('vm');
const path=require('node:path').resolve(process.env.SF_ASSETS||require('node:path').resolve(__dirname,'..'))+'/';
const html=fs.readFileSync(process.argv[2]||path+'predator-v44.html','utf8');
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
 const originalHero=await loadImage(path+'sprites-hd.webp');ctx.originalHero=originalHero;ctx.g=g;
 await vm.runInContext("Promise.all(['gorilla','titan','claw','wing','armored','scorpion','watcher'].map(k=>SF_PREDATOR_GAIT.prepare(k).decode()))",ctx);
 const results=vm.runInContext(`(()=>{
  reset();const rows=[],tau=Math.PI*2,make=(kind,visualVariant=null)=>({x:480,y:F,hp:150,max:150,kind,visualVariant,boss:false,face:1,mv:150,walk:0,walking:true,stun:0,wind:0,flash:0});
  const cases=[['bat',null],['bat','titan'],['fist',null],['gun',null],['shield',null],['runner','scorpion'],['gun','watcher']];
  for(const args of cases){const e=make(...args);let prior,changed=0,min=Infinity,max=-1,all=true;
   for(let i=0;i<16;i++){g.clearRect(0,0,960,420);e.walk=i*tau/16+.0001;all&&=SF_PREDATOR_GAIT.draw(g,e,clock,F,{wind:0,release:0});const pix=g.getImageData(0,0,960,420).data;let bottom=-1,diff=0;
    for(let y=0;y<420;y++)for(let x=280;x<680;x++){const z=(y*960+x)*4;if(pix[z+3]>80)bottom=y;if(prior&&Math.abs(pix[z+3]-prior[z+3])>50)diff++}
    if(prior&&diff>30)changed++;prior=pix;min=Math.min(min,bottom);max=Math.max(max,bottom);
   }
   rows.push({key:SF_PREDATOR_GAIT.key(e),all,changed,min,max});
  }
  g.clearRect(0,0,960,420);g.fillStyle='#111b29';g.fillRect(0,0,960,420);g.fillStyle='#334454';g.fillRect(0,F,960,60);
  for(const [k,v,x,phase] of [['bat',null,170,.8],['bat','titan',398,3.9],['runner','scorpion',640,2.9]]){const e=make(k,v);e.x=x;e.walk=phase;SF_MONSTERS.draw(g,e,clock,F,10)}
  const e=make('gun');e.x=810;e.walk=2.1;
  SF_SHATTER.explode(e,F,clock,1,SF_MONSTERS.metrics(e,10),c=>SF_MONSTERS.draw(c,e,clock,F,10),'balanced','rocket');
  for(let i=0;i<10;i++)SF_SHATTER.update(1/60);SF_SHATTER.draw(g,0,960,clock);
  return {rows,rocket:SF_SHATTER.inspect()}
 })()`,ctx);
 console.log(JSON.stringify(results));fs.writeFileSync("/tmp/predator-v44-native.png",canvas.toBuffer("image/png"));
 assert(results.rows.every(r=>r.all&&r.changed>=14&&r.min>=355&&r.max<=360));
 assert(results.rocket[0].element==='rocket'&&results.rocket[0].pieces>=6);
 console.log(JSON.stringify(results));fs.writeFileSync('/tmp/predator-v44-native.png',canvas.toBuffer('image/png'));
})().catch(e=>{console.error(e);process.exit(1)});
