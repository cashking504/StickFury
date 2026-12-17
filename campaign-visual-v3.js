/* Campaign presentation. No movement/combat/damage/spawn state writes. */
window.SF_CAMPAIGN=(()=>{
 const stages=Object.freeze([
  {arena:'NEON RUINS',name:'CRIMSON STALKER',h:268,col:'#ff597e',light:'#ffb5c2',bounds:[0,160,202]},
  {arena:'TOXIC REACTOR',name:'MIRE COLOSSUS',h:283,col:'#a5f953',light:'#e2ffab',bounds:[203,366,406]},
  {arena:'FROST CITADEL',name:'FROST REAPER',h:296,col:'#6fd8ff',light:'#d9f5ff',bounds:[407,576,612]},
  {arena:'VOID RIFT',name:'VOID SOVEREIGN',h:309,col:'#cb78ff',light:'#f2d8ff',bounds:[613,774,813]},
  {arena:'SCARLET WASTELAND',name:'BLOODFORGE OVERLORD',h:318,col:'#ffb04a',light:'#fff0b9',bounds:[0,160,202],art:0,ascended:true},
  {arena:'VENOM ABYSS',name:'PLAGUE TYRANT',h:325,col:'#55ffc9',light:'#d9fff6',bounds:[203,366,406],art:1,ascended:true},
  {arena:'FROZEN NECROPOLIS',name:'GLACIAL DESTROYER',h:332,col:'#99aaff',light:'#e7e8ff',bounds:[407,576,612],art:2,ascended:true},
  {arena:'SHATTERED RIFT',name:'NIGHTMARE EMPEROR',h:338,col:'#ff70c4',light:'#ffe4fa',bounds:[613,774,813],art:3,ascended:true},
  {arena:'ABYSSAL THRONE',name:'ABYSSAL WARLORD',h:344,col:'#8d45ff',light:'#e4d0ff',bounds:[613,774,813],art:3,ascended:true},
  {arena:'INFERNO CITADEL',name:'INFERNO WORLDBREAKER',h:350,col:'#ff7338',light:'#ffda9d',bounds:[814,984,1024],art:4,ascended:true}
 ].map(Object.freeze));
 const arena=new Image();arena.src='campaign-arenas-v1.webp';
 const tier=w=>Math.min(9,Math.max(0,Math.floor((Math.max(1,w)-1)/5)));
 const profile=w=>stages[tier(w)];
 const mod=(a,m)=>((a%m)+m)%m;
 function paintArena(g,cam,W,H,F,wave,clock,lightweight=false){
  if(!arena.complete||!arena.naturalWidth)return false;
  const d=profile(wave),t=d.art??tier(wave),b=d.bounds,tw=2420,sw=arena.naturalWidth,scroll=cam*.58;
  g.save();for(let j=Math.floor(scroll/tw);j<=Math.floor((scroll+W)/tw);j++){
   const x=j*tw-scroll,reverse=!!(j%2),left=Math.max(0,x),right=Math.min(W,x+tw);
   if(right<=left)continue;
   const sx=(reverse?x+tw-right:left-x)*sw/tw,span=(right-left)*sw/tw;
   g.save();g.translate(reverse?right:left,0);if(reverse)g.scale(-1,1);
   g.drawImage(arena,sx,b[0],span,b[1]-b[0],0,0,right-left,F);
   g.drawImage(arena,sx,b[1],span,b[2]-b[1],0,F,right-left,H-F);g.restore();
  }
  const shade=g.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,'#03071452');shade.addColorStop(.64,'#04081500');shade.addColorStop(1,'#02050c50');g.fillStyle=shade;g.fillRect(0,0,W,H);
  // Distinct weather, generated deterministically from time only. No game RNG.
  g.globalCompositeOperation=lightweight?'source-over':'screen';g.strokeStyle=d.col;g.fillStyle=d.light;
  const count=lightweight?(t===0?18:14):(t===0?42:34);for(let i=0;i<count;i++){
   let x=mod(i*173.7+(t===2?-95:t===0?62:20)*clock+Math.sin(i*2+clock*.8)*16,W+50)-25;
   let y=mod(i*67.23+(t===0?258:t===2?62:t===4?-58:-24)*clock,F+15)-5;
   g.globalAlpha=(t===0?.18:.15)+.18*(.5+.5*Math.sin(i*1.8+clock*2));
   if(t===0){g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x-8,y+22);g.stroke()}
   else if(t===2){g.beginPath();g.arc(x,y,i%3===0?2.2:1.1,0,Math.PI*2);g.fill()}
   else{const r=t===4?1.0+(i%4)*.5:1.3+(i%3)*.6;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();if(t===4){g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y+12);g.stroke()}}
  }
  g.globalAlpha=.23;const glow=g.createLinearGradient(0,F-62,0,F+20);glow.addColorStop(0,d.col+'00');glow.addColorStop(.75,d.col+'20');glow.addColorStop(1,d.col+'00');g.fillStyle=glow;g.fillRect(0,F-62,W,82);g.restore();return true;
 }
 function bannerText(wave,fallback){const d=profile(wave);if(!fallback)return fallback;
  if(fallback.startsWith('WARDEN · '))return (wave===50?'FINAL BOSS · ':'BOSS · ')+d.name;
  if(fallback==='WARDEN ENRAGED')return d.name+' · ENRAGED';
  if(fallback==='WARDEN SUMMONS')return d.name+' · SUMMONING';
  if(fallback==='WARDEN DOWN')return wave===50?'WORLDBREAKER DEFEATED':d.name+' DEFEATED';
  if(fallback.includes(' · WAVE '))return d.arena+' · WAVE '+wave;
  return fallback;
 }
 return Object.freeze({stages,tier,profile,paintArena,bannerText,finalWave:50});
})();
