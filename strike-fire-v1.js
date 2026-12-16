/* Visual-only flames attached to the approved hero rig. No combat writes. */
window.SF_STRIKE_FIRE=(()=>{
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const mix=(a,b,t)=>a+(b-a)*t;
 const K=new Set(['punch','cross','flurry','uppercut','kick','launcher']);
 const palette=power=>power?['#2ecb1d','#a4ff38','#f4ffd1']:['#f7470b','#ffb323','#fff3b8'];
 function paint(g,{progress:t,kind,facing,power,clock,pointAt,pivot,spin}){
  if(!spin&&!K.has(kind))return;
  const k=kind==='kick'||kind==='launcher'||spin,lim=clamp((t-.08)/.86,0,1),level=Math.sin(Math.PI*lim);
  if(level<.04)return;
  const [red,gold,white]=palette(power),radius=(k?14:10)*(power?1.35:1);
  g.save();g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';
  if(spin){
   const [x,y]=pivot,a=t*Math.PI*2;
   for(let i=0;i<3;i++){g.globalAlpha=level*(.23+i*.2);g.strokeStyle=[red,gold,white][i];g.lineWidth=[20,9,2.6][i];g.beginPath();g.ellipse(x,y-56,96,35,0,a-.15,a+Math.PI*1.28);g.stroke()}
   g.restore();return;
  }
  const now=pointAt(t),prev=pointAt(Math.max(0,t-.07)),older=pointAt(Math.max(0,t-.15));
  now.forEach((pt,i)=>{
   if(!prev[i]||!older[i])return;
   const a=prev[i],b=older[i],vx=pt[0]-a[0],vy=pt[1]-a[1],speed=Math.hypot(vx,vy),ang=speed>1.2?Math.atan2(vy,vx):facing===1?0:Math.PI;
   for(let j=0;j<3;j++){g.globalAlpha=level*[.24,.50,.83][j];g.strokeStyle=[red,gold,white][j];g.lineWidth=radius*[2.1,.91,.24][j];g.beginPath();g.moveTo(b[0],b[1]);g.quadraticCurveTo(a[0],a[1],pt[0],pt[1]);g.stroke()}
   g.save();g.translate(pt[0],pt[1]);g.rotate(ang);
   const glow=g.createRadialGradient(0,0,1,0,0,radius*2.5);glow.addColorStop(0,white);glow.addColorStop(.24,gold);glow.addColorStop(.55,red+'99');glow.addColorStop(1,red+'00');g.globalAlpha=.8*level;g.fillStyle=glow;g.fillRect(-radius*2.5,-radius*2.5,radius*5,radius*5);
   for(let n=0;n<6;n++){
    const wobble=Math.sin(clock*39+n*3.43),length=radius*(1.2+n*.38+speed*.025),yy=(n-2.5)*radius*.25,spread=radius*(.40+.10*wobble);
    g.globalAlpha=level*(.52+.30*(n%2));g.fillStyle=n===2||n===3?gold:red;
    g.beginPath();g.moveTo(radius*.6,yy);g.quadraticCurveTo(-length*.25,yy-spread,-length,yy+spread*wobble);g.quadraticCurveTo(-length*.43,yy+spread,radius*.6,yy);g.fill();
   }
   g.globalAlpha=.78*level;g.fillStyle=white;g.beginPath();g.ellipse(-radius*.14,0,radius*.53,radius*.37,0,0,Math.PI*2);g.fill();
   for(let n=0;n<8;n++){const f=(clock*6.5+n*.137)%1,yy=Math.sin(n*13.4+clock*9)*radius*(.5+f*1.8),xx=-radius*(.35+f*(1.3+n*.25));g.globalAlpha=level*(1-f);g.fillStyle=n%3?gold:white;g.beginPath();g.ellipse(xx,yy,mix(2.2,.35,f),mix(1.2,.25,f),0,0,Math.PI*2);g.fill()}
   g.restore();
  });
  g.restore();
 }
 return Object.freeze({paint});
})();
