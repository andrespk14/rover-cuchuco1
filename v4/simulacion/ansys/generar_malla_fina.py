"""Malla de cascaras del rover v4 en formato .cdb (ANSYS External Model). mm, t, s, MPa. uso: cdb.py ANGULO salida.cdb"""
import sys,json;import os;os.environ['RH']=os.environ.get('RH','2.75');sys.path.insert(0,'/home/user/v4/ch2/pl');os.chdir('/home/user/v4/ch2/pl')
from rov4r import *
from rov import _anillo
a=float(sys.argv[1]);kw={**json.load(open('base9.json')),**json.loads(sys.argv[3])};kw['mpz']={k:'PA11' for k in kw['mpz']};s=Rover3(ang=a,p=1.1,v=29.5,**kw);nsh=s.nsh;X=s.X.copy();Q=s.Q;c=s.c;t=s.t;nom=s.m.nom
# nucleo macizo que hace de huevo con su cuna (100 g): mismo contorno interior que el panal
Xh,Hh,_=_anillo(ri=6.,ro=26.2,L=32.,nr=4,nth=48,nx=12)
if vol(Xh,Hh)[0]<0:Hh=Hh[:,[4,5,6,7,0,1,2,3]]
Vh=vol(Xh,Hh).sum();R=s.Rini;Xw=Xh@R.T+s.Xc
# suelo: bloque de espuma aplastable
z0=0.;n=42;L=420.;hz=np.linspace(-90,0,10);gx=np.linspace(-L/2,L/2,n+1);cx=X[X[:,2]<X[:,2].min()+15][:,0].mean();gx_=gx+round(cx)
nx=n+1;Xs=np.array([(x,y,z) for z in hz for y in gx for x in gx_]);idx=lambda i,j,k:k*nx*nx+j*nx+i
Hs=np.array([(idx(i,j,k),idx(i+1,j,k),idx(i+1,j+1,k),idx(i,j+1,k),idx(i,j,k+1),idx(i+1,j,k+1),idx(i+1,j+1,k+1),idx(i,j+1,k+1)) for k in range(9) for j in range(n) for i in range(n)])
H=s.H;m_=.5;piso=(X[:nsh]+s.N[:nsh]*s.off[:nsh,None])[s.Ar[:nsh]>0][:,2].min();sube=1.-piso if piso<1 else 0.
ALL=np.r_[X,Xw];ALL[:,2]+=sube;N0=len(X);ALL=np.r_[ALL,Xs];usa=np.unique(np.r_[Q.ravel(),H.ravel(),Hh.ravel()+N0,Hs.ravel()+N0+len(Xw)])
# densidad equivalente por pieza: reparte ahi lo que va pegado (electronica, tornillos, llanta de caucho)
fis=np.array([s.fis[c==i].sum() for i in range(len(nom))]);extra=s.masa0-s.mc-s.mpanal-fis.sum()
print('masa de cascaras',fis.sum().round(1),'panal',round(s.mpanal,1),'huevo y cuna',s.mc,'pegado',round(extra,1),'total',round(s.masa0,1))
ex=np.zeros(len(nom));P=s.P
for i,k in enumerate(nom):
    if k.startswith('cupula'):ex[i]=(P['mtread']-4)*.9+6
    if k.startswith('borde'):ex[i]=(P['mtread']-4)*.1
    if k.startswith('mampara'):ex[i]=P['elec'][0]/2+P['elec'][1]/2
    if k.startswith('cuello'):ex[i]=10
    if k.startswith('tapon'):ex[i]=3
print('repartido',ex.sum())
sec=sorted({(int(ci),round(float(ti),3)) for ci,ti in zip(c,t)});sid={k:i+1 for i,k in enumerate(sec)}
o=open(sys.argv[2],'w');w=lambda q:o.write(q+'\n')
w('/COM, Rover CUCHUCO 1 v4 reforzada. Malla de cascaras a media superficie. Unidades mm, t, s, MPa');w('/PREP7');w('/UNITS,MPA');w('ET,        1,181');w('KEYOP,      1, 3,        2');w('ET,        2,185');w('ET,        3,185');w('ET,        4,185')
nm=len(nom);dens=[]
def mp(i,E,nu,rho):
    for lab,v in(('EX',E),('NUXY',nu),('DENS',rho)):w('MPTEMP,R5.0, 1, 1,  0.00000000    ,');w(f'MPDATA,R5.0, 1,{lab:4s},{i:6d}, 1, {v:.8E},')
for i,k in enumerate(nom):
    d=(fis[i]+ex[i])/fis[i]*1.05e-9;mp(i+1,1800.,.39,d);dens.append((k,round(float(fis[i]),1),round(float(ex[i]),1),d));w(f'TB,BISO,{i+1:6d},   1,   2');w('TBTEM,  0.00000000    ,   1');w('TBDAT,      1,  46.0000000    ,  60.0000000    ,')
mp(nm+1,25.,.05,s.mpanal/s.V0.sum()*1e-6);mp(nm+2,3000.,.3,s.mc/Vh*1e-6);mp(nm+3,100.,.05,1.6e-9)
for (ci,ti),i in sid.items():w(f'SECTYPE,{i:5d},SHELL,  ,{nom[ci][:8]}');w('SECOFFSET, MID');w(f'SECBLOCK,{1:5d}');w(f'  {ti:.6f}    , {ci+1:9d}, 0.000000    ,        5')
so=len(sid)   # los solidos llevan su propia seccion: si comparten la 1, el programa le cambia el espesor al tambor
for j in(1,2,3):w(f'SECTYPE,{so+j:5d},SOLID')
mapa={int(v):i+1 for i,v in enumerate(usa)};w(f'NBLOCK,6,SOLID,{len(usa):10d},{len(usa):10d}');w('(3i9,6e21.13e3)')
f=lambda v:f'{v:21.13E}'[:-2]+f'{0:01d}'+f'{v:21.13E}'[-2:] if 0 else f'{v:.13E}'.rjust(20)
def e3(v):
    q=f'{v:.13E}';b,x=q.split('E');return (b+'E'+x[0]+x[1:].zfill(3)).rjust(21)
for v in usa:w(f'{mapa[int(v)]:9d}{0:9d}{0:9d}'+''.join(e3(float(q)) for q in ALL[v]))
w('N,R5.3,LOC,       -1,');E=[]
for q,ci,ti in zip(Q,c,t):E.append((ci+1,1,sid[(int(ci),round(float(ti),3))],[mapa[int(v)] for v in q]))
for h in H:E.append((nm+1,2,so+1,[mapa[int(v)] for v in h]))
for h in Hh:E.append((nm+2,3,so+2,[mapa[int(v)+N0] for v in h]))
for h in Hs:E.append((nm+3,4,so+3,[mapa[int(v)+N0+len(Xw)] for v in h]))
w(f'EBLOCK,19,SOLID,{len(E):10d},{len(E):10d}');w('(19i9)')
for i,(ma,ty,se,q) in enumerate(E):w(''.join(f'{v:9d}' for v in [ma,ty,1,se,0,0,0,0,len(q),0,i+1,*q]))
w(f'{-1:9d}')
def comp(n,ids,tipo='ELEM'):
    ids=sorted(ids);w(f'CMBLOCK,{n[:32]},{tipo},{len(ids):8d}');w('(8i10)')
    for i in range(0,len(ids),8):w(''.join(f'{v:10d}' for v in ids[i:i+8]))
for i,k in enumerate(nom):
    if k=='anillo_tambor' and nom.index(k)!=i:k='anillo_tambor2'
    comp(k.upper(),[j+1 for j,e in enumerate(E) if e[0]==i+1])
comp('PANAL',[j+1 for j,e in enumerate(E) if e[0]==nm+1]);comp('HUEVO',[j+1 for j,e in enumerate(E) if e[0]==nm+2]);comp('SUELO',[j+1 for j,e in enumerate(E) if e[0]==nm+3])
bas=[mapa[int(v)+N0+len(Xw)] for v in np.where(Xs[:,2]<-89.9)[0]];comp('BASE_SUELO',bas,'NODE');comp('ROVER_NODOS',[mapa[int(v)] for v in usa if v<N0+len(Xw)],'NODE')
w('FINISH');o.close();json.dump(dict(densidades=dens,panal=float(s.mpanal/s.V0.sum()*1e-6),huevo=float(s.mc/Vh*1e-6),nodos=len(usa),elementos=len(E),sube=float(sube)),open(sys.argv[2].replace('.cdb','.json'),'w'),indent=1);print(len(usa),'nodos',len(E),'elementos; suelo a z=0, rover sube',round(sube,3),'zmin cascara',ALL[Q.ravel()][:,2].min().round(2))
