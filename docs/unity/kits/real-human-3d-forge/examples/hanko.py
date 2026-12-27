"""怪異「保留」。real-human-3d-forge の boss の型（動き4種つき）を使い、時計の頭だけをハンコに替える"""
import sys,os,math,random
K='/home/claude/github-game/docs/unity/kits/real-human-3d-forge/scripts'; sys.path.insert(0,K)
import chars; from chars import *
import bmesh, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FT='/home/claude/human/custom/jp.otf'
def lathe(name,prof,c,m,arm,bone,n=40,axis=Vector((0,0,1))):
    vs=[];fs=[]; ax=axis.normalized(); q=Vector((0,0,1)).rotation_difference(ax)
    for r,z in prof:
        for j in range(n): a=j/n*2*math.pi; vs.append(Vector(c)+q@Vector((math.cos(a)*r,math.sin(a)*r,z)))
    for i in range(len(prof)-1):
        for j in range(n): fs.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    fs+=[tuple(range(n))[::-1],tuple((len(prof)-1)*n+j for j in range(n))]
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs],[],fs); me.materials.append(m)
    uv=me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        p.use_smooth=len(p.vertices)<5; us=[(l%n)/n for l in p.vertices]; wrap=max(us)-min(us)>.5
        for li,v in zip(p.loop_indices,p.vertices): u=(v%n)/n; uv.data[li].uv=(u+1 if wrap and u<.5 else u,(v//n)/(len(prof)-1))
    me.update(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return rigid(o,arm,bone)
def wood():
    p=TMP+'hanko_wood.jpg'; r=np.random.default_rng(3); h,w=512,512; y=np.mgrid[0:h,0:w][0]; x=np.mgrid[0:h,0:w][1]
    g=sum(np.sin(x*f+a+np.sin(y*.012+a)*b)*k for f,a,b,k in((.06,1,3,.5),(.17,2,2,.3),(.41,4,1.2,.2))); g=g+r.normal(0,.12,(h,w))
    base=np.array([196,150,92])[None,None]+g[...,None]*np.array([26,22,16]); Image.fromarray(np.clip(base,0,255).astype('uint8')).save(p); return p
def imprint(txt,path,size=512):
    im=Image.new('RGBA',(size,size),(0,0,0,0)); d=ImageDraw.Draw(im); red=(206,24,16,255); d.ellipse((18,18,size-18,size-18),outline=red,width=26); f=ImageFont.truetype(FT,int(size*.36))
    for i,ch in enumerate(txt): d.text((size/2,size*(.31+i*.36)),ch,font=f,fill=red,anchor='mm')
    a=np.array(im).astype(float); r=np.random.default_rng(1); n=np.array(Image.fromarray((r.random((64,64))*255).astype('uint8')).resize((size,size),Image.BICUBIC))/255.; a[...,3]*=np.clip(.62+n*.7,0,1); Image.fromarray(a.astype('uint8')).save(path); return path
NAMES=['佐藤','高橋','鈴木','伊藤','田中','小川','西野','原田','大森','前田','中村','木村']
def hboss(P,N,arm,obs):
    b=obs[-1]; bm=bmesh.new(); bm.from_mesh(b.data); cut=joint(P,'neck02____head')[2]+.03
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>cut],context='VERTS'); bm.to_mesh(b.data); bm.free()
    H=joint(P,'head____head'); c=(H[0],H[1]-.015,H[2]-.075); mw=mat('HankoWood',wood(),.32,spec=.6); ink=solid('HankoInk',(.62,.012,.008),.22); blk=solid('HankoBlack',(.02,.018,.018),.3)
    R=.165; L=.78
    # 頭：1本の大きなハンコ。朱肉のついた面が下、丸い頭が上
    prof=[(R*.9,0),(R*.98,.012),(R,.03),(R,.13),(R*.93,.15),(R*.93,.17),(R*.88,.30),(R*.86,.46),(R*.92,.62),(R*.93,.70)]+[(R*.93*math.cos(a),.70+R*.62*math.sin(a)) for a in np.linspace(.15,1.45,9)]
    obs.append(lathe(N+'_Shaft',prof,c,mw,arm,'Head')); obs.append(lathe(N+'_Pad',[(R*.95,-.035),(R*1.03,-.02),(R*1.03,.02),(R*1.005,.032)],c,ink,arm,'Head')); obs.append(lathe(N+'_Ring',[(R*.95,.150),(R*.97,.153),(R*.97,.168),(R*.95,.171)],c,blk,arm,'Head'))
    # 正面に押された「保留」の印。顔の代わり
    m=mat('HankoMark',imprint('保留',TMP+'mark.png'),.5,alpha=True); vs=[];fs=[];uv=[]; n=14; w=.135
    for i in range(n+1):
        for j in range(n+1):
            u=(j/n-.5)*2; v=(i/n-.5)*2; z=.44+v*w; r=np.interp(z,[p[1] for p in prof[:10]],[p[0] for p in prof[:10]])+.003; a=u*w/r; vs.append((c[0]+math.sin(a)*r,c[1]-math.cos(a)*r,c[2]+z)); uv.append((j/n,i/n))
    for i in range(n):
        for j in range(n): k=i*(n+1)+j; fs.append((k,k+1,k+n+2,k+n+1))
    me=bpy.data.meshes.new(N+'_Mark'); me.from_pydata(vs,[],fs); me.materials.append(m); ul=me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        p.use_smooth=True
        for li,v in zip(p.loop_indices,p.vertices): ul.data[li].uv=uv[v]
    o=bpy.data.objects.new(N+'_Mark',me); bpy.context.collection.objects.link(o); obs.append(rigid(o,arm,'Head'))
    # 肩と背中に刺さった、みんなのハンコ
    random.seed(5); suit=next(o for o in obs if o.name.endswith('_Suit')); V=[(v.co.copy(),v.normal.copy()) for v in suit.data.vertices]; zt=joint(P,'upperarm01.L____head')[2]
    cy=H[1]; sh=[(p,q) for p,q in V if p.z>zt-.12 and .085<abs(p.x)<.25 and q.z>.1 and p.y>cy-.05]+[(p,q) for p,q in V if zt-.34<p.z<zt and p.y>cy+.07 and abs(p.x)<.19]; random.shuffle(sh); got=[]
    cols=[mw,solid('HankoIvory',(.80,.74,.60),.35),blk,solid('HankoRedwood',(.25,.05,.03),.3)]
    for p,q in sh:
        if any((p-g).length<.042 for g in got): continue
        got.append(p); r=random.uniform(.011,.019); l=random.uniform(.10,.24); d=Vector((p.x*4.5+random.uniform(-.15,.15),max(0,p.y-cy)*7+random.uniform(0,.25),.85)).normalized(); bn='Spine2' if abs(p.x)<.15 else ('LeftShoulder' if p.x>0 else 'RightShoulder')
        obs.append(lathe(f'{N}_H{len(got)}',[(r,-.02),(r,l*.9),(r*.85,l*.97),(r*.4,l)],p,cols[len(got)%4],arm,bn,n=12,axis=d))
        if len(got)>=44: break
    print('刺さったハンコ',len(got))
    # 同じ素材をまとめる
    ex=[o for o in obs if o.name.startswith(N+'_H') and o.name[len(N)+2:].isdigit()]
    for g in [[o for o in ex if o.data.materials[0]==m0] for m0 in cols]:
        if len(g)<2: continue
        for o in bpy.data.objects: o.select_set(o in g)
        bpy.context.view_layer.objects.active=g[0]; bpy.ops.object.join()
        for o in g[1:]: obs.remove(o)
chars.boss=hboss
if __name__=='__main__': sys.argv=['build.py']+(sys.argv[1:] or ['HankoOni','HankoHito']); exec(open(K+'/build.py').read())
