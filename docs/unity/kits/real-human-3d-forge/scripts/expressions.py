"""表情（シェイプキー／モーフ）を体・まつ毛・眼鏡以外の顔部品へ足す"""
import bpy, numpy as np
import chars
from chars import tgt,conv,load,W
U='expression/units/asian/'
both=lambda n,w:[(n.replace('*',s),w) for s in('left','right')]
RECIPE={
 'blink':both('eye-*-closure',1),
 'smile':[('mouth-corner-puller',.55)]+both('eye-*-slit',.18),
 'tired':both('eyebrows-*-inner-up',.55)+both('eye-*-slit',.40)+[('mouth-depression',.35)],
 'surprise':both('eyebrows-*-up',.9)+both('eye-*-opened-up',.7)+[('mouth-open',.22)],
 'angry':both('eyebrows-*-down',.9)+both('eye-*-slit',.30)+[('mouth-compression',.45),('mouth-depression',.4)],
 'talk':[('mouth-open',.34)]}
def proxyV(P,file):
    m,a,_=load(file); r=a['refs'].reshape(-1,3); w=a['weights'].reshape(-1,3); of=a['offsets'].reshape(-1,3).astype(float); sc=[1,1,1]
    for ax,s in enumerate(m.get('scale') or [None]*3):
        if s: sc[ax]=abs(P[s[0],ax]-P[s[1],ax])/s[2]
    return (P[r]*w[...,None]).sum(1)+of*np.array(sc)
def lid_gap(P):
    """上まぶたと下まぶたのすき間(dm)。顔合わせで拾った点を使う"""
    import facefit as F
    I=F.IDS; return P[I[2],1]-P[I[3],1]
def close_lids(P,q):
    """上まぶたのふちを、下まぶたの線でぴったり止める。目の横の位置ごとに動かす量を決める（一律に強めると、ほほまで下がる）"""
    import facefit as F
    I=F.IDS; d=q-P; out=P.copy()
    for o,n,u,l in((0,1,2,3),(5,4,6,7)):
        A,B_,U_,L_=(P[I[k]] for k in(o,n,u,l)); x0,x1=sorted((A[0],B_[0])); w=x1-x0; zc=lambda x:np.interp(x,*((lambda s:([s[0][0],s[1][0]],[s[0][1],s[1][1]]))(sorted((tuple(A[:2]),tuple(B_[:2]))))))
        def arc(x,p):   # 目頭・目尻と、まぶたの頂点を通る曲線
            e=np.where(x<p[0],x0,x1); t=np.clip((x-p[0])/np.where(abs(e-p[0])<1e-6,1e-6,e-p[0]),0,1); return zc(x)+(p[1]-zc(p[0]))*(1-t**2.2)
        m=(P[:,0]>x0-.35*w)&(P[:,0]<x1+.35*w)&(np.abs(d).sum(1)>1e-5); X=P[:,0]; down=m&(d[:,1]<0)&(P[:,1]>arc(X,L_)-.002)
        g=np.linspace(x0,x1,15); mx=np.array([max([-d[i,1] for i in np.where(down&(abs(X-c)<w*.09))[0]] or [0]) for c in g]); need=np.maximum(0,arc(g,U_)-arc(g,L_))+.022*np.minimum(1,4*np.minimum(np.linspace(0,1,15),np.linspace(1,0,15))+.35); k=np.where(mx>1e-4,need/np.maximum(mx,1e-4),0); k=np.convolve(np.r_[k[0],k,k[-1]],[.25,.5,.25],'valid')
        s=np.interp(X,g,np.clip(k,0,4)); out[down]=P[down]+d[down]*s[down,None]; up=m&~down&(d[:,1]>0); out[up]=P[up]+d[up]*.0
        lowest=arc(X,L_)-.022; c=down&(out[:,1]<lowest); out[c,1]=lowest[c]; print('  まぶた 目の開き',round(need.max()*100,1),'mm 倍率',k.round(1).tolist(),'行きすぎを止めた点',int(c.sum()))
    return out
def add(c,P,obs):
    N=c['id']; k=c.get('unit',1.0); parts={nm:f for f,nm,_ in c['parts']}
    D={}
    for n,rec in RECIPE.items():
        q=P.copy(); [tgt(q,U+t,w*k) for t,w in rec]
        if n=='blink': q=close_lids(P,q)
        D[n]=q
    for ob in obs:
        kind=ob.name.split('.')[0].split('_')[-1]
        if kind=='Body': fn=conv
        elif kind in('Lashes','Brows','Teeth'): fn=(lambda f:(lambda p:conv(proxyV(p,f))))(parts[kind])
        else: continue
        used=chars.USED[ob.name]; b0=fn(P)[used]; ob.shape_key_add(name='Basis')
        for n,q in D.items():
            d=fn(q)[used]-b0; key=ob.shape_key_add(name=n); base=np.empty(len(used)*3,np.float32); ob.data.vertices.foreach_get('co',base); key.data.foreach_set('co',(base.reshape(-1,3)+d).astype(np.float32).ravel()); key.value=0
