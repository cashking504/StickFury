/* Cash-requested separate challenge tuning candidate. Claude owns mechanics review.
   No changes to damage, reach, hero movement, hit timing, input or collision. */
window.SF_CHALLENGE=(()=>{
 const totals=[6,8,12,15,1,18,20,22,24,2,25,27,29,31,3,32,34,36,38,4,40,42,44,46,5];
 const caps=[5,6,6,7,7]; // never exceed the existing late-campaign budget of seven
 const escorts=[[],['runner'],['runner','gun'],['bat','gun','runner'],['shield','gun','bat','runner']];
 const bossScale=[1,1.08,1.16,1.24,1.32];
 const tier=w=>Math.min(4,Math.max(0,Math.floor((w-1)/5)));
 const count=w=>totals[Math.max(0,Math.min(24,w-1))],cap=w=>caps[tier(w)];
 const pressure=w=>[1,.98,.95,.90,.86][tier(w)];
 const bossHP=(w,hp)=>Math.round(hp*bossScale[tier(w)]);
 const supports=w=>escorts[tier(w)].slice();
 const variant=(w,kind,i)=>kind==='bat'&&w>=2&&Math.floor(i/4)%2===0?'titan':kind==='runner'&&w>=3&&Math.floor(i/6)%2===0?'scorpion':kind==='gun'&&w>=6&&Math.floor(i/4)%2===0?'watcher':null;
 return Object.freeze({count,cap,pressure,bossHP,supports,variant,tier});
})();
