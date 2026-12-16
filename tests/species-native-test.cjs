const fs=require('fs'),vm=require('vm'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=process.env.SF_ASSETS||'private-playtest/dist';
(async()=>{
 const loaded=new Map();
 for(const kind of ['wing','claw'])loaded.set('species-'+kind+'-v1.webp',await loadImage(root+'/species-'+kind+'-v1.webp'));
 function Image(){const self=this;Object.defineProperty(this,'src',{set(v){self.native=loaded.get(v);self.complete=!!self.native;self.naturalWidth=self.native?.width||0}})}
 const ctx={window:null,Image,Math};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(root+'/species-visual-v1.js','utf8'),ctx);
 const c=createCanvas(1600,800),g=c.getContext('2d'),drawImage=g.drawImage.bind(g);g.drawImage=(im,...args)=>drawImage(im.native||im,...args);
 g.scale(2,2);g.fillStyle='#18202d';g.fillRect(0,0,800,400);g.fillStyle='#253543';g.fillRect(0,340,800,60);g.fillStyle='#a9c3cb';g.fillRect(0,338,800,2);
 const mode={wind:0,release:1,close:false},wing={kind:'gun',face:1,x:182,y:340,hp:80},claw={kind:'fist',face:-1,x:625,y:340,hp:80};
 if(!ctx.SF_SPECIES.draw(g,wing,2,340,mode)||!ctx.SF_SPECIES.draw(g,claw,2,340,mode))throw Error('draw failed');
 const m=ctx.SF_SPECIES.mouthWorld(wing);ctx.SF_SPECIES.acid(g,{x:m[0]+35,y:m[1],vx:540},2);
 const a=g.getImageData(Math.round(m[0]*2),Math.round(m[1]*2),1,1).data;console.log('Native render: acid emission',m,'mouth pixel',Array.from(a));
 fs.writeFileSync('/tmp/sf-species-native.png',c.toBuffer('image/png'));
})().catch(e=>{console.error(e);process.exit(1)});
