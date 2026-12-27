"""Malla del rover v5 en .cdb (ANSYS Explicit Dynamics). mm, t, s, MPa. uso: cdb5.py ANGULO salida.cdb [nth]"""
import sys,os,json,numpy as np
sys.path.insert(0,'/home/user/v4/enf');os.chdir('/home/user/v4/enf')
import n6s
a=float(sys.argv[1]);nth=60
kw=json.load(open('v5b.json'));r=n6s.corre(0.,'dura',**{**kw,'solo':1,'gir':1e-6});X=r['X'];H=r['H'];nb=r['nb'];SQ=r['SQ'];St=r['St'];Sc=r['Sc'];ex=r['ex'];ms=r['ms']
def vol(P,E):
    XI=np.array([(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)],float);return 8*np.linalg.det(np.einsum('ki,ekj->eij',XI,P[E])/8)
def orden(P,E):
    v=vol(P,E);E=E.copy();m=v<0;E[m]=E[m][:,[4,5,6,7,0,1,2,3]];return E,np.abs(v)
def anillo(A,B,nl):         # solido de revolucion entre dos meridianos con los mismos puntos
    n=len(A);P=[];g=lambda i,j,k:(i*n+j)*nth+k%nth
    for i in range(nl+1):
        for j in range(n):
            q=A[j]+(B[j]-A[j])*i/nl
            for k in range(nth):t=2*np.pi*k/nth;P.append((q[0],q[1]*np.sin(t),q[1]*np.cos(t)))
    E=[(g(i,j,k),g(i+1,j,k),g(i+1,j+1,k),g(i,j+1,k),g(i,j,k+1),g(i+1,j,k+1),g(i+1,j+1,k+1),g(i,j+1,k+1)) for i in range(nl) for j in range(n-1) for k in range(nth)]
    P=np.array(P);E,v=orden(P,np.array(E,np.int64));return P,E,v
ea,eb=30.9,24.65;RI,XB=39.1,45.1;R0=13.8
f0=np.arcsin(5./eb);fi=np.linspace(f0,np.pi-f0,33);el=np.c_[ea*np.cos(fi),eb*np.sin(fi)]
# contorno de afuera del relleno: mampara - tubo - mampara
bo=[]
for c_,s_ in zip(np.cos(fi)*ea,np.sin(fi)*eb):
    k=min(XB/abs(c_) if abs(c_)>1e-9 else 9e9,RI/s_);k=min(k,37.9/s_) if abs(c_*k)<22.5 else k;bo.append((c_*k,s_*k))
bo=np.array(bo);m=np.abs(bo[:,0])>XB-1e-6;bo[m,1]=np.maximum(bo[m,1],0)
hueco=bo[:,1]<R0            # frente a la tapa del motor no hay relleno: se quita la ultima capa
Pg,Eg,vg=anillo(el,bo,6);ce=Pg[Eg].mean(1);q=~((np.abs(ce[:,0])>41.5)&(np.hypot(ce[:,1],ce[:,2])<R0));Eg,vg=Eg[q],vg[q]
Pe,Ee,ve=anillo(el*.35,el,4)
c,s_=np.cos(np.radians(a)),np.sin(np.radians(a));Ro=np.array([[c,0,s_],[0,1,0],[-s_,0,c]])
cuerpo=[X@Ro.T,Pg@Ro.T,Pe@Ro.T];z=min(P[:,2].min() for P in cuerpo[:1])
for P in cuerpo:P[:,2]+=1.-z
n=44;L=440.;hz=np.r_[-100,-85,-70,-58,-47,-37,-28,-20,-13,-6,0.];x0=round(float(cuerpo[0][cuerpo[0][:,2]<16][:,0].mean()));gx=np.linspace(-L/2,L/2,n+1);nx=n+1
Xs=np.array([(x+x0,y,z_) for z_ in hz for y in gx for x in gx]);ix=lambda i,j,k:k*nx*nx+j*nx+i
Es=np.array([(ix(i,j,k),ix(i+1,j,k),ix(i+1,j+1,k),ix(i,j+1,k),ix(i,j,k+1),ix(i+1,j,k+1),ix(i+1,j+1,k+1),ix(i,j+1,k+1)) for k in range(len(hz)-1) for j in range(n) for i in range(n)])
of=np.cumsum([0,len(X),len(Pg),len(Pe)]);ALL=np.r_[cuerpo[0],cuerpo[1],cuerpo[2],Xs]
# masas pegadas: van a la densidad de la pieza que las lleva
nom=['TUBO','MAMPARA','TAPA','COLUMNA'];print('relleno: x max',np.abs(Pg[:,0]).max().round(2),'radio max en el centro',np.hypot(Pg[:,1],Pg[:,2])[np.abs(Pg[:,0])<20].max().round(2));dens=[];visto=np.zeros(len(X),bool);fis=[];ext=[]
from modelo import *
d1=X[SQ[:,2]]-X[SQ[:,0]];d2=X[SQ[:,3]]-X[SQ[:,1]];ar=np.linalg.norm(np.cross(d1,d2),axis=1)/2
for i in range(4):
    k=np.unique(SQ[Sc==i]);k=k[~visto[k]];visto[k]=1;fis.append((ar*St)[Sc==i].sum()*1.05e-3);ext.append(ex[k].sum())
ext_foam=ex[~visto].sum();gir=46.
ext[0]-=0;V0=r['V0'];Eh=H[:nb];Ec=H[nb:];cen=X[Eh].mean(1);rad=np.hypot(cen[:,1],cen[:,2]);capa=np.zeros(nb,bool);capa[rad>62.5]=1;capa&=np.abs(cen[:,0])>19.5
print('masas g: nailon',np.round(fis,1),'pegado',np.round(ext,1),'llanta en espuma',round(ext_foam,1))
mats=[(nom[i],1800.,.39,(fis[i]+ext[i]-(gir*.0))/fis[i]*1.05e-9) for i in range(4)]
rho=r['rho']*1e-6
mats+=[('ESPUMA',5.44,.05,rho),('ESPUMA_PIEL',5.44,.05,rho+ext_foam/V0[:nb][capa].sum()*1e-6),('COPA',600.,.3,.7e-9),('RELLENO',60.,.05,gir/vg.sum()*1e-6),('HUEVO',3000.,.3,75./ve.sum()*1e-6),('SUELO',100.,.05,1.6e-9)]
ext[0]
o=open(sys.argv[2],'w');w=lambda q:o.write(q+'\n')
w('/COM, Rover CUCHUCO v5, ruedas de espuma. Unidades mm, t, s, MPa');w('/PREP7');w('/UNITS,MPA');w('ET,        1,181');w('KEYOP,      1, 3,        2')
for j in range(2,8):w(f'ET,{j:9d},185')
for i,(k,E,nu,d) in enumerate(mats):
    for lab,v in(('EX',E),('NUXY',nu),('DENS',d)):w('MPTEMP,R5.0, 1, 1,  0.00000000    ,');w(f'MPDATA,R5.0, 1,{lab:4s},{i+1:6d}, 1, {v:.8E},')
    if i<4:w(f'TB,BISO,{i+1:6d},   1,   2');w('TBTEM,  0.00000000    ,   1');w('TBDAT,      1,  46.0000000    ,  60.0000000    ,')
sec=sorted({(int(ci),round(float(ti),3)) for ci,ti in zip(Sc,St)});sid={k:i+1 for i,k in enumerate(sec)}
for (ci,ti),i in sid.items():w(f'SECTYPE,{i:5d},SHELL,  ,{nom[ci]}');w('SECOFFSET, MID');w(f'SECBLOCK,{1:5d}');w(f'  {ti:.6f}    , {ci+1:9d}, 0.000000    ,        5')
so=len(sid)
for j in range(1,7):w(f'SECTYPE,{so+j:5d},SOLID')
EL=[(ci+1,1,sid[(int(ci),round(float(ti),3))],q) for q,ci,ti in zip(SQ,Sc,St)]
EL+=[(6 if cp else 5,2,so+1,h) for h,cp in zip(Eh,capa)]+[(7,3,so+2,h) for h in Ec]+[(8,4,so+3,h+of[1]) for h in Eg]+[(9,5,so+4,h+of[2]) for h in Ee]+[(10,6,so+5,h+of[3]) for h in Es]
usa=np.unique(np.concatenate([e[3] for e in EL]));mapa=np.zeros(len(ALL),int);mapa[usa]=np.arange(1,len(usa)+1)
w(f'NBLOCK,6,SOLID,{len(usa):10d},{len(usa):10d}');w('(3i9,6e21.13e3)')
def e3(v):
    q=f'{v:.13E}';b_,x=q.split('E');return (b_+'E'+x[0]+x[1:].zfill(3)).rjust(21)
for v in usa:w(f'{mapa[v]:9d}{0:9d}{0:9d}'+''.join(e3(float(q)) for q in ALL[v]))
w('N,R5.3,LOC,       -1,');w(f'EBLOCK,19,SOLID,{len(EL):10d},{len(EL):10d}');w('(19i9)')
for i,(ma,ty,se,q) in enumerate(EL):w(''.join(f'{v:9d}' for v in [ma,ty,1,se,0,0,0,0,len(q),0,i+1,*[mapa[int(v)] for v in q]]))
w(f'{-1:9d}')
def comp(n_,ids,tipo='ELEM'):
    ids=sorted(ids);w(f'CMBLOCK,{n_[:32]},{tipo},{len(ids):8d}');w('(8i10)')
    for i in range(0,len(ids),8):w(''.join(f'{int(v):10d}' for v in ids[i:i+8]))
for i,(k,*_) in enumerate(mats):comp(k,[j+1 for j,e in enumerate(EL) if e[0]==i+1])
comp('BASE_SUELO',mapa[np.where(Xs[:,2]<-99.9)[0]+of[3]],'NODE');comp('ROVER_NODOS',mapa[usa[usa<of[3]]],'NODE');w('FINISH');o.close()
me=dict(nailon=sum((f_+e_) for f_,e_ in zip(fis,ext)),espuma=float(V0[:nb].sum()*r['rho']+ext_foam),copa=float(V0[nb:].sum()*.7e-3),relleno=gir,huevo=75.)
print(len(usa),'nodos',len(EL),'elementos; masas',{k:round(float(v),1) for k,v in me.items()},'total',round(sum(me.values()),1));json.dump(dict(nodos=len(usa),elementos=len(EL),masas=me,materiales=[(k,E,nu,d) for k,E,nu,d in mats]),open(sys.argv[2].replace('.cdb','.json'),'w'),indent=1)
if a==0 and len(sys.argv)<4:
    Y=r['cu'];print('espuma MPa',Y)
