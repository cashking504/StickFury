const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const sandbox={window:null,Math,document:{getElementById:()=>null}};sandbox.window=sandbox;vm.createContext(sandbox);
const source=process.env.SF_ASSETS|| (fs.existsSync(path.resolve(__dirname,'power-visual-v2.js'))?__dirname:path.resolve(__dirname,'..'));
vm.runInContext(fs.readFileSync(path.resolve(source,'power-visual-v2.js'),'utf8'),sandbox);
const A=sandbox.SF_ARCADE,results=[];
function check(name,fn){fn();results.push(name)}
const kinds=['gun','rapid','lightning','shield','health','energy','rocket','rifle','ammo'];
function cluster(x,n=9){return Array.from({length:n},(_,i)=>({kind:kinds[i%kinds.length],x:x+(i%3)*3,y:350,t:12}))}
check('narrow and wide viewport: clustered labels are all visible and never overlap',()=>{
 for(const W of [300,418,960,1250]){
  for(const x of [100,100+W/2,100+W-4]){
   const items=cluster(x),before=JSON.stringify(items),boxes=A.layout(items,100,W,370);
   assert.equal(boxes.length,items.length);assert.equal(JSON.stringify(items),before);
   for(let i=0;i<boxes.length;i++){let a=boxes[i];assert(a.left>=106&&a.right<=100+W-6);for(let j=0;j<i;j++)assert(!A.overlap(a,boxes[j]))}
  }
 }
});
check('clustering keeps actual pickup x and item identity, does not render dead pickups',()=>{const items=cluster(300);items.push({kind:'shield',x:300,t:0});const out=A.layout(items,100,418,370);assert.equal(out.length,9);for(const b of out)assert.equal(b.item,items[b.index])});
check('shield status reports real capacity and expires correctly',()=>{let s={shieldT:4.1,shieldHP:23,rapidT:0};const v=A.status(s,true);assert(v.shield);assert.equal(v.shieldTime,5);assert.equal(v.shieldHP,23);assert(v.shieldPct<=100*23/45+1e-9);assert(!A.status({...s,shieldHP:0},true).shield);assert(!A.status(s,false).shield)});
check('rapid is independent, simultaneous with shield and hidden on expiry',()=>{let s={shieldT:8,shieldHP:45,rapidT:4};let v=A.status(s,true);assert(v.shield&&v.rapid);assert.equal(v.rapidTime,4);assert(Math.abs(v.rapidPct-100*4/7)<1e-9);assert(!A.status({...s,rapidT:0},true).rapid)});
check('drawing the powers does not modify the hero, pickup, or rules state',()=>{const p={x:100,y:300,face:1},s={shieldT:6,shieldHP:30,rapidT:3},items=cluster(160),before=JSON.stringify([p,s,items]);const g=new Proxy({},{get(o,k){if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>({addColorStop(){}});return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true}});for(let i=0;i<60;i++){A.pickups(g,items,0,418,370,i/60);A.shield(g,p,s,i/60,false);A.shield(g,p,s,i/60,true);A.rapid(g,p,s,i/60,200)}assert.equal(JSON.stringify([p,s,items]),before)});
console.log(JSON.stringify({passed:results.length,results},null,2));
