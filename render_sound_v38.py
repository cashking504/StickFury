"""Original StickFury V38 soundtrack & effects. Deterministic, no external assets."""
import numpy as np, scipy.signal as sig, json, subprocess, pathlib, tempfile
from scipy.io import wavfile
P=pathlib.Path(__file__).parent/'audio-v38'; P.mkdir(exist_ok=True)
SR=44100; RNG=np.random.default_rng(50438); BEAT=round(SR*60/144); N=BEAT*64
def t(d):return np.arange(int(d*SR))/SR
def hz(n):return 440*2**((n-69)/12)
def lp(x,f):return sig.sosfilt(sig.butter(2,f,fs=SR,output='sos'),x)
def bp(x,a,b):return sig.sosfilt(sig.butter(2,[a,b],btype='bandpass',fs=SR,output='sos'),x)
def env(x,a=.008,r=.09):return np.minimum(1,x/a)*np.minimum(1,np.maximum(0,(x[-1]-x)/r))
def chirp(x,a,b,speed=15):return np.sin(2*np.pi*(b*x+(a-b)*(1-np.exp(-speed*x))/speed))
def noise(x,a,b):return bp(RNG.normal(0,1,len(x)),a,b)
def kick(d=.37,big=1):
 x=t(d);return (chirp(x,148,47,25)*np.exp(-x*13)*.92+noise(x,1700,8000)*np.exp(-x*160)*.26)*env(x,.001,.03)*big
def snare(d=.33):
 x=t(d);return (noise(x,720,10500)*np.exp(-x*15)*.84+chirp(x,220,135,28)*np.exp(-x*23)*.55)*env(x,.001,.04)
def hat(d=.11,open=False):
 x=t(d);return noise(x,6600,19000)*np.exp(-x*(13 if open else 45))*env(x,.001,.018)*.72
def tom(f,d=.48):
 x=t(d);return (chirp(x,f*1.6,f,10)*np.exp(-x*7)*.8+noise(x,600,3100)*np.exp(-x*26)*.28)*env(x,.002,.03)
def bass(n,d):
 x=t(d);f=hz(n);ph=2*np.pi*f*x
 w=np.sin(ph)*.63+np.sin(ph*2)*.28+np.sin(ph*3)*.18+np.sin(ph*5)*.09
 return np.tanh(w*2.2)*env(x,.012,.055)*(.70+.30*np.exp(-x*8))
def strings(n,d,pan=0):
 x=t(d);f=hz(n);s=np.zeros(len(x))
 for det in [-.0038,0,.0038]:
  ph=2*np.pi*f*(1+det+pan*.0009)*x+.15*np.sin(2*np.pi*4.1*x)
  s+=sum(np.sin(ph*h)*(-1)**(h+1)/(h**1.28) for h in range(1,9))/3
 return lp(s,2400)*env(x,.22,.30)*(.73+.17*np.sin(2*np.pi*.29*x+pan))
def brass(n,d):
 x=t(d);f=hz(n);p=2*np.pi*f*x+.2*np.sin(2*np.pi*5*x)
 s=sum(np.sin(p*h)*np.exp(-h/4.8)/h**.55 for h in range(1,9))
 return lp(np.tanh(s*1.4),3700)*env(x,.027,.10)*(.65+.25*np.exp(-x*4))
def pluck(n,d):
 x=t(d);f=hz(n);p=2*np.pi*f*x
 return (np.sin(p)+.37*np.sin(p*2)+.20*np.sin(p*3+0.3*np.sin(p*4)))*np.exp(-x*5.6)*env(x,.004,.08)
def swell(d):
 x=t(d);return noise(x,420,10200)*np.sin(np.pi*x/x[-1])**2*.6
def insert(dst,s,start,level,pan=0):
 idx=(int(round(start*BEAT))+np.arange(len(s)))%len(dst)
 # all individual notes shorter than loop
 dst[idx,0]+=s*level*np.sqrt((1-pan)/2);dst[idx,1]+=s*level*np.sqrt((1+pan)/2)
def write_mp3(name,s,lim=.83,bit='112k'):
 assert np.isfinite(s).all(), name
 s=np.tanh(s*1.12)
 peak=np.max(np.abs(s));s=s*(lim/max(peak,1e-8))
 with tempfile.TemporaryDirectory() as tmp:
  a=pathlib.Path(tmp)/'a.wav';wavfile.write(a,SR,(s*32767).astype(np.int16))
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(a),'-codec:a','libmp3lame','-b:a',bit,str(P/name)],check=True)
 print(name,round(len(s)/SR,3),'s',round(float(np.sqrt(np.mean(s*s))),3),'rms',flush=True)
# D minor: i–VI–III–VII, later i–iv–VI–V; original descending motif.
chords=[(38,[50,53,57,62]),(34,[46,50,53,58]),(41,[53,57,60,65]),(36,[48,52,55,60]),
        (38,[50,53,57,62]),(43,[55,58,62,67]),(34,[46,50,53,58]),(33,[45,49,52,57])]
motifs=[[69,72,74,77,76,74,72,69],[70,74,77,81,79,77,74,70],[72,77,81,84,81,79,77,72],[67,72,76,79,77,76,72,67],
        [69,74,77,81,84,81,77,74],[70,74,79,82,81,79,74,70],[70,74,77,82,81,77,74,70],[69,73,76,81,79,76,73,69]]
def track(mode):
 a=np.zeros((N,2));beat=BEAT/SR
 for bar in range(16):
  root,notes=chords[bar%8];m=motifs[bar%8];s=bar*4
  for j,n in enumerate(notes):
   insert(a,strings(n,beat*4.48,(-1)**j),s-.12,.19 if mode=='menu' else .12,(-1)**j*.54)
   if mode!='menu':insert(a,strings(n+12,beat*3.98),s,.047,(-1)**(j+1)*.68)
  if mode=='menu':
   insert(a,bass(root-12,beat*3.9),s,.22)
   for j in [0,2,5,7]:
    insert(a,pluck(m[j],beat*1.75),s+j*.5,.15,(-1)**j*.45)
    insert(a,pluck(m[j],beat*1.3),s+j*.5+.75,.035,(-1)**(j+1)*.7)
   if bar%2==0:insert(a,tom(57,.65),s,.19)
   if bar%4==3:insert(a,swell(beat*1.7),s+2.3,.18)
  else:
   # syncopation + rapid bass guitar/synth pulse
   pattern=[0,.5,1.25,1.5,2,2.75,3,3.5] if mode=='combat' else [0,.75,1.5,2,2.5,3.25,3.5]
   for j,b in enumerate(pattern):
    nn=root-12 if j%4!=3 else root
    insert(a,bass(nn,beat*(.42 if mode=='combat' else .55)),s+b,.28 if mode=='combat' else .34)
   beats=[0,1,2,2.75,3.5] if mode=='combat' else [0,.75,1.5,2.5,3.25]
   for b in beats:insert(a,kick(),s+b,.67 if mode=='combat' else .79)
   for b in ([1,3] if mode=='combat' else [2,3.5]):
    insert(a,snare(),s+b,.56 if mode=='combat' else .59)
    if mode=='boss':insert(a,tom(73),s+b,.42,-.22 if b==2 else .22)
   for j in range(8):
    insert(a,hat(.19 if j in [3,7] else .07,j in [3,7]),s+j*.5,.18 if j%2==0 else .11,(-1)**j*.5)
   if bar%4==3:
    for j in range(4):insert(a,tom(120-j*18,.34),s+3+j*.25,.32,(-1)**j*.45)
    insert(a,swell(beat*1.6),s+2.4,.31)
   # Motif opens up every four bars, heavier low brass for boss.
   if mode=='combat':
    for j in range(8):
     if (bar<4 and j in [1,5]) or (bar%4==2 and j in [3,7]):continue
     insert(a,pluck(m[j],beat*.76),s+j*.5,.13,(-1)**j*.22)
    for j in [0,3,6] if bar%4>=1 else [0,4]:insert(a,brass(m[j]-12,beat*.9),s+j*.5,.20)
   else:
    for j,b in enumerate([0,1.5,2.5,3.25]):
     insert(a,brass(m[[0,2,4,6][j]]-12,beat*(.9 if j!=3 else .5)),s+b,.30)
     insert(a,brass(m[[0,2,4,6][j]]-24,beat*.65),s+b,.13)
    if bar>=8:
     for j in [0,1,3,4,6,7]:insert(a,pluck(m[j],beat*.48),s+j*.5,.10,(-1)**j*.5)
   if bar%4==0:insert(a,noise(t(1.5),5100,16500)*np.exp(-t(1.5)*2.9)*env(t(1.5),.004,.12),s,.30,.32)
 # stereo short filtered delay; circular buffer keeps loop continuous
 a+=np.roll(a[:,::-1],int(.106*SR),axis=0)*.075+np.roll(a,int(.213*SR),axis=0)*.04
 write_mp3(mode+'.mp3',a)
import sys
for mode in ([] if "--fx-only" in sys.argv else ['menu','combat','boss']):track(mode)
# Original Foley-like effects, transient and body components plus organic resonances.
def thud(d=.26,fr=120,rough=1.0):
 x=t(d);return (chirp(x,fr,fr*.39,20)*np.exp(-x*12)*.88+noise(x,110,1350)*np.exp(-x*20)*.52+noise(x,1700,10000)*np.exp(-x*75)*.64*rough)*env(x,.001,.028)
def whoosh(d=.22,lo=280,hi=6000):
 x=t(d);return noise(x,lo,hi)*np.clip(np.sin(np.pi*x/x[-1]),0,1)**1.3*(.65+.35*np.sin(2*np.pi*8*x)**2)
def metallic(d=.32,f=470):
 x=t(d);return (sum(np.sin(2*np.pi*f*h*x)*np.exp(-x*(9+2*h))/h**.7 for h in [1,1.43,2.19,3.77,5.4])*.47+noise(x,1900,13000)*np.exp(-x*44)*.55)*env(x,.001,.04)
def growl(d=.56,f=62):
 x=t(d);f0=f*(1+.12*np.sin(2*np.pi*7*x)+.19*np.exp(-x*7)-.13*x/d)
 phase=2*np.pi*np.cumsum(f0)/SR
 raw=np.tanh(2*(np.sin(phase)+.55*np.sin(2*phase+.5)+.25*np.sin(3*phase)))*(1+.38*np.sin(2*np.pi*28*x))
 breath=noise(x,210,3400)
 y=lp(raw,1800)*.44+bp(raw,240,850)*.42+breath*.26
 return y*env(x,.035,.15)*(.85+.15*np.sin(2*np.pi*9*x))
def acid(d=.65):
 x=t(d);y=noise(x,480,7200)*np.clip(np.sin(np.pi*x/x[-1]),0,1)**.7*.45
 for i in range(10):
  a=i*.044;u=t(.17);z=chirp(u,250+35*i,95+12*i,15)*np.exp(-u*21)*env(u,.005,.025)*.22
  st=int(a*SR);end=min(len(y),st+len(z));y[st:end]+=z[:end-st]
 return y*env(x,.015,.08)
def electric(d=.43):
 x=t(d);p=2*np.pi*(90*x+480*x*x);buzz=np.tanh(1.9*(np.sin(p)+.4*np.sin(p*3.5)))*.35
 crack=noise(x,1600,16000)*(.28+.55*(np.sin(2*np.pi*33*x)>.5))*np.exp(-x*3)
 return (buzz+crack)*env(x,.003,.08)
def chime(notes,d=.65):
 x=t(d);y=np.zeros(len(x))
 for i,n in enumerate(notes):
  u=t(d-i*.065);st=int(i*.065*SR);nn=min(len(u),len(y)-st);u=u[:nn];f=hz(n)
  y[st:st+nn]+=(np.sin(2*np.pi*f*u)+.37*np.sin(2*np.pi*f*2.01*u))*np.exp(-u*5.5)*env(u,.009,.075)*.32
 return y
def blend(*parts):
 n=max(len(y)+int(a*SR) for a,y,v in parts);s=np.zeros(n)
 for a,y,v in parts:
  i=int(a*SR);s[i:i+len(y)]+=v*y
 return s
fx={
'punch':thud(.26,173,.8),'cross':blend((0,thud(.29,142),1),(.008,thud(.17,230,1.2),.42)),
'uppercut':blend((0,thud(.39,118),1),(.015,whoosh(.24,220,4800),.55)),
'flurry':blend((0,thud(.17,184),.86),(.077,thud(.20,157),.77)),
'kick':blend((0,thud(.39,104),1),(.006,thud(.18,246),.37)),
'spinHit':blend((0,thud(.43,93),1),(.008,metallic(.15,185),.37)),
'spin':blend((0,whoosh(.23),.68),(.17,whoosh(.32,170,5300),1)),
'swing':whoosh(.13,380,4100),'kickSwing':whoosh(.28,250,6200),'knife':blend((0,whoosh(.23,1800,11000),.8),(.024,metallic(.33,820),.82)),
'scratch':blend((0,whoosh(.21,800,10500),1),(.07,metallic(.14,420),.45),(.13,whoosh(.23,900,10000),.86)),
'acid':acid(),'gun':blend((0,thud(.32,132,1.8),1),(0,noise(t(.23),2200,15000)*np.exp(-t(.23)*47),.94)),
'rifle':blend((0,thud(.16,175,1.7),.82),(0,noise(t(.13),2600,16500)*np.exp(-t(.13)*61),1)),
'rocket':blend((0,whoosh(.6,90,7200),1),(0,thud(.42,93),.74)),
'boom':blend((0,thud(.76,73),1),(0,noise(t(.72),45,2500)*np.exp(-t(.72)*5),.7)),
'empty':metallic(.10,540),'footstep':thud(.13,86,.17),'jump':whoosh(.19,180,2300),
'dash':whoosh(.28,170,5200),'dodge':whoosh(.23,330,4700),'block':blend((0,metallic(.31,432),.9),(0,thud(.18,121),.48)),
'guard':metallic(.22,260),'bat':thud(.31,104,.7),'wave':chime([62,69,74,77],.92),
'matrix':blend((0,whoosh(.62,100,3500),.65),(0,electric(.6),.40)),
'power':blend((0,electric(.78),.9),(.08,chime([50,57,62,69,74],.92),.67)),
'over':chime([62,57,53,50],1.06),
'lightning':electric(.33),'lightningImpact':blend((0,electric(.49),.89),(0,thud(.45,77),1)),
'monsterHurt':growl(.42,77),'monsterDown':growl(.78,52),'monsterRoar':growl(.94,62),'bossRoar':growl(1.12,38),
'monsterWing':blend((0,whoosh(.37,95,2600),1),(0,growl(.38,92),.35)),
'combo':chime([76,81,88],.32),'pickup':chime([74,81,86],.50),'test':blend((0,thud(.29,140),.75),(.26,electric(.32),.65),(.59,chime([62,69,74,81],.67),.7))
}
# Individually normalize; fixed stored gain differences preserve impact hierarchy.
meta={};pieces=[];offset=0
for k,y in fx.items():
 y=np.tanh(y*1.25);y=y/max(np.max(abs(y)),1e-8)*.88
 y*=env(np.arange(len(y))/SR,.0015,.025)
 # MP3 frames add a little pre/post ringing; generous gaps separate samples.
 pad=np.zeros(int(.12*SR));pieces += [y,pad];meta[k]=[round(offset/SR,6),round(len(y)/SR,6)];offset+=len(y)+len(pad)
write_mp3('effects.mp3',np.concatenate(pieces),.48,'96k')
(P/'manifest.json').write_text(json.dumps(meta,separators=(',',':')))
