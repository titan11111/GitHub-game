"""Codexの素顔画像に、3Dの顔の形と肌テクスチャを合わせる"""
import numpy as np, cv2
from scipy.interpolate import RBFInterpolator
import chars; from chars import BA,BM,conv,joint,TEX,TMP
KEYS=['eo','ei','et','eb','EI','EO','ET','EB','nw','NW','nb','ml','ML','lt','lc','lb','ch','jl','JL','sl','SL']
# 目印21点に対応するモデルの頂点番号（全員共通なので触らない）
IDS=[18, 4868, 3, 44, 11486, 6802, 6787, 6828, 337, 7099, 317, 3733, 10401, 509, 474, 492, 5171, 895, 7597, 5769, 12366]
S=1400; HALF=.13
def frame(P): e=(joint(P,'eye.L____head')+joint(P,'eye.R____head'))/2; return e[2]-.03, S/2/HALF
def topx(Q,cz,k): return np.stack([S/2+Q[:,0]*k,S/2-(Q[:,2]-cz)*k],1)
FV=BA['faceVerts'].reshape(-1,4).astype(int); FU=BA['faceUVs'].reshape(-1,4).astype(int); UV=BA['uvs'].reshape(-1,2)
def vnormals(Q):
    f=FV[(FV<13380).all(1)]; n=np.cross(Q[f[:,2]]-Q[f[:,0]],Q[f[:,3]]-Q[f[:,1]]); N=np.zeros_like(Q); [np.add.at(N,f[:,i],n) for i in range(4)]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
def sim(L,ph):
    """画像→モデル画素の相似変換（目の中心とあごの距離で合わせる）"""
    me=L[:8].mean(0); pe=ph[:8].mean(0); s=(L[16,1]-me[1])/(ph[16,1]-pe[1]); return s,me,pe
def morph(P,pts,I,amt=1.0):
    cz,k=frame(P); Q=conv(P); px=topx(Q,cz,k); L=px[I]; ph=np.array(pts,float); s,me,pe=sim(L,ph); T=(ph-pe)*s+me; T[:,0]=T[:,0]-(T[[19,20],0].mean()-S/2)
    # 左右対称にならす
    pair=[(0,5),(1,4),(2,6),(3,7),(8,9),(11,12),(17,18),(19,20)]
    for a,b in pair:
        dx=((S/2-T[a,0])+(T[b,0]-S/2))/2; y=(T[a,1]+T[b,1])/2; T[a]=(S/2-dx,y); T[b]=(S/2+dx,y)
    T[[10,13,14,15,16],0]=S/2
    D=T-L; D[17:21,0]*=.8; D[19:21,1]=0; D[17:19,1]=0
    anc=np.array([(700,-60),(400,0),(1000,0),(300,260),(1100,260),(460,1230),(940,1230),(700,1260),(230,600),(1170,600)],float); da=np.zeros((10,2)); da[8,0]=D[19,0];da[9,0]=D[20,0]; da[3,0]=D[19,0]*.5;da[4,0]=D[20,0]*.5
    f=RBFInterpolator(np.vstack([L,anc]),np.vstack([D,da]),kernel='thin_plate_spline',smoothing=2.0)
    m=(px[:,1]<1260)&(px[:,1]>-200)&(np.abs(px[:,0]-700)<560); w=np.clip((1230-px[:,1])/170,0,1); w=w*w*(3-2*w); w*=np.clip((px[:,1]+160)/160,0,1)
    d=f(px[m])*w[m][:,None]*amt; R=P.copy(); R[m,0]+=d[:,0]/k*10; R[m,1]-=d[:,1]/k*10
    # 目の奥行き用ヘルパーも同じ式で動くので、眼球と髪もついてくる
    return R,(cz,k,s,me,pe)
def bake(P,pts,I,xf,base,out,image,size=2048):
    cz,k,s,me,pe=xf; Q=conv(P); px=topx(Q,cz,k); N=vnormals(Q); L=px[I]; ph=np.array(pts,float)
    inv=RBFInterpolator(L,ph,kernel='thin_plate_spline',smoothing=.5)
    face=cv2.imread(image if image.startswith('/') else chars.PROJ+image); face=cv2.resize(face,(1536,1536),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    # 目の中とまつ毛を、まわりのまぶたの肌で埋める（閉じたときに目の絵が出ないように）
    mk=np.zeros(face.shape[:2],np.uint8)
    for a,b,t_,l_ in((ph[0],ph[1],ph[2],ph[3]),(ph[5],ph[4],ph[6],ph[7])):
        c0=(a+b)/2; w0=abs(b[0]-a[0])/2; ou=np.sign(a[0]-c0[0])
        pts=[(a[0]+ou*9,a[1]-3),(c0[0]+ou*w0*.55,t_[1]-3),(t_[0],t_[1]-10),(c0[0]-ou*w0*.55,t_[1]+2),(b[0]-ou*4,b[1]),(c0[0]-ou*w0*.4,l_[1]+4),(l_[0],l_[1]+7),(c0[0]+ou*w0*.5,l_[1]+3)]
        cv2.fillPoly(mk,[np.round(pts).astype(np.int32)],255)
    face=cv2.inpaint(face.clip(0,255).astype(np.uint8),mk,9,cv2.INPAINT_TELEA).astype(np.float32); bl=cv2.GaussianBlur(face,(0,0),5); m3=cv2.GaussianBlur(mk.astype(np.float32)/255,(0,0),2)[...,None]; face=face*(1-m3)+bl*m3
    tex=cv2.resize(cv2.imread(TEX+base),(size,size),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    mx=np.full((size,size),-1,np.float32); my=mx.copy(); wt=np.zeros((size,size),np.float32)
    f_ok=(FV<13380).all(1); hd=Q[:,2]>cz-.095; fr=Q[:,1]<Q[:13380][hd[:13380]][:,1].mean()+.03
    vis=np.zeros(len(Q),bool); vis[:13380]=True; pp=np.full((len(Q),2),-1.); m=hd&vis; pp[m]=inv(px[m])
    for f,u in zip(FV[f_ok],FU[f_ok]):
        if not (hd[f].all() and fr[f].all()): continue
        fac=-N[f,1]
        if fac.max()<.05: continue
        U=np.stack([UV[u,0]*size,(1-UV[u,1])*size],1)
        for t in ((0,1,2),(0,2,3)):
            if f[t[1]]==f[t[2]]: continue
            q=U[list(t)]; a=np.clip(np.floor(q.min(0)).astype(int)-1,0,size-1); b=np.clip(np.ceil(q.max(0)).astype(int)+2,0,size)
            if (b-a>300).any(): continue
            X,Y=np.meshgrid(np.arange(a[0],b[0])+.5,np.arange(a[1],b[1])+.5); M=np.array([q[1]-q[0],q[2]-q[0]]).T; det=np.linalg.det(M)
            if abs(det)<1e-6: continue
            B=np.linalg.inv(M)@np.stack([X.ravel()-q[0,0],Y.ravel()-q[0,1]]); b1,b2=B; b0=1-b1-b2; ins=(b0>-.08)&(b1>-.08)&(b2>-.08)
            if not ins.any(): continue
            xi=(X.ravel()[ins]-.5).astype(int); yi=(Y.ravel()[ins]-.5).astype(int); W3=np.stack([b0,b1,b2])[:,ins]
            p=pp[f[list(t)]]; mx[yi,xi]=W3.T@p[:,0]; my[yi,xi]=W3.T@p[:,1]; wt[yi,xi]=W3.T@fac[list(t)]
    sm=cv2.remap(face,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    c=ph[[19,20]].mean(0)[0]; rx=(ph[20,0]-ph[19,0])/2*1.0; cy=820; e=np.sqrt(((mx-c)/rx)**2+np.where(my<cy,((my-cy)/480)**2,((my-cy)/(ph[16,1]-cy+90))**2))
    A=np.clip((1.02-e)/.2,0,1)*np.clip((wt-.12)/.4,0,1); A[mx<0]=0; A=cv2.GaussianBlur(A*A*(3-2*A),(0,0),3); A[mx<0]=0
    sk=(A>.85)&(sm.mean(2)>95); ratio=np.median(sm[sk],0)/np.median(tex[sk],0); print('  肌色の補正',ratio.round(2)); tex=np.clip(tex*ratio,0,255)
    r=tex*(1-A[...,None])+sm*A[...,None]; cv2.imwrite(out,r.astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,92]); return out
