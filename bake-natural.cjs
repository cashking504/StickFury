const fs=require('fs'),vm=require('vm'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const ROOT=process.env.SF_ASSETS||'.',OUT=process.env.SF_OUT||'.';
const ctx={window:{},document:{createElement:()=>createCanvas(1,1)},Math,Map,Set};vm.createContext(ctx);vm.runInContext(fs.readFileSync(OUT+'/monster-rig-v2.js','utf8'),ctx);
(async()=>{const atlases=await Promise.all([ROOT+'/monster-atlas-v1.webp',ROOT+'/campaign-boss-atlas-v1.webp'].map(loadImage));for(const a of atlases){Object.defineProperty(a,'complete',{value:true});Object.defineProperty(a,'naturalWidth',{value:a.width})}
 const base=[[22,10,321,258],[22,277,327,530],[25,547,307,795],[11,813,313,1063],[55,5,451,249],[76,257,433,545],[61,545,441,830],[61,831,429,1118],[12,1118,445,1530]];
 const attack=[[1074,13,1441,258],[1067,276,1448,529],[1057,555,1443,793],[1035,822,1447,1062],[530,8,1002,247],[518,256,1007,543],[518,547,1018,828],[516,839,1022,1116],[465,1128,1009,1530]];
 const rig=ctx.window.SF_MONSTER_RIG,id=Number(process.argv[2]||0),img=atlases[id<4?0:1],h=[3,4,5].includes(id)?(id<4?196:229):(id<4?154:190),ratio=(b)=>(b[2]-b[0])/(b[3]-b[1]),bw=Math.ceil(h*ratio(base[id])),aw=Math.ceil(h*ratio(attack[id]));
 // Pack narrow relaxed poses separately from wide attack poses, no transparent
 // waste in the stride atlas. All sheets stay below 4096 in either dimension.
 const ch=Math.ceil(h*1.30+4),cw=Math.ceil(bw*1.38+4),acw=Math.ceil(aw*1.38+4);
 const baseCols=5,strikeCols=3,seq={walk:[0,16],idle:[16,8],wind:[24,6],recoil:[30,4],fall:[34,6],strike:[0,6]},baseRows=8;
 const W=Math.max(cw*baseCols,acw*strikeCols),H=ch*(baseRows+2),o=createCanvas(W,H),g=o.getContext('2d');
 for(const [mode,[start,n]] of Object.entries(seq)){const b=mode==='strike'?attack[id]:base[id],w=mode==='strike'?aw:bw,CW=mode==='strike'?acw:cw,cols=mode==='strike'?strikeCols:baseCols,top=mode==='strike'?baseRows*ch:0;
  for(let j=0;j<n;j++){const k=start+j,px=k%cols*CW,py=top+Math.floor(k/cols)*ch,phase=mode==='walk'||mode==='idle'?j/n:(j+.2)/n;
   const ok=rig.paint(g,img,b,id,mode,phase,1,px+(CW-w)/2,py+(ch-h)/2,w,h);if(!ok)throw Error('sprite bake '+id+' '+mode);if(global.gc)global.gc();
  }
 }
 fs.writeFileSync(OUT+'/natural-'+id+'.png',o.toBuffer('image/png'));fs.writeFileSync(OUT+'/meta-'+id+'.json',JSON.stringify({cw,acw,ch,h,bw,aw,baseCols,strikeCols,strikeTop:baseRows*ch,seq,W,H}));console.log('Baked natural '+id+' '+W+'x'+H);
})().catch(e=>{console.error(e);process.exit(1)});
