"""藁葺き民家・稲の株・畦草を作り、nouson_mesh.js に書き出す。正面は Blender の -Y（ゲームの +Z）。
民家は幅6×奥行4が基準。玄関は x=-1.08。"""
import bpy, json, math, os, random
from mathutils import Vector, noise
HERE=os.path.dirname(os.path.abspath(__file__)); random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
T={'house':[], 'ine':[], 'kusa':[]}
def tri(part,a,b,c,col): T[part].append((a,b,c,col))
def quad(part,a,b,c,d,col): tri(part,a,b,c,col); tri(part,a,c,d,col)
def box(part,x,y,z,w,h,d,col):   # x,y(上),z(手前+) はゲーム座標
    X,Y,Z=w/2,h/2,d/2
    v=[(x+i*X,y+j*Y,z+k*Z) for i in (-1,1) for j in (-1,1) for k in (-1,1)]
    for f in ((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)): quad(part,*[v[i] for i in f],col)
def beam(part,a,b,r,col,n=6,r1=None):
    a,b=Vector(a),Vector(b); d=(b-a).normalized(); u=d.orthogonal().normalized(); w=d.cross(u)
    r1=r if r1 is None else r1
    A=[a+(u*math.cos(k*math.tau/n)+w*math.sin(k*math.tau/n))*r for k in range(n)]
    B=[b+(u*math.cos(k*math.tau/n)+w*math.sin(k*math.tau/n))*r1 for k in range(n)]
    for k in range(n):
        j=(k+1)%n; quad(part,A[k],A[j],B[j],B[k],col); tri(part,b,B[k],B[j],col); tri(part,a,A[j],A[k],col)
# ---- 茅葺き屋根：段を重ねた寄棟 ----
STRAW=['#a8844a','#b8945a','#96723c','#c4a468','#8a6834']
def ring(hx,hz,y,n=22,m=14,amp=.0):
    pts=[]
    for i in range(n): pts.append((-hx+2*hx*i/n,y,hz))
    for i in range(m): pts.append((hx,y,hz-2*hz*i/m))
    for i in range(n): pts.append((hx-2*hx*i/n,y,-hz))
    for i in range(m): pts.append((-hx,y,-hz+2*hz*i/m))
    return [(p[0]+random.uniform(-amp,amp),p[1]+random.uniform(-amp,amp),p[2]+random.uniform(-amp,amp)) for p in pts]
def band(a,b,cols):
    n=len(a)
    for k in range(n):
        j=(k+1)%n; quad('house',a[k],a[j],b[j],b[k],random.choice(cols))
H0,H1=2.25,4.75
LV=6
def prof(t): return (3.75-1.85*t, 2.75-2.47*t, H0+(H1-H0)*t)
for i in range(LV):
    t0,t1=i/LV,(i+1)/LV
    hx,hz,y=prof(t0); hx1,hz1,y1=prof(t1)
    low=ring(hx+.08,hz+.08,y-.02,amp=.035); lip=ring(hx+.08,hz+.08,y+.17,amp=.03); mid=ring((hx+hx1)/2,(hz+hz1)/2,(y+y1)/2+.16,amp=.035); up=ring(hx1,hz1,y1+.06,amp=.02)
    band(low,lip,['#7a5a2c','#86662e']); band(lip,mid,STRAW); band(mid,up,STRAW)
    for k,p in enumerate(low):           # 軒先の藁の房
        q=lip[k]
        for s in range(3):
            j=(k+1)%len(low); f=s/3
            x=p[0]+(low[j][0]-p[0])*f; z=p[2]+(low[j][2]-p[2])*f
            ln=random.uniform(.07,.17)*(1.6 if i==0 else 1)
            ax=(low[j][0]-p[0]); az=(low[j][2]-p[2]); L=math.hypot(ax,az) or 1
            tri('house',(x,q[1]-.03,z),(x+ax/L*.07,q[1]-.03,z+az/L*.07),(x+ax/L*.035,p[1]-ln,z+az/L*.035),random.choice(STRAW))
under=ring(3.7,2.7,H0-.02); inner=ring(2.9,1.9,H0+.12); band(under,inner,['#4a3618'])
hx,hz,y=prof(1)
beam('house',(-hx-.15,y+.1,0),(hx+.15,y+.1,0),.34,'#8a6834',10)
for k in range(11): box('house',-hx+k*hx/5,y+.12,0,.07,.74,.74,'#4a3a22')
beam('house',(-hx-.25,y+.46,0),(hx+.25,y+.46,0),.09,'#3a2a1a')
for x in (-hx,-hx/3,hx/3,hx):
    beam('house',(x,y-.05,.55),(x,y+.95,-.25),.07,'#33241a'); beam('house',(x,y-.05,-.55),(x,y+.95,.25),.07,'#33241a')
# ---- 軸組と土壁 ----
WOOD='#4a3020'; WALL='#c9b690'
box('house',0,.14,0,6.3,.28,4.3,'#6f6a62')
for k in range(18): box('house',-3+k*.36,.1,2.18,random.uniform(.24,.34),random.uniform(.18,.26),.18,random.choice(['#8a847a','#77726a','#9a948a']))
box('house',-2.46,1.3,0,1.08,2.1,3.9,WALL); box('house',1.23,1.3,0,3.54,2.1,3.9,WALL); box('house',-1.23,1.3,-.5,1.4,2.1,2.9,WALL)
box('house',-1.23,2.12,1.5,1.4,.46,.9,WALL)
box('house',-1.23,1.08,.98,1.4,1.62,.06,'#1a100a')                        # 土間の暗がり
for s in (-1,1): box('house',-1.23+s*.74,1.1,1.97,.14,1.9,.16,WOOD)
box('house',-1.23,2.0,1.97,1.62,.16,.18,WOOD)
box('house',-1.23,.3,2.06,1.34,.1,.4,'#8a847a')                           # 敷石
for x in (-2.97,-2.0,.2,1.6,2.97): box('house',x,1.32,1.97,.15,2.1,.08,WOOD)
for y in (.34,2.34): box('house',0,y,1.97,6.1,.14,.09,WOOD) if y>2 else (box('house',-2.46,y,1.97,1.1,.14,.09,WOOD),box('house',1.23,y,1.97,3.56,.14,.09,WOOD))
for x in (.9,2.28):                                                        # 障子
    box('house',x,1.3,1.97,1.28,1.5,.04,'#ffe2a8')
    for k in range(5): box('house',x-.64+k*.32,1.3,2.0,.035,1.5,.02,WOOD)
    for k in range(6): box('house',x,.55+k*.3,2.0,1.28,.028,.02,WOOD)
box('house',-2.5,1.5,1.97,.66,.6,.04,'#2a1a10')
for k in range(5): box('house',-2.78+k*.14,1.5,2.0,.04,.62,.03,'#6a4a30')
for x in [-3.0,3.0]:
    for z in (-1.9,0,1.9): box('house',x,1.3,z,.12,2.1,.15,WOOD)
box('house',1.62,.42,2.36,2.86,.1,.62,'#8a6238')                           # 縁側
for k in range(9): box('house',.28+k*.33,.475,2.36,.012,.012,.62,'#5a3c22')
for x in (.35,1.62,2.9): box('house',x,.2,2.55,.11,.4,.11,WOOD)
for j in range(4):                                                         # 薪
    for k in range(6-j%2):
        x=-2.9+k*.17+(j%2)*.08; y=.4+j*.15
        beam('house',(x,y,2.02),(x,y,2.38),.075,random.choice(['#8a5a32','#7a4a28','#9a6a3c']),7)
for k in range(7):                                                         # 干し柿
    x=.5+k*.36; beam('house',(x,2.24,2.5),(x,1.98,2.5),.006,'#6a5a3a',3)
    for j in range(2): beam('house',(x,2.12-j*.1,2.5),(x,2.05-j*.1,2.5),.04,'#d2622a',6,.025)
beam('house',(.3,2.24,2.5),(2.9,2.24,2.5),.018,'#5a3c22',4)
# ---- 稲の株（高さ約.6）と畦草 ----
def blade(part,base,ang,lean,h,w,col,col2):
    dx,dz=math.cos(ang),math.sin(ang); sx,sz=-dz*w,dx*w
    pts=[]
    for i,t in enumerate((0,.45,.8,1.0)):
        cx=base[0]+dx*lean*t*t; cz=base[2]+dz*lean*t*t; cy=h*(t-.28*t*t*t); k=1-t*.9
        pts.append(((cx+sx*k,cy,cz+sz*k),(cx-sx*k,cy,cz-sz*k)))
    for i in range(3):
        quad(part,pts[i][0],pts[i][1],pts[i+1][1],pts[i+1][0],col if i<2 else col2)
for i in range(9):
    a=i*2.4; r=random.uniform(0,.05)
    blade('ine',(math.cos(a)*r,0,math.sin(a)*r),a,random.uniform(.1,.3),random.uniform(.46,.7),.022,random.choice(['#6f9a34','#84aa3a','#5c8a30']),'#c2c45a')
for i in range(3):                                                         # 穂
    a=i*2.1+.4; top=(math.cos(a)*.16,.56,math.sin(a)*.16)
    beam('ine',(0,.05,0),top,.007,'#a8a44a',3)
    for k in range(3):
        t=1+k*.15; p=(top[0]*t,top[1]-.02*k*k*.6,top[2]*t); q=(p[0]+math.cos(a)*.02,p[1]-.05,p[2]+math.sin(a)*.02)
        beam('ine',p,q,.028,'#e0c058',3,.008)
for i in range(9):
    a=i*2.1
    blade('kusa',(math.cos(a)*.08,0,math.sin(a)*.06),a,random.uniform(.06,.18),random.uniform(.14,.3),.022,random.choice(['#4f7a34','#628a3a','#3f6a30']),'#8aa848')
# ---- 書き出し ----
out={}
for name,tris in T.items():
    cols=sorted(set(t[3] for t in tris)); P=[]; C=''
    for a,b,c,col in tris:
        for v in (a,b,c): P+=[round(v[0]*200),round(v[1]*200),round(v[2]*200)]
        C+=str(cols.index(col)) if len(cols)<=10 else chr(65+cols.index(col))
    out[name]={'s':200,'cols':[c[1:] for c in cols],'p':P,'c':C}
    print(name,len(tris))
open(os.path.join(HERE,'..','nouson_mesh.js'),'w').write('window.NOUSON='+json.dumps(out,separators=(',',':'))+';\n')
# ---- 見本の画像（家と田んぼ） ----
mats={}
def mat(h):
    if h not in mats:
        m=bpy.data.materials.new(h); m.use_nodes=True; c=[(int(h[i:i+2],16)/255)**2.2 for i in (1,3,5)]
        b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=.85; mats[h]=m
    return mats[h]
def mesh(name,tris):
    me=bpy.data.meshes.new(name); V=[]; F=[]; cols=sorted(set(t[3] for t in tris))
    for a,b,c,_ in tris:
        n=len(V); V+=[(v[0],-v[2],v[1]) for v in (a,b,c)]; F.append((n,n+1,n+2))
    me.from_pydata(V,[],F)
    for c in cols: me.materials.append(mat(c))
    for p,t in zip(me.polygons,tris): p.material_index=cols.index(t[3])
    return me
def put(me,x,y,z,s=1,rz=0):
    o=bpy.data.objects.new(me.name,me); bpy.context.collection.objects.link(o); o.location=(x,-z,y); o.scale=(s,s,s); o.rotation_euler=(0,0,rz); return o
sc=bpy.context.scene
house=mesh('house',T['house']); ine=mesh('ine',T['ine']); kusa=mesh('kusa',T['kusa'])
put(house,0,0,-1.5)
flat=[]
def slab(x,y,z,w,h,d,col):
    T['tmp']=[]; box('tmp',x,y,z,w,h,d,col); put(mesh('slab',T.pop('tmp')),0,0,0)
slab(0,-.15,0,22,.2,18,'#55683f')
for px in (-4,4):
    slab(px,-.04,4.6,6.6,.02,4.6,'#2f4a6a')
    for z in (2.3,6.9): slab(px,.04,z,7,.16,.3,'#7a6442')
    for x in (px-3.35,px+3.35): slab(x,.04,4.6,.3,.16,4.6,'#7a6442')
    for i in range(11):
        for j in range(7):
            put(ine,px-2.9+i*.58+random.uniform(-.05,.05),-.03,2.75+j*.6+random.uniform(-.05,.05),random.uniform(.85,1.1),random.uniform(0,6.3))
    for i in range(30): put(kusa,px-3.4+i*.23,.1,random.choice((2.3,6.9)),random.uniform(.7,1.2),random.uniform(0,6.3))
slab(0,-.03,4.6,1,.04,9,'#9a7c5c')
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.lens=40
cam.location=(5.5,-13.5,6.2); cam.rotation_euler=(Vector((0,-1,1.4))-cam.location).to_track_quat('-Z','Y').to_euler()
sun=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')); sun.data.energy=3.2; sun.data.color=(1,.88,.7); sun.data.angle=.2; sun.rotation_euler=(math.radians(52),0,math.radians(-35)); sc.collection.objects.link(sun)
sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; bg=sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value=(.35,.42,.6,1); bg.inputs[1].default_value=.9
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE,'nouson.blend'),compress=True)
sc.render.engine='CYCLES'; sc.cycles.samples=12; sc.cycles.device='CPU'; sc.render.resolution_x=900; sc.render.resolution_y=640
sc.render.filepath=os.path.join(HERE,'nouson.png'); bpy.ops.render.render(write_still=True)
