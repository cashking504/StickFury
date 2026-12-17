/* Elite enemy mechanics v1 (Claude, mechanics lane). Draft preview only.
   Gives ChatGPT's Stone Titan / Iron Scorpion / Void Watcher visuals their own attack
   patterns with distinct counterplay. Hero movement, hero attacks, hurt(), damage of the
   base kinds, controls and spawn budgets are untouched.

   Stone Titan  (bat base)    GROUND SLAM  .62 s tell, shockwave r=165 on the ground.
                              Jump or roll to avoid (ducking does NOT work, unlike the bat).
   Iron Scorpion(runner base) TAIL LUNGE   from 120-260 px: .42 s tell, 560 px/s dash through
                              the hero (one sting). Roll, jump or guard; .75 s punish window after.
   Void Watcher (gun base)    ARC LOB      every ~4.2 s replaces one straight spit: .70 s marked
                              landing zone at the hero's position, then a 2.6 s acid puddle
                              (same 5 dmg / .5 s tick as the boss acid). Step out of it.

   Render contract (read-only for visuals): e.eAtk = 'slam'|'lunge'|'lob'|'rec'|'' ,
   e.eT = seconds left in the current phase, e.eA = lunge dash time left, e.wind mirrors
   the tell so existing windup poses play. SF_ELITE_AI.items() = [{kind:'tell'|'acid',of,x,r,t}]
   in the same shape as boss hazards[], drawn with SF_MONSTER_POWER_FX.hazards. */
window.SF_ELITE_AI=(()=>{
 const T={slamTell:.62,slamR:165,slamDmg:13,slamChip:4,slamRec:.7,slamCd:2.6,slamStart:150,
  lungeTell:.42,lungeSpeed:560,lungeTime:.42,lungeMin:120,lungeMax:260,lungeDmg:11,lungeHit:40,lungeRec:.75,lungeCd:3.4,
  lobTell:.7,lobR:62,lobLife:2.6,lobTick:.5,lobDmg:5,lobCd:4.2,lobFirst:2,lobMin:170,lobMax:320,maxPuddles:2};
 let items=[],frame=0,seenWave=-1,seenKills=0;
 const clampX=x=>Math.min(sectorEnd+120,Math.max(sectorStart+12,x));
 const dmg=v=>SF_POWERUPS.absorb(pu,v*(powerT>0?.65:1));
 function dropTells(e){items=items.filter(h=>!(h.owner===e&&h.kind==='tell'))}
 function cancel(e){if(!e.eAtk)return;dropTells(e);if(e.eAtk!=='rec'){e.cd=Math.max(e.cd,1)}e.eAtk='';e.eT=0;e.eA=0;e.wind=0}
 function update(dt,block){
  frame++;if(wave!==seenWave||kills<seenKills){items=[]}seenWave=wave;seenKills=kills; // new wave or restart
  for(const h of items){h.t-=dt;if(h.kind==='tell'){if(!h.owner||h.owner.hp<=0||!enemies.includes(h.owner))h.t=0;continue}
   h.tick=(h.tick||0)-dt;if(h.tick<=0&&Math.abs(p.x-h.x)<h.r&&p.y>F-14&&dodgeT<=0){h.tick=T.lobTick;p.hp-=dmg(T.lobDmg);p.flash=.1;burst(p.x,F-10,6,'#a5f953')}}
  items=items.filter(h=>h.t>0);
 }
 function startTell(e,atk,t,item){e.eAtk=atk;e.eT=t;e.wind=t;e.mv=0;if(item)items.push(Object.assign({kind:'tell',arm:0,owner:e,t},item))}
 function recover(e,t){dropTells(e);e.eAtk='rec';e.eT=t;e.eA=0;e.wind=0}
 function titan(e,dx,dt,block){
  if(e.eAtk==='slam'){e.eT-=dt;e.wind=Math.max(e.eT,1e-4);enemyStep(e,0,dt,'brake');if(e.eT>0)return true;
   rings.push({x:e.x,y:F-20,t:.42,max:.42,r:90});sound('boom');shake=Math.max(shake,10);
   if(Math.abs(p.x-e.x)<=T.slamR&&p.y>F-26&&dodgeT<=0&&hitGrace<=0){
    if(block){p.hp-=dmg(T.slamChip);guardFlash=.24;hitGrace=.18;sound('block')}
    else{p.hp-=dmg(T.slamDmg);p.flash=.14;hitGrace=.2;shake=Math.max(shake,12);burst(p.x,p.y-40,10,blood?'#ff3554':'#54f8d5')}}
   else if(Math.abs(p.x-e.x)<=T.slamR&&p.y<=F-26){score+=25;banner='JUMPED THE SLAM';bannerT=.6}
   recover(e,T.slamRec);e.cd=T.slamCd*enemyAggr(e);return true}
  if(e.wind<=0&&e.cd<=0&&Math.abs(dx)<=T.slamStart&&meleeWinding()<AI_MAX_WINDUPS){
   startTell(e,'slam',T.slamTell,{of:'shock',x:e.x,r:T.slamR});enemyStep(e,0,dt,'brake');return true}
  return false}
 function scorpion(e,dx,dt,block){
  e.ecd=Math.max(0,(e.ecd??1.2)-dt);
  if(e.eAtk==='lunge'){
   if(e.eT>0){e.eT-=dt;e.wind=Math.max(e.eT,1e-4);enemyStep(e,0,dt,'brake');if(e.eT<=0){e.wind=0;e.eA=T.lungeTime;e.eHit=0;dropTells(e);sound('dodge')}return true}
   const nx=clampX(e.x+e.eDir*T.lungeSpeed*dt);const wall=nx===e.x+e.eDir*T.lungeSpeed*dt?0:1;e.x=nx;e.mv=e.eDir*T.lungeSpeed;e.face=e.eDir;e.walking=true;e.walk=((e.walk||0)+T.lungeSpeed*dt*.083)%(Math.PI*2);e.moveState='lunge';e.eA-=dt;
   if(!e.eHit&&Math.abs(p.x-e.x)<T.lungeHit&&Math.abs(p.y-e.y)<82&&dodgeT<=0&&hitGrace<=0){e.eHit=1;
    if(block)guardImpact(e);else{p.hp-=dmg(T.lungeDmg);p.flash=.13;hitGrace=.18;sound('scratch');shake=Math.max(shake,6);burst(p.x,p.y-60,10,blood?'#ff3554':'#54f8d5')}}
   if(e.eA<=0||wall){e.mv=0;recover(e,T.lungeRec);e.ecd=T.lungeCd;e.cd=Math.max(e.cd,.6)}return true}
  const ad=Math.abs(dx);
  if(e.wind<=0&&e.ecd<=0&&ad>=T.lungeMin&&ad<=T.lungeMax&&e.y>=F-1&&meleeWinding()<AI_MAX_WINDUPS){
   e.eDir=Math.sign(dx)||e.face||1;const len=Math.min(ad+70,T.lungeSpeed*T.lungeTime);
   startTell(e,'lunge',T.lungeTell,{of:'lunge',x:e.x+e.eDir*len/2,r:len/2});return true}
  return false}
 function watcher(e,dx,dt,block){
  e.lcd=(e.lcd??T.lobFirst)-dt;
  if(e.eAtk==='lob'){e.eT-=dt;e.wind=Math.max(e.eT,1e-4);enemyStep(e,0,dt,'brake');if(e.eT>0)return true;
   dropTells(e);items.push({kind:'acid',of:'acid',x:e.eX,r:T.lobR,t:T.lobLife,arm:0,tick:0,owner:e});sound('acid');burst(e.eX,F-12,10,'#84ff3b');
   e.eAtk='';e.wind=0;return true}
  const ad=Math.abs(dx),puddles=items.filter(h=>h.kind==='acid');
  if(e.wind<=0&&e.cd<=0&&e.lcd<=0&&ad>=T.lobMin&&ad<=T.lobMax&&puddles.length<T.maxPuddles&&!puddles.some(h=>Math.abs(h.x-p.x)<110)){
   e.eX=clampX(p.x);e.cd=2.1;e.lcd=T.lobCd;startTell(e,'lob',T.lobTell,{of:'acid',x:e.eX,r:T.lobR});
   const m=SF_SPECIES.mouthWorld(e);burst(m[0],m[1],7,'#84ff3b');return true}
  return false}
 const by={titan,scorpion,watcher};
 // Called from the enemy loop after the knockdown/stun early-out. true = this frame is handled.
 function step(e,dx,dt,block){
  const f=by[e.visualVariant];if(!f||e.boss)return false;
  if(e.eAtk&&e.eLast!==frame-1)cancel(e); // stunned / knocked down / hitstop gap -> attack is interrupted
  e.eLast=frame;
  if(e.eAtk==='rec'){e.eT-=dt;enemyStep(e,0,dt,'recover');if(e.eT<=0)e.eAtk='';return true}
  return f(e,dx,dt,block)}
 return Object.freeze({step,update,items:()=>items,clear:()=>{items=[]},tune:T,cancel});
})();
