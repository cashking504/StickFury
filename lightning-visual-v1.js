/* The hero's actual original punch artwork supplies body, arm, visor and
   stance. Only the end of the gauntlet is drawn open for the new cast.
   All effects use the same palm origin as the projectile simulation. */
window.SF_LIGHTNING=(()=>{
 const T=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ROOT=[200,426],PALM=[420,149],SIZE=1.88*108;
 function palm(p,visualScale,low=0){const k=SIZE/444*visualScale,sy=p.y>=360-1?1-.22*low:1;return [p.x+p.face*(PALM[0]-ROOT[0])*k,p.y+(-2*visualScale+(PALM[1]-ROOT[1])*k)*sy]}
 function path(g,points,fill,stroke='#111b28',width=3){g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}}
 function cast(g,img,vector,p,low,clock){
  const k=SIZE/444,sy=p.y>=359?1-.22*low:1;g.save();g.translate(p.x,p.y);g.scale(1,sy);g.translate(0,-2);g.scale(p.face*k,k);g.translate(-ROOT[0],-ROOT[1]);
  if(img&&!vector){
   const sw=img.width/4,sh=img.height/2;
   // Cut at the cuff, preserving the original entire stance, arm, scarf and artwork.
   g.drawImage(img,sw*2,0,sw*400/444,sh,0,0,400,444);
   path(g,[[392,132],[405,128],[413,133],[415,116],[419,108],[425,111],[427,133],[431,114],[436,109],[441,115],[440,139],[446,130],[452,133],[450,155],[446,171],[427,182],[407,178],[394,165]],'#37495e','#0a121e',4);
   path(g,[[402,140],[415,135],[426,143],[440,140],[443,155],[439,166],[425,172],[410,168]],'#637c91','#1b2b3f',2.2);
   path(g,[[406,139],[415,136],[424,144],[416,150],[407,148]],'#b4cad4',null);
   g.strokeStyle='#132238';g.lineWidth=2;for(const [x,y] of [[418,119],[432,120],[443,141]]){g.beginPath();g.moveTo(x,y);g.lineTo(x+1,y+13);g.stroke()}
  }else{
   // Temporary loading/vector fallback with the same palm alignment.
   g.fillStyle='#1d3548';g.fillRect(175,128,90,204);g.fillRect(262,137,145,26);g.fillStyle='#5e91a8';g.fillRect(398,124,34,55);
  }
  orb(g,PALM[0],PALM[1],37,clock,1);g.restore();
 }
 function orb(g,x,y,r,t,alpha=1){
  g.save();g.translate(x,y);g.globalAlpha=alpha;
  const halo=g.createRadialGradient(0,0,r*.12,0,0,r*1.48);halo.addColorStop(0,'#f8ffff');halo.addColorStop(.27,'#b4faff');halo.addColorStop(.56,'#26a6ffbb');halo.addColorStop(1,'#4565ff00');g.fillStyle=halo;g.fillRect(-r*1.5,-r*1.5,r*3,r*3);
  g.strokeStyle='#63d9ff';g.lineWidth=Math.max(1,r*.055);
  for(let j=0;j<3;j++){const a=t*5+j*T/3;g.beginPath();g.ellipse(0,0,r*.83,r*.55,a,0,4.7);g.stroke()}
  g.fillStyle='#fff';g.beginPath();g.arc(0,0,r*.27,0,T);g.fill();g.restore();
 }
 function bolt(g,s,t){
  const dir=Math.sign(s.vx)||1,x=s.x,y=s.y,r=15+Math.sin(t*33)*2;
  g.save();g.translate(x,y);g.scale(dir,1);g.lineCap='round';g.lineJoin='round';
  for(let pass=0;pass<2;pass++){g.strokeStyle=pass?'#e5fcff':'#268dff';g.lineWidth=pass?2.3:7;g.globalAlpha=pass?.95:.45;g.beginPath();g.moveTo(0,0);for(let i=1;i<=7;i++)g.lineTo(-i*10,Math.sin(i*3.2+t*34)*r*(1-i/10));g.stroke()}
  g.globalAlpha=.8;g.strokeStyle='#88ddff';g.lineWidth=1.7;for(let j=0;j<2;j++){const z=j?1:-1;g.beginPath();g.moveTo(-14,z*4);g.lineTo(-27,z*19);g.lineTo(-37,z*13);g.lineTo(-45,z*27);g.stroke()}
  g.restore();orb(g,x,y,r,t);
 }
 function pickup(g,i,t){const y=i.y-20+Math.sin(t*5)*5;orb(g,i.x,y,14+1.6*Math.sin(t*9),t);g.save();g.fillStyle='#c5f7ff';g.textAlign='center';g.font='900 11px system-ui';g.strokeStyle='#081124';g.lineWidth=3;g.strokeText('LIGHTNING',i.x,y-23);g.fillText('LIGHTNING',i.x,y-23);g.restore()}
 function aura(g,p,t,remaining){g.save();g.translate(p.x,p.y);const alpha=Math.min(1,remaining*3);g.globalAlpha=alpha*.76;g.strokeStyle='#71d9ff';g.lineWidth=2;g.beginPath();g.ellipse(0,2,41,9,0,0,T);g.stroke();for(let i=0;i<3;i++){const z=(t*1.4+i/3)%1,x=Math.sin(i*3.7+t*4)*47,y=-z*142;g.globalAlpha=alpha*(1-z)*.68;g.beginPath();g.moveTo(x,y);g.lineTo(x+8,y-8);g.lineTo(x-3,y-14);g.lineTo(x+7,y-24);g.stroke()}g.restore()}
 function impact(g,z,t){const u=1-z.t/.32;g.save();g.translate(z.x,z.y);g.globalAlpha=1-u;g.strokeStyle='#b4f8ff';g.lineWidth=2.5;g.beginPath();g.arc(0,0,10+u*70,0,T);g.stroke();for(let j=0;j<6;j++){const a=j*T/6+t*2,rr=24+u*62;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a+.25)*rr*.45,Math.sin(a+.25)*rr*.45);g.lineTo(Math.cos(a-.13)*rr*.7,Math.sin(a-.13)*rr*.7);g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);g.stroke()}g.restore()}
 return Object.freeze({palm,cast,orb,bolt,pickup,aura,impact});
})();
