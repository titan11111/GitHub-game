"""Codexの三面図にある小物と衣装の色を足す"""
import bpy, math, numpy as np, cv2
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from chars import joint,conv,solid,rigid,TEX,TMP,mat
def link(n,vs,fs,m,arm,bone,smooth=True):
    me=bpy.data.meshes.new(n); me.from_pydata([tuple(v) for v in vs],[],fs); me.polygons.foreach_set('use_smooth',[smooth]*len(fs)); me.materials.append(m); me.uv_layers.new(name='UVMap'); me.update()
    o=bpy.data.objects.new(n,me); bpy.context.collection.objects.link(o)
    return rigid(o,arm,bone) if bone else o
def tube(pts,r,k=8,closed=False,flat=1.0):
    vs=[];fs=[];n=len(pts); P=[Vector(p) for p in pts]
    for i in range(n):
        a=P[(i+1)%n] if closed else P[min(i+1,n-1)]; b=P[i-1] if closed or i else P[0]; t=(a-b).normalized(); u=t.cross(Vector((0,0,1)) if abs(t.z)<.95 else Vector((0,1,0))).normalized(); v=t.cross(u); q=r(i/(n-1 if n>1 else 1)) if callable(r) else r
        for j in range(k): an=j/k*2*math.pi; vs.append(P[i]+u*math.cos(an)*q*flat+v*math.sin(an)*q)
    for i in range(n if closed else n-1):
        for j in range(k): fs.append((i*k+j,i*k+(j+1)%k,((i+1)%n)*k+(j+1)%k,((i+1)%n)*k+j))
    if not closed: fs+= [tuple(range(k))[::-1],tuple((n-1)*k+j for j in range(k))]
    return vs,fs
def cyl(a,b,r,k=20,r2=None): return tube([a,b],lambda t:r+((r2 or r)-r)*t,k)
def bvh(obs):
    vs=[];fs=[]
    for o in obs:
        b=len(vs); vs+=[v.co.copy() for v in o.data.vertices]; fs+=[tuple(i+b for i in p.vertices) for p in o.data.polygons]
    return BVHTree.FromPolygons(vs,fs)
def front(t,x,z): h=t.ray_cast(Vector((x,-1,z)),Vector((0,1,0))); return h[0].y if h[0] is not None else -.1
def recolor(ob,src,out,fn):
    im=cv2.imread(TEX+src,cv2.IMREAD_UNCHANGED); h=im.shape[0]
    if h>1024: im=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA)
    f=im[...,:3].astype(np.float32); f=np.clip(fn(f),0,255).astype(np.uint8); p=TMP+out; cv2.imwrite(p,np.dstack([f,im[...,3]]) if im.shape[2]==4 else f)
    m=ob.data.materials[0]; next(n for n in m.node_tree.nodes if n.bl_idname=='ShaderNodeTexImage').image=bpy.data.images.load(p)
def gray(f): return np.repeat(cv2.cvtColor(f.astype(np.uint8),cv2.COLOR_BGR2GRAY)[...,None].astype(np.float32),3,2)
def suit_charcoal(f):
    """白シャツは残して、服全体をグレーに。ネクタイの位置(経理の服の型)だけワイン色"""
    g=gray(f)*.80; r=f.copy(); h,w=f.shape[:2]; Y,X=np.mgrid[0:h,0:w]/h
    tie=(X>.475)&(X<.55)&(Y>.17)&(Y<.31); g[tie]=np.clip(gray(f)[tie]*np.array([.42,.22,1.25])*.95,0,255); wh=(f.min(2)>165); g[wh]=f[wh]; bt=(X>.8)&(X<.95)&(Y>.04)&(Y<.19); g[bt]=gray(f)[bt]*.35; return g

RECOLOR={'charcoal':suit_charcoal,'navy':lambda f:np.where(f.min(2,keepdims=True)>120,f,gray(f)*np.array([1.25,.86,.78])*.92),
 'black':lambda f:np.where((f.max(2,keepdims=True)>105)|((f[...,:1]-f[...,2:])>14),f,f*np.array([.98,.97,1.0])*1.05+4),
 'gray':lambda f:np.where(f.min(2,keepdims=True)>150,f,gray(f)*1.35+18),'brown':lambda f:np.where(f.min(2,keepdims=True)>150,f,gray(f)*np.array([.75,.95,1.25])*1.1)}
def dress(c,P,arm,obs):
    I=c['id']; want=set(c.get('props',[])); get=lambda s:next(o for o in obs if o.name.split('.')[0].endswith(s)); suit=get('_Suit'); body=get('_Body'); T=bvh([suit]); J=lambda n:Vector(joint(P,n)); blk=solid(I+'_Black',(.012,.012,.014),.45); new=[]; B=np.array([v.co[:] for v in body.data.vertices])
    if c.get('recolor'): recolor(suit,c['outfit_tex'],I+'_suit2.'+c['outfit_tex'].rsplit('.',1)[1],RECOLOR[c['recolor']])
    if 'lanyard' in want:
        red=solid('Lanyard',(.42,.02,.02),.7); zc=J('spine02____head').z+.02; nk=J('neck01____head'); zt=nk.z+.012; L=[]
        for s in (-1,1):
            pts=[]
            for t in np.linspace(0,1,16):
                x=s*(.062*(1-t)**.8+.004); z=zt+(zc+.055-zt)*t; pts.append((x,front(T,x,z)-.004,z))
            new.append(link(f'{I}_Lanyard{s}',*tube(pts,.0026,6,flat=1.6),red,arm,'Spine2'))
        y=front(T,0,zc)-.008; new.append(link(I+'_Clip',*cyl((0,y,zc+.062),(0,y,zc+.044),.006,10),solid('Metal',(.6,.6,.62),.3,met=.9),arm,'Spine2'))
        w,h=.030,.021; vs=[(sx*w,y+dy,zc+.02+sz*h) for dy in(-.0015,.0015) for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1))]; new.append(link(I+'_Card',vs,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],solid('Card',(.82,.82,.80),.25),arm,'Spine2',False))
    if 'watch' in want:
        # 左手首の時計
        w0=J('wrist.L____head'); d=(w0-J('lowerarm01.L____head')).normalized(); u=d.cross(Vector((0,1,0))).normalized(); v=d.cross(u); cc=w0-d*.006
        new.append(link(I+'_Strap',*tube([cc+u*math.cos(a)*.0335+v*math.sin(a)*.030 for a in np.linspace(0,2*math.pi,24,endpoint=False)],.0045,6,True,2.0),blk,arm,'LeftHand'))
        o=(-u if (-u).x>0 else u); new.append(link(I+'_Watch',*cyl(cc+o*.031,cc+o*.042,.0165,24),solid('WatchM',(.55,.52,.45),.3,met=.8),arm,'LeftHand')); new.append(link(I+'_WFace',*cyl(cc+o*.042,cc+o*.0428,.0135,24),solid('WatchF',(.75,.72,.6),.4),arm,'LeftHand'))
    if 'torch' in want:
        # 右手の懐中電灯
        a=J('finger2-1.R____head'); b=J('finger5-1.R____head'); e=J('wrist.R____head'); m1=(a+b)/2; f=(m1-e).normalized(); ax=(a-b).normalized(); pn=ax.cross(f).normalized(); q=J('finger3-2.R____head')-m1; pn=pn if pn.dot(q)>0 else -pn; g=m1+pn*.026+f*.012
        fl=solid('Torch',(.02,.02,.022),.35,met=.5); new.append(link(I+'_Torch',*cyl(g-ax*.085,g+ax*.055,.0145,20),fl,arm,'RightHand')); new.append(link(I+'_TorchH',*cyl(g+ax*.055,g+ax*.095,.0155,24,.023),fl,arm,'RightHand')); new.append(link(I+'_TorchL',*cyl(g+ax*.0952,g+ax*.0958,.020,24),solid('TorchL',(1,.95,.8),.2,((1,.9,.65),6)),arm,'RightHand'))
    if 'arm_cover' in want:
        # 腕カバー：袖の一部をふくらませて複製
        gi=suit.vertex_groups['RightForeArm'].index; hd=J('lowerarm01.R____head'); wr=J('wrist.R____head'); ax=wr-hd; vs=suit.data.vertices; keep={v.index for v in vs if any(g.group==gi and g.weight>.3 for g in v.groups) and .14<(v.co-hd).dot(ax)/ax.length_squared<.90}
        fs=[p for p in suit.data.polygons if all(i in keep for i in p.vertices)]; idx=sorted({i for p in fs for i in p.vertices}); mp={i:k for k,i in enumerate(idx)}; V=[]
        for i in idx:
            t=(vs[i].co-hd).dot(ax)/ax.length_squared; s=(t-.14)/.76; ce=hd+ax*t; r=(vs[i].co-ce); V.append(ce+r.normalized()*(r.length+.004+.011*math.sin(math.pi*min(1,max(0,s)))**.6))
        o=link(I+'_Cuff',V,[tuple(mp[i] for i in p.vertices) for p in fs],solid('Cuff',(.012,.012,.013),.6),arm,None)
        for g in suit.vertex_groups:
            q=[(mp[i],w.weight) for i in idx for w in vs[i].groups if w.group==g.index]
            if q:
                ng=o.vertex_groups.new(name=g.name); [ng.add([a],w,'REPLACE') for a,w in q]
        o.parent=arm; o.modifiers.new('Armature','ARMATURE').object=arm; new.append(o)
        for t in(.15,.89):
            ce=hd+ax*t; d=ax.normalized(); u=d.cross(Vector((0,1,0))).normalized(); v=d.cross(u); rr=np.mean([(vs[i].co-(hd+ax*((vs[i].co-hd).dot(ax)/ax.length_squared))).length for i in idx if abs((vs[i].co-hd).dot(ax)/ax.length_squared-t)<.05] or [.045]); new.append(link(I+f'_Band{t}',*tube([ce+u*math.cos(a)*(rr+.004)+v*math.sin(a)*(rr+.004) for a in np.linspace(0,2*math.pi,28,endpoint=False)],.0045,6,True),blk,arm,'RightForeArm'))
    if 'pen' in want:
        z=J('spine01____head').z+.02; x=.095; y=front(T,x,z)-.005; new.append(link(I+'_Pen',*cyl((x,y,z-.03),(x+.003,y,z+.045),.0042,12),solid('Pen',(.6,.01,.015),.25),arm,'Spine2')); new.append(link(I+'_PenC',*cyl((x+.003,y,z+.045),(x+.0035,y,z+.056),.003,10),solid('PenM',(.7,.7,.72),.25,met=.9),arm,'Spine2'))
    if 'calculator' in want:
        z=J('upperleg01.R____head').z-.085; x=J('upperleg01.R____head').x-.045; y=front(T,x,z)-.012; w,h=.026,.040; vs2=[(x+sx*w,y+dy,z+sz*h) for dy in(-.006,.006) for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1))]; new.append(link(I+'_Calc',vs2,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],solid('Calc',(.03,.03,.035),.5),arm,'Hips',False))
        def quad(cx,cz,a,b,m,nm): new.append(link(I+nm,[(x+cx-a,y-.0065,z+cz-b),(x+cx+a,y-.0065,z+cz-b),(x+cx+a,y-.0065,z+cz+b),(x+cx-a,y-.0065,z+cz+b)],[(0,1,2,3)],m,arm,'Hips',False))
        quad(0,.024,.019,.008,solid('Lcd',(.35,.42,.33),.3),'_Lcd'); ky=solid('Key',(.32,.32,.34),.5); [quad(-.015+i*.010,.006-j*.011,.0035,.0035,ky,f'_K{i}{j}') for i in range(4) for j in range(4)]
    if 'scarf' in want:
        cor=solid('Scarf',(.62,.045,.03),.62); z0=J('neck02____head').z-.012; ring=[]
        S=B[(abs(B[:,2]-z0)<.018)&(abs(B[:,0])<.11)]; cy=(S[:,1].min()+S[:,1].max())/2; rx=abs(S[:,0]).max()+.010; ry=(S[:,1].max()-S[:,1].min())/2+.010
        for a in np.linspace(0,2*math.pi,40,endpoint=False): ring.append((math.cos(a)*rx,cy+math.sin(a)*ry,z0+math.sin(a)*.016+.002*math.sin(a*7)))
        vs3,fs3=tube(ring,.015,10,True); 
        for i in range(len(vs3)):
            c0=Vector(ring[i//10]); d=vs3[i]-c0; vs3[i]=c0+Vector((d.x*.62,d.y*.62,d.z*1.15))
        new.append(link(I+'_Scarf',vs3,fs3,cor,arm,'Neck')); kx=.030; kz=z0-.028; ky=min(front(T,kx,kz),cy-ry*.93)-.012
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=1,location=(kx,ky,kz)); o=bpy.context.object; o.scale=(.016,.012,.018); bpy.ops.object.transform_apply(); o.name=I+'_Knot'; o.data.materials.append(cor); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); new.append(rigid(o,arm,'Neck'))
        for s,(dx,ln) in enumerate(((-.020,.085),(.052,.092))):
            V=[];Fq=[];n=12
            for i in range(n+1):
                t=i/n; hw=.004+.024*math.sin(math.pi*min(1,t*.62+.02))**1.0*(1 if t<.72 else (1-t)/.28)
                for j in range(5):
                    q=(j-2)/2; x=kx+dx*t**.9+q*hw; z=kz-.006-ln*t+q*hw*(.25 if dx>0 else -.25); V.append((x,min(front(T,x,z),ky+.014)-.007-.004*math.cos(q*3+t*4),z))
            for i in range(n):
                for j in range(4): a=i*5+j; Fq.append((a,a+1,a+6,a+5))
            o=link(I+f'_Tail{s}',V,Fq,cor,arm,'Spine2'); md=o.modifiers.new('S','SOLIDIFY'); md.thickness=.0025; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_move_to_index(modifier='S',index=0); bpy.ops.object.modifier_apply(modifier='S'); new.append(o)
    if 'headset' in want:
        # インカム（左耳）
        e=J('eye.L____head'); ears=B[(B[:,2]<e.z+.01)&(B[:,2]>e.z-.05)&(B[:,0]>0)]; em=ears[np.argmax(ears[:,0])]; H=Vector((em[0]+.013,em[1]-.012,e.z-.022)); import anim; anim.PROP_EAR=H.copy(); new.append(link(I+'_Ear',*cyl(H-Vector((.014,0,0)),H+Vector((.010,0,0)),.021,24),blk,arm,'Head')); new.append(link(I+'_EarM',*cyl(H+Vector((.010,0,0)),H+Vector((.0125,0,0)),.015,24),solid('EarM',(.55,.55,.57),.3,met=.8),arm,'Head'))
        end=Vector((.040,-0+float(B[(abs(B[:,2]-(e.z-.065))<.01)&(abs(B[:,0])<.03)][:,1].min())+.004,e.z-.075)); mid=Vector((H.x+.004,(H.y+end.y)/2,e.z-.062)); pts=[(H+Vector((.004,0,-.01)))*(1-t)**2+mid*2*t*(1-t)+end*t*t for t in np.linspace(0,1,12)]; new.append(link(I+'_Boom',*tube(pts,.0022,6),blk,arm,'Head')); new.append(link(I+'_Mic',*cyl(pts[-2],pts[-1]+(pts[-1]-pts[-2])*.6,.0052,12),blk,arm,'Head'))
    if 'stockings' in want:
        # 黒ストッキング
        st=solid('Stocking',(.030,.022,.022),.42); body.data.materials.append(st); vz=body.data.vertices
        for p in body.data.polygons:
            if all(vz[i].co.z<.80 for i in p.vertices) and abs(sum(vz[i].co.x for i in p.vertices)/len(p.vertices))<.28: p.material_index=1
        sh=get('_Shoes'); sh.data.materials.append(st)
        for q in sh.data.polygons:
            if min(sh.data.vertices[i].co.z for i in q.vertices)>.078: q.material_index=1
    if not new: return obs
    # 小物は1つの部品にまとめて軽くする
    bpy.ops.object.select_all(action='DESELECT')
    for o in new: o.select_set(True)
    bpy.context.view_layer.objects.active=new[0]; bpy.ops.object.join(); new[0].name=I+'_Props'
    return obs+[new[0]]
