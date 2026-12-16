/* Stick Fury: arcade power presentation. Rendering and status only.
   All pickup coordinates, rules, timers, capacity, and damage remain in Claude's SF_POWERUPS. */
window.SF_ARCADE=(()=>{
 const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),colors={
  shield:{label:'SHIELD',color:'#6ddbff',dark:'#163d55',icon:'shield'},
  rapid:{label:'RAPID',color:'#ffd477',dark:'#644419',icon:'rapid'},
  lightning:{label:'LIGHTNING',color:'#9deaff',dark:'#153c7b',icon:'bolt'},
  health:{label:'MED KIT',color:'#ff8195',dark:'#70263a',icon:'cross'},
  energy:{label:'FURY CELL',color:'#aaff76',dark:'#275b29',icon:'bolt'},
  gun:{label:'PISTOL',color:'#ffc27d',dark:'#70401f',icon:'weapon'},
  ammo:{label:'AMMO',color:'#ffc27d',dark:'#70401f',icon:'weapon'},
  rifle:{label:'AK-47',color:'#ffc27d',dark:'#70401f',icon:'weapon'},
  rocket:{label:'ROCKET',color:'#ff9f70',dark:'#733821',icon:'weapon'}
 },meta=k=>colors[k]||colors.energy;
 const overlap=(a,b)=>a.left<b.right+4&&a.right>b.left-4&&a.top<b.bottom+3&&a.bottom>b.top-3;
 // Collision-free display-only plaques; never move the real pickups.
 function layout(items,cam,W,F){
  const out=[],sorted=items.map((item,index)=>({item,index})).filter(({item})=>item.x>=cam-16&&item.x<=cam+W+16&&item.t>0).sort((a,b)=>a.item.x-b.item.x||a.index-b.index);
  for(const {item,index} of sorted){
   const m=meta(item.kind),desired=clamp(item.x,cam+6,cam+W-6);let chosen=null;
   for(const tiny of [false,true]){
    const width=tiny?27:Math.max(70,28+m.label.length*6.1),height=tiny?29:32;
    const leftmost=cam+6+width/2,rightmost=cam+W-6-width/2;
    let bestScore=Infinity;for(let row=0;row<4;row++){
     const y=F-42-row*39,centers=[desired];for(let step=1;step<=Math.ceil(W/45);step++)centers.push(desired+step*45,desired-step*45);
     for(const raw of centers){
      const x=clamp(raw,leftmost,rightmost),box={item,index,m,x,y,w:width,h:height,tiny,left:x-width/2,right:x+width/2,top:y-height/2,bottom:y+height/2};
      const score=Math.abs(x-desired)+row*29;if(score<bestScore&&!out.some(o=>overlap(box,o))){chosen=box;bestScore=score}
     }
    }
    if(chosen)break;
   }
   if(chosen)out.push(chosen);
  }
  return out;
 }
 function rounded(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath()}
 function icon(g,k,x,y,s,clock){
  g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';g.lineCap='round';g.fillStyle='#f1fbff';g.strokeStyle='#f1fbff';g.lineWidth=1.8;
  if(k==='shield'){g.beginPath();g.moveTo(0,-9);g.lineTo(8,-5);g.lineTo(6,3);g.quadraticCurveTo(4,7,0,9);g.quadraticCurveTo(-4,7,-6,3);g.lineTo(-8,-5);g.closePath();g.stroke();g.beginPath();g.moveTo(-3,0);g.lineTo(-.5,2.4);g.lineTo(4,-3);g.stroke()}
  else if(k==='rapid'){for(const a of [-5,1]){g.beginPath();g.moveTo(a-3,-6);g.lineTo(a+3,0);g.lineTo(a-3,6);g.stroke()}}
  else if(k==='bolt'){g.beginPath();g.moveTo(2,-9);g.lineTo(-6,2);g.lineTo(-1,2);g.lineTo(-3,9);g.lineTo(7,-3);g.lineTo(1,-3);g.closePath();g.fill()}
  else if(k==='cross'){g.fillRect(-2.3,-7,4.6,14);g.fillRect(-7,-2.3,14,4.6)}
  else{g.fillRect(-8,-4,15,5);g.fillRect(-6,1,5,6);g.strokeRect(-7,-5,8,6)}
  g.restore()
 }
 function pickups(g,items,cam,W,F,clock,groundOnly=false){
  const plaques=layout(items,cam,W,F);
  for(const b of plaques){
   const {item,m,x,y,w,h,tiny}=b,fade=item.t<2?.55+.45*Math.abs(Math.sin(clock*10)):1,bob=Math.sin(clock*4+b.index)*1.6;
   g.save();g.globalAlpha=fade;g.strokeStyle=m.color;g.lineWidth=1.3;
   // Tether is anchored at the real pickup, even when labels are stacked.
   g.beginPath();g.moveTo(item.x,F-6);g.lineTo(x,y+h/2+bob);g.stroke();
   const glow=g.createRadialGradient(item.x,F-5,0,item.x,F-5,26);glow.addColorStop(0,m.color+'55');glow.addColorStop(1,m.color+'00');g.fillStyle=glow;g.fillRect(item.x-26,F-17,52,26);g.beginPath();g.ellipse(item.x,F-3,17,4,0,0,TAU);g.stroke();
   g.restore();
  }
  if(!groundOnly)paintPlaques(g,plaques,clock);
  return plaques;
 }
 function paintPlaques(g,plaques,clock){
  for(const b of plaques){
   const {item,m,x,y,w,h,tiny}=b,fade=item.t<2?.55+.45*Math.abs(Math.sin(clock*10)):1,bob=Math.sin(clock*4+b.index)*1.6;
   g.save();g.globalAlpha=fade;
   const gy=y+bob,gradient=g.createLinearGradient(0,gy-h/2,0,gy+h/2);gradient.addColorStop(0,m.dark);gradient.addColorStop(1,'#08131e');rounded(g,x-w/2,gy-h/2,w,h,6);g.fillStyle=gradient;g.fill();g.strokeStyle=m.color;g.lineWidth=1.4;g.stroke();
   // Glass highlight and clearly differentiated category icon.
   g.globalAlpha=fade*.7;g.fillStyle=m.color;g.fillRect(x-w/2+6,gy-h/2+3,w-12,1);g.globalAlpha=fade;
   const ix=tiny?x:x-w/2+14;
   if(item.kind==='lightning'&&window.SF_LIGHTNING){SF_LIGHTNING.orb(g,ix,gy,8,clock)}else{
    g.fillStyle=m.color+'28';g.beginPath();g.arc(ix,gy,10.5,0,TAU);g.fill();g.strokeStyle=m.color;g.lineWidth=1;g.stroke();icon(g,m.icon,ix,gy,.82,clock);
   }
   if(!tiny){g.textAlign='left';g.textBaseline='middle';g.font='900 10.5px system-ui';g.fillStyle='#f4faff';g.fillText(m.label,x-w/2+28,gy,w-32)}
   g.restore();
  }
  return plaques;
 }
 // Energy shield renders as a translucent shell, then crisp front facets.
 // As its true capacity falls the facets dim; a hit fractures the rim briefly.
 const memory=new WeakMap();
 function shield(g,p,s,clock,front,scale=.8){
  let prev=memory.get(s);if(!prev){prev={hp:s.shieldHP,flash:-1};memory.set(s,prev)}
  if(!front){if(s.shieldHP<prev.hp)prev.flash=clock+.24;prev.hp=s.shieldHP}
  const f=clamp((prev.flash-clock)/.24,0,1),active=s.shieldT>0&&s.shieldHP>0;
  if(!active&&!f)return;
  const amount=active?clamp(s.shieldHP/45,0,1):0,fade=active?Math.min(1,s.shieldT*3):f;
  const cx=p.x,cy=p.y-94*scale,rx=61*scale,ry=98*scale;
  g.save();g.translate(cx,cy);g.globalAlpha=fade;
  if(!front){
   const shell=g.createRadialGradient(0,0,rx*.2,0,0,ry);shell.addColorStop(0,'#73e9ff00');shell.addColorStop(.72,'#4ccfff12');shell.addColorStop(1,'#59d7ff51');g.fillStyle=shell;g.beginPath();g.ellipse(0,0,rx,ry,0,0,TAU);g.fill();
   g.strokeStyle='#6bd9ff';g.lineWidth=2;g.globalAlpha=fade*(.30+.40*amount);g.stroke();
  }else{
   const a=clock*.78;for(let n=0;n<8;n++){let phase=a+n*TAU/8;g.globalAlpha=fade*(.18+.52*amount+.3*f);g.strokeStyle=n%2?'#8defff':'#e5fcff';g.lineWidth=f>0?2.3:1.5;g.beginPath();g.ellipse(0,0,rx+2,ry+2,0,phase,phase+.41+.18*amount);g.stroke()}
   if(f>0){g.globalAlpha=f*.8;g.strokeStyle='#a5edff';g.lineWidth=2;g.beginPath();g.ellipse(0,0,rx+(1-f)*16,ry+(1-f)*18,0,0,TAU);g.stroke()}
  }
  g.restore();
 }
 function rapid(g,p,s,clock,velocity,scale=.8){
  if(!(s.rapidT>0))return;
  const alpha=Math.min(1,s.rapidT*3),dir=Math.sign(velocity)||p.face||1;
  g.save();g.translate(p.x,p.y);g.scale(dir,1);
  const length=clamp(Math.abs(velocity)*.12+23,23,67);g.strokeStyle='#ffd77a';g.lineCap='round';
  for(let i=0;i<4;i++){const q=(clock*3.3+i*.23)%1;g.globalAlpha=alpha*(1-q)*.65;g.lineWidth=2.1;g.beginPath();g.moveTo(-16-q*32,-15-i*17);g.lineTo(-16-q*32-length*q,-15-i*17);g.stroke();g.fillStyle='#fff0be';g.fillRect(-18-q*32,-16-i*17,4,2)}
  g.globalAlpha=alpha*.65;g.strokeStyle='#ffd36b';g.lineWidth=1.7;g.beginPath();g.ellipse(0,0,37*scale,8*scale,0,clock*5,clock*5+Math.PI*1.3);g.stroke();g.restore();
 }
 function collected(item,p,popups,tone){const m=meta(item.kind),shield=item.kind==='shield';popups.push({x:p.x,y:p.y-140,t:1.0,n:shield?'SHIELD UP':'RAPID STRIKES',label:true,color:m.color});if(popups.length>30)popups.shift();tone(shield?392:523,shield?784:1047,.17,.14,'triangle');tone(shield?587:784,shield?1175:1568,.24,.085,'sine')}
 function status(s,playing){return {shield:!!(playing&&s.shieldT>0&&s.shieldHP>0),shieldTime:Math.ceil(Math.max(0,s.shieldT)),shieldHP:Math.ceil(Math.max(0,s.shieldHP)),shieldPct:100*clamp(Math.min(s.shieldT/8,s.shieldHP/45),0,1),rapid:!!(playing&&s.rapidT>0),rapidTime:Math.ceil(Math.max(0,s.rapidT)),rapidPct:100*clamp(s.rapidT/7,0,1)}}
 function hud(s,playing){const v=status(s,playing),root=document.getElementById('powerStatus');if(!root)return;
  const sh=document.getElementById('shieldStatus'),ra=document.getElementById('rapidStatus');
  root.hidden=!v.shield&&!v.rapid;sh.hidden=!v.shield;ra.hidden=!v.rapid;
  function render(prefix,txt,pct){const label=document.getElementById(prefix+'Value'),bar=document.getElementById(prefix+'Meter');if(label.textContent!==txt)label.textContent=txt;const value=pct.toFixed(1)+'%';if(bar.style.width!==value)bar.style.width=value}
  if(v.shield)render('shield',v.shieldTime+'s · '+v.shieldHP+' HP',v.shieldPct);if(v.rapid)render('rapid',v.rapidTime+'s',v.rapidPct);
 }
 return Object.freeze({layout,pickups,paintPlaques,shield,rapid,collected,status,hud,overlap});
})();
