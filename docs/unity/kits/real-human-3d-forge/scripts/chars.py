import bpy, sys, os, math, numpy as np, json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from pack import *
from mathutils import Vector, Matrix
TEX=A+'textures/'; TMP=PROJ+'tex/'; os.makedirs(TMP,exist_ok=True)
BM,BA,_=load('base.pack'); TM,TA,_=load('targets.pack'); CAT=json.load(open(A+'catalog.json'))
BONES=BM['bones']; NV=BM['vertexCount']
def tgt(P,name,w):
    if abs(w)<1e-4: return
    if name not in TM['targets']: print('NO TARGET',name); return
    o,n,s=TM['targets'][name]; i=np.cumsum(TA['idx'][o:o+n].astype(np.int64))
    for ax,c in enumerate('xyz'):
        v=(TA[c+'lo'][o:o+n].astype(np.int32)|(TA[c+'hi'][o:o+n].astype(np.int32)<<8)); v=np.cumsum(v.astype(np.int64))%65536; v[v>32767]-=65536
        P[i,ax]+=v*s*w
def shape(c):
    P=BA['positions'].reshape(-1,3).astype(np.float64).copy(); g=c['gender']
    old=max(0,(c['age']-25)/65); ages={'young':1-old,'old':old}
    m=c.get('muscle',.5); w=c.get('weight',.5); h=c.get('height',.5); pr=c.get('prop',.6)
    def tri(v): return {'min':max(0,1-2*v),'average':1-abs(2*v-1),'max':max(0,2*v-1)}
    for a,aw in ages.items():
        e=c.get('mix',.25); tgt(P,f'macrodetails/asian-{g}-{a}',aw*(1-e)); tgt(P,f'macrodetails/caucasian-{g}-{a}',aw*e)
        for mm,mw in tri(m).items():
            for ww,wwt in tri(w).items():
                k=f'{g}-{a}-{mm}muscle-{ww}weight'; W=aw*mw*wwt
                tgt(P,'macrodetails/universal-'+k,W)
                if W>1e-4:
                    tgt(P,f'macrodetails/height/{k}-'+('max' if h>.5 else 'min')+'height',W*abs(2*h-1))
                    tgt(P,f'macrodetails/proportions/{k}-'+('ideal' if pr>.5 else 'uncommon')+'proportions',W*abs(2*pr-1))
    for k,v in c.get('face',{}).items():
        if '/*-' in k:
            for s in 'lr': tgt(P,k.replace('*',s),v)
        else: tgt(P,k,v)
    return P
# ---- simplified humanoid skeleton
F=['Thumb','Index','Middle','Ring','Pinky']
KEEP={'root':'Hips','spine05':'Spine','spine03':'Spine1','spine02':'Spine2','neck01':'Neck','head':'Head','jaw':'Jaw','eye.L':'LeftEye','eye.R':'RightEye'}
for s,S in (('L','Left'),('R','Right')):
    KEEP.update({f'clavicle.{s}':S+'Shoulder',f'upperarm01.{s}':S+'Arm',f'lowerarm01.{s}':S+'ForeArm',f'wrist.{s}':S+'Hand',
      f'upperleg01.{s}':S+'UpLeg',f'lowerleg01.{s}':S+'Leg',f'foot.{s}':S+'Foot',f'toe2-1.{s}':S+'ToeBase'})
    for i,f in enumerate(F):
        for j in (1,2,3): KEEP[f'finger{i+1}-{j}.{s}']=f'{S}Hand{f}{j}'
PAR={b['name']:b['parent'] for b in BONES}; BY={b['name']:b for b in BONES}
def keep(n):
    if n.startswith('toe') : return KEEP['toe2-1.'+n[-1]]
    if n=='spine04': return 'Spine'
    if n=='spine01': return 'Spine2'
    while n and n not in KEEP: n=PAR[n]
    return KEEP[n]
KB=list(dict.fromkeys(KEEP.values())); BI=np.array([KB.index(keep(b['name'])) for b in BONES])
W=np.zeros((NV,len(KB)),np.float32); o=BA['wOff']
rows=np.repeat(np.arange(NV),np.diff(o.astype(int))); np.add.at(W,(rows,BI[BA['wBone']]),BA['wVal'])
W/=np.maximum(W.sum(1,keepdims=True),1e-6)
conv=lambda P: np.stack([P[:,0],-P[:,2],P[:,1]],1)*0.1
def img(path,tint=None,name=None,size=1024,gray=False):
    import cv2
    im=cv2.imread(TEX+path,cv2.IMREAD_UNCHANGED)
    if im.shape[0]>size: im=cv2.resize(im,(size,size),interpolation=cv2.INTER_AREA)
    a=im[...,3:] if im.shape[2]==4 else None; rgb=im[...,:3].astype(np.float32)
    if gray: rgb=np.repeat(cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2GRAY)[...,None],3,2).astype(np.float32)
    if tint: rgb=np.clip(rgb*np.array(tint[::-1],np.float32),0,255)
    rgb=rgb.astype(np.uint8); fn=TMP+(name or path); fn=fn.rsplit('.',1)[0]+('.png' if a is not None else '.jpg')
    cv2.imwrite(fn,np.concatenate([rgb,a],2) if a is not None else rgb,[] if a is not None else [cv2.IMWRITE_JPEG_QUALITY,88])
    return fn
def mat(name,tex,rough,alpha=False,normal=None,sss=0,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree
    p=next(n for n in nt.nodes if n.bl_idname=='ShaderNodeBsdfPrincipled'); t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tex)
    nt.links.new(t.outputs['Color'],p.inputs['Base Color']); p.inputs['Roughness'].default_value=rough; p.inputs['Specular IOR Level'].default_value=spec
    if alpha: nt.links.new(t.outputs['Alpha'],p.inputs['Alpha']); m.use_backface_culling=False
    if normal:
        n=nt.nodes.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(normal); n.image.colorspace_settings.name='Non-Color'
        q=nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(n.outputs['Color'],q.inputs['Color']); nt.links.new(q.outputs['Normal'],p.inputs['Normal'])
    return m
USED={}
def mesh(name,V,faces,fuv,uvs,weights,material,arm):
    me=bpy.data.meshes.new(name); used=np.unique(faces); mp=np.full(len(V),-1); mp[used]=np.arange(len(used)); f=mp[faces]
    fl=[tuple(x) if x[2]!=x[3] else tuple(x[:3]) for x in f.tolist()]; me.from_pydata(V[used].tolist(),[],fl)
    uv=me.uv_layers.new(name='UVMap'); U=[]
    for q,fu in zip(fl,fuv.tolist()): U+=fu[:len(q)]
    uv.data.foreach_set('uv',uvs[np.array(U)].astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth',[True]*len(fl)); me.materials.append(material); me.update()
    ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob); USED[ob.name]=used
    w=weights[used].copy(); th=np.sort(w,1)[:,-4][:,None]; w[w<th]=0; w[w<.01]=0; w/=np.maximum(w.sum(1,keepdims=True),1e-6)
    for i,b in enumerate(KB):
        r=np.nonzero(w[:,i])[0]
        if len(r):
            g=ob.vertex_groups.new(name=b)
            for v in r.tolist(): g.add([v],float(w[v,i]),'REPLACE')
    ob.parent=arm; md=ob.modifiers.new('Armature','ARMATURE'); md.object=arm; return ob
def proxy(P,file,name,material,arm,grow=0):
    m,a,_=load(file); r=a['refs'].reshape(-1,3); w=a['weights'].reshape(-1,3); of=a['offsets'].reshape(-1,3).astype(float)
    sc=[1,1,1]
    for ax,s in enumerate(m.get('scale') or [None]*3):
        if s: sc[ax]=abs(P[s[0],ax]-P[s[1],ax])/s[2]
    V=(P[r]*w[...,None]).sum(1)+of*np.array(sc)
    ww=np.clip((W[r]*w[...,None]).sum(1),0,None); ww/=np.maximum(ww.sum(1,keepdims=True),1e-6)
    ob=mesh(name,conv(V),a['faceVerts'].reshape(-1,4).astype(int),a['faceUVs'].reshape(-1,4).astype(int),a['uvs'].reshape(-1,2),ww,material,arm)
    return ob,a['deleteVerts']
def strip_inner(ob):
    """まったく同じ位置に重なった面だけを消す（ちらつき防止）。裏地は消さない：えりに穴が空く"""
    import bmesh
    bm=bmesh.new(); bm.from_mesh(ob.data); seen=set(); ex=[]
    for f in bm.faces:
        k=tuple(sorted(tuple(round(x*2000) for x in v.co) for v in f.verts))
        if k in seen: ex.append(f)
        else: seen.add(k)
    bmesh.ops.delete(bm,geom=ex,context='FACES'); bm.to_mesh(ob.data); bm.free()
def joint(P,n): return conv(P[BM['joints'][n]].mean(0,keepdims=True))[0]
def fit(c,P):
    ff=c.get('face_fit')
    if not ff: return P
    import facefit as F
    P,xf=F.morph(P,ff['pts'],F.IDS); t=F.bake(P,ff['pts'],F.IDS,xf,'skin_'+c['skin_id']+'.jpg',TMP+c['id']+'_skinfit.jpg',ff['img'])
    c['skin']=mat(c['id']+'_SkinFit',t,.5,spec=.35); c['parts']=[p for p in c['parts'] if p[1]!='Brows']; return P
def build(c):
    import facefit
    P=shape(c); P[:,1]-=P[:13380,1].min(); print(c['id'],'natural',P[:13380,1].max()*.1); P*=c['tall']*10/P[:13380,1].max(); P=fit(c,P); N=c['id']
    ad=bpy.data.armatures.new(N+'_Rig'); arm=bpy.data.objects.new(N,ad); bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active=arm; bpy.ops.object.mode_set(mode='EDIT')
    inv={v:k for k,v in KEEP.items()}
    for b in KB:
        e=ad.edit_bones.new(b); e.head=joint(P,BY[inv[b]]['head']); 
    H={b:ad.edit_bones[b].head.copy() for b in KB}
    child={'Hips':'Spine','Spine':'Spine1','Spine1':'Spine2','Spine2':'Neck','Neck':'Head'}
    for S in ('Left','Right'):
        child.update({S+'Shoulder':S+'Arm',S+'Arm':S+'ForeArm',S+'ForeArm':S+'Hand',S+'Hand':S+'HandMiddle1',S+'UpLeg':S+'Leg',S+'Leg':S+'Foot',S+'Foot':S+'ToeBase'})
        for f in F: child.update({f'{S}Hand{f}1':f'{S}Hand{f}2',f'{S}Hand{f}2':f'{S}Hand{f}3'})
    for b in KB:
        e=ad.edit_bones[b]; src=BY[inv[b]]
        e.tail=H[child[b]] if b in child else Vector(joint(P,src['tail']))
        if (e.tail-e.head).length<.005: e.tail=e.head+Vector((0,0,.03))
        q=PAR[inv[b]]
        if q: e.parent=ad.edit_bones[keep(q)]
    bpy.ops.object.mode_set(mode='OBJECT')
    dele=[]; obs=[]
    for file,nm,m in c['parts']:
        ob,d=proxy(P,file,N+'_'+nm,m,arm)
        if nm=='Suit' and 'toigo' in file: strip_inner(ob)
        obs.append(ob)
        if nm=='Shoes': top=max(v.co.z for v in ob.data.vertices); d=np.array([i for i in np.asarray(d).astype(int) if conv(P[i:i+1])[0][2]<top-.03],int)   # 靴下の上端とすねの間にすき間を作らない
        dele.append(d)
    hide=np.zeros(NV,bool); hide[np.concatenate(dele).astype(int)]=True
    if 'stockings' in c.get('props',[]):   # スカートの人は、すねを消しすぎない
        zz=conv(P)[:,2]; hide[(zz>top-.095)&(zz<top+.12)]=False
    fv=BA['faceVerts'].reshape(-1,4).astype(int); ok=~hide[fv].any(1) & (fv<13380).all(1)
    body=mesh(N+'_Body',conv(P),fv[ok],BA['faceUVs'].reshape(-1,4)[ok].astype(int),BA['uvs'].reshape(-1,2),W,c['skin'],arm); obs.append(body)
    if c.get('glasses'): obs.append(glasses(P,N,arm))
    if c.get('boss'): boss(P,N,arm,obs)
    if c.get('role','main')=='main':
        import expressions; expressions.add(c,P,obs)
    if c.get('props') or c.get('recolor'):
        import props; obs=props.dress(c,P,arm,obs)
    return arm,obs,P
def solid(n,col,r=.4,em=None,met=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; p=next(x for x in m.node_tree.nodes if x.bl_idname=='ShaderNodeBsdfPrincipled')
    p.inputs['Base Color'].default_value=(*col,1); p.inputs['Roughness'].default_value=r; p.inputs['Metallic'].default_value=met
    if em: p.inputs['Emission Color'].default_value=(*em[0],1); p.inputs['Emission Strength'].default_value=em[1]
    return m
def rigid(ob,arm,bone):
    ob.vertex_groups.new(name=bone).add(range(len(ob.data.vertices)),1,'REPLACE'); ob.parent=arm; ob.modifiers.new('Armature','ARMATURE').object=arm; return ob
def boss(P,N,arm,obs):
    # remove head, keep hands
    b=obs[-1]; hi=b.vertex_groups['Head'].index; ni=b.vertex_groups['Neck'].index; 
    import bmesh
    bm=bmesh.new(); bm.from_mesh(b.data); dl=bm.verts.layers.deform.active
    cut=joint(P,'neck02____head')[2]+.02
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>cut],context='VERTS'); bm.to_mesh(b.data); bm.free()
    H=joint(P,'head____head'); c=(H[0],H[1]-.02,H[2]+.27); R=.35
    def cyl(r,d,y,mat,nm,n=48):
        bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d,location=(c[0],c[1]+y,c[2]),rotation=(math.pi/2,0,0)); o=bpy.context.object; bpy.ops.object.transform_apply(); o.name=nm; o.data.materials.append(mat); return rigid(o,arm,'Head')
    obs.append(cyl(R,.13,0,solid('ClockRim',(.02,.02,.022),.25,met=.7),N+'_Rim')); obs.append(cyl(R*.9,.02,-.062,solid('ClockFace',(.85,.82,.72),.5,((1,.85,.6),.35)),N+'_Face'))
    blk=solid('ClockInk',(.015,.012,.012),.4); red=solid('ClockRed',(.6,.01,.01),.4,((1,.05,.02),1.5))
    def bar(an,r0,r1,w,mat,y,bone,nm):
        L=(r1-r0); bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,0)); o=bpy.context.object; o.scale=(w,.008,L); bpy.ops.object.transform_apply(); o.rotation_euler=(0,an,0); o.location=(c[0],c[1]+y,c[2]); 
        o.location=(c[0]+math.sin(an)*(r0+r1)/2,c[1]+y,c[2]+math.cos(an)*(r0+r1)/2)
        bpy.ops.object.transform_apply(); o.data.materials.append(mat); o.name=nm
        return rigid(o,arm,bone)
    for i in range(12): obs.append(bar(i*math.pi/6,R*.72,R*.84,.022 if i%3==0 else .01,blk,-.075,'Head',N+f'_T{i}'))
    obs.append(bar(-.02,-.05,R*.45,.026,blk,-.082,'Head',N+'_HandH')); obs.append(bar(-math.pi/30,-.06,R*.7,.016,red,-.092,'Head',N+'_HandM'))
    # extra arms
    ad=arm.data; bpy.context.view_layer.objects.active=arm; bpy.ops.object.mode_set(mode='EDIT')
    names=[x for x in KB if x.startswith(('Left','Right')) and any(k in x for k in ('Arm','Hand'))]
    for k,dz in ((1,-.17),(2,-.34)):
        for nme in names:
            e=ad.edit_bones[nme]; q=ad.edit_bones.new(f'X{k}{nme}'); q.head=e.head+Vector((0,0,dz)); q.tail=e.tail+Vector((0,0,dz)); q.roll=e.roll
        for nme in names:
            pr=ad.edit_bones[nme].parent.name; ad.edit_bones[f'X{k}{nme}'].parent=ad.edit_bones[f'X{k}{pr}' if pr in names else 'Spine2']
    bpy.ops.object.mode_set(mode='OBJECT')
    src=[o for o in obs if o.name.endswith(('_Suit','_Body'))]
    for o in src:
        gn={g.index:g.name for g in o.vertex_groups}; arms={i for i,n in gn.items() if n in names}
        keepv={v.index for v in o.data.vertices if sum(g.weight for g in v.groups if g.group in arms)>.2}
        for k,dz in ((1,-.17),(2,-.34)):
            d=o.copy(); d.data=o.data.copy(); d.name=o.name+f'_X{k}'; bpy.context.collection.objects.link(d)
            for g in d.vertex_groups:
                if g.name in names: g.name=f'X{k}{g.name}'
            bm=bmesh.new(); bm.from_mesh(d.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.index not in keepv],context='VERTS'); 
            for v in bm.verts: v.co.z+=dz; v.co.x*=.93
            bm.to_mesh(d.data); bm.free(); obs.append(d)
def glasses(P,N,arm):
    L=joint(P,'eye.L____head'); R=joint(P,'eye.R____head')
    if L[0]<R[0]: L,R=R,L
    face=conv(P[:13380]); fy=lambda x,z:face[(abs(face[:,0]-x)<.012)&(abs(face[:,2]-z)<.012)][:,1].min()
    y=min(fy(L[0],L[2]),fy(L[0],L[2]-.012))-.007
    m=bpy.data.materials.new('Glasses'); m.use_nodes=True; p=next(n for n in m.node_tree.nodes if n.bl_idname=='ShaderNodeBsdfPrincipled')
    p.inputs['Base Color'].default_value=(.012,.01,.012,1); p.inputs['Roughness'].default_value=.25
    vs=[];fs=[]
    def tube(pts,r,closed):
        n=len(pts); b=len(vs); k=6
        for i,q in enumerate(pts):
            q=Vector(q); a=Vector(pts[(i+1)%n if closed else min(i+1,n-1)]); z=Vector(pts[i-1 if closed or i else 0]); t=(a-z).normalized()
            u=t.cross(Vector((0,0,1)) if abs(t.z)<.9 else Vector((0,1,0))).normalized(); v=t.cross(u)
            for j in range(k): an=j/k*6.2832; vs.append(tuple(q+u*math.cos(an)*r+v*math.sin(an)*r))
        for i in range(n if closed else n-1):
            for j in range(k): fs.append((b+i*k+j,b+i*k+(j+1)%k,b+((i+1)%n)*k+(j+1)%k,b+((i+1)%n)*k+j))
    rx,rz=.0265,.0145; cz=L[2]-.003
    head=face[(abs(face[:,2]-L[2])<.02)]; hw=head[(head[:,1]>y+.045)&(head[:,1]<y+.065)][:,0].max()/.97+.003
    for E,s in ((L,1),(R,-1)):
        cx=E[0]
        pts=[]
        for i in range(28):
            an=i/28*6.2832; ca,sa=math.cos(an),math.sin(an); q=.62
            pts.append((cx+rx*abs(ca)**q*math.copysign(1,ca),y+.006*(abs(cx+rx*ca)/.06)**2,cz+rz*abs(sa)**q*math.copysign(1,sa)))
        tube(pts,.0013,True)
        ear=face[(abs(face[:,2]-L[2])<.012)&(face[:,0]*s>hw*.8)]
        def wd(yy):
            q=face[(abs(face[:,2]-L[2])<.014)&(abs(face[:,1]-yy)<.008)][:,0]; return (q.max() if len(q) else hw)+.0022
        pts=[(s*(abs(cx)+rx),y+.007,cz+.006)]
        for dy in (.022,.038,.055,.072): pts.append((s*max(min(wd(y+dy),hw+.002),abs(cx)+rx),y+dy,cz+.007))
        pts.append((s*(hw-.004),y+.098,cz-.002)); tube(pts,.0013,False)
    g=abs(L[0])-rx; tube([(-g,y,cz+.004),(0,y-.002,cz+.007),(g,y,cz+.004)],.0013,False)
    me=bpy.data.meshes.new(N+'_Glasses'); me.from_pydata(vs,[],fs); me.polygons.foreach_set('use_smooth',[True]*len(fs)); me.materials.append(m)
    me.uv_layers.new(name='UVMap'); ob=bpy.data.objects.new(N+'_Glasses',me); bpy.context.collection.objects.link(ob)
    ob.vertex_groups.new(name='Head').add(range(len(vs)),1,'REPLACE'); ob.parent=arm; ob.modifiers.new('Armature','ARMATURE').object=arm; return ob
def cat(k,i): return next(x for x in CAT[k] if x['id']==i)
def part(kind,i,nm,tint=None,gray=False,rough=None,dye=False,alpha=None):
    e=cat(kind,i); mt=e['material']; t=mt['dye'] if dye else mt['diffuse']
    tx=img(t,tint,nm+'_'+t,gray=gray,size=1024); n=img(mt['normal'],None,nm+'_'+mt['normal']) if mt.get('normal') else None
    al=(mt['alpha']!='opaque') if alpha is None else alpha
    return (e['file'],nm.split('_')[-1],mat(nm,tx,rough or mt['roughness'],al,n,spec=.25 if kind=='outfits' else .4))
def cast(path=None):
    """cast.json を読んで、人物ごとの組み立て指示に変える"""
    out=[]
    for d in json.load(open(path or PROJ+'cast.json')):
        d=dict(d); N=d['id']; T=lambda k,v: tuple(k.get('tint',v)); sk=cat('skins',d['skin']); d['skin_id']=d['skin']
        d['skin']=mat(N+'_Skin',img(sk['material']['diffuse'],(1,.965,.93),N+'_skin.jpg',size=2048),.5,spec=.35); o=d['outfit']; P=[]
        if d.get('role')!='boss':
            e=cat('eyes',d.get('eye','darkbrown')); P=[(CAT['eyeMesh'],'Eyes',mat(N+'_Eyes',img(e['material']['diffuse'],None,N+'_eyes.png',size=512),.08,True)),part('eyebrows',d.get('brow','eyebrow001'),N+'_Brows',(.35,.3,.28),True,alpha=True),part('eyelashes',d.get('lash','eyelashes01'),N+'_Lashes',(.2,.2,.2),alpha=True),part('teeth','teeth_base',N+'_Teeth',(.95,.92,.86))]
        P.append(part('outfits',o['id'],N+'_Suit',T(o,(1,1,1)))); d['outfit_tex']=cat('outfits',o['id'])['material']['diffuse']
        if d.get('hair'): P.append(part('hair',d['hair']['id'],N+'_Hair',T(d['hair'],(.4,.36,.34)),True))
        if d.get('shoes'): P.append(part('shoes',d['shoes']['id'],N+'_Shoes',T(d['shoes'],(.3,.28,.27))))
        d['parts']=P; d['face']=d.get('shape',{}); d['boss']=d.get('role')=='boss'; out.append(d)
    return out
