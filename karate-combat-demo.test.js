const assert=require('node:assert/strict'),K=require('./karate-combat-demo');
let k=new K(),h={x:0,y:0,w:40,h:100,facing:1},e={x:40,y:0,w:40,h:100,hp:100,combat:new K()};
k.handleInput('c',1,0);assert.equal(k.state,'punch');assert.equal(k.getHitbox(h),null);
for(let i=0;i<4;i++)k.update();assert(k.getHitbox(h));assert(k.checkHit(h,e));assert.equal(e.hp,92);assert(!k.checkHit(h,e));
for(let i=0;i<12;i++)k.update();k.handleInput('down',1,100);k.handleInput('right',1,200);k.handleInput('b',1,300);assert.equal(k.state,'roundhouse');
for(let i=0;i<9;i++)k.update();e.x=40;e.combat.handleInput('block',-1,300);assert(k.checkHit(h,e));assert.equal(e.hp,87);
for(let i=0;i<23;i++)k.update();k.handleInput('down',-1,1000);k.handleInput('left',-1,1100);k.handleInput('b',-1,1200);assert.equal(k.state,'roundhouse');
for(const [key,move] of [['b','kick'],['a','uppercut'],['360','roundhouse']]){k=new K();k.handleInput(key,1,0);assert.equal(k.state,move);}
k=new K();k.handleInput('down',1,0);k.handleInput('right',1,100);k.handleInput('b',1,500);assert.equal(k.state,'kick');
console.log('Karate demo combat tests passed');