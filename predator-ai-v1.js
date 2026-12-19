/* Preview-only distinct attacks. Existing hero movement/collision, weapon
   damage, guard, dodge and elite AI are unchanged. Claude mechanics review. */
window.SF_PREDATOR_AI=(()=>{
 const tune=Object.freeze({tell:.40,rushSpeed:435,rushTime:.24,rushReach:49,rushDmg:11,recovery:.56,cooldown:3.1,min:118,max:150});
 const clampX=x=>Math.min(sectorEnd+120,Math.max(sectorStart+12,x));
 function profile(e){
  if(e.boss||e.visualVariant)return null;
  if(e.kind==='bat')return {name:'KNUCKLE SWEEP',reach:111,damage:14,tell:.33,sfx:'bat'};
  if(e.kind==='shield')return {name:'HORN BASH',reach:84,damage:12,tell:.43,sfx:'punch'};
  if(e.kind==='runner')return {name:'RUSHING CLAW',reach:72,damage:9,tell:aiMeleeTell(),sfx:'scratch'};
  if(e.kind==='fist')return {name:'CLAW RAKE',reach:72,damage:9,tell:aiMeleeTell(),sfx:'scratch'};
  return null;
 }
 function cancel(e){if(!e.pAtk)return;e.pAtk='';e.pT=e.pA=0;e.wind=0;e.rushCD=Math.max(e.rushCD||0,1.1)}
 function recover(e){e.pAtk='recover';e.pT=tune.recovery;e.pA=0;e.mv=0;e.wind=0;e.cd=Math.max(e.cd,.8);e.rushCD=tune.cooldown}
 function step(e,dx,dt,block){
  if(e.boss||e.visualVariant||e.kind!=='runner')return false;
  e.rushCD=Math.max(0,(e.rushCD??1.7)-dt);
  if(e.pAtk==='recover'){e.pT-=dt;enemyStep(e,0,dt,'recover');if(e.pT<=0)e.pAtk='';return true}
  if(e.pAtk==='rush'){
   e.face=e.pDir;
   if(e.pT>0){e.pT-=dt;e.wind=Math.max(0,e.pT);enemyStep(e,0,dt,'brake');if(e.pT<=0){e.wind=0;e.pA=tune.rushTime;e.pHit=false;sound('dodge')}return true}
   const from=e.x,travel=e.pDir*tune.rushSpeed*dt,to=clampX(from+travel);e.x=to;e.mv=e.pDir*tune.rushSpeed;e.walking=true;e.moveState='rush';
   e.walk=((e.walk||0)+tune.rushSpeed*dt*.057)%(Math.PI*2);e.pA-=dt;
   if(!e.pHit&&p.x>=Math.min(from,to)-tune.rushReach&&p.x<=Math.max(from,to)+tune.rushReach&&Math.abs(p.y-e.y)<82){
    e.pHit=true;enemyStrike(e,p.x-e.x,25,tune.rushDmg,block,'scratch');
   }
   if(e.pA<=0||Math.abs(to-from-travel)>.01)recover(e);
   return true;
  }
  const ad=Math.abs(dx);
  if(wave>=3&&e.wind<=0&&e.cd<=0&&e.rushCD<=0&&e.y>=F-1&&ad>=tune.min&&ad<=tune.max&&!e.retreatT&&!e.flankT&&!e.dodgeT&&meleeWinding()<AI_MAX_WINDUPS){
   e.pAtk='rush';e.pT=tune.tell;e.pA=0;e.pDir=Math.sign(dx)||e.face||1;e.wind=tune.tell;e.pHit=false;enemyStep(e,0,dt,'brake');return true;
  }
  return false;
 }
 return Object.freeze({step,profile,cancel,tune});
})();
