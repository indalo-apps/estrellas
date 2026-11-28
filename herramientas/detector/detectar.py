# Uso: python3 detectar.py foto.jpg datos.json k_cons "x,y x,y x,y x,y" (esquinas aprox. en px de la foto completa: TL TR BR BL del cuadrado)
#      [--modelo "x,y x,y x,y x,y"] [--salida over.jpg] [--umbral 0.6]
import sys,json,argparse,numpy as np,cv2
from scipy.optimize import minimize
ap=argparse.ArgumentParser();ap.add_argument('foto');ap.add_argument('datos');ap.add_argument('k',type=int);ap.add_argument('esq')
ap.add_argument('--modelo',default='-1,1 1,1 1,-1 -1,-1');ap.add_argument('--salida',default='superposicion.jpg');ap.add_argument('--umbral',type=float,default=0.6)
ap.add_argument('--esc',type=float,default=0.5);ap.add_argument('--giro',type=float,default=0);ap.add_argument('--espejo',type=float,default=None)
a=ap.parse_args()
D=json.load(open(a.datos))
img=cv2.imread(a.foto)
E=np.array([[float(v) for v in p.split(',')] for p in a.esq.split()])
M=np.array([[float(v) for v in p.split(',')] for p in a.modelo.split()])
# recorte alrededor del panel
pad=0.18*(E[:,0].max()-E[:,0].min())
x0,y0=int(max(0,E[:,0].min()-pad)),int(max(0,E[:,1].min()-pad)); x1,y1=int(min(img.shape[1],E[:,0].max()+pad)),int(min(img.shape[0],E[:,1].max()+pad))
im=img[y0:y1,x0:x1]; s=a.esc; im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
E=(E-[x0,y0])*s
b,g,r=[im[:,:,i].astype(np.int16) for i in range(3)]
gray=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.int16)
fondo=cv2.medianBlur(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),41).astype(np.int16)
rojo=((r-(g+b)//2)>45)&(r>90)
oscuro=(fondo-gray)>14
obj=(oscuro|rojo).astype(np.uint8)
dt=cv2.distanceTransform((1-obj).astype(np.uint8),cv2.DIST_L2,3)
# puntos de muestra de la construcción visible
pts=[]
for st in D['pasos'][:a.k]:
    for x1_,y1_,x2_,y2_ in st['l']:
        L=np.hypot(x2_-x1_,y2_-y1_); n=max(2,int(L/0.01))
        for t in np.linspace(0,1,n): pts.append((x1_+(x2_-x1_)*t,y1_+(y2_-y1_)*t))
    for cx,cy,rr in st['c']:
        for t in np.linspace(0,2*np.pi,int(2*np.pi*rr/0.01)): pts.append((cx+rr*np.cos(t),cy+rr*np.sin(t)))
pts=np.array(pts)
def H_de(e): return cv2.getPerspectiveTransform(M.astype(np.float32),e.reshape(4,2).astype(np.float32))
def proy(H,P): q=np.c_[P,np.ones(len(P))]@H.T; return q[:,:2]/q[:,2:]
def coste(v,cap):
    q=proy(H_de(v),pts); xi=np.clip(q[:,0].round().astype(int),0,dt.shape[1]-1); yi=np.clip(q[:,1].round().astype(int),0,dt.shape[0]-1)
    fuera=(q[:,0]<0)|(q[:,0]>=dt.shape[1])|(q[:,1]<0)|(q[:,1]>=dt.shape[0])
    d=np.minimum(dt[yi,xi],cap); d[fuera]=cap; return d.mean()
v=E.flatten()
for cap in (40,15,6,3):
    v=minimize(coste,v,args=(cap,),method='Powell',options={'xtol':0.05,'ftol':1e-4,'maxiter':4000}).x
print('coste final %.3f px (escala %.2f)'%(coste(v,6),s),file=sys.stderr)
H=H_de(v)
roj=cv2.dilate(rojo.astype(np.uint8),np.ones((3,3)))
res=[]
for t_ in D['tramos']:
    A=np.array(t_[:2]);B=np.array(t_[2:])
    P=np.array([A+(B-A)*t for t in np.linspace(0.15,0.85,13)]); q=proy(H,P)
    ok=[(0<=x<roj.shape[1] and 0<=y<roj.shape[0] and roj[int(y),int(x)]) for x,y in q]
    res.append(float(np.mean(ok)))
# media sobre la órbita de giros (y espejo) del tramo
T=np.array(D['tramos']);res=np.array(res)
def buscar(Q):
    d1=np.abs(T-Q).max(1);d2=np.abs(T-np.r_[Q[2:],Q[:2]]).max(1);i=np.argmin(np.minimum(d1,d2));return i if min(d1[i],d2[i])<1e-6 else -1
def gir(Q,g):
    c,s_=np.cos(np.radians(g)),np.sin(np.radians(g));return np.array([c*Q[0]-s_*Q[1],s_*Q[0]+c*Q[1],c*Q[2]-s_*Q[3],s_*Q[2]+c*Q[3]])
def esp(Q,g):
    c,s_=np.cos(np.radians(2*g)),np.sin(np.radians(2*g));return np.array([c*Q[0]+s_*Q[1],s_*Q[0]-c*Q[1],c*Q[2]+s_*Q[3],s_*Q[2]-c*Q[3]])
if a.giro:
    n=int(round(360/a.giro));res2=res.copy()
    for i,Q in enumerate(T):
        orb=[gir(Q,k*a.giro) for k in range(n)]
        if a.espejo is not None: orb+= [esp(o,a.espejo) for o in orb]
        idx=[buscar(o) for o in orb]; v=[res[j] for j in idx if j>=0]; res2[i]=np.mean(v)
    res=res2
sel=[t_ for t_,f in zip(D['tramos'],res) if f>=a.umbral]
dud=[(t_,f) for t_,f in zip(D['tramos'],res) if 0.25<=f<a.umbral]
print(json.dumps({'tinta':sel,'dudosos':[[*t_,round(f,2)] for t_,f in dud]}))
# superposición
ov=im.copy()
q=proy(H,pts).astype(int)
for x,y in q[::3]: cv2.circle(ov,(x,y),1,(255,160,0),-1)
for t_ in sel:
    p1=proy(H,np.array([t_[:2]]))[0].astype(int);p2=proy(H,np.array([t_[2:]]))[0].astype(int); cv2.line(ov,tuple(p1),tuple(p2),(255,0,0),3)
for t_,f in dud:
    p1=proy(H,np.array([t_[:2]]))[0].astype(int);p2=proy(H,np.array([t_[2:]]))[0].astype(int); cv2.line(ov,tuple(p1),tuple(p2),(0,200,0),3)
cv2.imwrite(a.salida,ov)
