"""大仏（坐像・定印・蓮華座・光背）を作り、daibutsu_mesh.js に書き出す。正面は Blender の -Y（ゲームの +Z）。高さ約3。"""
import bpy, bmesh, json, math, os, sys
from mathutils import Vector, Matrix
HERE=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
GOLD='#d2a645'; GOLD2='#e2bc5a'; DEEP='#a87c2c'; HAIR='#2c3a5a'; EYE='#3a2410'; LIP='#b4552e'; WHITE='#fff6d8'; PETAL='#c9983a'; PETAL2='#e6c470'; BASE='#6a2a1a'
def mat(h):
    m=bpy.data.materials.get(h)
    if not m:
        m=bpy.data.materials.new(h); c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
        m.diffuse_color=(*c,1); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value=(*[x**2.2 for x in c],1); b.inputs['Roughness'].default_value=.45; b.inputs['Metallic'].default_value=.35
    return m
def done(o,col):
    o.data.materials.clear(); o.data.materials.append(mat(col)); return o
def sph(c,r,col=GOLD,seg=20,ring=12,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=ring,location=c,rotation=rot)
    o=bpy.context.object; o.scale=r if hasattr(r,'__len__') else (r,r,r); return done(o,col)
def cyl(c,r,h,col=GOLD,n=32,r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=h,location=c); return done(bpy.context.object,col)
def tube(pts,r,col=GOLD,taper=True):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=1; cu.resolution_u=4; cu.use_fill_caps=True
    s=cu.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for i,(p,co) in enumerate(zip(s.bezier_points,pts)):
        p.co=co; p.handle_left_type=p.handle_right_type='AUTO'; p.radius=.55 if taper and i in (0,len(pts)-1) else 1
    o=bpy.data.objects.new('t',cu); bpy.context.collection.objects.link(o); cu.materials.append(mat(col)); return o
def limb(a,b,r0,r1):
    a,b=Vector(a),Vector(b); d=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=20,radius1=r0,radius2=r1,depth=d.length,location=(a+b)/2)
    o=bpy.context.object; o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y')
    return [done(o,GOLD),sph(a,r0),sph(b,r1)]
def fuse(parts,voxel,faces,col):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); bpy.ops.object.join(); o=bpy.context.object
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=voxel; bpy.ops.object.modifier_apply(modifier='r')
    m=o.modifiers.new('s','SMOOTH'); m.iterations=6; m.factor=.6; bpy.ops.object.modifier_apply(modifier='s')
    m=o.modifiers.new('d','DECIMATE'); m.ratio=min(1,faces/max(1,len(o.data.polygons))); bpy.ops.object.modifier_apply(modifier='d')
    return done(o,col)
# ---- 台座：八角の基壇と二段の蓮弁 ----
cyl((0,0,.07),1.18,.14,BASE,8); cyl((0,0,.19),1.06,.1,DEEP,8); cyl((0,0,.4),.86,.34,DEEP,32,.98)
def petal(a,r,z,tilt,s,col):
    o=sph((math.sin(a)*r,-math.cos(a)*r,z),(.14*s,.05*s,.2*s),col,10,6)
    o.rotation_euler=(tilt,0,a); return o
for i in range(22): petal(i*math.tau/22,1.0,.34,-.55,1.0,PETAL)
for i in range(22): petal((i+.5)*math.tau/22,.93,.47,.5,.95,PETAL2)
cyl((0,0,.6),.98,.07,GOLD2,32)
# ---- 体（脚・胴・腕を融合） ----
body=[sph((0,0,.82),(.86,.6,.2))]
for s in (-1,1):
    body+=limb((s*.12,-.34,.84),(s*.78,-.2,.82),.17,.2)     # すね
    body+=[sph((s*.72,-.16,.83),(.25,.27,.19))]              # ひざ
    body+=limb((s*.46,.04,1.65),(s*.62,-.04,1.18),.16,.13)   # 上腕
    body+=limb((s*.62,-.04,1.18),(s*.2,-.42,1.03),.13,.085)  # 前腕
    body+=[sph((s*.33,.03,1.68),(.24,.22,.18))]              # 肩
body+=[sph((0,.05,1.2),(.4,.3,.42)),sph((0,.03,1.55),(.46,.3,.32)),sph((0,.02,1.76),(.28,.22,.2))]
fuse(body,.035,4600,GOLD)
# ---- 衣のひだ ----
for k,(w,z,d) in enumerate([(.4,1.62,.06),(.33,1.5,.06),(.27,1.39,.05)]):
    tube([(-w,-.22,z+.17),(-w*.5,-.3-d*.4,z),(0,-.33-d*.3,z-.07),(w*.5,-.3-d*.4,z),(w,-.22,z+.17)],.017,DEEP)
tube([(-.3,-.17,1.86),(-.08,-.3,1.62),(.06,-.34,1.32),(.22,-.34,1.12)],.028,GOLD2)
tube([(.3,-.17,1.86),(.16,-.29,1.66),(.1,-.32,1.46)],.028,GOLD2)
for s in (-1,1):
    for i in range(3): tube([(s*.08,-.56+i*.03,.86+i*.05),(s*.4,-.56+i*.05,.94+i*.03),(s*.78,-.4+i*.06,.9+i*.04)],.014,DEEP)
    tube([(s*.5,-.16,1.66),(s*.66,-.15,1.4),(s*.6,-.18,1.16)],.016,DEEP)
# ---- 定印の手（指を重ね、親指を合わせる） ----
for s in (-1,1):
    sph((s*.14,-.46,1.0),(.1,.085,.04),GOLD2)
    for i in range(4): tube([(s*.18,-.43-i*.038,1.0),(s*.06,-.45-i*.038,.975+(.012 if s>0 else 0)),(-s*.08,-.45-i*.038,.975+(.012 if s>0 else 0))],.019,GOLD2)
    tube([(s*.2,-.47,1.02),(s*.13,-.52,1.13),(s*.014,-.52,1.165)],.026,GOLD2)
# ---- 首（三道）と頭 ----
cyl((0,0,1.95),.17,.22,GOLD,28)
for z in (1.9,1.945,1.99): tube([(-.165,-.02,z+.015),(0,-.175,z-.012),(.165,-.02,z+.015)],.008,DEEP)
head=[sph((0,0,2.3),(.31,.29,.34)),sph((0,-.06,2.2),(.27,.24,.22)),sph((0,-.17,2.08),(.12,.1,.08))]
fuse(head,.017,3000,GOLD2)
def front(x,z,lift=.0):
    o=bpy.context.scene; dg=bpy.context.evaluated_depsgraph_get()
    hit,loc,nor,*_=o.ray_cast(dg,Vector((x,-2,z)),Vector((0,1,0)))
    return (x,(loc.y if hit else -.29)-lift,z)
F={}
for s in (-1,1):
    F[s,'brow']=[front(s*x,z,.004) for x,z in ((.03,2.34),(.1,2.385),(.2,2.355))]
    F[s,'eye']=[front(s*x,z,.005) for x,z in ((.055,2.282),(.115,2.268),(.18,2.287))]
    F[s,'lid']=[front(s*x,z,.006) for x,z in ((.055,2.292),(.115,2.305),(.18,2.292))]
nose=[front(0,2.33),front(0,2.215,.055)]
lips=[front(x,z,.012) for x,z in ((-.085,2.135),(-.03,2.15),(0,2.14),(.03,2.15),(.085,2.135))]
under=[front(x,z,.012) for x,z in ((-.07,2.122),(0,2.103),(.07,2.122))]
byaku=front(0,2.395,.012)
for s in (-1,1):
    tube(F[s,'brow'],.009,DEEP); tube(F[s,'lid'],.014,GOLD); tube(F[s,'eye'],.009,EYE)
    tube([(s*.3,.0,2.36),(s*.335,-.02,2.25),(s*.315,-.04,2.1),(s*.29,-.05,2.04)],.036,GOLD2)
    sph((s*.305,.0,2.28),(.035,.07,.1),GOLD2)
    sph((s*.032,nose[1][1]+.03,2.215),.022,GOLD2)
tube(nose,.022,GOLD2); tube(lips,.015,LIP); tube(under,.017,LIP); sph(byaku,.022,WHITE,12,8)
# ---- 螺髪と肉髻 ----
cap=sph((0,.03,2.42),(.305,.29,.25),HAIR,24,14)
sph((0,.04,2.66),(.17,.17,.13),HAIR,24,12)
def curls(c,r,n,z_min,rad):
    ga=math.pi*(3-math.sqrt(5))
    for i in range(n):
        u=1-2*(i+.5)/n; q=math.sqrt(1-u*u); a=i*ga
        p=Vector((c[0]+math.cos(a)*q*r[0],c[1]+math.sin(a)*q*r[1],c[2]+u*r[2]))
        front_low=p.y<-.12 and p.z<z_min+.07
        if p.z<z_min-(.12 if p.y>.1 else 0) or front_low: continue
        sph(p,rad,HAIR,6,4)
curls((0,.03,2.42),(.312,.297,.257),330,2.42,.03)
curls((0,.04,2.66),(.175,.175,.137),90,2.66,.028)
sph((0,-.135,2.66),(.05,.03,.035),'#c8402e',10,6)
# ---- 光背 ----
def ring(R,r,col,z=1.95,y=.42):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=48,minor_segments=6,location=(0,y,z),rotation=(math.pi/2,0,0)); return done(bpy.context.object,col)
o=cyl((0,.47,1.95),1.02,.03,'#7a4a1c',64); o.rotation_euler=(math.pi/2,0,0)
ring(1.03,.035,GOLD2); ring(.8,.018,GOLD); ring(.5,.018,GOLD)
for i in range(32):
    a=i*math.tau/32; r1=.97 if i%2 else .78
    tube([(math.sin(a)*.52,.43,1.95+math.cos(a)*.52),(math.sin(a)*r1,.43,1.95+math.cos(a)*r1)],.013 if i%2 else .022,GOLD)
# ---- 書き出し ----
dg=bpy.context.evaluated_depsgraph_get()
P=[];C=[]
for o in bpy.context.scene.objects:
    if o.type not in ('MESH','CURVE'): continue
    ev=o.evaluated_get(dg); me=ev.to_mesh(); me.calc_loop_triangles()
    col=o.data.materials[0].name[1:]
    for t in me.loop_triangles:
        for vi in t.vertices:
            v=o.matrix_world@me.vertices[vi].co
            P+= [round(v.x*500),round(v.z*500),round(-v.y*500)]
        C.append(col)
    ev.to_mesh_clear()
cols=sorted(set(C))
open(os.path.join(HERE,'..','daibutsu_mesh.js'),'w').write('window.DAIBUTSU='+json.dumps({'cols':cols,'p':P,'c':''.join(str(cols.index(c)) if len(cols)<=10 else chr(65+cols.index(c)) for c in C)},separators=(',',':'))+';\n')
print('tris',len(C),'colors',len(cols))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE,'daibutsu.blend'),compress=True)
# ---- 見本の画像 ----
sc=bpy.context.scene
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.lens=62
cam.location=(1.7,-5.6,2.3); cam.rotation_euler=(Vector((0,0,1.55))-cam.location).to_track_quat('-Z','Y').to_euler()
for loc,e,c in (((-3,-4,5),350,(1,.93,.82)),((3.5,-2,2),150,(.75,.82,1)),((0,2.5,4),200,(1,.8,.5))):
    l=bpy.data.objects.new('l',bpy.data.lights.new('l','AREA')); l.data.energy=e; l.data.color=c; l.data.size=3; l.location=loc
    l.rotation_euler=(Vector((0,0,1.5))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(l)
sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; bg=sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value=(.02,.008,.006,1)
sc.render.engine='CYCLES'; sc.cycles.samples=12; sc.cycles.device='CPU'
sc.render.resolution_x=760; sc.render.resolution_y=860
sc.render.filepath=os.path.join(HERE,'daibutsu.png'); bpy.ops.render.render(write_still=True)
