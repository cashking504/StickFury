/* Stylized electrical disintegration. Original enemy pixels become separate
   rotating debris. Bounded memory / work; no game RNG or mechanics writes. */
(function(root){
 'use strict';
 let events=[];const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),tau=Math.PI*2;
 const hash=(i,n)=>{const q=Math.sin((i+1)*127.1+n*311.7)*43758.5453;return q-Math.floor(q)};
 function reset(){events=[]}
 function explode(e,ground,clock,dir,metrics,paint,quality){
  const h=metrics.height,w=Math.ceil(h*1.7),hh=Math.ceil(h*1.12),cx=w/2,cy=hh-7,seed=e.x*.013+clock*19;
  let im=null,alpha=null;
  try{
   im=document.createElement('canvas');im.width=w;im.height=hh;
   const c=im.getContext('2d');c.save();c.translate(cx-e.x,cy-e.y);
   paint(c);c.restore();
   alpha=c.getImageData(0,0,w,hh).data;
  }catch{im=null;alpha=null}
  const cols=e.boss?7:5,rows=e.boss?7:6,tw=Math.ceil(w/cols),th=Math.ceil(hh/rows),pieces=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const sx=i*tw,sy=j*th,sw=Math.min(tw,w-sx),sh=Math.min(th,hh-sy);if(sw<1||sh<1)continue;
   let count=0;
   if(alpha&&alpha.length>=w*hh*4){for(let v=sy;v<sy+sh;v+=4)for(let u=sx;u<sx+sw;u+=4)if(alpha[(v*w+u)*4+3]>50)count++;
    if(count<3)continue;
   }else if(Math.abs((sx+sw*.5-cx)/(w*.38))**2+Math.abs((sy+sh*.5-cy+h*.47)/(h*.60))**2>1)continue;
   const k=j*cols+i,x=e.x+sx+sw*.5-cx,y=e.y+sy+sh*.5-cy,sign=Math.sign(x-e.x)||dir;
   pieces.push({sx,sy,sw,sh,x,y,vx:sign*(45+hash(k,seed)*125)+dir*48,vy:-75-170*hash(k+45,seed),rot:(hash(k+28,seed)-.5)*9,angle:0,settled:false});
  }
  const cap=quality==='performance'?(e.boss?30:20):(e.boss?44:27);
  pieces.sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x));pieces.length=Math.min(pieces.length,cap);
  if(!pieces.length)return false;
  events.push({x:e.x,y:e.y-h*.52,ground,age:0,im,pieces,seed,dir,h});
  if(events.length>4)events.shift();return true;
 }
 function update(dt){
  for(const v of events){
   v.age+=dt;
   for(const p of v.pieces){
    if(p.settled)continue;
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=940*dt;p.angle+=p.rot*dt;
    const radius=Math.max(3,Math.min(p.sw,p.sh)*.34);
    if(p.y>=v.ground-radius&&p.vy>0){p.y=v.ground-radius;if(p.vy>115){p.vy*=-.24;p.vx*=.46;p.rot*=.48}else{p.vy=0;p.vx=0;p.settled=true}}
   }
  }
  events=events.filter(v=>v.age<1.55);
 }
 function draw(g,cam,W,clock){
  for(const v of events){
   if(v.x<cam-350||v.x>cam+W+350)continue;const age=v.age,fade=clamp((1.55-age)/.42,0,1);
   g.save();
   if(age<.30){
    const t=age/.30,r=24+v.h*.47*t;
    g.globalCompositeOperation='lighter';g.globalAlpha=(1-t)*.9;g.strokeStyle='#a8edff';g.lineWidth=4*(1-t)+1;g.beginPath();g.ellipse(v.x,v.y,r,r*.72,0,0,tau);g.stroke();
    for(let i=0;i<12;i++){
     const a=i*tau/12+hash(i,v.seed)*.4,l=(v.h*.27+hash(i+22,v.seed)*v.h*.4)*(.2+t);
     g.strokeStyle=i%3?'#20baff':'#f1ffff';g.lineWidth=i%3?2.5:1.3;g.beginPath();g.moveTo(v.x+Math.cos(a)*l*.2,v.y+Math.sin(a)*l*.2);
     g.lineTo(v.x+Math.cos(a+.16)*l*.57,v.y+Math.sin(a+.16)*l*.57);g.lineTo(v.x+Math.cos(a)*l,v.y+Math.sin(a)*l);g.stroke();
    }
   }
   g.globalCompositeOperation='source-over';
   for(let i=0;i<v.pieces.length;i++){
    const p=v.pieces[i],hw=p.sw*.5,hh=p.sh*.5;
    g.save();g.translate(p.x,p.y);g.rotate(p.angle);g.globalAlpha=fade;
    g.beginPath();g.moveTo(-hw*.9,-hh*.65);g.lineTo(hw*.45,-hh);g.lineTo(hw,-hh*.1);g.lineTo(hw*.52,hh*.95);g.lineTo(-hw*.72,hh*.58);g.closePath();g.clip();
    if(v.im)g.drawImage(v.im,p.sx,p.sy,p.sw,p.sh,-hw,-hh,p.sw,p.sh);
    else{g.fillStyle=['#263d50','#314b72','#42576c'][i%3];g.fillRect(-hw,-hh,p.sw,p.sh)}
    // The shard stays transparent outside the original painted pixels; do not tint the destination scene.
    g.restore();
    if(age<.63&&!p.settled){g.globalAlpha=(1-age/.63)*.7;g.strokeStyle=i%3?'#36bdff':'#eeffff';g.lineWidth=1.6;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);g.stroke()}
   }
   g.restore();
  }
 }
 function inspect(){return events.map(v=>({pieces:v.pieces.length,settled:v.pieces.filter(p=>p.settled).length,age:v.age,maxY:Math.max(...v.pieces.map(p=>p.y)),ground:v.ground}))}
 root.SF_SHATTER=Object.freeze({reset,explode,update,draw,inspect});
})(typeof window==='object'?window:globalThis);
