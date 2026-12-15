/* Cash's KarateCombat, isolated from the campaign. 60 Hz fixed-step clock.
   A=uppercut, B=kick, C=punch, BLOCK=hold, 360=roundhouse.
   Down -> facing-forward -> B is the alternate roundhouse combo. */
class KarateCombat {
  constructor() {
    this.state = "idle";
    this.timer = 0;
    this.cooldown = 0;
    this.hasHit = false;
    this.inputBuffer = [];
    this.moves = {
      punch:      { duration: 12, activeStart: 8,  activeEnd: 4, cooldown: 16, damage: 8,  knockback: 12, reach: 45, height: 20, offsetY: 22 },
      kick:       { duration: 18, activeStart: 12, activeEnd: 5, cooldown: 24, damage: 14, knockback: 26, reach: 70, height: 24, offsetY: 42 },
      roundhouse: { duration: 24, activeStart: 15, activeEnd: 6, cooldown: 32, damage: 22, knockback: 42, reach: 85, height: 32, offsetY: 18 },
      uppercut:   { duration: 16, activeStart: 10, activeEnd: 5, cooldown: 22, damage: 12, knockback: 22, reach: 48, height: 36, offsetY: 10 }
    };
  }
  handleInput(key, facing, now=performance.now()) {
    const k=key.toLowerCase().replace(/^arrow/,'');
    const forwardKey=facing===1?"right":"left";
    // Every directional change invalidates interrupted or stale combos.
    if (["down","left","right","up","a","b","c","360","block"].includes(k)) {
      this.inputBuffer.push({key:k,time:now});
      this.inputBuffer=this.inputBuffer.filter(item=>now-item.time<400);
    }
    if(k==="block"&&this.state==="idle"){this.state="block";return;}
    if(this.state!=="idle"||this.cooldown>0)return;
    if(k==="360"||(k==="b"&&this.checkCombo(["down",forwardKey,"b"])))this.triggerMove("roundhouse");
    else if(k==="c")this.triggerMove("punch");
    else if(k==="b")this.triggerMove("kick");
    else if(k==="a")this.triggerMove("uppercut");
  }
  handleKeyUp(key){if(key.toLowerCase()==="block"&&this.state==="block")this.state="idle";}
  checkCombo(sequence){if(this.inputBuffer.length<sequence.length)return false;return sequence.every((btn,i)=>this.inputBuffer.slice(-sequence.length)[i].key===btn);}
  triggerMove(moveName){this.state=moveName;this.timer=this.moves[moveName].duration;this.cooldown=this.moves[moveName].cooldown;this.hasHit=false;this.inputBuffer=[];}
  update(){if(this.cooldown>0)this.cooldown--;if(this.timer>0){this.timer--;if(this.timer===0)this.state="idle";}}
  getHitbox(fighter){
    const move=this.moves[this.state];
    if(!move||this.timer>move.activeStart||this.timer<move.activeEnd)return null;
    return {x:fighter.facing===1?fighter.x+fighter.w:fighter.x-move.reach,y:fighter.y+move.offsetY,w:move.reach,h:move.height,damage:move.damage,knockback:move.knockback};
  }
  checkHit(attacker,defender){
    const hb=this.getHitbox(attacker);
    if(!hb||this.hasHit||defender.hp<=0)return false;
    const hit=hb.x<defender.x+defender.w&&hb.x+hb.w>defender.x&&hb.y<defender.y+defender.h&&hb.y+hb.h>defender.y;
    if(hit){
      this.hasHit=true;
      const isBlocking=defender.combat&&defender.combat.state==="block";
      const finalDamage=isBlocking?Math.ceil(hb.damage*.2):hb.damage;
      const finalKnockback=isBlocking?hb.knockback*.4:hb.knockback;
      defender.hp=Math.max(0,defender.hp-finalDamage);
      defender.x+=attacker.facing*finalKnockback;return true;
    }
    return false;
  }
  drawDebug(ctx,f){
    if(this.state==="block"){ctx.fillStyle="rgba(100,200,255,.5)";ctx.fillRect(f.facing===1?f.x+f.w:f.x-10,f.y+10,10,f.h-20);}
    const hb=this.getHitbox(f);if(hb){ctx.fillStyle=this.state==="roundhouse"?"#ff006e":"#ffbe0b";ctx.globalAlpha=.65;ctx.fillRect(hb.x,hb.y,hb.w,hb.h);ctx.globalAlpha=1;}
  }
}
if(typeof module==="object"&&module.exports)module.exports=KarateCombat;
