# Game sprite asset pipeline: seam-free inverse sampling with alpha-premultiplied
# interpolation and small, tightly cropped frames. No live mesh or filters.
import numpy as np,json,sys,os
from scipy import ndimage as nd
from PIL import Image,ImageFilter
from pathlib import Path
p=Path(os.environ.get('SF_OUT','polish-review'))
src=Path(os.environ.get('SF_ASSETS','.'))
grid=json.loads((p/'rig-grid.json').read_text()); N=grid['N']
base=[[22,10,321,258],[22,277,327,530],[25,547,307,795],[11,813,313,1063],[55,5,451,249],[76,257,433,545],[61,545,441,830],[61,831,429,1118],[12,1118,445,1530]]
attack=[[1074,13,1441,258],[1067,276,1448,529],[1057,555,1443,793],[1035,822,1447,1062],[530,8,1002,247],[518,256,1007,543],[518,547,1018,828],[516,839,1022,1116],[465,1128,1009,1530]]
regular=Image.open(src/'monster-atlas-v1.webp').convert('RGBA')
boss=Image.open(src/'campaign-boss-atlas-v1.webp').convert('RGBA')
def cleaned(im):
 a=np.asarray(im).astype(np.float32)/255
 alpha=a[:,:,3]
 # Background-key residue: retain the actual connected opaque creature and
 # close small holes, but remove isolated chroma flecks and translucent haze.
 mask=alpha>.22
 lab,n=nd.label(mask)
 counts=np.bincount(lab.ravel());counts[0]=0
 chosen=np.flatnonzero(counts>=max(12,int(counts.max()*.005)))
 main=np.isin(lab,chosen)
 near=nd.binary_dilation(main,iterations=2)
 clean=np.clip((alpha-.08)/.92,0,1)*near
 # modest local contrast without creating a glowing/dark edge
 rgb=a[:,:,:3]
 rgb=np.clip((rgb-.5)*1.075+.52,0,1)
 return np.dstack((rgb*clean[:,:,None],clean))
def pose_frame(source,delta,h):
 sh,sw=source.shape[:2]; w=round(h*sw/sh)
 padx,pady=round(w*.18),round(h*.16)
 yy,xx=np.mgrid[-pady:h+pady,-padx:w+padx].astype(np.float32)
 X=(xx+.5)/w;Y=(yy+.5)/h
 u=X.copy();v=Y.copy()
 field=np.asarray(delta,dtype=np.float32).reshape(N,N,2)
 for _ in range(4):
  coords=[np.clip(v,0,1)*(N-1),np.clip(u,0,1)*(N-1)]
  u=X-nd.map_coordinates(field[:,:,0],coords,order=1,mode='nearest')
  v=Y-nd.map_coordinates(field[:,:,1],coords,order=1,mode='nearest')
 coords=[v*sh-.5,u*sw-.5]
 out=np.stack([nd.map_coordinates(source[:,:,i],coords,order=1,mode='constant',cval=0,prefilter=False) for i in range(4)],axis=2)
 a=out[:,:,3]; rgb=np.divide(out[:,:,:3],a[:,:,None],out=np.zeros_like(out[:,:,:3]),where=a[:,:,None]>.005)
 rgba=(np.clip(np.dstack((rgb,a)),0,1)*255+.5).astype('uint8')
 im=Image.fromarray(rgba,'RGBA')
 crop=im.getbbox()
 if crop is None:raise ValueError('empty frame')
 im=im.crop(crop)
 return im,[(crop[0]-padx)/w,(crop[1]-pady)/h,im.width/w,im.height/h]
def pack(items):
 # Each frame packed with a 2px border and shelves, avoiding padded mega-cells.
 width=1536
 rows=[];x=2;y=2;rh=0
 for mode,j,im,area in items:
  w,h=im.size
  if x+w+2>width:x=2;y+=rh+2;rh=0
  rows.append((mode,j,im,area,x,y));x+=w+2;rh=max(rh,h)
 height=y+rh+2
 atlas=Image.new('RGBA',(width,height))
 meta={}
 for mode,j,im,area,x,y in rows:
  atlas.paste(im,(x,y));meta.setdefault(mode,[]).append([x,y,im.width,im.height,*[round(v,6) for v in area]])
 return atlas,meta
for id in range(9):
 art=regular if id<4 else boss
 sources={False:cleaned(art.crop(base[id])),True:cleaned(art.crop(attack[id]))}
 h=218 if id<4 else 258 if id<8 else 292
 items=[]
 for mode,poses in grid['poses'][id].items():
  for j,delta in enumerate(poses):
   im,area=pose_frame(sources[mode=='strike'],delta,h)
   items.append((mode,j,im,area))
 # layout groups, each frame has exact anchor/rectangle
 atlas,meta=pack(items)
 dest=p/f'sharp-{id}.webp'
 atlas.save(dest,quality=88,method=4,alpha_quality=100)
 (p/f'sharp-meta-{id}.json').write_text(json.dumps({'w':atlas.width,'h':atlas.height,'frames':meta},separators=(',',':')))
 print(id,atlas.size,round(dest.stat().st_size/1024),flush=True)
