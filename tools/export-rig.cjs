const fs=require('fs'),vm=require('vm'),ctx={window:{},Math,Map,Set};vm.createContext(ctx);vm.runInContext(fs.readFileSync(process.env.SF_RIG||'monster-rig-v2.js','utf8'),ctx);
const modes={walk:10,idle:6,wind:4,recoil:4,fall:5,strike:4},N=41,out=[];
for(let id=0;id<9;id++){
 const poses={};
 for(const [mode,n] of Object.entries(modes)){
  poses[mode]=[];
  for(let j=0;j<n;j++){
   const phase=mode==='walk'||mode==='idle'?j/n:(j+.2)/n,q=[];
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const u=x/(N-1),v=y/(N-1),a=ctx.window.SF_MONSTER_RIG.vertex(id,mode,phase,1,u,v),s=mode==='walk'?.83:mode==='idle'?.8:.88;
    q.push([(a[0]-u)*s,(a[1]-v)*s]);
   }
   poses[mode].push(q)
  }
 }
 out.push(poses)
}
fs.mkdirSync(process.env.SF_OUT||'polish-review',{recursive:true});fs.writeFileSync((process.env.SF_OUT||'polish-review')+'/rig-grid.json',JSON.stringify({N,poses:out}));
