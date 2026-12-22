import bpy, math
from mathutils import Matrix, Quaternion, Vector
D=math.radians
def R(x=0,y=0,z=0): return Matrix.Rotation(D(x),3,'X')@Matrix.Rotation(D(y),3,'Y')@Matrix.Rotation(D(z),3,'Z')
def rot(b,v):
    if isinstance(v,Matrix): return v
    if not b.name.endswith('ForeArm'): return R(*v)
    # 前腕は、まず上腕とまっすぐにそろえてから「ひじの軸」で曲げる（v[0]=-曲げ角+34, v[2]=ひねり）
    pd=(b.parent.bone.tail_local-b.parent.bone.head_local).normalized(); d=(b.bone.tail_local-b.bone.head_local).normalized(); k=pd.cross(Vector((0,-1,0))).normalized()
    al=d.rotation_difference(pd).to_matrix(); return Matrix.Rotation(D(-v[2]),3,pd)@Matrix.Rotation(D(max(4,34-v[0])),3,k)@al
GRIP=False
ARMY=36
PROP_EAR=None
def base():
    p={}
    for S,s in (('Left',1),('Right',-1)):
        p[S+'Arm']=(-2,s*ARMY,0); p[S+'ForeArm']=(-16,0,-s*12); p[S+'UpLeg']=(0,s*5.5,0); p[S+'Foot']=(0,-s*5,0); p[S+'Shoulder']=(0,s*3,0)
        for f in ('Index','Middle','Ring','Pinky'):
            for j in (1,2,3): p[f'{S}Hand{f}{j}']=(0,s*((20,30,20)[j-1]+{'Index':-6,'Middle':0,'Ring':5,'Pinky':9}[f]),0)
    if GRIP:
        for f in ('Index','Middle','Ring','Pinky'):
            for j,q in ((1,42),(2,62),(3,40)): p[f'RightHand{f}{j}']=(0,-q,0)
    return p
def add(p,q):
    o=dict(p)
    for k,v in q.items(): o[k]=tuple(a+b for a,b in zip(o.get(k,(0,0,0)),v))
    return o
SOLE=0
def make(arm,name,frames,boss=False,loop=True):
    """frames: list of (frame, pose dict, hips offset (x,y,z))"""
    act=bpy.data.actions.new(f'{arm.name}|{name}'); act.use_fake_user=True; arm.animation_data_create(); arm.animation_data.action=act
    names=[b.name for b in arm.pose.bones if 'Eye' not in b.name and b.name!='Jaw' and not b.name.endswith('3')]
    feet=[b for b in arm.pose.bones if b.name.endswith(('Foot','ToeBase'))]
    for b in arm.pose.bones: b.rotation_mode='QUATERNION'; b.rotation_quaternion=(1,0,0,0); b.location=(0,0,0)
    for f,p,h in frames:
        for b in arm.pose.bones:
            n=b.name
            if n not in names and n!='Hips': continue
            r=b.bone.matrix_local.to_3x3(); b.rotation_mode='QUATERNION'; q=(r.inverted()@rot(b,p.get(n,(0,0,0)))@r).to_quaternion()
            b.rotation_quaternion=q; b.keyframe_insert('rotation_quaternion',frame=f)
        H=arm.pose.bones['Hips']; r=H.bone.matrix_local.to_3x3(); H.location=(0,0,0); bpy.context.view_layer.update()
        dz=min(b.head.z-b.bone.head_local.z for b in feet)
        H.location=r.inverted()@(Vector(h) if name=='walk' else Vector((h[0],h[1],-dz+SOLE))); H.keyframe_insert('location',frame=f)
    return act
WALKS=None
def walk(arm,style='steady',arms=1.0,lean=2.5,splay=5,toe_out=6,step=.9):
    """本物の人の歩行計測(assets/walks.json)を、この人物の骨の長さに合わせて移す。step=歩幅の倍率、splay=腕を体から離す角度"""
    global WALKS
    import json,os,numpy as np
    from scipy.ndimage import gaussian_filter1d
    if WALKS is None: WALKS=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/walks.json')))
    W=WALKS[style]; bn=arm.data.bones; j=lambda n:bn[n].head_local; Zx=Vector((1,0,0)); B=base()
    sm=lambda x,s:gaussian_filter1d(np.asarray(x,float),s,axis=0,mode='wrap')
    T=round(W['dur']*24); T0=len(W['P']['Hips']); at=[i*T0/T for i in range(T)]     # 1秒24コマの整数コマにそろえる（つなぎ目で引っかからないように）
    def rs(v): return [v[int(u)%T0].slerp(v[(int(u)+1)%T0],u-int(u)) for u in at]
    G={k:rs([Quaternion((q[3],q[0],q[1],q[2])) for q in v]) for k,v in W['R'].items()}
    def mean(L):
        A=np.array([(q if q.dot(L[0])>0 else -q)[:] for q in L]).mean(0); return Quaternion(A).normalized()
    M={k:mean(v) for k,v in G.items()}; osc=lambda k,i,w=1:Quaternion().slerp(G[k][i]@M[k].inverted(),w)   # 平均姿勢からのゆれ
    al={k:((j({'Arm':S+'ForeArm','ForeArm':S+'Hand','UpLeg':S+'Leg','Leg':S+'Foot'}[k[len(S):]])-j(k)).normalized()).rotation_difference(Vector(W['dir'][k])) for S in('Left','Right') for k in(S+'Arm',S+'ForeArm',S+'UpLeg',S+'Leg')}
    L1=(j('LeftLeg')-j('LeftUpLeg')).length; L2=(j('LeftFoot')-j('LeftLeg')).length; LEG=L1+L2; P={k:np.array([(np.array(v)[int(u)%T0]*(1-u+int(u))+np.array(v)[(int(u)+1)%T0]*(u-int(u)))*LEG for u in at]) for k,v in W['P'].items()}
    V=W['V']*LEG*step; mv=(np.arange(T)/T)*V
    # 靴の底の形（かかと・母指球・つま先）を実測
    sv=[v.co for o in arm.children if '_Shoes' in o.name for v in o.data.vertices if v.co.x>0]; low=min(v.z for v in sv); so=[v for v in sv if v.z<low+.03]; an=j('LeftFoot'); tb=j('LeftToeBase')
    pts=np.array([(v.y-an.y,v.z-an.z) for v in so if v.y>tb.y-.004]); tip=np.array([(v.y-tb.y,v.z-tb.z) for v in so if v.y<=tb.y-.01])
    foot={}
    for S in('Left','Right'):
        A=P[S+'Foot']-P['Hips']; Tn=P[S+'ToeBase']; wz=P[S+'Foot'][:,2]; vx=np.gradient(np.r_[Tn[-2:,1],Tn[:,1],Tn[:2,1]])[2:-2]*T   # つま先の付け根の前後の速さ(1周期あたり)
        vv=vx.copy(); vv[np.abs(vv)>3*W['V']*LEG]=0; hz=Tn[:,2]-Tn[:,2].min()
        pitch=np.array([math.atan2(-(q@Vector((0,-1,0))).z,-(q@Vector((0,-1,0))).y) for q in (G[S+'Foot'][i] for i in range(T))])   # つま先が下がる向きが＋
        still=[i for i in range(T) if hz[i]<.012*LEG and abs(P[S+'Foot'][i,2]-np.percentile(wz,12))<.018*LEG]; flat=np.median(pitch[still] if len(still)>2 else np.sort(pitch)[T//4:T//2]); foot[S]=dict(p=sm(pitch-flat,.6),toe=Tn)
    # 腰の高さ：支えている脚が伸びきらず、地面に靴底がつく高さ
    HZ=P['Hips'][:,2]; HZ=HZ-HZ.mean(); hx=P['Hips'][:,0]; hx=hx-hx.mean(); hy=P['Hips'][:,1]; hy=hy-hy.mean()
    ank={}
    for S,s in(('Left',1),('Right',-1)):
        q=foot[S]['p']; c,sn=np.cos(q),np.sin(q)
        # 足首から見た靴底のいちばん低い点（かかと〜母指球）と、その前後位置
        PT=np.r_[pts,[[tb.y-an.y,tb.z-an.z]]]; lz=np.stack([np.r_[pts[:,1]*c[i]+pts[:,0]*sn[i],(tb.z-an.z)*c[i]+(tb.y-an.y)*sn[i]-(tb.z-low)] for i in range(T)]);  k=lz.argmin(1); lowz=lz[np.arange(T),k]; ly=np.array([PT[k[i],0]*c[i]-PT[k[i],1]*sn[i] for i in range(T)])
        raw=P[S+'Foot'][:,2]-np.percentile(P[S+'Foot'][:,2],12)+(an.z-low); clear=raw+lowz; y=(P[S+'Foot'][:,1]-P['Hips'][:,1].mean())*step
        sp=np.gradient(np.r_[y[-2:]+0,y,y[:2]])[2:-2]*T/V   # 接地中は +1（体に対して後ろへ流れる）
        st=np.array([1. if a>.45 and b<.035 else 0. for a,b in zip(sp,clear)]); st=np.array([1. if st[i] or (st[i-1] and st[(i+1)%T]) else 0. for i in range(T)])
        # いちばん長い接地区間だけ残す
        best=(0,0)
        for a in range(T):
            n=0
            while n<T and st[(a+n)%T]: n+=1
            if n>best[1]: best=(a,n)
        a,n=best; idx=[(a+i)%T for i in range(n)]; con=np.zeros(T); con[idx]=1
        # 接地中：靴底の最下点を床に固定し、一定の速さで後ろへ流す
        piv=np.array([y[i]+ly[i] for i in idx]); t=np.arange(n)/T*V
        # 最下点がかかと→母指球へ移る分は、転がりとして足首側から積む
        yy=np.zeros(n); yy[0]=y[idx[0]]
        for m in range(1,n):
            i0,i1=idx[m-1],idx[m]; kk=k[i0]; f=lambda i:PT[kk,0]*c[i]-PT[kk,1]*sn[i]; yy[m]=yy[m-1]+V/T-(f(i1)-f(i0))
        yy+=np.mean([y[i] for i in idx])-yy.mean(); dy=np.zeros(T); dz=np.zeros(T)
        for m,i in enumerate(idx): dy[i]=yy[m]-y[i]; dz[i]=-lowz[i]-raw[i]
        # 遊脚へなめらかにつなぐ
        fr=[(idx[-1]+m)%T for m in range(1,T-n+1)]; N=len(fr)
        for m,i in enumerate(fr):
            u=(m+1)/(N+1); u=u*u*(3-2*u); dy[i]=dy[idx[-1]]*(1-u)+dy[idx[0]]*u; dz[i]=dz[idx[-1]]*(1-u)+dz[idx[0]]*u; dz[i]+=max(0,.012*math.sin(math.pi*(m+1)/(N+1))-(raw[i]+dz[i]+lowz[i]))
        ank[S]=(y+dy,raw+dz,q,con)
    hip0=j('LeftUpLeg'); from scipy.ndimage import minimum_filter1d
    lim=np.array([min(math.sqrt(max(1e-6,(LEG*(.9965 if ank[S][3][i] else .9985))**2-(ank[S][0][i]-hy[i])**2))+ank[S][1][i] for S in ank) for i in range(T)])   # 脚が届く、いちばん高い腰の位置
    hz=np.minimum(lim,lim.min()+.050); hz=sm(minimum_filter1d(hz,3,mode='wrap'),1.6); hz-=max(0,(hz-lim).max()); print('  歩き',style,'歩幅',round(V,2),'m 1周期',W['dur'],'秒 =',round(V/W['dur'],2),'m/秒  腰の下がり',round((hip0.z-low-hz.mean())*100,1),'cm  接地',[int(ank[S][3].sum()/T*100) for S in ank],'%')
    out=[]; FPS=24
    for i0 in range(T+1):
        i=i0%T; p={}; D_={}
        H=osc('Hips',i,.9); D_['Hips']=H
        ln=lambda d:Quaternion(Zx,D(d))
        D_['Spine']=osc('Spine',i,.9)@ln(lean*.4); D_['Spine1']=osc('Spine1',i,.9)@ln(lean*.8); D_['Spine2']=osc('Spine2',i,.9)@ln(lean); D_['Neck']=osc('Neck',i,.6)@ln(lean*.6); D_['Head']=osc('Head',i,.55)
        for S,s in(('Left',1),('Right',-1)):
            D_[S+'Shoulder']=D_['Spine2']@Quaternion().slerp((M[S+'Shoulder'].inverted()@G[S+'Shoulder'][i]),.6)
            for k in(S+'Arm',S+'ForeArm'):
                g=M[k].slerp(G[k][i],arms) if arms<=1 else G[k][i]; D_[k]=Quaternion(Vector((0,1,0)),D(-s*splay))@g@al[k]
            y,z,q,con=ank[S]; hp=Vector((s*abs(hip0.x),0,0)); hw=H.to_matrix()@Vector((j(S+'UpLeg')-j('Hips'))); r0=j(S+'UpLeg')-j('Hips'); hipP=Vector((hx[i]+j('Hips').x+hw.x,hy[i]*0+(hw.y-r0.y),hz[i]+(hw.z-r0.z)))
            tx=s*max(.045,abs(hip0.x)*.62)+(P[S+'Foot'][i,0]-P[S+'Foot'][:,0].mean())*.6; ta=Vector((tx,y[i]-hy[i]*1,z[i])); d=ta-hipP; dl=min(d.length,LEG*.9995); dn=d.normalized()
            kn=(G[S+'UpLeg'][i]@Vector((0,-1,0))); kn=Vector((kn.x*.45,kn.y,kn.z)); kd=(kn-dn*kn.dot(dn)).normalized(); ca=max(-1,min(1,(L1*L1+dl*dl-L2*L2)/(2*L1*dl))); u1=(dn*ca+kd*math.sqrt(1-ca*ca)).normalized(); u2=(dn*dl-u1*L1).normalized()
            ax=u1.cross(u2); X=Vector((1,0,0)); 
            for k,u,nx in((S+'UpLeg',u1,S+'Leg'),(S+'Leg',u2,S+'Foot')):
                r=(j(nx)-j(k)).normalized(); side=(X-kd*X.dot(kd)); side=(side-u*side.dot(u)).normalized(); s0=(X-r*r.x).normalized(); A=Matrix((r,s0,r.cross(s0))).transposed(); Bm=Matrix((u,side,u.cross(side))).transposed(); D_[k]=(Bm@A.inverted()).to_quaternion()
            D_[S+'Foot']=Quaternion(Vector((0,0,1)),D(s*toe_out))@Quaternion(Zx,q[i]); 
            # つま先：かかとが上がっている接地中は、指を床に平らに残す
            fw=max(0.,q[i])*(1 if con[i] else 0); foot[S].setdefault('t',{})[i]=fw; D_[S+'ToeBase']=(S,i)
        out.append((1+i0,D_,(hx[i],0,hz[i]-(hip0.z))))
    res=[]
    for S in('Left','Right'):
        q=ank[S][2]; az=ank[S][1]; r0=np.array([tb.y-an.y,tb.z-an.z]); t=np.array([foot[S]['t'][i] for i in range(T)])
        rz=lambda p,a:p[...,1]*math.cos(a)+p[...,0]*math.sin(a)
        for i in range(T):   # つま先が床に入らない角度まで指を反らす
            while t[i]<max(0,q[i]) and az[i]+rz(r0,q[i])+rz(tip,q[i]-t[i]).min()<.001: t[i]+=D(.5)
        foot[S]['ts']=np.where(ank[S][3]>0,t,np.minimum(np.maximum(t,sm(t,.7)),np.maximum(0,q)))
    for fr,D_,h in out:
        for k,v in list(D_.items()):
            if isinstance(v,tuple): S,i=v; D_[k]=D_[S+'Foot']@Quaternion(Zx,-foot[S]['ts'][i])
        q=dict(B)
        for k in('LeftHand','RightHand'): q.pop(k,None)
        gd={}
        for b in arm.pose.bones:   # 全体の向き → 親から見た向き
            par=gd.get(b.parent.name,Quaternion()) if b.parent else Quaternion()
            if b.name in D_: gd[b.name]=D_[b.name]; q[b.name]=(par.inverted()@D_[b.name]).to_matrix()
            else:
                v=q.get(b.name,(0,0,0)); gd[b.name]=par@(R(*v).to_quaternion() if not isinstance(v,Matrix) else v.to_quaternion())
        res.append((fr,q,h))
    return res
def solve(arm,start,keys,goal,extra=lambda:0):
    """手を狙った場所へ届かせる。keys=[(骨,軸,最小,最大)]"""
    from scipy.optimize import minimize
    def put(x):
        q=dict(start)
        for (b,ax,lo,hi),v in zip(keys,x): t=list(q.get(b,(0,0,0))); t[ax]=max(lo,min(hi,v)); q[b]=tuple(t)
        for b in arm.pose.bones:
            r=b.bone.matrix_local.to_3x3(); b.rotation_mode='QUATERNION'; b.rotation_quaternion=(r.inverted()@rot(b,q.get(b.name,(0,0,0)))@r).to_quaternion(); b.location=(0,0,0)
        bpy.context.view_layer.update(); return q
    x0=[start.get(b,(0,0,0))[ax] for b,ax,_,_ in keys]
    def cost(x): put(x); return sum((arm.pose.bones[b].tail-Vector(t)).length_squared*w for b,t,w in goal())*1e4+sum(((v-u)/60)**2 for v,u in zip(x,x0))*.6+sum(max(0,lo-v,v-hi)**2 for (b,ax,lo,hi),v in zip(keys,x))*.1
    import random; rnd=random.Random(7); best=None
    for n in range(7):
        s0=x0 if n==0 else [rnd.uniform(lo,hi) for _,_,lo,hi in keys]; m=minimize(cost,s0,method='Nelder-Mead',options=dict(maxiter=450,xatol=.2,fatol=.01))
        if best is None or m.fun<best.fun-1: best=m
        if best.fun<12: break
    q=put(best.x); print('  手の届き誤差cm',[round((arm.pose.bones[b].tail-Vector(t)).length*100,1) for b,t,w in goal()]); return {k:tuple(u-v for u,v in zip(q[k],start.get(k,(0,0,0)))) for k in {b for b,_,_,_ in keys}}
def still(poses,T): return [(1+int(f*T),add(base(),p),h) for f,p,h in poses]
def sit(p={}):
    q={}
    for S,s in (('Left',1),('Right',-1)): q[S+'UpLeg']=(-82,0,0); q[S+'Leg']=(80,0,0); q[S+'Arm']=(-22,0,0); q[S+'ForeArm']=(-52,0,-s*26)
    return add(q,p)
def animate(arm,c):
    global GRIP,SOLE,ARMY
    sh=[o for o in arm.children if o.type=='MESH' and '_Shoes' in o.name]; SOLE=max(0,-min(v.co.z for o in sh for v in o.data.vertices)) if sh else 0
    mo=c.get('motion',{}); GRIP=bool(mo.get('grip')); ARMY=mo.get('arm',35); role=c.get('role','main'); SP=mo.get('special','point'); FRONT=mo.get('idle')=='hands_front'; Z=(0,0,0); br=lambda k:{'Spine1':(k,0,0),'Spine2':(k*.8,0,0),'LeftShoulder':(0,-k,0),'RightShoulder':(0,k,0),'Head':(-k*1.4,0,0)}
    if role=='boss':
        def arms(a,b,cx):
            p={}
            for k,(u,f) in zip(('','X1','X2'),(a,b,cx)):
                for S,s in (('Left',1),('Right',-1)): p[k+S+'Arm']=(-10,s*u,0); p[k+S+'ForeArm']=(-24-f*.4,0,-s*18)
            return p
        B=arms((14,28),(28,20),(36,14)); B2=arms((8,34),(24,26),(32,18))
        make(arm,'idle',[(1,add(B,{'Head':(0,-7,0),'Spine2':(8,0,0)}),Z),(30,add(B2,{'Head':(3,6,0),'Spine2':(10,2,0)}),(0,0,.02)),(61,add(B,{'Head':(0,-7,0),'Spine2':(8,0,0)}),Z)])
        U=arms((-75,-10),(-55,-14),(-30,-20)); make(arm,'attack',[(1,B,Z),(12,add(U,{'Spine2':(-14,0,0)}),(0,0,.05)),(20,add(arms((10,30),(18,20),(26,15)),{'Spine1':(14,0,0),'Spine2':(22,0,0),'Head':(-15,0,0),'LeftArm':(-60,0,0),'RightArm':(-60,0,0)}),(0,-.1,-.05)),(40,B,Z)])
        make(arm,'hurt',[(1,B,Z),(6,add(B2,{'Spine1':(-16,0,6),'Spine2':(-14,8,0),'Head':(-10,18,0)}),(0,.12,0)),(30,B,Z)])
        L=arms((34,4),(38,4),(42,4)); make(arm,'calm',[(1,add(L,{'Spine1':(14,0,0),'Spine2':(16,0,0),'Head':(16,0,0)}),(0,0,-.03)),(40,add(L,{'Spine1':(16,0,0),'Spine2':(18,0,0),'Head':(18,3,0)}),(0,0,-.04)),(80,add(L,{'Spine1':(14,0,0),'Spine2':(16,0,0),'Head':(16,0,0)}),(0,0,-.03))]); return
    if role=='seat':
        def desk(pose):
            K=[(S+b,ax,lo,hi) for S,Y in(('Left',(0,48)),('Right',(-48,0))) for b,ax,lo,hi in(('Arm',0,-80,20),('Arm',1,*Y),('ForeArm',0,-110,28),('ForeArm',2,-75,75))]; H=arm.pose.bones
            def goal():
                dz=min(H[n].head.z-H[n].bone.head_local.z for n in('LeftFoot','RightFoot')); y=H['Hips'].head.y; return [(S+'ForeArm',(s*.10,y-.50,.815+dz-SOLE),1) for S,s in(('Left',1),('Right',-1))]
            return add(pose,solve(arm,add(base(),pose),K,goal))
        s0=desk(sit({'Spine2':(10,0,0),'Head':(12,0,0)})); s1=add(s0,{'Head':(4,3,0)})
        make(arm,'sit',[(f,add(base(),p),Z) for f,p in ((1,s0),(36,s1),(72,s0))])
        nod=[(1,add(base(),s0),Z),(8,add(base(),add(s0,{'Head':(16,0,0),'Spine2':(6,0,0)})),Z),(16,add(base(),s0),Z),(24,add(base(),add(s0,{'Head':(16,0,0),'Spine2':(6,0,0)})),Z),(40,add(base(),s0),Z)]
        make(arm,'nod',nod); up=desk(sit({'Spine2':(-2,0,0),'Head':(-8,0,0)})); make(arm,'alert',[(1+int(f),add(base(),add(up,q)),Z) for f,q in((0,{}),(30,{'Head':(-2,0,14)}),(64,{'Head':(1,2,-12)}),(96,{}))]); make(arm,'wake',[(1,add(base(),s0),Z),(14,add(base(),up),Z),(40,add(base(),add(up,{'Head':(0,0,30)})),Z),(66,add(base(),add(up,{'Head':(0,0,-30)})),Z),(90,add(base(),up),Z)])
    life=lambda k,w:add(br(k),{'Spine':(0,w*.9,0),'Spine1':(0,-w*.5,w*1.2),'Head':(w*.8,0,w*3.5),'LeftArm':(w*1.8,k*.5,0),'RightArm':(-w*1.4,-k*.5,0),'LeftForeArm':(-k*2,0,0),'RightForeArm':(-k*1.6,0,0)})
    post={'slouch':{'Spine2':(7,0,0),'Head':(-5,0,0)},'straight':{'Spine2':(-3,0,0)},'feet_together':{'Spine2':(-2,0,0),'LeftUpLeg':(0,3,0),'RightUpLeg':(0,-3,0),'LeftFoot':(0,-3,0),'RightFoot':(0,3,0)}}.get(mo.get('posture'),{})
    post=add(post,{'LeftForeArm':(34,0,2),'LeftArm':(4,0,0)}); postR=add(post,{'RightForeArm':(34,0,-2),'RightArm':(4,0,0)})
    hold={}
    if FRONT:   # 体の前で手を重ねる。おなかの前面の位置を測って合わせる
        su=[v.co for o in arm.children if '_Suit' in o.name for v in o.data.vertices]; H=arm.pose.bones; zt=H['Hips'].bone.head_local.z+.085; yf=min(v.y for v in su if abs(v.z-zt)<.02 and abs(v.x)<.07)
        S0=add(add(base(),postR),{'LeftForeArm':(-50,0,-34),'RightForeArm':(-50,0,34)}); K=[('LeftArm',0,-60,30),('LeftArm',1,0,48),('LeftForeArm',0,-100,30),('LeftForeArm',2,-70,20),('RightArm',0,-60,30),('RightArm',1,-48,0),('RightForeArm',0,-100,30),('RightForeArm',2,-20,70),('LeftHand',0,-25,25),('RightHand',0,-25,25)]
        hold=add({'LeftForeArm':(-50,0,-34),'RightForeArm':(-50,0,34)},solve(arm,S0,K,lambda:[('LeftForeArm',(.075,yf-.050,zt+.012),1),('RightForeArm',(-.075,yf-.036,zt),1),('LeftHandMiddle3',(-.035,yf-.050,zt-.045),.5),('RightHandMiddle3',(.035,yf-.030,zt-.055),.5)]))
    ip=add(postR,hold) if FRONT else postR
    make(arm,'idle',[(f,add(base(),add(ip,q)),(0,0,0)) for f,q in ((1,life(0,0)),(24,life(1.6,1)),(48,life(.4,.2)),(72,life(1.8,-1)),(97,life(0,0)))])
    make(arm,'walk',walk(arm,**mo.get('walk',{})))
    talk={'RightArm':(-28,8,0),'RightForeArm':(-62,0,-8),'RightHand':(0,0,0),'Head':(5,0,0)}; t2=add(talk,{'RightForeArm':(18,0,-14),'Head':(-7,0,4)})
    make(arm,'talk',[(1,add(base(),postR),Z),(8,add(base(),add(post,talk)),Z),(18,add(base(),add(post,t2)),Z),(28,add(base(),add(post,talk)),Z),(44,add(base(),postR),Z)])
    sp={'Spine1':(-7,0,0),'Spine2':(-8,0,0),'Head':(-6,0,0),'LeftArm':(-24,-12,0),'RightArm':(-24,12,0),'LeftForeArm':(-78,0,34),'RightForeArm':(-54,0,-34)}
    bw={'Spine':(12,0,0),'Spine1':(16,0,0),'Spine2':(16,0,0),'Neck':(6,0,0),'Head':(14,0,0),'LeftArm':(-26,0,0),'RightArm':(-26,0,0)}   # おじぎ
    make(arm,'bow',[(1,add(base(),postR),Z),(16,add(base(),add(postR,bw)),(0,.03,0)),(40,add(base(),add(postR,bw)),(0,.03,0)),(64,add(base(),postR),Z)])
    make(arm,'surprise',[(1,add(base(),postR),Z),(7,add(base(),sp),(0,.05,.02)),(22,add(base(),add(sp,{'Head':(2,0,0)})),(0,.05,0)),(36,add(base(),postR),Z)])
    if SP=='glasses':
        P0=add(post,{'Head':(6,0,0),'RightHandIndex1':(0,14,0),'RightHandMiddle1':(0,24,0),'RightHandRing1':(0,-26,0),'RightHandPinky1':(0,-34,0)}); H=arm.pose.bones; K=[('RightArm',0,-95,10),('RightArm',1,-60,40),('RightForeArm',0,-112,20),('RightForeArm',2,-70,80),('RightHand',0,-35,35),('RightHand',2,-30,30)]
        def goal(): e=H['RightEye'].head; return [('RightHandMiddle3',(e.x-.036,e.y-.050,e.z-.020),1),('RightHandIndex3',(e.x-.040,e.y-.046,e.z+.004),.6)]
        sig=add(P0,solve(arm,add(base(),P0),K,goal)); sig={k:tuple(u-v for u,v in zip(sig[k],post.get(k,(0,0,0)))) for k in sig}
    elif SP=='headset':
        P0=add(postR,{'Head':(3,0,-10),'Spine2':(3,0,-4)}); H=arm.pose.bones; K=[('LeftArm',0,-95,10),('LeftArm',1,-70,60),('LeftForeArm',0,-122,40),('LeftForeArm',2,-80,70),('LeftHand',0,-35,35),('LeftHand',2,-30,30)]
        def goal(): h=H['Head']; m=h.matrix@h.bone.matrix_local.inverted(); c0=PROP_EAR or Vector((.10,-.02,1.42)); return [('LeftHandIndex3',m@(c0+Vector((.016,-.004,0))),1),('LeftHandMiddle3',m@(c0+Vector((.014,.012,-.008))),.6)]
        sig=add(P0,solve(arm,add(base(),P0),K,goal)); sig={k:tuple(u-v for u,v in zip(sig[k],post.get(k,(0,0,0)))) for k in sig}
    else: sig={'RightArm':(-82,14,0),'RightForeArm':(12,0,0),'Spine2':(4,0,10),'Head':(-2,0,-6)}
    make(arm,'special',[(1,add(base(),postR),Z),(10,add(base(),add(post,sig)),Z),(30,add(base(),add(post,add(sig,{'Head':(-4,0,0)}))),Z),(44,add(base(),postR),Z)])
