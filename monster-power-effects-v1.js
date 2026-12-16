/* Telegraphs and effects drawn from Claude's authoritative hazards and power state.
   Visual only: never changes game state, hit tests, damage, timer or RNG. */
window.SF_MONSTER_POWER_FX=(()=>{
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const color={lunge:'#ff547c',acid:'#9ef44b',frost:'#70d7ff',void:'#c271ff',lava:'#ff6b30',shock:'#ffad55'};
 function hazards(g,items,F,clock){
  for(const h of items){if(h.t<=0)continue;const kind=h.kind,k=h.of||kind,col=color[k]||'#ffaf61',r=Math.max(1,h.r),fade=Math.min(1,h.t/.38);
   g.save();g.translate(h.x,F);g.globalAlpha=fade;
   if(kind==='tell'){
    const pulse=.7+.3*Math.sin(clock*26);g.fillStyle=col+'42';g.fillRect(-r,-8,2*r,12);g.strokeStyle=col;g.lineWidth=2.3;g.globalAlpha=fade*pulse;g.setLineDash([10,5]);g.strokeRect(-r,-8,2*r,12);g.setLineDash([]);
    for(const s of [-1,1]){g.beginPath();g.moveTo(s*r,-15);g.lineTo(s*r,3);g.lineTo(s*(r-7),3);g.stroke()}
    if(r>48){g.font='900 12px system-ui';g.textAlign='center';g.fillStyle='#fff5d7';g.fillText(({acid:'ACID',lava:'LAVA',shock:'SHOCK',frost:'FROST',void:'BLINK',lunge:'CHARGE'})[k]||'DANGER',0,-15)}
   }else if(kind==='acid'||kind==='lava'){
    const grad=g.createRadialGradient(0,0,2,0,0,r);grad.addColorStop(0,col+'e8');grad.addColorStop(.6,col+'a8');grad.addColorStop(1,col+'32');g.fillStyle=grad;g.beginPath();g.ellipse(0,0,r,11,0,0,Math.PI*2);g.fill();g.strokeStyle=col;g.lineWidth=2;g.stroke();
    g.globalCompositeOperation='screen';g.globalAlpha=fade*.65;
    for(let i=0;i<7;i++){const q=((i*.137+clock*.85)%1),x=Math.sin(i*4.54)*r*.81,y=-q*(kind==='acid'?22:32),sz=1.5+q*3;g.fillStyle=i%2?'#fff0bd':col;g.beginPath();g.arc(x,y,sz,0,Math.PI*2);g.fill()}
    if(kind==='lava'){g.strokeStyle='#ffdf87';g.lineWidth=1.5;for(let i=0;i<5;i++){const x=Math.sin(i*2.5)*r*.7;g.beginPath();g.moveTo(x-9,-3);g.lineTo(x,0);g.lineTo(x+5,-6);g.lineTo(x+11,3);g.stroke()}}
   }else if(kind==='shock'){
    g.fillStyle='#ff9c48b0';g.fillRect(-r,-4,2*r,7);g.lineWidth=3;g.strokeStyle='#ffda94';g.beginPath();g.moveTo(-r,0);g.lineTo(-r*.55,-12);g.lineTo(-r*.22,-5);g.lineTo(r*.12,-25);g.lineTo(r*.55,-10);g.lineTo(r,0);g.stroke();
    g.globalCompositeOperation='screen';g.globalAlpha=fade*.8;g.fillStyle='#fff7ba';for(let i=0;i<5;i++){const x=Math.sin(i*3.6)*r*.9,y=-((clock*110+i*7)%25);g.fillRect(x,y,2,3)}
   }
   g.restore();
  }
 }
 function boss(g,e,ground,clock,height){
  if(!e.boss||!e.power||e.stun>0||e.down>0||e.airHit)return;
  const k=e.power,col=color[k]||'#ff7845',wind=Math.max(0,e.powerT||0),active=Math.max(0,e.powerA||0);
  if(wind<=0&&active<=0)return;
  g.save();g.translate(e.x,e.y);g.scale(e.face||1,1);g.globalCompositeOperation='screen';
  if(wind>0){const span={lunge:.55,acid:.6,frost:.7,void:.45,lava:.6,shock:.7}[k]||.6,p=1-clamp(wind/span,0,1),r=height*(.12+.1*p),x=height*.24,y=-height*.60;
   const halo=g.createRadialGradient(x,y,1,x,y,r);halo.addColorStop(0,col+'85');halo.addColorStop(1,col+'00');g.fillStyle=halo;g.fillRect(x-r,y-r,2*r,2*r);
   g.strokeStyle=col;g.globalAlpha=.4+.35*p;g.lineWidth=2.5;g.beginPath();g.arc(x,y,r*(.7+.3*p),0,Math.PI*2*p);g.stroke();
  }else if(k==='frost'){const fade=clamp(active/.3,0,1);g.fillStyle='#bcf0ff';g.globalAlpha=.58*fade;g.beginPath();g.moveTo(40,-74);g.lineTo(250,-99);g.lineTo(250,-4);g.closePath();g.fill();g.strokeStyle='#eafaff';g.lineWidth=2;
   for(let i=0;i<9;i++){const x=50+i*21,y=-20-(i%4)*21;g.beginPath();g.moveTo(x,y);g.lineTo(x+17,y-12);g.stroke()}
  }else if(k==='void'){g.globalAlpha=clamp(active/.32,0,1)*.55;g.strokeStyle=col;g.lineWidth=3;for(let i=0;i<3;i++){g.beginPath();g.ellipse(0,-height*.46,height*(.18+i*.11),height*(.24+i*.06),.2+i*.25,0,Math.PI*2);g.stroke()}}
  else if(k==='lunge'){g.globalAlpha=.36*clamp(active/.38,0,1);g.strokeStyle=col;g.lineCap='round';g.lineWidth=3;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-height*.52,-height*(.18+i*.16));g.lineTo(-height*.95,-height*(.16+i*.16));g.stroke()}}
  g.restore();
 }
 return Object.freeze({hazards,boss});
})();
