/* Baked articulated motion frames: image-only playback, fast on mobile.
 Nine creatures, 16 walk / 8 breathe / 6 wind-up / 4 recoil / 6 fall / 6 strike frames each.
 Source: monster-natural-v1.js and bake-rig.cjs. Original sprite art unchanged. */
window.SF_MONSTER_FRAMES=(()=>{
 const meta=[{"cw":261,"acw":323,"ch":205,"h":154,"bw":186,"aw":231,"baseCols":5,"strikeCols":3,"strikeTop":1640,"seq":{"walk":[0,16],"idle":[16,8],"wind":[24,6],"recoil":[30,4],"fall":[34,6],"strike":[0,6]},"W":1305,"H":2050},{"cw":261,"acw":325,"ch":205,"h":154,"bw":186,"aw":232,"baseCols":5,"strikeCols":3,"strikeTop":1640,"seq":{"walk":[0,16],"idle":[16,8],"wind":[24,6],"recoil":[30,4],"fall":[34,6],"strike":[0,6]},"W":1305,"H":2050},{"cw":247,"acw":349,"ch":205,"h":154,"bw":176,"aw":250,"baseCols":5,"strikeCols":3,"strikeTop":1640,"seq":{"walk":[0,16],"idle":[16,8],"wind":[24,6],"recoil":[30,4],"fall":[34,6],"strike":[0,6]},"W":1235,"H":2050},{"cw":332,"acw":470,"ch":259,"h":196,"bw":237,"aw":337,"baseCols":5,"strikeCols":3,"strikeTop":2072,"seq":{"walk":[0,16],"idle":[16,8],"wind":[24,6],"recoil":[30,4],"fall":[34,6],"strike":[0,6]},"W":1660,"H":2590},{"cw":518,"acw":630,"ch":302,"h":229,"bw":372,"aw":453,"baseCols":5,"strikeCols":3,"strikeTop":2416,"seq":{"walk":[0,16],"idle":[16,8],"wind":[24,6],"recoil":[30,4],"fall":[34,6],"strike":[0,6]},"W":2590,"H":3020},{"cw":396,"acw":544,"ch":302,"h":229,"bw":284,"aw":391,"baseCols":5,"strikeCols":3,"strikeTop":2416,"seq":{"walk":[0,16],"idle":[16,8],"wind":[24,6],"recoil":[30,4],"fall":[34,6],"strike":[0,6]},"W":1980,"H":3020},{"cw":355,"acw":472,"ch":251,"h":190,"bw":254,"aw":339,"baseCols":5,"strikeCols":3,"strikeTop":2008,"seq":{"walk":[0,16],"idle":[16,8],"wind":[24,6],"recoil":[30,4],"fall":[34,6],"strike":[0,6]},"W":1775,"H":2510},{"cw":341,"acw":485,"ch":251,"h":190,"bw":244,"aw":348,"baseCols":5,"strikeCols":3,"strikeTop":2008,"seq":{"walk":[0,16],"idle":[16,8],"wind":[24,6],"recoil":[30,4],"fall":[34,6],"strike":[0,6]},"W":1705,"H":2510},{"cw":280,"acw":361,"ch":251,"h":190,"bw":200,"aw":258,"baseCols":5,"strikeCols":3,"strikeTop":2008,"seq":{"walk":[0,16],"idle":[16,8],"wind":[24,6],"recoil":[30,4],"fall":[34,6],"strike":[0,6]},"W":1400,"H":2510}],cache=new Map(),max=5;
 function prepare(id){
  if(id<0||id>=meta.length)return null;let im=cache.get(id);
  if(im){cache.delete(id);cache.set(id,im);return im}
  im=new Image();im.decoding='async';im.src='natural-'+id+'.webp';cache.set(id,im);
  if(cache.size>max)cache.delete(cache.keys().next().value);return im;
 }
 function ready(id){const im=prepare(id);return !!(im&&im.complete&&im.naturalWidth>0)}
 function paint(g,id,mode,phase,dx,dy,w,h){
  const im=prepare(id),m=meta[id];if(!im||!m||!im.complete||!im.naturalWidth)return false;
  const seq=m.seq[mode]||m.seq.idle;
  const f=seq[0]+Math.min(seq[1]-1,Math.max(0,Math.floor(phase*seq[1]))),strike=mode==='strike',cw=strike?m.acw:m.cw,cols=strike?m.strikeCols:m.baseCols,top=strike?m.strikeTop:0,iw=strike?m.aw:m.bw,rx=w/iw,ry=h/m.h;
  g.drawImage(im,(f%cols)*cw,top+Math.floor(f/cols)*m.ch,cw,m.ch,dx-(cw-iw)/2*rx,dy-(m.ch-m.h)/2*ry,cw*rx,m.ch*ry);
  return true;
 }
 prepare(0);
 return Object.freeze({prepare,ready,paint});
})();
