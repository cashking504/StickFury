const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('power-review.html','utf8'),old=fs.readFileSync('kick-review.html','utf8');
const rig=src.slice(src.indexOf('const SF_RIG=(()=>{'),src.indexOf('// heroSprint is read-only'));
const walk=fs.readFileSync('training-walk-v1.js','utf8');
const box={console,Math,clamp:(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),clock:0,g:{},window:null};box.window=box;vm.createContext(box);vm.runInContext(walk,box);vm.runInContext(rig+'\nthis.rig=SF_RIG;',box);vm.runInContext(fs.readFileSync('power-strikes-v1.js','utf8'),box);
for(let i=0;i<7;i++){
 const act=i<3?'punch':i===3?'upper':'kick',combo=i<3?i:i===3?0:i-4,t=i===2?.47:i<4?.43:[.44,.49,.52][combo],q={act,t,combo,air:false,weapon:'fists',low:0,phase:0,speed:0,blend:0,guard:false,airTime:0,travel:0};
 const pose=box.rig.pose(t,act,0,0,false,combo,0,false,0,0,0),contact=box.rig.contact(q),geom=act==='kick'?box.SF_POWER_STRIKES.geometry(q,pose,contact,1.88*108):box.SF_POWER_STRIKES.punchGeometry(q,pose,contact,1.88*108);
 if(act==='kick'){const a=geom.part,vec=a.toe.map((v,j)=>(v-a.ankle[j])*geom.bootScale),c=Math.cos(geom.bootRot),s=Math.sin(geom.bootRot),toe=[geom.kickB[0]+vec[0]*c-vec[1]*s,geom.kickB[1]+vec[0]*s+vec[1]*c];assert(Math.hypot(toe[0]-geom.hit[0],toe[1]-geom.hit[1])<1e-7);console.log(act,combo,'toe anchor OK')}
 else{const shoulder=geom.rear?geom.nearS:geom.farS,hand=geom.rear?geom.nearH:geom.farH;assert(Math.hypot(hand[0]-geom.hit[0],hand[1]-geom.hit[1])<1e-7);console.log(act,combo,'hit',geom.hit.map(Math.round),'shoulder',shoulder.map(Math.round),'reach',Math.hypot(...shoulder.map((x,j)=>x-hand[j])).toFixed(1));}
}
// Verify gameplay function text is identical (except only a new callback at hit and draw).
for(const n of ['heroParams','heroContact','comboAttack','resolveStrike','melee','spinKick','spinDamage','update','karatePose','enemyMotion','guardImpact','powerUp']){
 const f=s=>{let a=s.indexOf('function '+n+'(');assert(a>=0,n);let i=s.indexOf('{',a),d=1;while(d){i++;if(s[i]==='{')d++;if(s[i]==='}')d--;}return s.slice(a,i+1)};assert.strictEqual(f(src),f(old),n)
}
console.log('12 gameplay functions unchanged');
