/* Preview-only 50-wave progression. Claude review required before production.
   Total count increases every ordinary wave; simultaneous cap is bounded. */
window.SF_CHALLENGE=(()=>{
 const totals=[6,8,12,15,1,18,20,22,24,2,25,27,29,31,3,32,34,36,38,4,40,42,44,46,5,
               50,52,54,56,6,60,62,64,66,7,70,72,74,76,8,80,82,84,86,9,90,92,94,96,10];
 const caps=[5,6,6,7,7,7,8,8,9,9];
 const rates=[1,.98,.95,.90,.86,.82,.78,.75,.72,.69];
 const bossScale=[1,1.08,1.16,1.24,1.32,1.40,1.48,1.56,1.64,1.78];
 const escortTypes=['runner','gun','bat','shield','runner','gun','bat','shield','runner'];
 const tier=w=>Math.min(9,Math.max(0,Math.floor((Math.max(1,w)-1)/5)));
 const count=w=>totals[Math.max(0,Math.min(49,w-1))],cap=w=>caps[tier(w)];
 const pressure=w=>rates[tier(w)],bossHP=(w,hp)=>Math.round(hp*bossScale[tier(w)]);
 const supports=w=>tier(w)<5?[[],['runner'],['runner','gun'],['bat','gun','runner'],['shield','gun','bat','runner']][tier(w)].slice():escortTypes.slice(0,tier(w));
 const variant=(w,kind,i)=>kind==='bat'&&w>=2&&Math.floor(i/4)%2===0?'titan':kind==='runner'&&w>=3&&Math.floor(i/6)%2===0?'scorpion':kind==='gun'&&w>=6&&Math.floor(i/4)%2===0?'watcher':null;
 const bossCooldown=w=>[1,1,1,1,1,.96,.92,.88,.84,.78][tier(w)];
 return Object.freeze({count,cap,pressure,bossHP,supports,variant,tier,bossCooldown});
})();
