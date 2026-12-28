"""Original V123 model authoring. Run with Python 3, NumPy and SciPy. +Z forward, Y up.
Analytic loft surfaces, sculpt fields, generated textile and skin maps. No imported vertices.
"""
import numpy as np, struct,json,zlib,math,sys
from pathlib import Path
from scipy.interpolate import PchipInterpolator as spline
from collections import defaultdict
from math import sin,cos,sqrt,exp,pi
D=Path('public/art')
tau=2*pi
level=int(sys.argv[1]) if len(sys.argv)>1 else 2
hi=level==2
mid=level==1
detail=[.42,.66,1][level]
def sat(x):return np.clip(x,0,1)
def lerp(a,b,u):return a+(b-a)*u
def fade(a,b,x):
 t=sat((x-a)/(b-a));return t*t*(3-2*t)
def normal(a):return a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12)
def mix(a,b,u):return a+(np.array(b)-a)*np.asarray(u)[...,None]
def meshgrid(n,m):
 return np.meshgrid(np.linspace(0,1,n+1),np.linspace(0,1,m+1))
def vec(*x):return np.stack(np.broadcast_arrays(*x),axis=-1)
def C(s):return np.array(list(bytes.fromhex(s)))/255
def E(x):return np.exp(-x*x)
def field(x,y,a,b,w,h):return E((x-a)/w)*E((y-b)/h)
def png(x):
 def blk(k,r):return struct.pack('>I',len(r))+k+r+struct.pack('>I',zlib.crc32(k+r))
 h,w,_=x.shape
 return b'\x89PNG\r\n\x1a\n'+blk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+blk(b'IDAT',zlib.compress(b''.join(b'\0'+v.tobytes() for v in (sat(x)*255+.5).astype('u1')),8))+blk(b'IEND',b'')
g=dict(asset={'version':'2.0','generator':'HMK | Blossom atelier, edition 123'},buffers=[],bufferViews=[],accessors=[],meshes=[],skins=[],nodes=[],materials=[],images=[],textures=[],animations=[],scenes=[{'nodes':[]}],scene=0)
binary=bytearray()
def view(b):
 k=len(g['bufferViews']);g['bufferViews'].append(dict(buffer=0,byteOffset=len(binary),byteLength=len(b)));binary.extend(b);binary.extend(bytes(-len(b)%4));return k
def acc(a,kind='f',bounds=False):
 a=np.asarray(a,{'f':'<f4','B':'u1','I':'<u4','H':'<u2'}[kind])
 assert np.isfinite(a).all()
 data=dict(bufferView=view(a.tobytes()),count=len(a),componentType=dict(f=5126,B=5121,H=5123,I=5125)[kind],type={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}[a.shape[1] if a.ndim>1 else 1])
 if bounds:data.update(min=a.min(0).reshape(-1).tolist(),max=a.max(0).reshape(-1).tolist())
 g['accessors'].append(data);return len(g['accessors'])-1
mats={}
def mat(name,color,rough=.66,metal=0,texture=None):
 p=dict(baseColorFactor=[*(C(color)**2.2),1],roughnessFactor=rough,metallicFactor=metal)
 if texture is not None:
  idx=len(g['images']);g['images'].append(dict(bufferView=view(png(texture)),mimeType='image/png',name=name+' weave'))
  g['textures'].append(dict(source=idx));p['baseColorTexture']=dict(index=idx)
 mats[name]=len(g['materials']);g['materials'].append(dict(name=name,pbrMetallicRoughness=p,doubleSided=True))
def lips(x):
 w=sat(1-(x/.284)**2)
 line=-.611+.046*(x/.28)**2-.008*E(x/.058)
 return line,w**.7
def complexion(n):
 u,v=meshgrid(n-1,n-1);x=np.abs(u-.5)*2.14;y=v*2.65-1.23
 a=mix(C('f8d4be'),C('cc796f'),.28*E((x-.875)/.21)+.12*E((y+1.12)/.15))
 a=mix(a,C('f46779'),.39*field(x,y,.566,-.279,.322,.217)+.19*field(x,y,.018,-.344,.19,.14))
 a=mix(a,C('b05a66'),.44*field(x,y,.405,.1,.316,.124)+.17*field(x,y,.384,-.12,.29,.049))
 a=mix(a,C('a7534d'),.21*field(x,y,.129,-.28,.05,.139)+.27*field(x,y,0,-.411,.166,.028))
 a=mix(a,C('fff4d6'),.53*field(x,y,0,-.295,.059,.025)+.27*field(x,y,0,-.11,.04,.193)+.17*field(x,y,.41,-.203,.18,.055))
 line,w=lips(x);d=y-line
 th=(.06+.024*E((x-.079)/.057))*w
 a=mix(a,C('ad5c55'),.26*field(x,y,0,-.723,.19,.042))
 a=mix(a,C('c24759'),fade(.029,-.012,d-th)*fade(.025,-.014,-.08*w-d)*fade(.31,.255,x))
 a=mix(a,C('f88387'),.84*field(x,d,0,-.044,.224,.035))
 a=mix(a,C('83293d'),.9*E(d/.011)*fade(.3,.21,x))
 a=mix(a,C('ffe2ce'),.63*field(x,d,.074,-.044,.048,.008))
 return a
def eyeMap(n):
 u,v=meshgrid(n-1,n-1);x=(u-.5)*3.2;y=(v-.5)*3.2
 r=np.hypot(x,y);a=np.arctan2(y,x)
 base=mix(C('fffbef'),C('cd8c88'),.58*fade(.7,1.7,r))
 rays=(np.sin(a*47+np.sin(a*32)*2+r*6)+np.cos(a*106+r*2)+np.sin(a*67-r*3))*.048
 iris=mix(C('321b26'),C('bf7340'),sat(1.08-.68*r-.36*y+rays))
 iris=mix(iris,C('1c101c'),fade(.714,.984,r))
 iris=mix(iris,C('1a101c'),fade(.55,.48,r))
 base=mix(base,iris,fade(1.015,.99,r))
 base=mix(base,C('3b2637'),.31*fade(.05,.63,y))
 for i,j,s in [(-.31,.38,.164),(-.06,.48,.062),(.36,-.38,.061)]:
  base=mix(base,C('fffdee'),fade(s,s*.79,np.hypot(x-i,y-j)))
 return base
def strands():
 u,v=meshgrid(511,255)
 line=u+.009*np.sin(v*7+u*14)
 c=.26+.075*np.sin(line*67)+.056*np.sin(line*241)+.069*np.sin(line*723)+.036*np.sin(line*1213)+.28*E((v-.41-.058*np.cos(19*u))/.094)+.104*E((v-.83)/.15)
 return mix(C('120d1b'),C('875247'),sat(c))
def textile(n):
 u,v=meshgrid(n-1,n-1)
 c=mix(C('fff1e2'),C('d2638e'),.29+.4*(1-v)+.1*np.cos(4*pi*u))
 c=mix(c,C('b786c7'),.22*E((v-.12)/.12))
 # Mirrored flowering plum boughs between scalloped double gold hems.
 x=np.abs(u-.5)*2
 y=v
 edge=.047+.055*(1-np.cos(tau*u))*.5
 thread=np.maximum.reduce([E((y-edge)/.006),E((y-edge+.019)/.0023),E((y-.95)/.009)])
 bough=.19+.137*np.sin(14*x)+.4*x
 branch=E((y-bough)/.0036)*fade(.91,.28,x)
 for i in range(8):
  px=.052+.108*i;py=.19+.137*sin(14*px)+.4*px;w=.032+.01*(i%3)
  dx=(x-px)*.62;dy=y-py;r=np.hypot(dx,dy);theta=np.arctan2(dy,dx)
  d=r-w*(.79+.205*np.cos(5*theta))
  c=mix(c,C('fff8e3'),.86*fade(.003,-.002,d))
  thread=np.maximum(thread,E(d/.0018)+E(r/.009))
  for k in [-1,1]:
   leaf=E((dx-k*.043)/.019)*E((dy+.048-(dx-k*.043)*k)/.008)
   thread=np.maximum(thread,leaf)
 c=mix(c,C('ffedd8'),.65*branch)
 return mix(c,mix(C('9e512b'),C('ffdc88'),.6+.33*np.cos(73*u+68*v)),sat(thread+.86*branch))
mat('Porcelain','ffffff',.73,0,complexion([384,512,1024][level]))
mat('Hazel','ffffff',.36,0,eyeMap(256))
mat('Chestnut','ffffff',.49,0,strands())
mat('Brocade','ffffff',.54,0,textile(1024 if hi else 512))
for args in [('Skin','f6cdb5',.71),('Ink','301523'),('Crease','b7796e'),('Brow','583237'),('Satin','ffa6be',.48),('Peony','d85080',.59),('Tulle','ffe9db',.52),('Gold','f6bc65',.27,.61),('Garnet','d91e5f',.23,.34),('Pearl','fff4df',.28,.24),('Lilac','cf9dd1',.55),('Silk','593032',.5)]:mat(*args)
bones={};pos={}
def bone(name,parent,x,y,z):
 k=len(bones);bones[name]=k;pos[name]=np.array([x,y,z],float)
 g['nodes'].append(dict(name=name,translation=(pos[name]-pos.get(parent,0)).tolist()))
 if parent:g['nodes'][bones[parent]].setdefault('children',[]).append(k)
 else:g['scenes'][0]['nodes'].append(k)
bone('Root',None,0,0,0)
parent='Root'
for name,y in [('Pelvis',.914),('Spine',1.032),('Chest',1.166),('UpperChest',1.285),('Neck',1.4),('Head',1.493)]:
 bone(name,parent,0,y,0);parent=name
for k,s in [(-1,'L'),(1,'R')]:
 for name,parent,x,y,z in [('Shoulder','UpperChest',.087,1.363,0),('UpperArm','Shoulder'+s,.194,1.332,0),('Forearm','UpperArm'+s,.246,1.048,.012),('Hand','Forearm'+s,.294,.823,.084),('Fingers','Hand'+s,.304,.754,.096),('Thigh','Pelvis',.092,.898,0),('Shin','Thigh'+s,.092,.493,.018),('Foot','Shin'+s,.092,.099,-.005),('Toes','Foot'+s,.092,.048,.12),('Earring','Head',.101,1.531,.004)]:
  bone(name+s,parent,k*x,y,z)
for section,x,z in [('Back',0,-.129),('SideL',-.168,-.115),('SideR',.168,-.115),('FrameL',-.108,.09),('FrameR',.108,.09)]:
 parent='Head'
 for i,y in enumerate([1.535,1.366,1.181]):
  name=section+str(i);bone(name,parent,x,y,z);parent=name
for j in range(8):
 a=tau*j/8;bone('Pleat'+str(j),'Pelvis',.14*sin(a),.958,.14*cos(a))
inverses=[]
for name in bones:
 m=np.eye(4);m[:3,3]=-pos[name];inverses.append(m.T.reshape(16))
g['skins'].append(dict(inverseBindMatrices=acc(inverses),joints=list(bones.values()),skeleton=0))
# Mesh batches carry sparse skin influences and relative expression deltas.
groups=defaultdict(list)
def weights(y,stops):
 out={};last=1
 for i,(name,top) in enumerate(stops):
  ramp=fade(top,stops[i+1][1],y) if i<len(stops)-1 else 0
  out[name]=last-ramp;last=ramp
 return out
def add(key,matname,p,b='Head',uv=None,targets=None,flip=False,seam=False,tint=None):
 h,w=p.shape[:2];idx=np.arange(h*w).reshape(h,w)[:-1,:-1].flatten()
 idx=(idx[:,None]+np.array([0,1,w,1,1+w,w])).reshape(-1,3)
 if flip:idx=idx[:,::-1]
 if isinstance(b,str):b={b:1}
 j=np.zeros((h,w,4),dtype='u1');wt=np.zeros((h,w,4));slot=np.zeros((h,w),int)
 for name,mask in b.items():
  mask=np.broadcast_to(mask,(h,w));ii,jj=np.where(mask>1e-6);ss=slot[ii,jj]
  j[ii,jj,ss]=bones[name];wt[ii,jj,ss]=mask[ii,jj];slot[ii,jj]+=1
 assert np.allclose(wt.sum(-1),1,atol=1e-5)
 def norms(p):
  q=p.reshape(-1,3);tri=q[idx]
  n=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);a=np.zeros_like(q)
  for i in range(3):np.add.at(a,idx[:,i],n)
  a=a.reshape(h,w,3)
  if seam:a[:,0]=a[:,-1]=a[:,0]+a[:,-1]
  return normal(a).reshape(-1,3)
 cols=np.broadcast_to(np.array(tint if tint is not None else [1.,1.,1.]),p.shape).reshape(-1,3)
 attr={'POSITION':p.reshape(-1,3),'NORMAL':norms(p),'JOINTS_0':j.reshape(-1,4),'WEIGHTS_0':wt.reshape(-1,4),'COLOR_0':cols}
 if uv is not None:attr['TEXCOORD_0']=uv.reshape(-1,2)
 tg={k:{'POSITION':(q-p).reshape(-1,3),'NORMAL':norms(q)-attr['NORMAL']} for k,q in (targets or {}).items()}
 groups[(key,matname,tuple(tg))].append((attr,idx,tg))
def strand(key,material,path,width,b='Head',N=6,ratio=1,ref=(0,0,1),targets=None,**kw):
 def tube(points):
  tang=normal(np.gradient(points,axis=0))
  X=normal(np.cross(tang,ref));Y=normal(np.cross(tang,X))
  a=np.linspace(0,tau,N+1)[None,:,None];r=np.broadcast_to(width,len(points))[:,None,None]
  return points[:,None,:]+r*(X[:,None,:]*np.cos(a)+Y[:,None,:]*np.sin(a)*ratio)
 add(key,material,tube(path),b,seam=True,targets={k:tube(v) for k,v in (targets or {}).items()},**kw)
def bead(key,m,center,scale,b='Head',n=7):
 u,v=meshgrid(n,max(4,n//2));a=u*tau;e=(v-.5)*pi
 add(key,m,vec(np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e))*scale+center,b,seam=True)
def along(pts,n):
 return spline(np.linspace(0,1,len(pts)),pts)(np.linspace(0,1,n))
def hoop(key,m,p,r,b='Head',**kw):strand(key,m,np.array(p),r,b,ref=(0,1,0),**kw)


g['samplers']=[dict(wrapS=33071,wrapT=33071)]
for t in g['textures'][:2]:t['sampler']=0
# Continuous head surface in local facial coordinates.
def face(x,y,z):
 X=np.abs(x);d=y-lips(x)[0];w=lips(x)[1]
 return z+(.058*field(X,y,.49,-.232,.32,.26)-.061*field(X,y,.41,.021,.238,.146)
 +.033*field(X,y,.41,.226,.27,.09)
 +.138*field(x,y,0,-.127,.114,.318)+.131*field(x,y,0,-.292,.132,.118)
 +.054*field(X,y,.121,-.337,.078,.068)-.027*field(X,y,.095,-.385,.045,.027)
 +.06*field(x,y,0,-.575,.39,.205)+(.041*E((d-.034)/.037)+.055*E((d+.042)/.044)-.012*E(d/.011))*w
 +.045*field(x,y,0,-.893,.234,.124))
pr=spline([-1.19,-1.16,-1.07,-.93,-.73,-.44,-.18,.09,.4,.78,1.12,1.32,1.37],[
 [.006,.007,.51],[.19,.239,.466],[.36,.477,.293],[.514,.64,.167],[.681,.776,.029],[.852,.871,-.033],[.936,.976,-.108],[.966,1.01,-.128],[.976,1.038,-.144],[.909,.942,-.154],[.651,.638,-.16],[.331,.29,-.19],[.01,.01,-.19]])
def front(x,y):
 r,l,c=pr(y).T
 return face(x,y,l*np.sqrt(sat(1-(x/r)**2))+c)
def head(x,y,z):return vec(x,y,z)*.104+[0,1.596,0]
u,v=meshgrid([46,68,94][level],[39,56,82][level])
a=2*u-1;a=1.415*a+(pi-1.415)*a**5
y=spline([0,.12,.58,.83,1],[-1.19,-.82,-.172,.38,1.37])(v)
r,l,c=np.moveaxis(pr(y),-1,0)
x=r*np.sin(a);z=l*np.cos(a)+c
z=lerp(z,face(x,y,z),fade(0,.6,np.cos(a)))
P=head(x,y,z);corner=field(np.abs(x),y,.253,-.597,.17,.143)*fade(0,.6,z)
def mouth(rise,stretch,push):
 return P+vec(stretch*x*corner,rise*corner,push*field(x,y,0,-.64,.26,.08)*fade(0,.5,z))
add('Portrait','Porcelain',P,uv=vec(.5+x/2.14,(y+1.23)/2.65),seam=True,targets={'Smile':mouth(.007,.019,.0002),'Sad':mouth(-.009,-.003,-.001),'Surprise':mouth(-.002,-.022,.003)})
for s in [-1,1]:
 bead('Ears','Skin',head(.93*s,-.285,-.017),(.014,.026,.014),n=[6,9,13][level])
 u,v=meshgrid([14,21,30][level],[4,7,11][level])
 def eye(t,h,blink=0,wide=0):
  d=np.sin(t*pi);x=s*(.158+.513*t);base=.001+.047*(t-.5)
  y=base+d**.74*((h-.44)*(.211+.055*wide)*(1-.998*blink)-.057*blink)+.016*d*(1-t)
  return head(x,y,front(x.flatten(),y.flatten()).reshape(x.shape)+.013+.055*d*np.sin(h*pi)*(1-blink))
 p=eye(u,v)
 add('Iris','Hazel',p,uv=vec(.5+(p[:,:,0]/.104-s*.403)/.356,.5+((p[:,:,1]-1.596)/.104-.023)/.356),targets={'Blink':eye(u,v,1),'Wide':eye(u,v,0,1)},flip=s<0)
 t=u[0];N=[3,4,6][level]
 for h in [0,1]:
  w=.00017+.00147*(.24+.76*t)*np.sin(pi*t)**.44 if h else .00008+.00032*t
  strand('Lids','Ink' if h else 'Crease',eye(t,h)+[0,0,.00036],w,N=N,targets={'Blink':eye(t,h,1)+[0,0,.00036],'Wide':eye(t,h,0,1)+[0,0,.00036]})
 for f in np.linspace(.72,.973,[3,5,8][level]):
  def lash(*v):
   pos=eye(f,1,*v)+[0,0,.00051]
   return pos+np.array([[0,0,0],[s*.002,.0006,.001],[s*.004,.003,.0012]])*(.7+f-.72)
  strand('Lashes','Ink',lash(),[.0008,.00055,.00004],N=3,targets={'Blink':lash(1),'Wide':lash(0,1)})
 x=s*(.18+.558*t);y=.238+.073*np.sin(pi*t)-.018*t
 brow=head(x,y,front(x,y)+.014)
 strand('Brows','Brow',brow,(.00013+.00296*np.sin(pi*t**.65)**.6)*(1-.34*t),N=N,ratio=.56,targets={'Wide':brow+[0,.006,0],'Sad':brow+vec(0,.006-.011*t,0)})
# Silken middle part, long waterfall layers and temple locks
u,v=meshgrid([24,38,56][level],[11,15,23][level]);a=(u-.5)*tau
e=lerp(1.569,.5-.064*E(a/.234)-1.5*fade(.51,1.98,np.abs(a)),v)
add('CrownHair','Chestnut',head(1.109*np.sin(a)*np.cos(e),1.526*np.sin(e),1.244*np.cos(a)*np.cos(e)-.159),uv=vec(u*4,v),flip=True,seam=True)
def lock(name,pts,offset):
 m=[8,13,22][level];u,v=meshgrid([5,8,11][level],m)
 x,y,z,w,d,tw=np.moveaxis(spline(np.linspace(0,1,len(pts)),pts)(v),-1,0)
 a=tau*u;ax=w*np.sin(a);az=d*np.cos(a)
 p=head(x+ax*np.cos(tw)+az*np.sin(tw),y,z+az*np.cos(tw)-ax*np.sin(tw))
 b=weights(p[:,:,1],[('Head',1.597),(name+'0',1.482),(name+'1',1.317),(name+'2',1.095)])
 add('Locks','Chestnut',p,b,vec(u+offset,v*.99),flip=True,seam=True)
u,v=meshgrid([12,16,22][level],[7,10,14][level])
x=(u-.5)*2
p=head(x*(1.066+.43*v),-.18-5.694*v+.36*x*x,-1.32-.92*v+.514*x*x)
add('Locks','Chestnut',p,weights(p[:,:,1],[('Head',1.597),('Back0',1.482),('Back1',1.317),('Back2',1.095)]),vec(u*3,v))
for i,q in enumerate(np.linspace(-1,1,[5,7,11][level])):
 s='Back' if abs(q)<.42 else ('SideR' if q>0 else 'SideL');k=cos(i*7.2)
 w=2.18/[5,7,11][level]
 lock(s,[(q*.54,1.14,-.62,.017,.016,0),(q*1.05,.24,-1.32+q*q*.82,w,.29,0),(q*1.1,-.97,-1.39+q*q*.54,w,.255,0),(q*1.57,-2.6,-1.82+q*q*.385,w*1.14,.24,0),(q*1.55,-4.49,-1.96+.16*k,w,.16,.19),(q*1.64,-5.57+.49*k,-2.61,w*.85,.083,.25),(q*1.7-.146*k,-6.34+.36*k,-2.93,.041,.024,.12)],i*.38)
for j,s in [(1,'R'),(-1,'L')]:
 for i in range([2,3,4][level]):
  t=i*.24
  lock('Side'+s,[(j*.05,1.435,.255-t,.04,.053,0),(j*.49,1.22,.51-t,.36,.175,.5*j),(j*.917,.708,.472-t,.246,.216,.49*j),(j*1.045,-.12,.259-t,.129,.238,-.27*j),(j*1.108,-1.49,-.025-t,.147,.21,0),(j*(1.54+t),-2.337,-.76-t,.192,.197,0),(j*(1.44+t),-4.32,-1-t,.16,.137,.23),(j*(1.62+t),-5.76+t,-1.49,.009,.008,.05)],i*.23)
 lock('Frame'+s,[(j*.016,1.38,.36,.019,.046,0),(j*.268,1.224,.698,.207,.138,.52*j),(j*.745,.809,.736,.208,.127,.57*j),(j*.921,.209,.457,.099,.102,.5*j),(j*.868,-.68,.346,.069,.058,.5*j),(j*.95,-1.58,.399,.066,.041,.4*j),(j*1.272,-2.36,.868,.047,.043,.1),(j*1.24,-3.267,1.166,.005,.007,.1)],.28)


# Curved gold diadem with pear drops
N=[4,5,7][level];J=[5,7,10][level]
def arch(a,y):
 return vec(.115*np.sin(a),1.709+y,.122*np.cos(a)-.012-y*.49)
a=np.linspace(-1.34,1.34,32)
for off in [0,.007]:
 hoop('Metal','Gold',arch(a,off+.009*np.sin(a)**2),.0024,N=N)
for k in range(-2,3):
 a=k*.392;h=.069-.017*abs(k)
 t=np.linspace(0,1,[7,12,19][level])
 for j in [-1,1]:
  path=arch(a+j*(.203*(1-t)**1.7+.069*np.sin(t*2*pi)**2),.007+h*t)
  strand('Metal','Gold',path,.00187,N=N)
 bead('Gems','Pearl',arch(a,h+.009),.0038,n=J)
 bead('Garnets','Garnet',arch(a,h*.43)+[0,0,.005],(.008,.21*h,.007),n=J)
for s,k in [('L',-1),('R',1)]:
 b='Earring'+s
 strand('Metal','Gold',np.array([[.099*k,1.559,.007],[.103*k,1.534,.021],[.104*k,1.506,.031]]),.0016,b,N=N)
 bead('Gems','Pearl',(.104*k,1.505,.032),(.005,.009,.005),b,n=J)
# Neck, shoulders, fitted bodice
def body(key,m,rows):
 u,v=meshgrid([20,30,44][level],len(rows)*2)
 y,r,d,z=np.moveaxis(spline(np.linspace(0,1,len(rows)),rows)(v),-1,0);a=(u-.5)*tau
 if m=='Satin':y+=v**4*(.018-.044*E(a/.21)-.035*np.sin(a)**6)
 add(key,m,vec(r*np.sin(a),y,d*np.cos(a)+z),weights(y,[('Pelvis',.98),('Spine',1.064),('Chest',1.178),('UpperChest',1.35),('Neck',1.44),('Head',1.506)]),seam=True)
body('Figure','Skin',[(1.183,.14,.088,.026),(1.261,.17,.098,.013),(1.324,.211,.083,0),(1.36,.166,.074,0),(1.393,.066,.061,0),(1.433,.048,.052,0),(1.526,.054,.054,.008)])
body('Robe','Satin',[(.904,.183,.147,0),(.989,.158,.134,0),(1.064,.134,.11,0),(1.153,.158,.119,.015),(1.225,.192,.149,.02),(1.296,.196,.124,.012)])
for y,r,d,z,m,w,b in [(1.034,.151,.126,0,'Peony',.019,'Spine'),(1.046,.152,.135,0,'Gold',.003,'Spine'),(1.015,.154,.138,0,'Gold',.003,'Spine'),(1.373,.104,.081,0,'Gold',.002,'UpperChest'),(1.382,.102,.078,0,'Pearl',.002,'UpperChest'),(1.279,.195,.151,.016,'Gold',.005,'UpperChest')]:
 a=np.linspace(-pi,pi,38);Y=y-.046*E(a/.252) if y>1.2 else y
 hoop('Trim',m,vec(r*np.sin(a),Y,d*np.cos(a)+z),w,b,N=N)
for y,z,r,b in [(1.321,.093,.011,'UpperChest'),(1.036,.149,.023,'Spine')]:
 bead('Jewels','Gold',(0,y,z),(r,1.44*r,r),b,n=J)
 bead('Insets','Garnet',(0,y,z+.63*r),(.78*r,1.16*r,r*.61),b,n=J)
for k,s in [(-1,'L'),(1,'R')]:
 for i in range(1+level):
  p=along([[.031*k,1.05,.124],[k*(.066+i*.026),1.17,.147-.017*i],[k*(.073+i*.044),1.243,.17-.028*i],[k*(.079+i*.042),1.296,.15-i*.028]],12)
  strand('Trim','Pearl' if i%2 else 'Gold',p,.0024,weights(p[:,1,None],[('Spine',1.063),('Chest',1.22),('UpperChest',1.326)]),N=N)
 def limb(key,m,rows,bones,n):
  p=along(rows,n)
  strand(key,m,p[:,:3],p[:,3],weights(p[:,1,None],[(name+s,y) for name,y in bones]),N=[8,11,16][level])
 limb('Figure','Skin',[[k*.187,1.351,0,.043],[.217*k,1.23,.002,.051],[.246*k,1.048,.012,.035],[.261*k,.983,.032,.038],[.294*k,.82,.084,.023],[.302*k,.773,.098,.023]], [('UpperArm',1.109),('Forearm',1.008),('Hand',.796)],15)
 bead('Sleeves','Tulle',(.204*k,1.291,.0),(.075,.09,.078),'UpperArm'+s,n=J+4)
 for y,r,m in [(1.235,.061,'Gold'),(1.214,.056,'Satin'),(.839,.029,'Gold')]:
  a=np.linspace(-pi,pi,19)
  hoop('Trim',m,vec((.219 if y>1 else .29)*k+r*np.sin(a),y,r*np.cos(a)+(0 if y>1 else .08)),.006,'UpperArm'+s if y>1 else 'Forearm'+s,N=N)
 bead('Figure','Skin',(.302*k,.771,.103),(.022,.054,.036),'Hand'+s,n=J+2)
 for j in range(4):
  z=.079+.016*j
  strand('Figure','Skin',np.array([[.304*k,.76,z],[.302*k,.727,z+.006],[.292*k,.681+.007*abs(j-2),z+.013],[.287*k,.675+.007*abs(j-2),z+.012]]),[.009,.008,.006,.002],'Fingers'+s,N=N)
 strand('Figure','Skin',np.array([[.302*k,.785,.124],[.286*k,.753,.148],[.272*k,.738,.148]]),[.012,.01,.006],'Hand'+s,N=N)
 limb('Figure','Skin',[[.092*k,.91,0,.091],[.092*k,.795,0,.096],[.092*k,.506,.014,.059],[.092*k,.356,.01,.061],[.092*k,.099,-.009,.031],[.092*k,.057,.028,.032]],[('Thigh',.56),('Shin',.43),('Foot',.092)],17)
 bead('Shoes','Peony',(.092*k,.049,.045),(.052,.049,.118),'Foot'+s,n=J+3)
 bead('Gems','Gold',(.092*k,.077,.123),.018,'Foot'+s,n=J)
# Hinged skirt sectors and folded seated rest shape, same vertex correspondence.
for layer in range(2+int(hi)):
 u,v=meshgrid([40,64,112][level],[8,12,18][level]);a=(u-.5)*tau
 th=1-v;cs=np.cos(a);sn=np.sin(a)
 base=.068+.03*np.cos(8*a)**2+.037*fade(.12,.82,cs)
 if layer:base+=.052+.045*np.cos(a*8)+(.47 if layer==2 else .083)*fade(-.9,.97,cs)
 y=lerp(base,1.022,v)
 r=.152+(.434+.022*layer)*th**1.08+.019*th*np.cos(16*a+th*.82)+.012*th*np.cos(9*a)
 z=r*.85*cs-th*.093
 P=vec(r*sn,y,z)
 # gathered beside the hips, front cloth draped over the knees
 path=spline([0,.11,.23,.35,.46,.6,1],[[1.024,.135],[1.006,.296],[.996,.451],[.927,.528],[.78,.533],[.584,.517],[.161,.483]])
 sy,sz=np.moveaxis(path(th*(1-layer*.112)),-1,0)
 B=fade(-.86,.68,cs)
 Q=vec((.153+(.167+.021*layer)*th**.67+.013*np.cos(16*a)*th)*sn,lerp(.922-.695*th,sy,B)+layer*.013*fade(0,.09,th)+.011*th*np.cos(a*8),lerp(-.134-.14*th,sz,B)+layer*.023*cs*fade(0,.1,th)+.016*th*np.cos(16*a))
 W={'Pelvis':fade(.79,.975,y)}
 for i in range(8):W['Pleat'+str(i)]=(1-W['Pelvis'])*sat(1-np.abs((a*8/tau-i+4)%8-4))
 m=['Tulle','Brocade','Brocade'][layer]
 add('Court'+str(layer),m,P,W,vec(u*8,v),{'Sit':Q},seam=True,tint=mix([.79,.53,.885] if layer==2 else [.998,.87,.91],[1.,1.,1.],v))
 for i,X in enumerate([P,Q]):
  edge=X[0];band=np.array([edge,edge+[0,.009,0]])*[1.008,1,1.009]
  if not i:O=band
 add('Braid','Gold',O,{n:w[:1] for n,w in W.items()},targets={'Sit':band},seam=True)
# Pack glTF
tris=0
for (name,m,ts),batch in groups.items():
 A={k:acc(np.vstack([d[k] for d,i,t in batch]),'B' if k=='JOINTS_0' else 'f',k=='POSITION') for k in batch[0][0]}
 I=[];off=0
 for d,i,t in batch:I.extend((i+off).flatten());off+=len(d['POSITION'])
 tris+=len(I)//3
 p=dict(attributes=A,indices=acc(I,'H'),material=mats[m])
 M=dict(name=name,primitives=[p])
 if ts:
  p['targets']=[{k:acc(np.vstack([d[j][k] for _,_,d in batch]),bounds=k=='POSITION') for k in ['POSITION','NORMAL']} for j in ts]
  M.update(weights=[0]*len(ts),extras={'targetNames':list(ts)})
 g['scenes'][0]['nodes'].append(len(g['nodes']));g['nodes'].append(dict(name=name,skin=0,mesh=len(g['meshes'])));g['meshes'].append(M)
for name,duration,amp in [('Idle',3.8,0),('Walk',1.05,.45),('Run',.68,.87)]:
 clip=dict(name=name,channels=[],samplers=[]);g['animations'].append(clip)
 times=np.linspace(0,duration,25);q=times/duration*tau;timeline=acc(times,bounds=True)
 def channel(b,r):
  clip['channels'].append(dict(sampler=len(clip['samplers']),target=dict(node=bones[b],path='rotation')))
  clip['samplers'].append(dict(input=timeline,output=acc(vec(np.sin(r/2),0,0,np.cos(r/2)))))
 channel('Chest',.018*np.sin(q))
 if amp:
  for side,k in [('L',-1),('R',1)]:
   channel('UpperArm'+side,-amp*.77*k*np.sin(q));channel('Thigh'+side,amp*k*np.sin(q));channel('Shin'+side,amp*1.34*sat(k*np.cos(q)))
g['buffers'].append(dict(byteLength=len(binary)))
js=json.dumps(g,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
file=D/('princess-123-'+['low','medium','high'][level]+'.glb')
file.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(js)+len(binary),len(js),b'JSON')+js+struct.pack('<I4s',len(binary),b'BIN\0')+binary)
print(file,tris,'triangles',len(bones),'joints',len(groups),'batches',file.stat().st_size,'bytes')
