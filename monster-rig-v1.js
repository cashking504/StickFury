/* Articulated sprite mesh: read-only pose animation. No physics, hitbox or AI writes.
   Painted source artwork is retained; each limb's pose is deformed independently.
   Small per-species pose cache avoids rendering the mesh on every game frame. */
window.SF_MONSTER_RIG=(()=>{
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),TAU=Math.PI*2;
 const profiles=[
 // head jaw hinge, jaw tip; near shoulder/elbow/claw, far shoulder/elbow/claw; rear hip/knee/foot, front hip/knee/foot
 [[.84,.31,.92,.41],[.45,.29,.36,.52,.51,.78],[.72,.43,.78,.60,.90,.79],[.36,.56,.28,.70,.21,.95],[.62,.56,.66,.71,.72,.94]],
 [[.73,.30,.78,.40],[.35,.31,.19,.55,.33,.84],[.76,.40,.84,.61,.90,.86],[.40,.60,.33,.73,.31,.95],[.62,.61,.66,.75,.67,.94]],
 [[.80,.27,.87,.38],[.50,.32,.39,.54,.53,.73],[.72,.40,.82,.52,.92,.69],[.32,.56,.24,.75,.16,.95],[.62,.58,.67,.76,.78,.94]],
 [[.80,.32,.86,.42],[.41,.29,.38,.55,.50,.78],[.74,.45,.77,.61,.90,.79],[.36,.58,.28,.75,.22,.95],[.64,.52,.67,.73,.75,.94]],
 [[.72,.36,.79,.47],[.44,.32,.30,.50,.45,.81],[.69,.44,.75,.62,.88,.82],[.31,.56,.26,.73,.20,.94],[.59,.55,.63,.72,.63,.93]],
 [[.76,.28,.80,.40],[.37,.27,.21,.52,.29,.83],[.73,.41,.78,.61,.91,.82],[.35,.61,.20,.76,.17,.94],[.62,.60,.65,.75,.70,.94]],
 [[.76,.33,.80,.44],[.40,.32,.18,.50,.09,.73],[.67,.44,.78,.58,.92,.77],[.37,.54,.27,.74,.24,.94],[.59,.55,.63,.74,.67,.93]],
 [[.76,.24,.80,.36],[.48,.34,.25,.55,.14,.80],[.69,.36,.80,.56,.92,.78],[.36,.56,.32,.73,.29,.94],[.59,.56,.65,.75,.67,.94]],
 [[.82,.30,.85,.42],[.44,.29,.23,.48,.25,.71],[.67,.42,.77,.56,.88,.73],[.39,.60,.30,.75,.28,.94],[.63,.57,.67,.75,.74,.93]]
 ];
 const PHASES=12,cache=new Map(),MAX_CACHE=88;
 const smooth=t=>t*t*(3-2*t);
 function influence(x,y,cx,cy,rx,ry){const q=((x-cx)/rx)**2+((y-cy)/ry)**2;return q>=1?0:(1-q)**2}
 function foot(t,amp){t=((t%1)+1)%1;if(t<.56)return [amp*(1-2*t/.56),0];const q=(t-.56)/.44;return [amp*(-1+2*smooth(q)),-Math.sin(Math.PI*q)*amp*.90]}
 function poseAt(mode,phase,strength){
  const t=((phase%1)+1)%1,theta=t*TAU,walk=mode==='walk'||mode==='retreat'||mode==='flank'||mode==='dodge';
  if(walk){
   const amp=(mode==='dodge'?.085:.105)*(.5+.5*strength);
   const backwards=mode==='retreat'||mode==='dodge',p=backwards?1-t:t;
   return {feet:[foot(p,amp),foot(p+.5,amp)],arms:[Math.sin(theta)*amp*.83,-Math.sin(theta)*amp*.70],jaw:.22+.16*Math.sin(theta*2),breath:.018*Math.cos(theta*2)};
  }
  if(mode==='wind'){const c=t;return {feet:[[-.028*c,0],[.025*c,0]],arms:[-.055*c,-.04*c],jaw:.36+.64*c,breath:.025*c}}
  if(mode==='strike'){const c=Math.sin(Math.PI*t);return {feet:[[-.03*c,0],[.038*c,-.014*c]],arms:[.085*c,.06*c],jaw:.60+.40*c,breath:-.022*c}}
  // The jaw breathes/slightly closes between roars; both feet stay planted.
  return {feet:[[0,0],[0,0]],arms:[.012*Math.sin(theta),-.010*Math.sin(theta)],jaw:.10+.48*Math.sin(theta),breath:.018*Math.sin(theta)};
 }
 // A local smooth deformation field around skeletal landmark joints; knees and
 // elbows move less than distal claws/toes. The jaw hinges below the upper muzzle.
 function vertex(id,mode,phase,strength,x,y){
  const rig=profiles[id]||profiles[0],p=poseAt(mode,phase,strength);let dx=0,dy=0;
  for(let i=0;i<2;i++){
   const l=rig[3+i],f=p.feet[i],ank=influence(x,y,l[4],l[5]-.025,.145,.17),knee=influence(x,y,l[2],l[3],.145,.19);
   dx+=f[0]*(ank+.44*knee);dy+=f[1]*(ank+.38*knee);
   const a=rig[1+i],claw=influence(x,y,a[4],a[5],.155,.20),elbow=influence(x,y,a[2],a[3],.16,.20);
   dx+=p.arms[i]*(claw+.45*elbow);
   dy+=(-Math.abs(p.arms[i])*.22+.008*Math.sin(phase*TAU+i*Math.PI))*claw-.12*Math.abs(p.arms[i])*elbow;
  }
  const jaw=rig[0],hx=jaw[0],hy=jaw[1],tx=jaw[2],ty=jaw[3];
  const jawW=influence(x,y,tx,ty,.102,.092)*clamp((y-hy+.006)/.035,0,1);
  const a=p.jaw*.90,ux=x-hx,uy=y-hy;
  dx+=jawW*(ux*Math.cos(a)-uy*Math.sin(a)-ux);
  dy+=jawW*(ux*Math.sin(a)+uy*Math.cos(a)-uy+p.jaw*.027);
  // Animate thorax without lifting the planted feet or distorting the eyes.
  const chest=influence(x,y,.52,.43,.29,.32);
  dx+=p.breath*(x-.52)*chest;dy-=p.breath*chest;
  return [x+dx,y+dy];
 }
 function tri(g,img,s,d){
  const x=s[0][0],y=s[0][1],u=s[1][0]-x,v=s[1][1]-y,w=s[2][0]-x,z=s[2][1]-y,det=u*z-v*w;
  if(Math.abs(det)<1e-6)return;
  const a=( (d[1][0]-d[0][0])*z-(d[2][0]-d[0][0])*v)/det;
  const c=(-(d[1][0]-d[0][0])*w+(d[2][0]-d[0][0])*u)/det;
  const b=( (d[1][1]-d[0][1])*z-(d[2][1]-d[0][1])*v)/det;
  const e=(-(d[1][1]-d[0][1])*w+(d[2][1]-d[0][1])*u)/det;
  const cx=(d[0][0]+d[1][0]+d[2][0])/3,cy=(d[0][1]+d[1][1]+d[2][1])/3;
  g.save();g.beginPath();
  for(let i=0;i<3;i++){const px=d[i][0],py=d[i][1],r=Math.hypot(px-cx,py-cy)||1,xx=px+.55*(px-cx)/r,yy=py+.55*(py-cy)/r;if(i===0)g.moveTo(xx,yy);else g.lineTo(xx,yy)}
  g.closePath();g.clip();g.transform(a,b,c,e,d[0][0]-a*x-c*y,d[0][1]-b*x-e*y);g.drawImage(img,0,0);g.restore();
 }
 function make(atlas,box,id,mode,index,strength){
  const sw=box[2]-box[0],sh=box[3]-box[1],res=Math.min(1,340/Math.max(sw,sh)),w=Math.max(1,Math.round(sw*res)),h=Math.max(1,Math.round(sh*res)),px=Math.ceil(w*.17),py=Math.ceil(h*.14);
  const img=document.createElement('canvas');img.width=w;img.height=h;const z=img.getContext('2d');if(!z)return null;z.drawImage(atlas,box[0],box[1],sw,sh,0,0,w,h);
  const c=document.createElement('canvas');c.width=w+2*px;c.height=h+2*py;const g=c.getContext('2d');if(!g)return null;
  const phase=index/PHASES,rig=profiles[id]||profiles[0];
  // Fine nodes at face/hinge; coarse grid elsewhere. Explicit nodes preserve
  // limb/torso continuity instead of cutting sprites into floating body parts.
  const ax=[0,.125,.25,.375,.5,.625,.75,.875,1,rig[0][0],rig[0][2],clamp(rig[0][2]-.055,0,1),clamp(rig[0][2]+.045,0,1)],ay=[0,.125,.25,.375,.5,.625,.75,.875,1,rig[0][1],rig[0][3],clamp(rig[0][3]-.045,0,1),clamp(rig[0][3]+.05,0,1)];
  const clean=a=>Array.from(new Set(a)).sort((a,b)=>a-b),xs=clean(ax),ys=clean(ay);
  const src=[],dst=[];
  for(const y of ys){const s=[],d=[];for(const x of xs){const q=vertex(id,mode,phase,strength,x,y);s.push([x*w,y*h]);d.push([q[0]*w+px,q[1]*h+py])}src.push(s);dst.push(d)}
  for(let j=0;j<ys.length-1;j++)for(let i=0;i<xs.length-1;i++){
   const a=src[j][i],b=src[j][i+1],c0=src[j+1][i],d=src[j+1][i+1],A=dst[j][i],B=dst[j][i+1],C=dst[j+1][i],D=dst[j+1][i+1];
   tri(g,img,[a,b,c0],[A,B,C]);tri(g,img,[b,d,c0],[B,D,C]);
  }
  return {canvas:c,w,h,px,py};
 }
 function paint(g,atlas,box,id,mode,phase,strength,dx,dy,w,h){
  if(!atlas?.complete||!atlas.naturalWidth)return false;
  const index=Math.min(PHASES-1,Math.max(0,Math.floor((((phase%1)+1)%1)*PHASES))),power=strength>.65?1:.6,key=[id,box[0],box[1],mode,index,power].join(':');
  let im=cache.get(key);
  if(!im){try{im=make(atlas,box,id,mode,index,power)}catch{return false}if(!im)return false;cache.set(key,im);if(cache.size>MAX_CACHE)cache.delete(cache.keys().next().value)}
  else {cache.delete(key);cache.set(key,im)}
  const X=im.px*w/im.w,Y=im.py*h/im.h;
  g.drawImage(im.canvas,dx-X,dy-Y,w+2*X,h+2*Y);return true;
 }
 return Object.freeze({paint,vertex,poseAt,profiles});
})();
