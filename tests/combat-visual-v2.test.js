// Node sanity check: katana geometry remains connected and finite.
require('../katana-visual-v2.js');
const assert=require('node:assert/strict');
for(const [x,y,a] of [[315,205,-1.05],[288,155,-2.2],[323,166,-1.15],[365,195,.05],[351,224,.74],[290,226,1.15],[292,135,-2]]){
 const v=SF_KATANA.geometry([x,y],a);
 assert.deepEqual(v.hand,[x,y]);assert.equal(v.angle,a);
 for(const point of [v.shoulder,v.elbow,v.wrist,v.hand])assert(point.every(Number.isFinite));
 assert(Math.hypot(v.hand[0]-v.wrist[0],v.hand[1]-v.wrist[1])<14);
}
console.log('Katana grip geometry passed');
