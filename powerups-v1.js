/* Stick Fury power-up mechanics v1 (Claude, mechanics lane).
   Defines SHIELD and RAPID STRIKES rules. The draw/collect functions are
   minimal PLACEHOLDERS so the new pickups are readable in review; ChatGPT
   owns the final visuals and may replace drawPickup/drawShield/collected
   without changing the numbers in RULES. */
window.SF_POWERUPS=(()=>{
 const RULES=Object.freeze({
  shield:{time:8,absorb:45},          // absorbs up to 45 incoming damage for 8 s
  rapid:{time:7,factor:.72},          // melee recovery x0.72 for 7 s
  stackFactor:.55,                    // Fury + Rapid together (floor, not .65*.72)
  comboRapid:{at:10,time:4},          // a 10-hit chain grants 4 s of Rapid Strikes
  dropEvery:7,                        // every 7th kill without another drop
  pickupLife:14
 });
 const meta={shield:{label:'SHIELD',color:'#5fd8ff',icon:'⛨',message:'SHIELD UP'},rapid:{label:'RAPID',color:'#ffe14a',icon:'»',message:'RAPID STRIKES'}};
 const is=k=>k==='shield'||k==='rapid';
 // Returns damage left after the shield absorbs what it can; mutates state s.
 function absorb(s,n){if(!(n>0)||s.shieldT<=0||s.shieldHP<=0)return n;const a=Math.min(n,s.shieldHP);s.shieldHP-=a;if(s.shieldHP<=0){s.shieldHP=0;s.shieldT=0}return n-a}
 function cdFactor(power,rapid){return power&&rapid?RULES.stackFactor:power?.65:rapid?RULES.rapid.factor:1}
 function grant(s,kind,time){if(kind==='shield'){s.shieldT=RULES.shield.time;s.shieldHP=RULES.shield.absorb}else if(kind==='rapid')s.rapidT=Math.max(s.rapidT,time??RULES.rapid.time)}
 function tick(s,dt){s.rapidT=Math.max(0,s.rapidT-dt);s.shieldT=Math.max(0,s.shieldT-dt);if(s.shieldT<=0)s.shieldHP=0}
 function dropFor(kills){return kills>0&&kills%RULES.dropEvery===0?((kills/RULES.dropEvery)%2?'shield':'rapid'):''}
 // ---- placeholders (visual lane may replace) ----
 function drawPickup(g,i,clock){const m=meta[i.kind],y=i.y-8+Math.sin(clock*5+i.x*.02)*4;g.save();g.translate(i.x,y);g.globalAlpha=i.t<2?.55+.45*Math.abs(Math.sin(clock*10)):1;g.fillStyle='#081522';g.strokeStyle=m.color;g.lineWidth=2;g.beginPath();g.moveTo(0,-19);g.lineTo(20,0);g.lineTo(0,19);g.lineTo(-20,0);g.closePath();g.fill();g.stroke();g.fillStyle=m.color;g.textAlign='center';g.font='900 18px system-ui';g.fillText(m.icon,0,7);g.font='800 10px system-ui';g.fillText(m.label,0,-25);g.restore()}
 function drawShield(g,p,s,clock){if(s.shieldT<=0)return;g.save();g.globalAlpha=.25+.35*(s.shieldHP/RULES.shield.absorb)*(s.shieldT<1.5?Math.abs(Math.sin(clock*12)):1);g.strokeStyle='#5fd8ff';g.lineWidth=3;g.beginPath();g.ellipse(p.x,p.y-72,52,86,0,0,Math.PI*2);g.stroke();g.restore()}
 function collected(item,p,popups,tone){const m=meta[item.kind];popups.push({x:p.x,y:p.y-140,t:1,n:m.message,label:true,color:m.color});if(popups.length>30)popups.shift();tone(440,880,.16,.13,'triangle')}
 return Object.freeze({RULES,is,absorb,cdFactor,grant,tick,dropFor,drawPickup,drawShield,collected});
})();
