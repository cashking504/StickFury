/* Foot-rooted sprite animation: deform only the painted snout/lower jaw.
   No enemy pose/time/attack writes. Crop and restore a tiny mouth region
   instead of drawing a replacement face or altering the source artwork. */
window.SF_JAW=(()=>{
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 // x0,x1, top, upper teeth, lower teeth, lower jaw, bottom; measured
 // on the original cropped, right-facing sprite cells.
 const species={
  wing:{idle:[.81,1,.295,.329,.357,.416,.459],strike:[.825,1,.304,.365,.482,.554,.59]},
  claw:{idle:[.80,1,.205,.252,.289,.353,.397],strike:[.56,.695,.208,.277,.350,.409,.45]}
 };
 const other={
  1:{idle:[.72,.865,.285,.335,.376,.418,.46],strike:[.60,.715,.295,.34,.385,.43,.48]},
  3:{idle:[.79,.91,.325,.372,.405,.437,.48],strike:[.63,.755,.275,.32,.36,.397,.44]},
  4:{idle:[.79,.895,.32,.364,.406,.44,.48],strike:[.735,.819,.32,.366,.396,.43,.47]},
  5:{idle:[.75,.855,.305,.352,.398,.44,.48],strike:[.62,.72,.33,.369,.411,.45,.5]},
  6:{idle:[.80,.91,.267,.315,.354,.398,.45],strike:[.69,.79,.275,.322,.365,.412,.46]},
  7:{idle:[.74,.83,.252,.294,.327,.37,.41],strike:[.64,.76,.26,.306,.35,.395,.44]},
  8:{idle:[.82,.93,.285,.326,.367,.413,.46],strike:[.755,.86,.275,.321,.364,.40,.45]}
 };
 function openness(e,a,clock,mode){
  if(mode==='fall'||mode==='recoil')return .30;
  if(a.release>0){return smooth(Math.min(1,a.release*1.7))}
  if(a.wind>0)return smooth(1-a.wind);
  // Closed rest with occasional distinct quiet inhalation / pant motion.
  const z=((clock*.40+(e.x||0)*.0008)%1+1)%1;
  return z<.28?Math.pow(Math.sin(z/.28*Math.PI),2)*.65:0;
 }
 function profile(k,mode,openness){
  const m=(species[k]||other[k]);if(!m||mode==='fall'||mode==='recoil')return null;
  const strike=mode==='strike',r=strike?m.strike:m.idle;
  // The actual attack sprite already has an open lower jaw: at release
  // expose the original image exactly, then visibly close in recovery.
  const range=r[4]-r[3],delta=strike?-(1-openness)*range*.87:range*(-.69+openness*1.85);
  return {r,delta};
 }
 function paint(g,im,f,x,y,w,h,jaw,from=0,to=1){
  const sy=f[1]+f[3]*from,sh=f[3]*(to-from),yy=y+h*from,hh=h*(to-from);
  const simple=()=>g.drawImage(im,f[0],sy,f[2],sh,x,yy,w,hh);
  if(!jaw||Math.abs(jaw.delta)<.001||to<=jaw.r[2]||from>=jaw.r[6]){simple();return}
  const [l,r,top,upper,lower,chin,bottom]=jaw.r,d=jaw.delta,px=x+l*w,pw=(r-l)*w,py=y+top*h,ph=(bottom-top)*h;
  // Preserve every pixel outside the small mouth opening.
  g.save();g.beginPath();g.rect(x-.1,yy-.1,w+.2,hh+.2);g.rect(px,py,pw,ph);g.clip('evenodd');simple();g.restore();
  g.save();g.beginPath();g.rect(x,yy,w,hh);g.clip();
  // Top/teeth are fixed. The cavity compresses; lower teeth and jaw
  // travel together, then blend into the neck/chin seam.
  const src=[top,upper,lower,chin,bottom],dst=[top,upper,lower+d,chin+d,bottom];
  for(let i=0;i<4;i++){
   const a=src[i],b=src[i+1],aa=dst[i],bb=dst[i+1];
   if(bb<=aa||bb<=from||aa>=to)continue;
   if(i===1&&d>0){
    // Open a dark cavity rather than stretching the teeth vertically.
    // The original upper teeth stay fixed and the lower tooth row
    // translates with the jaw, preserving their painted shape.
    g.fillStyle='#160f15';g.beginPath();g.moveTo(px, y+upper*h);g.lineTo(px+pw*.96,y+(lower-.004)*h);g.lineTo(px+pw*.93,y+(lower+d+.003)*h);g.lineTo(px+pw*.35,y+(lower+d*.42)*h);g.closePath();g.fill();
    g.drawImage(im,f[0]+l*f[2],f[1]+a*f[3],(r-l)*f[2],(b-a)*f[3],px,y+aa*h,pw,(b-a)*h);
   }else g.drawImage(im,f[0]+l*f[2],f[1]+a*f[3],(r-l)*f[2],(b-a)*f[3],px,y+aa*h,pw,(bb-aa)*h);
  }
  g.restore();
 }
 return Object.freeze({openness,profile,paint});
})();
