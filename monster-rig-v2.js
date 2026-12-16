/* Natural creature animation: skeletal landmark deformation, facial expression, planted gait. Read-only pose animation. No physics, hitbox or AI writes.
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
 // Exact attack-pose landmarks differ from the relaxed artwork; do not apply
 // relaxed-face coordinates to a lunge pose.
 const strikes=[
 [[.70,.25,.74,.36],[.44,.33,.60,.43,.89,.49],[.59,.35,.72,.47,.90,.50],[.34,.58,.26,.73,.18,.95],[.56,.60,.66,.75,.67,.93]],
 [[.56,.23,.60,.35],[.31,.32,.16,.45,.13,.57],[.48,.36,.65,.39,.89,.39],[.34,.57,.25,.76,.14,.96],[.57,.59,.62,.76,.68,.95]],
 [[.59,.22,.65,.30],[.45,.32,.63,.39,.91,.40],[.50,.33,.69,.43,.93,.43],[.33,.57,.24,.76,.12,.95],[.51,.56,.60,.75,.64,.94]],
 [[.62,.25,.69,.36],[.44,.35,.57,.47,.89,.58],[.49,.37,.65,.43,.91,.55],[.31,.56,.21,.77,.13,.95],[.49,.58,.56,.79,.59,.94]],
 [[.72,.34,.75,.49],[.46,.33,.61,.55,.91,.75],[.62,.36,.77,.57,.94,.72],[.32,.58,.25,.75,.18,.95],[.48,.57,.51,.74,.48,.93]],
 [[.60,.28,.64,.44],[.37,.29,.38,.55,.42,.69],[.60,.43,.74,.44,.94,.46],[.33,.61,.20,.82,.14,.95],[.51,.58,.53,.77,.49,.94]],
 [[.64,.32,.70,.44],[.36,.32,.22,.45,.05,.63],[.57,.42,.73,.62,.94,.75],[.30,.56,.20,.80,.09,.95],[.48,.55,.53,.77,.47,.94]],
 [[.66,.29,.71,.43],[.31,.36,.20,.48,.07,.62],[.56,.43,.74,.62,.96,.79],[.32,.57,.22,.78,.15,.95],[.53,.54,.57,.76,.57,.95]],
 [[.82,.30,.84,.44],[.40,.32,.44,.51,.48,.65],[.66,.42,.80,.59,.93,.69],[.31,.63,.20,.80,.16,.94],[.56,.59,.63,.79,.66,.92]]
 ];
 // Eye centres and neck pivots hand-aligned to the original nine sprites.
 const faces=[
 [.887,.263,.71,.34],[.749,.239,.64,.34],[.824,.230,.66,.32],[.856,.302,.68,.38],
 [.779,.285,.62,.39],[.766,.270,.60,.34],[.739,.325,.61,.39],[.727,.188,.61,.31],[.832,.235,.68,.35]
 ];
 const strikeFaces=[[.738,.19,.58,.29],[.582,.20,.48,.32],[.611,.20,.53,.31],[.660,.244,.53,.36],[.741,.30,.60,.40],[.618,.25,.52,.37],[.662,.29,.53,.38],[.685,.252,.55,.37],[.839,.249,.70,.35]];
 const PHASES=48,cache=new Map(),MAX_CACHE=5;
 const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const lerp=(a,b,t)=>a+(b-a)*t;
 // Plateau masks give claws, feet and heads substantially rigid motion, with
 // smooth transitions across elbows, knees, neck and torso.
 function influence(x,y,cx,cy,rx,ry,inner=.34){
  const r=Math.hypot((x-cx)/rx,(y-cy)/ry);return 1-smooth((r-inner)/(1-inner));
 }
 function rot(x,y,cx,cy,a){const u=x-cx,v=y-cy;return [u*Math.cos(a)-v*Math.sin(a)-u,u*Math.sin(a)+v*Math.cos(a)-v]}
 function foot(t,amp,lift){
  t=((t%1)+1)%1;
  if(t<.62){const q=t/.62;return [amp*(1-2*q),0,-.11*Math.sin(Math.PI*q)]}
  const q=(t-.62)/.38;return [amp*lerp(-1,1,smooth(q)),-lift*Math.sin(Math.PI*q),.26*Math.sin(Math.PI*q)];
 }
 function poseAt(mode,phase,strength=1,id=0){
  // Finite anticipation and strike sequences include their end poses.
  const t=['wind','strike','fall','recoil'].includes(mode)?clamp(phase,0,.999):((phase%1)+1)%1,theta=t*TAU;
  const heavy=id>=5?.74:1;
  if(mode==='walk'||mode==='retreat'||mode==='flank'||mode==='dodge'){
   const amp=.112*heavy*(.62+.38*strength),lift=.083*heavy*(.72+.28*strength);
   const p=mode==='retreat'||mode==='dodge'?1-t:t,a=foot(p,amp,lift),b=foot(p+.5,amp,lift);
   // Contralateral arm motion follows opposite feet; pelvis transfers load
   // to the planted leg, shoulders lag, skull counter-rotates to keep gaze.
   return {feet:[a,b],arms:[-b[0]*.83,-a[0]*.83],armLift:[b[1]*.40,a[1]*.40],
    hipX:.024*Math.sin(theta),hipY:.025*Math.cos(theta*2),chestX:.025*Math.sin(theta-.45),chestY:.015*Math.sin(theta*2-.40),
    twist:.070*Math.sin(theta-.35),headPitch:.075*Math.sin(theta-.85),headX:.011*Math.sin(theta-.8),headY:.010*Math.cos(theta*2-.5),
    jaw:.12+.28*Math.sin(theta*2-.3),blink:0,breathe:.012*Math.sin(theta*2)};
  }
  if(mode==='wind'){
   // Inhale / draw back before the actual active strike. The final quarter
   // shifts the weight forward instead of teleporting between static poses.
   const pull=Math.sin(Math.PI*t),go=smooth((t-.69)/.31),charge=smooth(t);
   return {feet:[[-.037*pull,0,0],[.035*go,0,-.05*go]],arms:[-.083*pull+.125*go,-.065*pull+.105*go],armLift:[-.045*pull,-.03*pull],
    hipX:-.035*pull+.025*go,hipY:.030*pull,chestX:-.045*pull+.050*go,chestY:-.040*pull,
    twist:-.12*pull+.09*go,headPitch:-.18*pull+.11*go,headX:-.024*pull+.033*go,headY:-.035*pull,
    jaw:.26+.74*charge,blink:.15*pull,breathe:.035*pull};
  }
  if(mode==='strike'){
   const release=Math.sin(Math.PI*clamp(t+.10,0,1)),recover=smooth(t);
   return {feet:[[-.026*release,0,.05*release],[.04*release,-.018*release,-.04*release]],
    arms:[.062*release-.05*recover,.045*release-.037*recover],armLift:[-.018*release,.014*recover],
    hipX:.025*release,hipY:.01*recover,chestX:.040*release-.018*recover,chestY:-.016*release,
    twist:.105*release,headPitch:.135*release-.07*recover,headX:.026*release,headY:.013*recover,jaw:.92-.55*recover,blink:0,breathe:-.020*release};
  }
  if(mode==='recoil'){
   // A fast punch snaps shoulders/head back, then the chest and hips follow.
   const snap=Math.sin(Math.PI*Math.min(1,t*1.7)),settle=1-smooth((t-.45)/.55),r=snap*.8+settle*.2;
   return {feet:[[0,0,0],[-.029*r,0,0]],arms:[-.052*r,-.034*r],armLift:[-.042*r,-.028*r],
    hipX:-.021*r,hipY:.016*r,chestX:-.048*r,chestY:.018*r,twist:-.095*r,headPitch:-.18*r,headX:-.037*r,headY:-.011*r,jaw:.25+.50*r,blink:.52*r,breathe:-.025*r};
  }
  if(mode==='fall'){
   // Airborne recoil folds the knees and arms. At touchdown the limbs slacken
   // and curl; the external render places this pose on its actual ground.
   const q=smooth(t),curl=Math.sin(Math.PI*(.2+.67*q)),drop=.55+.45*q;
   return {feet:[[.060*curl,-.105*curl,.22*curl],[-.069*curl,-.09*curl,-.18*curl]],arms:[-.07*curl,.062*curl],armLift:[-.070*curl,-.052*curl],
    hipX:-.033*curl,hipY:-.024*curl,chestX:-.050*curl,chestY:.055*drop,twist:-.115*curl,headPitch:.14*drop,headX:-.025*curl,headY:.04*drop,jaw:.12+.62*(1-q),blink:.32*drop,breathe:-.022*drop};
  }
  // Slow, asymmetric breathing: head moves slightly separately from shoulders.
  // One brief closure of the painted eye per respiratory cycle, not a pulsing glow.
  const inhale=Math.sin(theta-.55),exhale=Math.sin(theta+.2),blink=Math.max(0,1-Math.abs(t-.75)/.064);
  return {feet:[[0,0,0],[0,0,0]],arms:[.018*inhale,-.013*exhale],armLift:[-.012*inhale,.008*exhale],
   hipX:.012*Math.sin(theta),hipY:.010*inhale,chestX:.014*exhale,chestY:-.025*inhale,twist:.032*Math.sin(theta-.4),
   headPitch:.091*Math.sin(theta+.75),headX:.011*Math.sin(theta+.5),headY:-.013*inhale,
   jaw:.16+.53*Math.sin(theta-.8),blink,breathe:.029*inhale};
 }
 function vertex(id,mode,phase,strength,x,y){
  const rig=(mode==='strike'?strikes:profiles)[id]||profiles[0],face=(mode==='strike'?strikeFaces:faces)[id]||faces[0],p=poseAt(mode,phase,strength,id);let dx=0,dy=0;
  // Hips, thorax and shoulder roll are separate from the leg chains.
  const pelvis=influence(x,y,.47,.57,.30,.27),chest=influence(x,y,.51,.36,.33,.31);
  dx+=p.hipX*pelvis+p.chestX*chest;
  dy+=p.hipY*pelvis+(p.chestY-p.breathe*.45)*chest;
  const roll=rot(x,y,.49,.53,p.twist);dx+=roll[0]*chest;dy+=roll[1]*chest;
  // Individually planted feet, bent knees, delayed wrists and claws.
  let lx=0,ly=0,lw=0;
  for(let i=0;i<2;i++){
   const l=rig[3+i],f=p.feet[i],ank=influence(x,y,l[4],l[5]-.015,.172,.165,.46),knee=influence(x,y,l[2],l[3],.16,.19,.24),hip=influence(x,y,l[0],l[1],.14,.15,.12);
   const footTurn=rot(x,y,l[4],l[5]-.025,f[2]);
   const weight=Math.max(ank,knee*.70,hip*.28),tx=f[0]*(ank+.46*knee-.18*ank*knee)+footTurn[0]*ank,ty=f[1]*(ank+.66*knee-.22*ank*knee)+footTurn[1]*ank;
   lx+=tx;ly+=ty;lw+=weight;
   const a=rig[1+i],claw=influence(x,y,a[4],a[5],.167,.21,.42),elbow=influence(x,y,a[2],a[3],.17,.21,.24),shoulder=influence(x,y,a[0],a[1],.16,.18,.18);
   const v=p.arms[i],armTurn=rot(x,y,a[2],a[3],v*.92);
   dx+=v*(claw+.48*elbow+.14*shoulder-.22*claw*elbow)+armTurn[0]*claw*.42;
   dy+=p.armLift[i]*(claw+.56*elbow)+armTurn[1]*claw*.40;
  }
  dx+=lx/Math.max(1,lw);dy+=ly/Math.max(1,lw);
  // The skull rotates as a largely rigid part around its neck; jaw remains a
  // separate hinge. Higher weight toward the muzzle protects eyes and teeth.
  const hx=rig[0][0],hy=rig[0][1],tx=rig[0][2],ty=rig[0][3],nx=face[2],ny=face[3];
  const head=Math.max(influence(x,y,(nx+tx)/2,(ny+hy)/2-.035,.205,.25,.51),
   influence(x,y,face[0],face[1],.125,.155,.54));
  const pitch=rot(x,y,nx,ny,p.headPitch);
  dx+=(p.headX+pitch[0])*head;dy+=(p.headY+pitch[1])*head;
  const jr=rot(x,y,hx,hy,p.jaw*.78),jw=influence(x,y,tx,ty,.102,.108,.44)*smooth((y-hy+.004)/.047);
  dx+=jr[0]*jw;dy+=(jr[1]+p.jaw*.022)*jw;
  // Eyelids compress the eye region vertically while the brow follows skull.
  const ex=face[0],ey=face[1],eye=influence(x,y,ex,ey,.052,.053,.30);
  dy-=p.blink*(y-ey)*.82*eye;
  // Tail/crest follows the inertia of pelvis; no effect on creatures without
  // protruding painted tails because transparent pixels remain transparent.
  const tail=influence(x,y,.12,.60,.18,.27,.25);
  dx-=p.hipX*tail*.58;dy+=p.twist*.24*tail;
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
  const sw=box[2]-box[0],sh=box[3]-box[1],res=Math.min(1,([3,4,5].includes(id)?340:260)/Math.max(sw,sh)),w=Math.max(1,Math.round(sw*res)),h=Math.max(1,Math.round(sh*res)),px=Math.ceil(w*.17),py=Math.ceil(h*.14);
  const img=document.createElement('canvas');img.width=w;img.height=h;const z=img.getContext('2d');if(!z)return null;z.drawImage(atlas,box[0],box[1],sw,sh,0,0,w,h);
  const c=document.createElement('canvas');c.width=w+2*px;c.height=h+2*py;const g=c.getContext('2d');if(!g)return null;
  const phase=index/PHASES,rig=(mode==='strike'?strikes:profiles)[id]||profiles[0],face=(mode==='strike'?strikeFaces:faces)[id]||faces[0];
  // Fine nodes at face/hinge; coarse grid elsewhere. Explicit nodes preserve
  // limb/torso continuity instead of cutting sprites into floating body parts.
  const ax=[0,.10,.20,.30,.40,.50,.60,.70,.80,.90,1,rig[0][0],rig[0][2],face[0],clamp(face[0]-.035,0,1),clamp(face[0]+.035,0,1)],ay=[0,.10,.20,.30,.40,.50,.60,.70,.80,.90,1,rig[0][1],rig[0][3],face[1],clamp(face[1]-.035,0,1),clamp(face[1]+.035,0,1)];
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
 return Object.freeze({paint,vertex,poseAt,profiles,faces,strikes,strikeFaces});
})();
