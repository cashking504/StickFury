/* Distinct original high-definition monsters. No enemy movement/timing/damage
 * writes. The mouthWorld function supplies the visual emission point only. */
window.SF_SPECIES=(()=>{
 const meta={"wing":{"w":1536,"h":2492,"frames":{"walk":[[2,2,310,325,0.0,0.0,1.0,0.984848],[314,2,311,321,-0.003226,0.012121,1.003226,0.972727],[627,2,313,326,-0.006452,0.012121,1.009677,0.987879],[942,2,311,328,-0.003226,0.006061,1.003226,0.993939],[2,332,310,331,0.0,0.0,1.0,1.00303],[314,332,309,333,0.0,-0.006061,0.996774,1.009091],[625,332,309,334,0.0,-0.012121,0.996774,1.012121],[936,332,309,327,0.0,-0.009091,0.996774,0.990909]],"idle":[[2,668,347,369,0.0,0.0,1.0,0.997297],[351,668,349,367,-0.002882,0.005405,1.005764,0.991892],[702,668,349,370,-0.002882,0.002703,1.005764,1.0],[1053,668,346,372,0.0,-0.002703,0.997118,1.005405],[2,1042,345,370,0.0,-0.002703,0.994236,1.0]],"wind":[[349,1042,310,329,0.0,0.00303,1.0,0.99697],[661,1042,311,325,-0.003226,0.012121,1.003226,0.984848],[974,1042,309,323,-0.009677,0.018182,0.996774,0.978788]],"recoil":[[2,1414,309,329,0.0,0.0,0.996774,0.99697],[313,1414,299,331,0.0,-0.015152,0.964516,1.00303],[614,1414,298,332,0.0,-0.015152,0.96129,1.006061]],"fall":[[914,1414,310,328,0.0,0.00303,1.0,0.993939],[2,1748,311,318,-0.003226,0.012121,1.003226,0.963636],[315,1748,310,308,-0.009677,0.024242,1.0,0.933333],[627,1748,310,301,-0.012903,0.030303,1.0,0.912121]],"strike":[[939,1748,541,370,0.0,0.0,1.0,1.0],[2,2120,540,370,0.0,0.0,0.998152,1.0],[544,2120,535,370,0.0,0.002703,0.988909,1.0]]}},"claw":{"w":1536,"h":2491,"frames":{"walk":[[2,2,299,322,0.0,0.0,1.0,0.975758],[303,2,297,323,0.010033,0.00303,0.993311,0.978788],[602,2,296,330,0.013378,0.0,0.989967,1.0],[900,2,297,331,0.010033,-0.00303,0.993311,1.00303],[1199,2,299,330,0.0,0.0,1.0,1.0],[2,335,299,329,-0.006689,0.00303,1.0,0.99697],[303,335,302,330,-0.010033,0.0,1.010033,1.0],[607,335,299,324,-0.006689,-0.00303,1.0,0.981818]],"idle":[[908,335,335,370,0.0,0.0,1.0,1.0],[2,707,336,371,0.0,-0.002703,1.002985,1.002703],[340,707,336,371,0.0,-0.002703,1.002985,1.002703],[678,707,333,369,0.0,0.002703,0.99403,0.997297],[1013,707,333,368,0.0,0.005405,0.99403,0.994595]],"wind":[[2,1080,299,330,0.0,0.0,1.0,1.0],[303,1080,299,329,0.0,0.00303,1.0,0.99697],[604,1080,296,328,0.0,0.006061,0.989967,0.993939]],"recoil":[[902,1080,298,330,0.0,0.0,0.996656,1.0],[1202,1080,290,333,0.0,-0.012121,0.9699,1.009091],[2,1415,289,332,0.0,-0.009091,0.966555,1.006061]],"fall":[[293,1415,298,328,0.003344,0.00303,0.996656,0.993939],[593,1415,296,320,0.010033,0.009091,0.989967,0.969697],[891,1415,292,312,0.016722,0.015152,0.976589,0.945455],[1185,1415,288,307,0.023411,0.015152,0.963211,0.930303]],"strike":[[2,1749,720,370,0.0,0.0,1.0,1.0],[724,1749,719,369,0.0,0.002703,0.998611,0.997297],[2,2121,712,368,0.0,0.005405,0.988889,0.994595]]}}},imgs={};
 for(const kind of ['wing','claw']){const im=new Image();im.decoding='async';im.src='species-'+kind+'-v1.webp';imgs[kind]=im;if(im.decode)im.decode().catch(()=>{})}
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),kind=e=>e.kind==='gun'?'wing':'claw';
 const ready=k=>!!(imgs[k]&&imgs[k].complete&&imgs[k].naturalWidth);
 function geometry(e,mode){
  const k=kind(e),strike=mode==='strike',base=e.kind==='runner'?202:e.kind==='gun'?222:210;
  const h=strike&&k==='claw'?base*.86:base,w=h*(strike?(k==='wing'?1.46:1.89):(k==='wing'?.94:.91)),root=strike?(k==='wing'?.72:.65):(k==='wing'?.55:.50);
  return {k,h,w,x:-w*root,y:-h};
 }
 function attackPose(m,a){
  const claw=m.k==='claw',wind=a.wind>0,release=a.release>0;
  if(!wind&&!release)return null;
  const u=wind?1-a.wind:1-a.release;
  const load=wind?Math.sin(u*Math.PI*.67):0,hit=release?Math.pow(a.release,.7):0,
   sweep=release?Math.sin(Math.min(1,u*1.6)*Math.PI):0;
  // Foot stays at the original root. Head/shoulders and chest travel
  // independently, then settle. The strike drawing contains open jaws
  // and extended claws; distortion is strongest only during action.
  return {xs:[-m.h*(claw?.26:.18)*load+m.h*(claw?.13:.075)*hit,
              -m.h*.15*load+m.h*(claw?.09:.055)*hit,
              -m.h*.055*load+m.h*.025*hit,0],
          ys:[-m.h*(1-.16*load+.035*hit-.04*sweep),
              -m.h*(.55-.105*load+.025*hit-(claw?.105:.025)*sweep),
              -m.h*(.24-.035*load+.015*hit),0],
          sx:1-.065*load+(claw?.105:.045)*hit};
 }
 const stops=[0,.45,.76,1];
 function mapPoint(m,pose,x,y){
  if(!pose)return [x,y];
  const t=clamp((y-m.y)/m.h,0,1),i=t<stops[1]?0:t<stops[2]?1:2,
   f=(t-stops[i])/(stops[i+1]-stops[i]);
  return [x*pose.sx+pose.xs[i]+(pose.xs[i+1]-pose.xs[i])*f,pose.ys[i]+(pose.ys[i+1]-pose.ys[i])*f];
 }
 function mouthWorld(e){
  const a={wind:0,release:1},m=geometry(e,'strike'),q=mapPoint(m,attackPose(m,a),m.x+m.w*.942,m.y+m.h*.405);
  return [e.x+(e.face||1)*q[0],e.y-1+q[1]];
 }
 function drawPose(g,im,r,m,pose,jaw){
  const x=m.x+r[4]*m.w,w=r[6]*m.w,h=r[7]*m.h,y=m.grounded?-h:m.y+r[5]*m.h;
  if(!pose){SF_JAW.paint(g,im,r,x,y,w,h,jaw);return}
  for(let i=0;i<3;i++){
   const a=stops[i],b=stops[i+1],srcY=y+h*a,srcH=h*(b-a),dy=pose.ys[i+1]-pose.ys[i],
    shear=(pose.xs[i+1]-pose.xs[i])/srcH,scale=dy/srcH;
   g.save();g.transform(pose.sx,0,shear,scale,pose.xs[i]-shear*srcY,pose.ys[i]-scale*srcY);
   SF_JAW.paint(g,im,r,x,y,w,h,jaw,a,b);g.restore();
  }
 }
 function state(e,a,clock){
  const fall=!!(e.airHit||e.down>0),recoil=!fall&&e.stun>0,walk=!!(e.walking||e.moveState==='dodge'),mode=fall?'fall':recoil?'recoil':a.wind>0?'wind':a.release>0?'strike':walk?'walk':'idle';
  const f=mode==='fall'?(e.down>0?(e.hp>0&&e.down<.28?clamp(e.down/.28,0,.999):.97):clamp((e.flopAge||0)/.50,0,.999)):mode==='recoil'?(e.flash>0?clamp((1-e.flash/.14)*.66,0,.66):clamp(.66+(1-clamp(e.stun/.27,0,1))*.34,0,.999)):mode==='wind'?clamp(1-a.wind,0,.999):mode==='strike'?clamp(1-a.release,0,.999):mode==='walk'?((e.walk||0)/(Math.PI*2)%1+1)%1:((clock*.35+e.x*.003)%1+1)%1;
  return {mode,f,fall,recoil};
 }
 function scratch(g,m,a,pose){
  const [x,y]=mapPoint(m,pose,m.x+m.w*.89,m.y+m.h*.40),f=Math.pow(a.release,.9),sweep=(1-a.release)*34;
  g.save();g.globalCompositeOperation='lighter';g.lineCap='round';
  // Three curved blade scratches travel along actual ivory claw tips, not
  // a circular effect detached from the hand. Visual swipes only.
  for(let i=0;i<3;i++){
   const dx=i*7,dy=i*10;g.globalAlpha=f*.54;g.strokeStyle='#ff602a';g.lineWidth=4.5;g.beginPath();g.moveTo(x-42+dx,y-37+dy-sweep*.6);g.quadraticCurveTo(x+23+dx,y-10+dy,x-5+dx,y+43+dy+sweep*.35);g.stroke();
   g.globalAlpha=f*.88;g.strokeStyle='#fff2c7';g.lineWidth=1.7;g.beginPath();g.moveTo(x-42+dx,y-37+dy-sweep*.6);g.quadraticCurveTo(x+23+dx,y-10+dy,x-5+dx,y+43+dy+sweep*.35);g.stroke();
  }g.restore();
 }
 function charge(g,m,a,pose){
  const strike=a.release>0,[x,y]=mapPoint(m,pose,m.x+m.w*(strike?.942:.955),m.y+m.h*(strike?.405:.35)),f=strike?a.release:1-a.wind;
  if(f<=0)return;
  g.save();g.globalCompositeOperation='lighter';const r=8+8*f;const glow=g.createRadialGradient(x,y,1,x,y,r);glow.addColorStop(0,'#e6ffadcc');glow.addColorStop(.35,'#6bf83599');glow.addColorStop(1,'#3dd61000');g.fillStyle=glow;g.globalAlpha=.60*f;g.fillRect(x-r,y-r,2*r,2*r);
  if(strike){g.globalAlpha=.9*f;g.fillStyle='#b6ff47';g.beginPath();g.ellipse(x+4,y,6*f,3.5*f,0,0,Math.PI*2);g.fill();for(let i=0;i<3;i++){g.globalAlpha=f*(.7-i*.12);g.fillStyle='#5ae125';g.beginPath();g.arc(x+10+i*6,y+(i-1)*4,2.3-i*.4,0,Math.PI*2);g.fill()}}
  g.restore()
 }
 function draw(g,e,clock,ground,a){
  const s=state(e,a,clock),m=geometry(e,s.mode),im=imgs[m.k],pose=s.mode==='wind'||s.mode==='strike'?attackPose(m,a):null;if(!ready(m.k))return false;
  m.grounded=s.mode==='walk'||s.mode==='idle';const seq=meta[m.k].frames[s.mode],r=seq[Math.min(seq.length-1,Math.max(0,Math.floor(s.f*seq.length)))],dir=e.hitDir||1,face=e.face||1;
  g.save();g.translate(e.x,e.y-1);
  if(s.fall){
   const down=e.down>0&&e.y>=ground-2,age=e.flopAge||0,ease=x=>x*x*(3-2*x),angle=down?(e.hp>0&&e.down<.28?dir*1.44*ease(clamp(e.down/.28,0,1)):dir*(.57+.87*ease(clamp(age/.22,0,1)))):clamp((e.angle||0)*.42,-.67,.67);
   const cx=m.x+m.w*.50,cy=-m.h*.5,extent=Math.abs(Math.cos(angle))*m.h*.50+Math.abs(Math.sin(angle))*m.w*.50;
   g.translate(0,-extent);g.rotate(angle);g.translate(-cx*face,-cy);
  }else if(s.mode==='walk'){
   // Running lean and breathing are sheared above the feet, not whole-sprite rotation.
   const f=s.f*Math.PI*2,pace=clamp(Math.abs(e.mv||0)/220,0,1);
   g.transform(1,0,-clamp((e.mv||0)/3400,-.065,.065)-Math.sin(f)*.012,1,0,0);
   m.w*=1+.018*Math.cos(f*2)*pace;m.x=-m.w*(m.k==='wing'?.55:.50);
  }
  else if(s.recoil){g.rotate(dir*.027*clamp((e.flash||0)/.14,0,1))}
  g.scale(face,1);const jaw=SF_JAW.profile(m.k,s.mode,SF_JAW.openness(e,a,clock,s.mode));drawPose(g,im,r,m,pose,jaw);
  if(!s.fall&&!s.recoil){if(m.k==='claw'&&a.release>0)scratch(g,m,a,pose);if(m.k==='wing'&&!a.close&&(a.wind>0||a.release>0))charge(g,m,a,pose)}
  g.restore();return true;
 }
 function acid(g,b,clock){
  const d=Math.sign(b.vx)||1,x=b.x,y=b.y,t=(clock*19+x*.013),wobble=Math.sin(t);
  g.save();g.translate(x,y);g.scale(d,1);
  const grad=g.createLinearGradient(-38,0,8,0);grad.addColorStop(0,'#7bff0d00');grad.addColorStop(.5,'#39cf25aa');grad.addColorStop(1,'#ceff70');
  g.fillStyle=grad;g.beginPath();g.moveTo(-39,-3);g.quadraticCurveTo(-12,-8,4,-5);g.quadraticCurveTo(12,0,4,6);g.quadraticCurveTo(-12,8,-39,3);g.closePath();g.fill();
  g.fillStyle='#175d10';g.beginPath();g.ellipse(0,0,9,6.3,.16,0,Math.PI*2);g.fill();g.fillStyle='#72f82e';g.beginPath();g.ellipse(1,-1,7,4.3,.12,0,Math.PI*2);g.fill();g.fillStyle='#e0ffad';g.beginPath();g.ellipse(3,-2,3.1,1.8,0,0,Math.PI*2);g.fill();
  for(let i=0;i<3;i++){g.globalAlpha=.72-i*.17;g.fillStyle='#8fff3c';g.beginPath();g.ellipse(-12-i*8,(i-1)*4+wobble*2,2.4-i*.4,1.6,0,0,Math.PI*2);g.fill()}g.restore();
 }
 return Object.freeze({kind,ready,geometry,mouthWorld,state,attackPose,mapPoint,draw,acid});
})();
