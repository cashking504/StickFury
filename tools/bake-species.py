# Two higher-res original creature rigs, tightly packed seam-free sprite cells.
# Use only project asset processing (not runtime image manipulation).
import numpy as np,json
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
p=Path('species-review')
art=Image.open(p/'species-source-v1.png').convert('RGBA')
boxes={'wing':[(53,7,531,516),(674,5,1424,518)],'claw':[(44,520,494,1017),(647,566,1530,1020)]}
# ankle, knee, hip; front/rear arm, eye / head, hinged jaw, wings.
params={
 'wing':{'feet':[(.29,.96,.31,.70),(.76,.96,.67,.73)],'hands':[(.34,.72,.39,.47),(.89,.71,.68,.47)],'neck':(.67,.36),'eye':(.90,.27),'mouth':(.955,.36),'wing':True},
 'claw':{'feet':[(.14,.96,.26,.70),(.75,.96,.68,.70)],'hands':[(.42,.72,.35,.43),(.87,.74,.73,.46)],'neck':(.69,.27),'eye':(.91,.21),'mouth':(.948,.30),'wing':False},
}
seq={'walk':8,'idle':5,'wind':3,'recoil':3,'fall':4,'strike':3}
N=49
yy,xx=np.mgrid[0:1:complex(N),0:1:complex(N)].astype(np.float32)
def weight(cx,cy,sx,sy):return np.exp(-((xx-cx)/sx)**2-((yy-cy)/sy)**2)
def transform(kind,mode,t):
 q=params[kind];ph=t*2*np.pi;dx=np.zeros_like(xx);dy=dx.copy()
 def add(x,y,w): 
  nonlocal dx,dy
  dx+=x*w;dy+=y*w
 if mode=='strike':
  # Preserve full-res attack artwork itself, then subtle recoil in follow-through.
  if t<.34:return np.stack([dx,dy],-1)
  r=np.sin((t-.34)/.66*np.pi*.5);add(-.025*r,.018*r,weight(.68,.47,.43,.5));return np.stack([dx,dy],-1)
 idle=mode=='idle';walking=mode=='walk';wind=mode=='wind';recoil=mode=='recoil';fall=mode=='fall'
 if walking:
  body=.014*np.sin(ph*2);add(.018*np.sin(ph),body,weight(.52,.49,.30,.39))
 elif idle:add(.007*np.sin(ph),-.016*np.sin(ph),weight(.55,.38,.34,.34))
 elif wind:add(-.035*t,.045*t,weight(.54,.50,.36,.39))
 elif recoil:
  f=np.sin(np.pi*t);add(-.065*f,-.025*f,weight(.72,.37,.4,.46))
 elif fall:
  f=np.sin(t*np.pi*.65);add(-.018*f,.044*f,weight(.65,.36,.36,.35))
 for j,(ax,ay,kx,ky) in enumerate(q['feet']):
  p0=ph+j*np.pi
  if walking:
   forward=.045*np.sin(p0);lift=-.067*max(0,np.cos(p0));add(forward,lift,weight(ax,ay,.12,.15));add(.45*forward,.55*lift,weight(kx,ky,.14,.15))
  if fall:add((.052 if j==0 else -.040)*t,-.09*t,weight(ax,ay,.18,.18));add(0,-.04*t,weight(kx,ky,.16,.20))
 for j,(ax,ay,sx,sy) in enumerate(q['hands']):
  p0=ph+j*np.pi
  if walking or idle:add((.032 if walking else .014)*np.sin(p0),-.018*np.cos(p0),weight(ax,ay,.18,.24))
  if wind:add(-.05*t,-.045*t,weight(ax,ay,.19,.25))
  if recoil:add(-.05*np.sin(np.pi*t),-.055*np.sin(np.pi*t),weight(ax,ay,.19,.25))
  if fall:add(-.03*t,-.085*t,weight(ax,ay,.18,.24))
 nx,ny=q['neck'];ex,ey=q['eye'];mx,my=q['mouth']
 head=weight(ex,ey,.20,.16);jaw=weight(mx,my+.027,.085,.07)*np.clip((yy-my+.015)/.04,0,1)
 jawamt=.018*(1+np.sin(ph)) if idle or walking else .055*t if wind else .045*np.sin(np.pi*t) if recoil else .02
 add(.006*np.sin(ph),-.010*np.sin(ph),head);add(.004,jawamt,jaw)
 if kind=='wing':
  wing=weight(.26,.20,.33,.28)
  a=.016*np.sin(ph) if idle else .025*np.sin(ph) if walking else .04*t if wind else -.024*np.sin(np.pi*t) if recoil else .055*t
  add(-a*.65,a,wing)
 return np.stack([dx,dy],-1)
def clean(im):
 z=np.asarray(im).astype(np.float32)/255;a=z[:,:,3]
 lab,n=nd.label(a>.18);count=np.bincount(lab.ravel());count[0]=0;main=lab==np.argmax(count)
 near=nd.binary_dilation(main,iterations=2)
 a=np.clip((a-.035)/.965,0,1)*near
 rgb=np.clip((z[:,:,:3]-.5)*1.05+.53,0,1)
 return np.dstack((rgb*a[:,:,None],a))
def bake(source,d,h):
 sh,sw=source.shape[:2];w=round(h*sw/sh);px,py=round(w*.13),round(h*.13)
 Y,X=np.mgrid[-py:h+py,-px:w+px].astype(np.float32);X=(X+.5)/w;Y=(Y+.5)/h
 u=X.copy();v=Y.copy()
 for _ in range(4):
  c=[np.clip(v,0,1)*(N-1),np.clip(u,0,1)*(N-1)]
  u=X-nd.map_coordinates(d[:,:,0],c,order=1,mode='nearest');v=Y-nd.map_coordinates(d[:,:,1],c,order=1,mode='nearest')
 c=[v*sh-.5,u*sw-.5]
 out=np.stack([nd.map_coordinates(source[:,:,i],c,order=1,mode='constant',cval=0,prefilter=False) for i in range(4)],-1)
 alpha=out[:,:,3];rgb=np.divide(out[:,:,:3],alpha[:,:,None],out=np.zeros_like(out[:,:,:3]),where=alpha[:,:,None]>.004)
 im=Image.fromarray((np.clip(np.dstack([rgb,alpha]),0,1)*255+.5).astype(np.uint8),'RGBA')
 b=im.getbbox();im=im.crop(b)
 return im,[(b[0]-px)/w,(b[1]-py)/h,im.width/w,im.height/h]
for kind,b in boxes.items():
 source=[clean(art.crop(b[0])),clean(art.crop(b[1]))];frames={};items=[]
 for mode,n in seq.items():
  for i in range(n):
   t=i/n if mode in ('walk','idle') else (i+.1)/n
   # Slightly larger high-detail held and attack cells; moving frames retain
   # sharp source at mobile backing resolutions without enormous textures.
   h=370 if mode in ('idle','strike') else 330
   im,a=bake(source[mode=='strike'],transform(kind,mode,t),h)
   items.append((mode,i,im,a))
 W=1536; x=y=2;rh=0;placements=[]
 for mode,i,im,a in items:
  w,h=im.size
  if x+w+2>W:x=2;y+=rh+2;rh=0
  placements.append((mode,im,a,x,y));x+=w+2;rh=max(rh,h)
 H=y+rh+2;atlas=Image.new('RGBA',(W,H))
 for mode,im,a,x,y in placements:
  atlas.paste(im,(x,y));frames.setdefault(mode,[]).append([x,y,im.width,im.height,*[round(v,6) for v in a]])
 atlas.save(p/f'species-{kind}-v1.webp',quality=90,method=4,alpha_quality=100)
 (p/f'species-{kind}-meta.json').write_text(json.dumps({'w':W,'h':H,'frames':frames},separators=(',',':')))
 print(kind,atlas.size,(p/f'species-{kind}-v1.webp').stat().st_size,flush=True)
