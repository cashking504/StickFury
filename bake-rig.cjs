const fs=require('fs'),vm=require('vm'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const ctx={window:{},document:{createElement:()=>createCanvas(1,1)},Math,Map,Set};vm.createContext(ctx);vm.runInContext(fs.readFileSync('rig-review/monster-rig-v1.js','utf8'),ctx);
(async()=>{const atlases=await Promise.all(['private-playtest/dist/monster-atlas-v1.webp','private-playtest/dist/campaign-boss-atlas-v1.webp'].map(loadImage));for(const a of atlases){Object.defineProperty(a,'complete',{value:true});Object.defineProperty(a,'naturalWidth',{value:a.width})}
 const base=[[22,10,321,258],[22,277,327,530],[25,547,307,795],[11,813,313,1063],[55,5,451,249],[76,257,433,545],[61,545,441,830],[61,831,429,1118],[12,1118,445,1530]];
 const attack=[[1074,13,1441,258],[1067,276,1448,529],[1057,555,1443,793],[1035,822,1447,1062],[530,8,1002,247],[518,256,1007,543],[518,547,1018,828],[516,839,1022,1116],[465,1128,1009,1530]];
 const meta=[],rig=ctx.window.SF_MONSTER_RIG;
 for(let id=Number(process.argv[2]||0);id<=Number(process.argv[2]||0);id++){const img=atlases[id<4?0:1],h=id<4?228:265,ratio=(b)=>(b[2]-b[0])/(b[3]-b[1]),bw=Math.ceil(h*ratio(base[id])),aw=Math.ceil(h*ratio(attack[id])),cw=Math.ceil(Math.max(aw,bw)*1.34+4),ch=Math.ceil(h*1.28+4),cols=4,rows=6,o=createCanvas(cw*cols,ch*rows),g=o.getContext('2d');
 const modes=[['walk',12],['idle',4],['wind',4],['strike',4]];let k=0;
 for(const [mode,n] of modes){const b=mode==='strike'?attack[id]:base[id],w=mode==='strike'?aw:bw;
 for(let j=0;j<n;j++,k++){const px=k%cols*cw,py=Math.floor(k/cols)*ch,phase=mode==='wind'||mode==='strike'?(j+.3)/n:j/n;const ok=rig.paint(g,img,b,id,mode,phase,1,px+(cw-w)/2,py+(ch-h)/2,w,h);if(!ok)throw Error('sprite bake '+id+' '+mode)}}
 fs.writeFileSync('rig-review/rig-'+id+'.png',o.toBuffer('image/png'));meta.push({cw,ch,h,bw,aw,cols});console.log('Baked monster '+id+' '+o.width+'x'+o.height)}
 fs.writeFileSync('rig-review/rig-meta-'+process.argv[2]+'.json',JSON.stringify(meta[0]));
})().catch(e=>{console.error(e);process.exit(1)});
