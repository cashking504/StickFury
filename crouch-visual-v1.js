/* Stick Fury original-art crouch renderer v1.0.0.
   Pure visual adapter. Claude supplies a normalized depth 0..1.
   No input, movement, collision, attack timing or damage logic here.
   Draw at the original sprite's foot anchor. Supports both original atlases. */
(function(root){
'use strict';
const N=444,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const painted={
 pivot:[232,244],top:[[0,0],[444,0],[444,236],[286,236],[280,250],[254,264],[221,263],[190,249],[170,236],[0,236]],floor:426,
 back:{hip:[205,245],knee:[173,300],ankle:[112,376],thigh:[[166,236],[234,232],[237,260],[202,315],[154,332],[132,303]],shin:[[158,277],[205,290],[201,325],[158,371],[140,398],[81,387],[83,351],[116,316]],boot:[[91,352],[155,356],[163,408],[153,434],[57,436],[50,404],[64,377]]},
 front:{hip:[258,247],knee:[308,301],ankle:[307,375],thigh:[[230,229],[278,230],[316,263],[342,304],[319,329],[278,321],[246,288],[216,264]],shin:[[281,283],[332,276],[350,304],[337,378],[277,396],[256,354],[269,318]],boot:[[270,352],[340,352],[353,378],[378,395],[379,435],[251,435],[249,395]]}
};
const vec=v=>v.map(n=>n*N/112),poly=a=>a.map(vec);
const vector={pivot:vec([55,56]),top:poly([[0,0],[112,0],[112,52],[88,52],[71,52],[64,61],[46,61],[41,53],[0,53]]),floor:99*N/112,
 back:{hip:vec([51,56]),knee:vec([45,75]),ankle:vec([41,93]),thigh:poly([[44,51],[57,52],[54,75],[48,82],[37,79],[36,73]]),shin:poly([[39,72],[52,73],[49,91],[46,96],[34,96],[34,87]]),boot:poly([[32,87],[46,85],[50,89],[57,91],[57,100],[31,100],[30,94]])},
 front:{hip:vec([59,56]),knee:vec([65,75]),ankle:vec([69,93]),thigh:poly([[52,51],[64,50],[73,73],[74,79],[65,83],[56,79],[52,66]]),shin:poly([[59,72],[71,71],[77,91],[74,97],[62,97],[60,85]]),boot:poly([[61,87],[73,85],[78,90],[85,92],[85,100],[59,100],[59,94]])}};
function geometry(part,depth,pivot){
 const A=[part.hip[0]-15*depth,part.hip[1]+66*depth],B=part.ankle.slice();
 const L1=Math.hypot(part.knee[0]-part.hip[0],part.knee[1]-part.hip[1]),L2=Math.hypot(part.ankle[0]-part.knee[0],part.ankle[1]-part.knee[1]);
 const dx=B[0]-A[0],dy=B[1]-A[1],d=Math.max(.01,Math.hypot(dx,dy)),u=clamp((L1*L1-L2*L2+d*d)/(2*d),-L1,L1),h=Math.sqrt(Math.max(0,L1*L1-u*u));
 // Both knees flex toward the facing direction; feet remain planted.
 const knee=[A[0]+dx/d*u+dy/d*h,A[1]+dy/d*u-dx/d*h];
 return {hip:A,knee:[mix(part.knee[0],knee[0],Math.min(1,depth*4)),mix(part.knee[1],knee[1],Math.min(1,depth*4))],ankle:B};
}
function draw(ctx,img,isVector,depth,size=204,x=0,y=0,facing=1){
 if(!img||!img.width||!img.height)return false;
 const d=clamp(Number(depth)||0,0,1),p=isVector?vector:painted,sw=img.width/4,sh=img.height/(isVector?5:2);
 ctx.save();ctx.translate(x,y);ctx.scale((facing<0?-1:1)*size/N,size/N);ctx.translate(-222,-p.floor);
 function crop(points){ctx.beginPath();ctx.moveTo(...points[0]);for(const v of points.slice(1))ctx.lineTo(...v);ctx.closePath();ctx.clip();ctx.drawImage(img,0,0,sw,sh,0,0,N,N)}
 function part(poly,a,b,A,B){const sa=Math.atan2(b[1]-a[1],b[0]-a[0]),da=Math.atan2(B[1]-A[1],B[0]-A[0]),r=Math.hypot(B[0]-A[0],B[1]-A[1])/Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1]));ctx.save();ctx.translate(...A);ctx.rotate(da);ctx.scale(r,1);ctx.rotate(-sa);ctx.translate(-a[0],-a[1]);crop(poly);ctx.restore()}
 function leg(q){const k=geometry(q,d,p.pivot);part(q.thigh,q.hip,q.knee,k.hip,k.knee);part(q.shin,q.knee,q.ankle,k.knee,k.ankle);ctx.save();crop(q.boot);ctx.restore()}
 if(d<.005){ctx.drawImage(img,0,0,sw,sh,0,0,N,N)}
 else{leg(p.back);leg(p.front);ctx.save();ctx.translate(p.pivot[0]-15*d,p.pivot[1]+66*d);ctx.rotate(.11*d);ctx.translate(-p.pivot[0],-p.pivot[1]);crop(p.top);ctx.restore()}
 ctx.restore();return true;
}
root.SF_CROUCH=Object.freeze({version:'crouch-visual-1.0.0',draw,geometry:(isVector,depth)=>{const p=isVector?vector:painted;return {back:geometry(p.back,clamp(depth,0,1),p.pivot),front:geometry(p.front,clamp(depth,0,1),p.pivot)}}});
})(typeof window!=='undefined'?window:globalThis);
