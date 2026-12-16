/* Baked articulated motion frames: image-only playback, fast on mobile.
 Nine creatures, 12 walk / 4 breathe / 4 wind-up / 4 strike frames each.
 Source: monster-rig-v1.js and bake-rig.cjs. Original sprite art unchanged. */
window.SF_MONSTER_FRAMES=(()=>{
 const meta=[{"cw":421,"ch":269,"h":207.2027027027027,"bw":250.05399568034557,"aw":310.97624190064795,"cols":4},{"cw":423,"ch":269,"h":207.2027027027027,"bw":250.16129032258064,"aw":312.9290322580645,"cols":4},{"cw":455,"ch":269,"h":207.2027027027027,"bw":236.6,"aw":336.7,"cols":4},{"cw":482,"ch":269,"h":207.2027027027027,"bw":251.00377358490567,"aw":356.4981132075472,"cols":4},{"cw":615,"ch":299,"h":230.3343023255814,"bw":374.9151343705799,"aw":455.8132956152758,"cols":4},{"cw":531,"ch":299,"h":230.3343023255814,"bw":286.39180327868854,"aw":393.4622950819672,"cols":4},{"cw":554,"ch":299,"h":230.3343023255814,"bw":307.8744113029827,"aw":410.49921507064363,"cols":4},{"cw":569,"ch":299,"h":230.3343023255814,"bw":295.8103975535168,"aw":421.96483180428135,"cols":4},{"cw":423,"ch":299,"h":230.3343023255814,"bw":242.83333333333334,"aw":312.462962962963,"cols":4}],cache=new Map(),max=5;
 function prepare(id){
  if(id<0||id>=meta.length)return null;let im=cache.get(id);
  if(im){cache.delete(id);cache.set(id,im);return im}
  im=new Image();im.decoding='async';im.src='rig-'+id+'.webp';cache.set(id,im);
  if(cache.size>max)cache.delete(cache.keys().next().value);return im;
 }
 function ready(id){const im=prepare(id);return !!(im&&im.complete&&im.naturalWidth>0)}
 function paint(g,id,mode,phase,dx,dy,w,h){
  const im=prepare(id),m=meta[id];if(!im||!m||!im.complete||!im.naturalWidth)return false;
  const seq={walk:[0,12],idle:[12,4],wind:[16,4],strike:[20,4]}[mode]||[12,4];
  const f=seq[0]+Math.min(seq[1]-1,Math.max(0,Math.floor(phase*seq[1]))),iw=mode==='strike'?m.aw:m.bw,rx=w/iw,ry=h/m.h;
  g.drawImage(im,(f%m.cols)*m.cw,Math.floor(f/m.cols)*m.ch,m.cw,m.ch,dx-(m.cw-iw)/2*rx,dy-(m.ch-m.h)/2*ry,m.cw*rx,m.ch*ry);
  return true;
 }
 prepare(0);
 return Object.freeze({prepare,ready,paint});
})();
