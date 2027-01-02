# 大入道を Blender で造形して nyudo_mesh.js に書き出す。座標は three.js 基準(Y上/+Z正面)で指定する。
import bpy, bmesh, math, random, json, base64, struct, os
from mathutils import Vector, noise
HERE=os.path.dirname(os.path.abspath(__file__)); random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
def B(x,y,z): return Vector((x,-z,y))
def T3(v): return (v.x, v.z, -v.y)
def hexc(h): return tuple(((h>>s)&255)/255 for s in (16,8,0))
def ell(bm,c,r,sub=3):
    ret=bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1)
    for v in ret['verts']: v.co=Vector((v.co.x*r[0],v.co.y*r[2],v.co.z*r[1]))+B(*c)
def cap(bm,a,b,ra,rb,n=9):
    for i in range(n+1):
        t=i/n; c=[a[k]+(b[k]-a[k])*t for k in range(3)]; r=ra+(rb-ra)*t; ell(bm,c,(r,r,r),2)
def part(name,build,voxel,disp,freq,tris,color):
    bm=bmesh.new(); build(bm); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active=ob; ob.select_set(True)
    m=ob.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=voxel; bpy.ops.object.modifier_apply(modifier=m.name)
    s=ob.modifiers.new('s','SMOOTH'); s.iterations=4; s.factor=.6; bpy.ops.object.modifier_apply(modifier=s.name)
    me=ob.data; ns=[v.normal.copy() for v in me.vertices]
    for v,n in zip(me.vertices,ns):
        p=v.co*freq; d=noise.noise(p)+.5*noise.noise(p*2.3); v.co+=n*d*disp
    tri=sum(len(p.vertices)-2 for p in me.polygons)
    if tri>tris:
        d=ob.modifiers.new('d','DECIMATE'); d.ratio=tris/tri; bpy.ops.object.modifier_apply(modifier=d.name)
    t=ob.modifiers.new('t','TRIANGULATE'); bpy.ops.object.modifier_apply(modifier=t.name)
    me=ob.data; att=me.color_attributes.new('Col','FLOAT_COLOR','POINT')
    for i,v in enumerate(me.vertices):
        c=color(*T3(v.co)); att.data[i].color=(*[x**2.2 for x in c],1)
    mat=bpy.data.materials.new(name); mat.use_nodes=True; nt=mat.node_tree; a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'
    nt.links.new(a.outputs['Color'],nt.nodes['Principled BSDF'].inputs['Base Color']); me.materials.append(mat); ob.select_set(False)
    return ob
def mix(a,b,t): t=max(0,min(1,t)); return tuple(a[k]+(b[k]-a[k])*t for k in range(3))
def ink(x,y,z,base):
    n=noise.noise(Vector((x*1.6,y*.7,z*1.6)))
    return mix(base,hexc(0x0e0a1c),max(0,n)*1.5)
# 胴：肩の筋肉・肩甲骨の盛り上がり・背骨・裾の墨溜まり
def body(bm):
    cap(bm,(0,.4,0),(0,2.6,0),2.25,1.45,12); cap(bm,(0,2.6,0),(0,4.5,.1),1.45,1.55,8)
    ell(bm,(0,4.7,0),(2.2,1.25,1.35))
    for s in (-1,1):
        ell(bm,(s*1.9,5.05,0),(.85,.75,.8)); ell(bm,(s*.85,4.75,-1.05),(.65,.95,.42)); ell(bm,(s*.8,4.5,.95),(.9,.65,.55))
    for i in range(9): ell(bm,(0,2.2+i*.42,-1.5-.1*math.sin(i)),(.24,.2,.24),2)
    cap(bm,(0,5.2,.1),(0,6.2,.25),1.0,.75,5)
    for i in range(16):
        a=i/16*math.tau; r=2.2+random.random()*.8
        cap(bm,(math.cos(a)*1.7,.9,math.sin(a)*1.2),(math.cos(a)*r,.15,math.sin(a)*r*.7),.5,.14,7)
def hd(bm):
    ell(bm,(0,.05,-.1),(1.35,1.4,1.2)); ell(bm,(0,-.65,.1),(1.05,.75,1.0))
    for i in range(14):
        a=math.pi*(-.1+1.2*i/13); x=math.cos(a)*1.15; y=math.sin(a)*1.0
        cap(bm,(x*.8,y*.8,-.7),(x*1.65+random.uniform(-.2,.2),y*1.15-.9,-1.35-random.random()*.5),.32,.06,8)
def horns(bm):
    for s in (-1,1):
        pts=[(s*.72,.95,.45),(s*1.05,1.55,.55),(s*1.12,2.15,.38),(s*.98,2.65,.1)]
        for k,(a,b) in enumerate(zip(pts,pts[1:])): cap(bm,a,b,.3-k*.085,.22-k*.085,9)
def mask(bm):
    ell(bm,(0,.02,1.06),(1.0,1.18,.3))
    cap(bm,(-.75,.52,1.24),(-.12,.4,1.36),.13,.12,8); cap(bm,(.75,.52,1.24),(.12,.4,1.36),.13,.12,8)
    cap(bm,(0,.4,1.34),(0,-.12,1.52),.09,.17,7)
    for s in (-1,1): ell(bm,(s*.58,-.18,1.18),(.36,.3,.24)); ell(bm,(s*.2,-.14,1.4),(.13,.11,.11),2)
    ell(bm,(0,-.9,1.08),(.55,.25,.24))
def upper(bm):
    cap(bm,(0,0,0),(0,-2.6,0),.62,.38,14); ell(bm,(0,-.35,.05),(.72,.8,.7)); ell(bm,(0,-1.35,.16),(.52,.9,.55))
def fore(bm):
    cap(bm,(0,0,0),(0,-2.45,0),.4,.36,14); ell(bm,(0,-.7,0),(.62,.9,.6)); ell(bm,(0,.05,-.1),(.48,.48,.48))
def hand(bm):
    ell(bm,(0,-.2,0),(.62,.55,.28))
    for i in range(4):
        x=-.43+i*.29; L=1-abs(i-1.4)*.09
        j=[(x,-.5,0),(x*1.2,-.5-.45*L,.08),(x*1.34,-.5-.82*L,.25),(x*1.4,-.5-1.04*L,.46)]
        for k,(a,b) in enumerate(zip(j,j[1:])): cap(bm,a,b,.15-k*.028,.125-k*.028,7); ell(bm,a,(.17-k*.03,)*3,2)
    cap(bm,(.48,-.1,.05),(.86,-.45,.28),.2,.14,7); cap(bm,(.86,-.45,.28),(.84,-.8,.5),.14,.08,6)
def c_body(x,y,z):
    c=mix(hexc(0x17102a),hexc(0x3d2b66),(y-.4)/4.8)
    if z<-1.25 and abs(x)<.35 and 2<y<5.8: c=hexc(0x8a76b8)
    return ink(x,y,z,c)
def c_hd(x,y,z): return ink(x,y,z,mix(hexc(0x1a1230),hexc(0x35245a),y))
def c_horn(x,y,z): return mix(hexc(0xe9ddc4),hexc(0xa8332a),(y-1.9)/.6)
def c_mask(x,y,z):
    c=hexc(0xe9ddc4)
    if (abs(x)<.09 and y>.55) or (abs(abs(x)-.62-(-.18-y)*.25)<.07 and -.75<y<-.1): c=hexc(0xc8382c)
    if y>.36 and y<.68 and .1<abs(x)<.8 and z>1.22: c=hexc(0xc8382c)
    return mix(c,hexc(0xb9a98c),max(0,noise.noise(Vector((x*3,y*3,z*3))))*1.2)
def c_arm(x,y,z): return ink(x,y,z,hexc(0x2e2150))
def c_hand(x,y,z): return hexc(0xe9ddc4) if y<-1.28 else ink(x,y,z,mix(hexc(0x2e2150),hexc(0x8a76b8),(-y-.5)/.8))
OBS={'body':part('body',body,.13,.13,1.3,9000,c_body),'head':part('head',hd,.09,.06,2,4200,c_hd),
 'horns':part('horns',horns,.045,.008,3,1400,c_horn),'mask':part('mask',mask,.045,.01,3,3200,c_mask),
 'upper':part('upper',upper,.08,.06,2,1600,c_arm),'fore':part('fore',fore,.08,.06,2,1600,c_arm),'hand':part('hand',hand,.045,.008,3,3200,c_hand)}
out={}
for k,ob in OBS.items():
    me=ob.data; col=me.color_attributes['Col']
    P=[];C=[]
    for i,v in enumerate(me.vertices):
        P+= [int(round(a*1000)) for a in T3(v.co)]
        C+= [int(round(max(0,min(1,col.data[i].color[j]))**(1/2.2)*255)) for j in range(3)]
    I=[i for p in me.polygons for i in p.vertices]
    e=lambda f,a: base64.b64encode(struct.pack('<%d%s'%(len(a),f),*a)).decode()
    out[k]={'p':e('h',P),'c':e('B',C),'i':e('H',I),'t':len(I)//3}
open(os.path.join(HERE,'..','nyudo_mesh.js'),'w').write('/* blender/nyudo.py が書き出した大入道の造形 */\nwindow.NYUDO='+json.dumps(out,separators=(',',':'))+';\n')
print({k:v['t'] for k,v in out.items()})
# 確認用に組み立てて1枚レンダリング
def place(name,pos,rot=0):
    o=OBS[name].copy(); o.data=OBS[name].data; bpy.context.collection.objects.link(o); o.location=B(*pos); o.rotation_euler=(0,rot,0); return o
for n in OBS: OBS[n].hide_render=True
def show(n,p,r=0): o=place(n,p,r); o.hide_render=False
show('body',(0,0,0))
for n in ('head','horns','mask'): show(n,(0,6.5,.25))
for s in (-1,1):
    a=s*.5; sh=(s*2.1,5,.1); el=(sh[0]+s*math.sin(.5)*2.6,sh[1]-math.cos(.5)*2.6,.1); wr=(el[0]+s*math.sin(.5)*2.5,el[1]-math.cos(.5)*2.5,.1)
    show('upper',sh,-a); show('fore',el,-a); show('hand',wr,-a)
sc=bpy.context.scene; cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=11.5; c=bpy.data.objects.new('c',cam); sc.collection.objects.link(c); c.location=B(7,5.5,18); c.rotation_euler=(B(0,4.2,0)-c.location).to_track_quat('-Z','Y').to_euler(); sc.camera=c
for p,e,col in [((6,10,8),4,(1,.88,.75)),((-8,6,-5),5,(.5,.4,1))]:
    l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=col; o=bpy.data.objects.new('s',l); sc.collection.objects.link(o); o.location=B(*p); o.rotation_euler=(B(0,4,0)-o.location).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); w.use_nodes=True; w.node_tree.nodes['Background'].inputs['Color'].default_value=(.12,.14,.25,1); sc.world=w
sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.render.resolution_x=sc.render.resolution_y=700; sc.render.filepath=os.path.join(HERE,'nyudo.png')
bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE,'nyudo.blend'))
