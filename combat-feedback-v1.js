/* Original adaptive score and lightweight visual/audio feedback.
   No movement, damage, combo, pickup, spawn or power-up rule changes. */
window.SF_FEEDBACK=(()=>{
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),tau=Math.PI*2;
 const types={health:{label:'MED KIT',message:'+22 HP',color:'#ff6575',icon:'+'},energy:{label:'FURY CELL',message:'+30 FURY',color:'#8fff46',icon:'ϟ'},gun:{label:'PISTOL',message:'PISTOL',color:'#ffd287',icon:'▰'},ammo:{label:'AMMO',message:'AMMO',color:'#ffd287',icon:'▰'},rifle:{label:'AK-47',message:'AK-47',color:'#ffd287',icon:'▰'},rocket:{label:'ROCKET',message:'ROCKET',color:'#ffb34c',icon:'▰'}};
 const meta=i=>types[i.kind]||types.health;
 function pickup(g,i,clock){
  const m=meta(i),y=i.y-8+Math.sin(clock*5+i.x*.02)*4,a=clock*2+i.x*.01;
  g.save();g.translate(i.x,y);g.globalAlpha=i.t<2?.55+.45*Math.abs(Math.sin(clock*10)):1;
  g.fillStyle='#081522';g.strokeStyle=m.color;g.lineWidth=2;g.beginPath();g.moveTo(0,-19);g.lineTo(20,0);g.lineTo(0,19);g.lineTo(-20,0);g.closePath();g.fill();g.stroke();
  g.globalAlpha*=.7;g.strokeStyle=m.color;g.beginPath();g.ellipse(0,20,23,5,0,a,a+Math.PI*1.5);g.stroke();g.globalAlpha=1;
  g.fillStyle=m.color;g.font='900 19px system-ui';g.textAlign='center';g.fillText(m.icon,0,7);g.font='800 10px system-ui';g.strokeStyle='#081522';g.lineWidth=3;g.strokeText(m.label,0,-25);g.fillText(m.label,0,-25);g.restore();
 }
 function collected(item,p,popups,tone,hiss,heal=0,charge=0){
  const m=meta(item);popups.push({x:p.x,y:p.y-140,t:1.0,n:item.kind==='health'?(heal>0?'+'+Math.round(heal)+' HP':'FULL HEALTH'):item.kind==='energy'?(charge>0?'+'+Math.round(charge)+' FURY':'FURY READY'):m.message,label:true,color:m.color});if(popups.length>30)popups.shift();
  tone(523,784,.12,.14,'triangle');tone(item.kind==='energy'?1047:659,1047,.28,.105,'sine');hiss(.09,.035,3800,720);
 }
 let lastHit=-100;
 function hit(combo,kind,power,tone,hiss,clock){
  if(clock<lastHit)lastHit=-100;
  if(combo<2||clock-lastHit<.07)return;lastHit=clock;
  const n=[0,3,5,7,10,12,15][Math.min(combo-2,6)],f=220*Math.pow(2,n/12);
  tone(f,f*.78,.105,.12,'triangle');
  if(combo%5===0){tone(f*2,f*2*.99,.27,.12,'sine');hiss(.18,.075,6500,1000)}
 }
 function combo(g,n,t,W,power){
  const b=clamp((2.2-t)/.19,0,1),p=1+Math.sin(b*Math.PI)*.20,colour=power?'#a8ff64':n>=10?'#ff526d':n>=5?'#ffaf39':'#ffe37b';
  g.save();g.translate(15,67);g.scale(p,p);g.textAlign='left';g.font='italic 900 32px system-ui';g.strokeStyle='#111421';g.lineWidth=5;g.strokeText(n+' HIT',0,0);g.fillStyle=colour;g.fillText(n+' HIT',0,0);
  g.font='italic 900 13px system-ui';g.strokeText(n>=10?'FURY CHAIN':n>=5?'POWER COMBO':'COMBO',2,17);g.fillText(n>=10?'FURY CHAIN':n>=5?'POWER COMBO':'COMBO',2,17);g.fillStyle='#14212e';g.fillRect(2,23,91,4);g.fillStyle=colour;g.fillRect(2,23,91*clamp(t/2.2,0,1),4);g.restore();
 }
 // Handwritten 8-bar minor-key combat score. No samples/network. Boss
 // variation adds a heavier syncopated beat; menu is deliberately sparse.
 const roots=[55,55,43.654,48.999,55,36.708,43.654,48.999],
  lead=[12,15,19,17,15,12,10,7,12,15,17,19,22,19,17,15],note=(r,n)=>r*Math.pow(2,n/12);
 function score(i,fight,boss,powered,tone,hiss){
  const step=i%16,bar=Math.floor(i/16)%8,root=roots[bar],urgent=boss||powered,
   kick=fight?(urgent?[0,3,7,8,10,14]:[0,3,8,11]):[0,8];
  if(kick.includes(step))tone(urgent?119:100,34,.145,urgent?.25:.20,'sine');
  if(fight&&(step===4||step===12)){hiss(.12,.15,7100,500);tone(178,85,.075,.07,'triangle')}
  if(step%2===0||urgent&&step%4===3)hiss(.05,fight?.042:.022,11000,2500);
  if([0,2,3,6,8,10,11,14].includes(step)){const f=note(root,[0,0,12,0,0,7,0,12][[0,2,3,6,8,10,11,14].indexOf(step)]);tone(f,f*.99,.13,fight?.13:.07,'triangle');if(urgent)tone(f*2,f*1.98,.105,.045,'sawtooth')}
  if(step===0){for(const n of [12,15,19]){const f=note(root,n);tone(f,f,.84,.027,'sine')}}
  if(fight&&(step%2===1||urgent&&step===10)){const f=note(root,lead[(step+bar*3)%16]+12);tone(f,f*.997,.105,urgent?.054:.037,'triangle')}
  if(boss&&[6,15].includes(step))tone(root*3,root*1.5,.23,.06,'sawtooth');
 }
 return Object.freeze({pickup,collected,hit,combo,score});
})();
