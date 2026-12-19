/* Original generated animation atlas: distinct silhouettes.
   Reads existing movement, wind, release and impact signals only. */
window.SF_ELITES=(()=>{
 const frames={"titan":[{"src":[41,138,317,258],"root":161,"ground":258},{"src":[430,144,339,252],"root":163,"ground":252},{"src":[850,157,300,239],"root":143,"ground":239},{"src":[1206,150,388,246],"root":149,"ground":246}],"scorpion":[{"src":[38,558,324,238],"root":147,"ground":238},{"src":[436,559,328,237],"root":149,"ground":237},{"src":[841,560,317,236],"root":156,"ground":236},{"src":[1204,539,391,257],"root":177,"ground":257}],"watcher":[{"src":[81,834,237,362],"root":119,"ground":362},{"src":[453,881,294,315],"root":178,"ground":315},{"src":[862,913,275,283],"root":141,"ground":283},{"src":[1204,892,391,304],"root":128,"ground":304,"mouth":[178,135]}]},im=new Image();im.decoding='async';im.src='invasion-elite-v2.webp';if(im.decode)im.decode().catch(()=>{});
 const defs={titan:{height:219,color:'#ffbe61',label:'STONE TITAN',width:.90},scorpion:{height:171,color:'#ff9c55',label:'IRON SCORPION',width:.84},watcher:{height:222,color:'#a7a5ff',label:'VOID WATCHER',width:1}};
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),tau=Math.PI*2;
 function frame(e,clock,a){
  const v=e.visualVariant;if(!defs[v])return null;
  const fall=!!(e.airHit||e.down>0||e.hp<=0),recoil=!fall&&e.stun>0,wind=!fall&&!recoil&&a.wind>0,attack=!fall&&!recoil&&!wind&&(a.release>0||(e.eAtk==='lunge'&&e.eA>0)),walk=!fall&&!recoil&&!wind&&!attack&&(e.walking||e.moveState==='dodge');
  const phase=((e.walk||0)%tau+tau)%tau,idx=attack?3:walk?[0,1,0,2][Math.floor(phase/(tau/4))]:0;
  let f=frames[v][idx],scale=defs[v].height/frames[v][0].ground,sy=scale,sx=scale*defs[v].width,root=f.root;
  // Keep the stone fist and scorpion pincers inside their existing reach bands.
  if(attack&&v==='titan')sx=Math.min(sx,.59);
  if(attack&&v==='scorpion'){sx=Math.min(sx,.51);sy*=.86;}
  if(attack&&v==='titan'&&e.eAtk==='rec'){sy*=.83;}
  let y=-f.ground*sy,offset=0,lean=0;
  // Watcher walks on the same floor as all other creatures, without visual hover.
  if(wind){const l=1-a.wind;lean=-(v==='scorpion'?.035:.065)*l;sx*=1-.045*l;sy*=1-.055*l;y=-f.ground*sy;offset=0}
  if(walk){
    // Feet stay rooted; continuous torso sway and compression between the
    // original distinct contact/stride drawings reduces pose snapping.
    const pace=clamp(Math.abs(e.mv||0)/220,0,1);
    sy*=1-.024*pace*(1-Math.cos(phase*2))/2;y=-f.ground*sy;
    lean=(v==='scorpion'?.020:.038)*Math.sin(phase)+.034*pace*Math.sign((e.mv||0)*(e.face||1));
  }
  if(!walk&&!wind&&!attack&&!fall&&!recoil){sy*=1+.014*Math.sin(clock*3+(e.x||0)*.007);y=-f.ground*sy}
  if(recoil)lean=-(e.hitDir||1)*(e.face||1)*.10*clamp((e.flash||0)/.14,0,1);
  if(attack&&v==='titan'&&e.eAtk==='rec')lean=.12;
  if(attack&&v==='watcher'&&f.mouth&&window.SF_SPECIES?.mouthWorld){
   // Anchor the open mouth to the unchanged acid origin; no detached painted projectile.
   const m=SF_SPECIES.mouthWorld(e),tx=(m[0]-e.x)*(e.face||1),ty=m[1]-e.y;
   const hh=f.ground-f.mouth[1];sy=clamp(-ty/Math.max(1,hh),.5,1.15);
   y=-f.ground*sy;root=f.mouth[0]-tx/sx;offset=0;lean=0;
  }
  return {v,f,idx,fall,recoil,wind,attack,walk,phase,root,sx,sy,y,offset,lean};
 }
 function draw(g,e,clock,ground,a){
  if(!im.complete||!im.naturalWidth)return false;const f=frame(e,clock,a);if(!f)return false;
  const d=defs[f.v],dir=e.face||1,b=f.f.src,h=f.f.ground*f.sy;
  g.save();g.translate(e.x,e.y+f.offset);
  if(f.fall){
   const age=e.flopAge||0,down=e.down>0&&e.y>=ground-2,sign=e.hitDir||1;
   const angle=down?sign*1.42*clamp((age+.12)/.26,0,1):clamp((e.angle||0)*.42,-.65,.65);
   const w=b[2]*f.sx,cx=-f.root*f.sx+w*.5,extent=Math.abs(Math.cos(angle))*h*.5+Math.abs(Math.sin(angle))*w*.5;g.translate(0,-extent);g.rotate(angle);g.translate(-cx*dir,h*.5);
  }else g.transform(1,0,-f.lean*dir,1,0,0);
  g.scale(dir,1);
  g.drawImage(im,b[0],b[1],b[2],b[3],-f.root*f.sx,f.y,b[2]*f.sx,b[3]*f.sy);
  if(f.wind){
   // Real windup signal — no false spark on hero.
   const c=1-a.wind,x=f.v==='watcher'?46:f.v==='scorpion'?58:30,y=-h*(f.v==='scorpion'?.36:.58);
   g.globalCompositeOperation='lighter';g.globalAlpha=.18+.30*c;g.fillStyle=d.color;g.beginPath();g.ellipse(x,y,4+4*c,3+3*c,0,0,tau);g.fill()
  }
  if(f.attack&&f.v==='scorpion'){
   g.globalCompositeOperation='lighter';g.strokeStyle='#ffe2b1';g.lineWidth=2;g.lineCap='round';g.globalAlpha=.48*Math.max(a.release||0,e.eA>0?.85:0);
   for(let i=0;i<2;i++){g.beginPath();g.ellipse(60,-h*.32+i*12,31,13,-.28,-.9,1.3);g.stroke()}
  }
  g.restore();return true;
 }
 return Object.freeze({draw,frame,defs,ready:()=>!!(im.complete&&im.naturalWidth)});
})();
