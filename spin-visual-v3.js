/* Roundhouse 35: intact original-art high kick. The entire illustrated hero
   frame (including the shin, ankle and boot) is drawn with a single affine
   projection. No separate foot, no ankle joint and no replacement artwork.
   This module is visual-only; gameplay and approved walking are unchanged. */
window.SF_SPIN=(()=>{
 const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,
  ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 const keyframes={
  chamber:{cell:4,anchor:[212,202],boot:[236,332]},
  strike:{cell:3,anchor:[200,200],boot:[408,132]}
 };
 function pose(t){
  t=clamp(t,0,1);
  const open=ease((t-.12)/.12)*(1-ease((t-.76)/.12));
  const striking=t>=.16&&t<=.84, frame=striking?keyframes.strike:keyframes.chamber;
  const angle=TAU*(.095*t+.905*ease(t)),c=Math.cos(angle),sn=Math.sin(angle),side=c<0?-1:1;
  // Whole-sprite foreshortening: all joints share one transform;
  // a reduced width at profile approximates the original 2-D art in depth.
  const width=.26+.74*Math.abs(c),sx=side*width,sy=1-.035*Math.abs(sn);
  const lean=striking?(-.11*c+.07*sn)*(.55+.45*open):.055*sn;
  const ca=Math.cos(lean),sa=Math.sin(lean),skew=.12*sn;
  const matrix=[ca*sx-sa*skew,sa*sx+ca*skew,-sa*sy,ca*sy];
  const center=[0,-207+8*Math.sin(t*Math.PI)];
  function project(x,y){const dx=x-frame.anchor[0],dy=y-frame.anchor[1];return [center[0]+matrix[0]*dx+matrix[2]*dy,center[1]+matrix[1]*dx+matrix[3]*dy]}
  const heel=project(...frame.boot);
  return {t,open,angle,c,sn,center,side,striking,cell:frame.cell,anchor:frame.anchor,boot:frame.boot,matrix,heel,bootAngle:Math.atan2(matrix[1],matrix[0])};
 }
 function ribbon(g,pts,colors,front){
  if(pts.length<2)return;
  for(let layer=0;layer<3;layer++){
   g.beginPath();
   const side=(i,sign)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],vx=b.x-a.x,vy=b.y-a.y,d=Math.hypot(vx,vy)||1,age=(i+1)/pts.length,
    width=(layer===0?37:layer===1?19:6)*Math.pow(age,.74)*(.35+.65*pts[i].open);
    return [pts[i].x-vy/d*width*sign,pts[i].y+vx/d*width*sign]};
   g.moveTo(...side(0,1));for(let i=1;i<pts.length;i++)g.lineTo(...side(i,1));for(let i=pts.length-1;i>=0;i--)g.lineTo(...side(i,-1));g.closePath();
   g.fillStyle=colors[layer];g.globalAlpha=(layer===0?.17:layer===1?.61:.89)*(front?1:.49);g.fill();
  }
 }
 function trail(g,p,colors,front){
  if(!p.striking||p.open<.14)return;const start=Math.max(.16,p.t-.17),samples=18;let arc=[];
  for(let i=0;i<samples;i++){
   const q=pose(mix(start,p.t,i/(samples-1)));
   if(q.striking&&q.open>.12&&(q.sn>=0)===front){arc.push({x:q.heel[0],y:q.heel[1],open:q.open})}
   else{ribbon(g,arc,colors,front);arc=[]}
  }
  ribbon(g,arc,colors,front);g.globalAlpha=1;
 }
 function flame(g,p,colors,clock){
  if(!p.striking||p.open<.13)return;
  g.save();g.translate(...p.heel);
  const v=pose(Math.max(0,p.t-.018)).heel,rot=Math.atan2(p.heel[1]-v[1],p.heel[0]-v[0]);g.rotate(Number.isFinite(rot)?rot:p.bootAngle);
  const r=20*p.open;g.globalAlpha=.75;g.fillStyle=colors[0];g.beginPath();g.ellipse(0,0,r*1.5,r*.88,0,0,TAU);g.fill();
  for(let j=0;j<5;j++){const y=(j-2)*r*.29,len=r*(1.1+j*.18+.27*Math.sin(clock*28+j));g.fillStyle=j===2?colors[2]:colors[1];g.beginPath();g.moveTo(r*.48,y);g.quadraticCurveTo(-r*.3,y-r*.37,-len,y+Math.sin(j*3+clock*15)*r*.36);g.quadraticCurveTo(-r*.4,y+r*.45,r*.48,y);g.fill()}
  // Short hot sparks continue backward from the actual heel.
  for(let j=0;j<4;j++){const q=(clock*5+j*.24)%1;g.globalAlpha=(1-q)*p.open*.85;g.fillStyle=j%2?colors[2]:colors[1];g.beginPath();g.ellipse(-r*(.7+q*2.2),Math.sin(j*2.4+clock*15)*r*(.38+q*.7),2.5+q*3,1.4+q*.7,0,0,TAU);g.fill()}
  g.restore();
 }
 function paint(g,img,vector,player,t,clock,powered,electric,size=1.88*108){
  if(!img||vector||img.width<400||img.height<200)return false;
  const p=pose(t),colors=powered?['#22b84d','#98ff50','#f0ffbd']:electric?['#1d88ff','#74e9ff','#ffffff']:['#ff4b14','#ffb82b','#fff0b1'];
  const sw=img.width/4,sh=img.height/2;
  g.save();g.translate(player.x,player.y-2);g.scale((player.face||1)*size/444,size/444);
  trail(g,p,colors,false);
  g.save();g.translate(...p.center);g.transform(...p.matrix,0,0);
  // Intact original high-kick silhouette. Draw precisely one hero sprite;
  // neither foot is independently cropped, stretched, rotated, or mirrored.
  g.drawImage(img,(p.cell%4)*sw,Math.floor(p.cell/4)*sh,sw,sh,-p.anchor[0],-p.anchor[1],444,444);
  g.restore();
  trail(g,p,colors,true);flame(g,p,colors,clock);
  g.restore();return true;
 }
 function landing(g,x,y,t,power,electric){const u=1-clamp(t/.18,0,1);g.save();g.strokeStyle=power?'#b8ff70':electric?'#93edff':'#ffce7c';g.globalAlpha=.58*(1-u);g.lineWidth=2.2;g.beginPath();g.ellipse(x,y-2,23+u*52,5+u*8,0,0,TAU);g.stroke();g.restore()}
 return Object.freeze({pose,paint,landing});
})();
