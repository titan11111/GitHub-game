"""月影寺の建物（楼門・本堂・七重塔・鐘楼・梵鐘・卒塔婆）を作り jiin_mesh.js に書き出す。
座標はゲーム基準（x右・y上・z手前）。各部品の原点は地面の中心。"""
import bpy, json, math, os, random
from mathutils import Vector
HERE=os.path.dirname(os.path.abspath(__file__)); random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
T={}; part=['mon']
def tri(a,b,c,col): T.setdefault(part[0],[]).append((a,b,c,col))
def quad(a,b,c,d,col): tri(a,b,c,col); tri(a,c,d,col)
def box(x,y,z,w,h,d,col):
    X,Y,Z=w/2,h/2,d/2
    v=[(x+i*X,y+j*Y,z+k*Z) for i in (-1,1) for j in (-1,1) for k in (-1,1)]
    for f in ((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)): quad(*[v[i] for i in f],col)
def beam(a,b,r,col,n=6,r1=None):
    a,b=Vector(a),Vector(b); d=(b-a).normalized(); u=d.orthogonal().normalized(); w=d.cross(u); r1=r if r1 is None else r1
    A=[a+(u*math.cos(k*math.tau/n)+w*math.sin(k*math.tau/n))*r for k in range(n)]
    B=[b+(u*math.cos(k*math.tau/n)+w*math.sin(k*math.tau/n))*r1 for k in range(n)]
    for k in range(n):
        j=(k+1)%n; quad(A[k],A[j],B[j],B[k],col); tri(b,B[k],B[j],col); tri(a,A[j],A[k],col)
def lathe(cx,cz,prof,col,n=24):   # prof=[(半径,高さ),...]
    R=[[(cx+r*math.cos(k*math.tau/n),y,cz+r*math.sin(k*math.tau/n)) for k in range(n)] for r,y in prof]
    for i in range(len(R)-1):
        for k in range(n):
            j=(k+1)%n; quad(R[i][k],R[i][j],R[i+1][j],R[i+1][k],col[i%len(col)] if isinstance(col,list) else col)
TILE='#2b3450'; TILE2='#39456a'; RIDGE='#1c2236'; RED='#a8362a'; RED2='#7e271f'; WHITE='#e8e0cc'; WOOD='#5a3424'; DARK='#2a1710'; GOLD='#d0a850'; STONE='#928c98'; STONE2='#a8a2ac'
def roof(cx,y,cz,hx,hz,rise,rx,lift=.35,ribs=.42,rz=.05):
    """反りのある寄棟の瓦屋根。rx=棟の半分の長さ"""
    LV,NE=(3,6) if hx<3 else (5,11)
    def pt(side,t,u):                     # side 0前 1右 2後 3左, u=-1..1, t=0軒..1棟
        ax=hx+(rx-hx)*t; az=hz+(rz-hz)*t
        yy=y+rise*(t**1.55)+lift*abs(u)**3.2*(1-t)**2
        if side==0: return (cx+u*ax,yy,cz+az)
        if side==2: return (cx-u*ax,yy,cz-az)
        if side==1: return (cx+ax,yy,cz-u*az)
        return (cx-ax,yy,cz+u*az)
    for s in range(4):
        for i in range(LV):
            for k in range(NE):
                u0,u1=-1+2*k/NE,-1+2*(k+1)/NE; t0,t1=i/LV,(i+1)/LV
                quad(pt(s,t0,u0),pt(s,t0,u1),pt(s,t1,u1),pt(s,t1,u0),TILE2 if i==0 else TILE)
        for k in range(NE):               # 軒の厚みと裏板、垂木
            u0,u1=-1+2*k/NE,-1+2*(k+1)/NE; a,b=pt(s,0,u0),pt(s,0,u1)
            quad((a[0],a[1]-.16,a[2]),(b[0],b[1]-.16,b[2]),b,a,RIDGE)
            def inn(p): return (cx+(p[0]-cx)*.72,y+.06,cz+(p[2]-cz)*.72)
            quad((a[0],a[1]-.16,a[2]),(b[0],b[1]-.16,b[2]),inn(b),inn(a),DARK)
            m=((a[0]+b[0])/2,(a[1]+b[1])/2-.2,(a[2]+b[2])/2); beam(inn(m),m,.045,RED2,3)
            beam(m,(m[0]+(m[0]-cx)*.012,m[1],m[2]+(m[2]-cz)*.012),.05,GOLD,3)
        L=2*(hx if s in (0,2) else hz); n=max(3,int(L/ribs))
        for k in range(n+1):              # 丸瓦の筋
            u=-1+2*k/n
            prev=pt(s,0,u)
            for i in range(1,LV+1):
                p=pt(s,i/LV,u); beam((prev[0],prev[1]+.03,prev[2]),(p[0],p[1]+.03,p[2]),.05,RIDGE if k in (0,n) else TILE2,3); prev=p
            e=pt(s,0,u); beam((e[0],e[1]+.02,e[2]),(e[0]+(e[0]-cx)*.01,e[1]+.02,e[2]+(e[2]-cz)*.01),.085,'#4a567c',6)
    for s in range(4):                    # 隅棟
        prev=pt(s,0,1)
        for i in range(1,LV+1):
            p=pt(s,i/LV,1); beam((prev[0],prev[1]+.1,prev[2]),(p[0],p[1]+.1,p[2]),.11,RIDGE,6); prev=p
        e=pt(s,0,1); box(e[0],e[1]+.2,e[2],.22,.26,.22,RIDGE)
    top=y+rise
    if rx>.2:
        box(cx,top+.14,cz,2*rx+.3,.34,.34,RIDGE); box(cx,top+.34,cz,2*rx+.4,.08,.44,TILE2)
        for s in (-1,1):                  # 鴟尾
            x=cx+s*(rx+.2); beam((x,top+.2,cz),(x+s*.14,top+.72,cz),.17,RIDGE,6,.09); beam((x+s*.14,top+.72,cz),(x-s*.12,top+.98,cz),.09,GOLD,5,.02)
def column(x,y0,y1,z,r,col=RED):
    beam((x,y0,z),(x,y1,z),r,col,10); box(x,y0+.07,z,r*3,.14,r*3,STONE2); box(x,y1-.06,z,r*2.7,.12,r*2.7,DARK); box(x,y1+.05,z,r*3.6,.1,r*3.6,RED2)
def rail(x0,x1,y,z,step=.34):
    box((x0+x1)/2,y+.42,z,x1-x0+.16,.08,.09,RED); box((x0+x1)/2,y+.06,z,x1-x0,.07,.07,RED)
    n=max(1,int((x1-x0)/step))
    for i in range(n+1):
        x=x0+(x1-x0)*i/n; box(x,y+.24,z,.05,.38,.05,RED)
    for x in (x0,x1): box(x,y+.3,z,.11,.6,.11,RED2); beam((x,y+.6,z),(x,y+.76,z),.08,GOLD,8,.01)
def lattice(x,y,z,w,h,back='#f1d9a0'):
    box(x,y,z,w,h,.04,back)
    for i in range(int(w/.17)+1): box(x-w/2+i*w/int(w/.17),y,z+.035,.032,h,.02,DARK)
    for i in range(int(h/.3)+1): box(x,y-h/2+i*h/int(h/.3),z+.04,w,.028,.02,DARK)
    for s in (-1,1): box(x+s*(w/2+.04),y,z+.04,.09,h+.16,.06,RED2); box(x,y+s*(h/2+.04),z+.04,w+.16,.09,.06,RED2)

# ==== 楼門（中央の通り道は x=±1.1） ====
part[0]='mon'
for x in (-3,-1.4,1.4,3):
    for z in (-.55,.55): column(x,0,3.3,z,.19)
for y in (2.75,3.2): box(0,y,.55,6.5,.18,.16,RED); box(0,y,-.55,6.5,.18,.16,RED)
for s in (-1,1):
    for z in (-.55,.55): box(s*2.2,.62,z,1.5,.1,.08,RED2); box(s*2.2,1.9,z,1.5,.1,.08,RED2)
    lattice(s*2.2,1.25,.48,1.3,1.1,'#3a2a24')
    beam((s*2.2,0,-.1),(s*2.2,.35,-.1),.5,STONE,8)
    for k in range(13): box(s*3,.2+k*.22,0,.06,.1,.9,WHITE if k<2 else RED2)
roof(0,3.55,0,4.3,1.9,.75,3.1,.38)
box(0,4.42,0,5.6,.18,2.0,WOOD); rail(-2.75,2.75,4.5,.98); rail(-2.75,2.75,4.5,-.98)
for x in (-2.4,-.8,.8,2.4):
    for z in (-.5,.5): column(x,4.5,5.75,z,.13)
box(0,5.1,0,4.8,1.2,.84,WHITE)
for x in (-1.6,1.6): lattice(x,5.08,.46,1.2,.9)
box(0,5.08,.47,1.5,.74,.06,'#14100e'); box(0,5.08,.5,1.36,.6,.03,'#1c1620')
for s in (-1,1): box(s*.72,5.08,.52,.07,.74,.04,GOLD); box(0,5.08+s*.36,.52,1.5,.06,.04,GOLD)
for i in range(16): x=-2.4+i*.32; box(x,5.86,.55,.14,.16,.3,RED); box(x,5.86,-.55,.14,.16,.3,RED)
roof(0,6.05,0,3.9,2.0,1.5,2.0,.5)

# ==== 本堂（戸口は正面中央、床の高さ1） ====
part[0]='hall'
box(0,.42,0,16,.84,8,STONE)
for i in range(40):
    x=-7.8+i*.4; box(x,.42+random.uniform(-.04,.04),4.02,.36,random.uniform(.6,.76),.08,random.choice([STONE,STONE2,'#858090']))
box(0,.93,.1,15.4,.18,7.6,WOOD)
rail(-7.6,-1.9,1.02,3.8,.42); rail(1.9,7.6,1.02,3.8,.42)
for i in range(5): box(0,.9-i*.2,4.1+i*.34,3.4,.2,.4,STONE2 if i%2 else STONE)
for s in (-1,1): beam((s*1.85,1.45,4.0),(s*1.85,.45,5.6),.09,RED,6)
box(0,2.75,-.3,12.6,3.5,5.4,WHITE)
for i in range(9):
    x=-6.3+i*1.575
    for z in (2.46,-3.02): box(x,2.75,z,.16,3.5,.14,WOOD)
for y in (1.15,3.7,4.4): box(0,y,2.46,12.8,.16,.16,WOOD)
for x in (-5.5,-3.9,-2.35,2.35,3.9,5.5): lattice(x,2.35,2.42,1.22,2.1)
box(0,2.2,2.43,2.9,2.5,.05,DARK)
for x in (-7,-4.7,-2.4,2.4,4.7,7): column(x,1.02,4.5,3.4,.2)
for x in (-7,-4.7,-2.4,2.4,4.7,7):
    box(x,4.62,3.4,.9,.14,.24,RED2); box(x,4.76,3.4,.5,.14,.5,RED)
box(0,4.5,3.4,14.4,.26,.22,RED); box(0,4.95,-.2,13.4,.5,6.2,WOOD)
roof(0,5.15,-.1,9.2,5.4,3.9,4.6,.75,.5)
for s in (-1,1): column(s*1.75,0,3.9,5.55,.17)
box(0,3.95,5.55,3.9,.22,.18,RED)
roof(0,4.15,4.9,2.9,1.55,.72,1.3,.34,.36)
box(0,3.72,5.66,1.5,.46,.08,'#15110f'); box(0,3.72,5.7,1.34,.34,.02,GOLD)
# ==== 七重塔 ====
part[0]='pagoda'
box(0,.3,0,5.6,.6,5.6,STONE); box(0,.68,0,5.0,.16,5.0,STONE2)
y=.76
for i in range(7):
    w=3.0-i*.22; h=1.5 if i==0 else .92
    box(0,y+h/2,0,w,h,w,WHITE)
    for sx in (-1,1):
        for sz in (-1,1): beam((sx*w/2,y,sz*w/2),(sx*w/2,y+h,sz*w/2),.1,RED,8)
    for yy in (y+.08,y+h-.08):
        for s in (-1,1): box(0,yy,s*w/2,w,.12,.1,RED); box(s*w/2,yy,0,.1,.12,w,RED)
    lattice(0,y+h*.48,w/2+.02,w*.3,h*.6)
    if i:
        for s in (-1,1): rail(-w/2-.12,w/2+.12,y-.02,s*(w/2+.2),.5)
    y+=h
    roof(0,y+.08,0,w*.5+1.05-i*.04,w*.5+1.05-i*.04,.5,w*.3,.3,.52,w*.3)
    y+=.52
beam((0,y,0),(0,y+3.0,0),.09,GOLD,8)
box(0,y+.16,0,.9,.3,.9,RIDGE); lathe(0,0,[(.45,y+.3),(.5,y+.45),(.3,y+.62),(.1,y+.7)],GOLD,12)
for i in range(9):
    yy=y+.9+i*.19; r=.46-i*.028
    lathe(0,0,[(r-.07,yy),(r,yy+.04),(r-.07,yy+.08)],GOLD,14)
    for k in range(4): a=k*math.pi/2; beam((0,yy+.04,0),(math.cos(a)*r,yy+.04,math.sin(a)*r),.02,GOLD,4)
lathe(0,0,[(.02,y+2.72),(.18,y+2.86),(.13,y+3.0),(.01,y+3.2)],GOLD,10)
for s in (-1,1): quad((0,y+2.6,0),(s*.5,y+2.85,0),(s*.28,y+3.05,0),(0,y+2.8,0),GOLD)
# ==== 鐘楼 ====
part[0]='shoro'
box(0,.24,0,4,.48,4,STONE); box(0,.5,0,3.6,.08,3.6,STONE2)
for i in range(3): box(0,.4-i*.15,2.1+i*.22,1.5,.14,.26,STONE2)
for sx in (-1,1):
    for sz in (-1,1):
        beam((sx*1.55,.5,sz*1.55),(sx*1.3,3.5,sz*1.3),.17,WOOD,10); box(sx*1.55,.58,sz*1.55,.5,.2,.5,STONE)
        box(sx*1.3,3.62,sz*1.3,.5,.18,.5,RED2)
for y in (2.55,3.4):
    for s in (-1,1): box(0,y,s*1.36,3.1,.18,.14,WOOD); box(s*1.36,y,0,.14,.18,3.1,WOOD)
box(0,3.5,0,2.9,.2,.28,DARK)
roof(0,3.75,0,2.55,2.55,1.35,.8,.45,.36)
# ==== 梵鐘（原点は吊り手の上端） ====
part[0]='bell'
BZ='#5c7a66'; BZ2='#4a6454'; BZ3='#7c9a80'
lathe(0,0,[(.02,-.24),(.28,-.28),(.5,-.38),(.6,-.52),(.64,-.6),(.64,-1.02),(.66,-1.5),(.69,-1.76),(.74,-1.92),(.79,-2.02),(.74,-2.04),(.66,-1.98),(.6,-1.4),(.55,-.6),(.3,-.38),(.02,-.34)],BZ,28)
for yy,r,h in ((-.58,.65,.06),(-1.04,.66,.05),(-1.14,.665,.05),(-1.74,.705,.07),(-1.96,.79,.05)):
    lathe(0,0,[(r-.02,yy),(r+.025,yy+h*.5),(r-.02,yy+h)],BZ3,28)
for q in range(4):
    a=q*math.pi/2+math.pi/4
    for i in range(3):
        for j in range(3):
            b=a+(i-1)*.2; yy=-.7-j*.11; beam((math.cos(b)*.63,yy,math.sin(b)*.63),(math.cos(b)*.71,yy,math.sin(b)*.71),.032,BZ3,6,.012)
    b=q*math.pi/2
    beam((math.cos(b)*.64,-.62,math.sin(b)*.64),(math.cos(b)*.66,-1.72,math.sin(b)*.66),.022,BZ2,4)
for s in (1,-1):                                            # 撞座
    beam((s*.64,-1.44,0),(s*.7,-1.44,0),.16,BZ3,14); beam((s*.69,-1.44,0),(s*.72,-1.44,0),.08,BZ2,12)
prev=(-.2,-.28,0)                                           # 竜頭
for i in range(1,9):
    a=math.pi*(1-i/8); p=(math.cos(a)*.2,-.28+math.sin(a)*.26,0); beam(prev,p,.065,BZ2,6); prev=p
for s in (-1,1): beam((s*.16,-.14,0),(s*.3,-.04,0),.05,BZ2,5,.01)
# ==== 卒塔婆 ====
part[0]='sotoba'
WD='#c8a876'; INK='#2a2018'
def slab(y,h,w0,w1):
    for z in (-.018,.018): quad((-w0/2,y,z),(w0/2,y,z),(w1/2,y+h,z),(-w1/2,y+h,z),WD)
    for s in (-1,1): quad((s*w0/2,y,-.018),(s*w0/2,y,.018),(s*w1/2,y+h,.018),(s*w1/2,y+h,-.018),WD)
    quad((-w1/2,y+h,-.018),(w1/2,y+h,-.018),(w1/2,y+h,.018),(-w1/2,y+h,.018),WD)
slab(0,1.5,.14,.14)
y=1.5
for w in (.09,.15,.085,.15,.09): slab(y,.06,w,.15 if w<.1 else .09); y+=.06
slab(y,.14,.13,.01)
for i in range(11):
    yy=1.36-i*.105; box(random.uniform(-.015,.015),yy,.022,random.uniform(.05,.09),.018,.004,INK); box(random.uniform(-.02,.02),yy-.035,.022,.018,.05,.004,INK)
# ==== 書き出し ====
out={}
for name,tris in T.items():
    cols=sorted(set(t[3] for t in tris)); P=[]; C=''
    for a,b,c,col in tris:
        for v in (a,b,c): P+=[round(v[0]*200),round(v[1]*200),round(v[2]*200)]
        C+=str(cols.index(col)) if len(cols)<=10 else chr(65+cols.index(col))
    out[name]={'s':200,'cols':[c[1:] for c in cols],'p':P,'c':C}
    print(name,len(tris))
open(os.path.join(HERE,'..','jiin_mesh.js'),'w').write('window.JIIN='+json.dumps(out,separators=(',',':'))+';\n')
# ==== 見本の画像 ====
mats={}
def mat(h):
    if h not in mats:
        m=bpy.data.materials.new(h); m.use_nodes=True; c=[(int(h[i:i+2],16)/255)**2.2 for i in (1,3,5)]
        b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=.75; mats[h]=m
    return mats[h]
def put(name,x,y,z,s=1):
    tris=T[name]; me=bpy.data.meshes.new(name); V=[]; F=[]; cols=sorted(set(t[3] for t in tris))
    for a,b,c,_ in tris:
        n=len(V); V+=[(v[0],-v[2],v[1]) for v in (a,b,c)]; F.append((n,n+1,n+2))
    me.from_pydata(V,[],F)
    for c in cols: me.materials.append(mat(c))
    for p,t in zip(me.polygons,tris): p.material_index=cols.index(t[3])
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); o.location=(x,-z,y); o.scale=(s,s,s)
put('mon',-1,0,8); put('hall',-1,0,-6); put('pagoda',14,0,-4); put('shoro',-12,0,3); put('bell',-12,3.4,3)
for i in range(6): put('sotoba',8+i*.22,0,6)
part[0]='ground'; box(0,-.15,0,60,.2,44,'#8a7e70'); put('ground',0,0,0)
sc=bpy.context.scene
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.lens=42
cam.location=(9,-40,14); cam.rotation_euler=(Vector((0,2,4.5))-cam.location).to_track_quat('-Z','Y').to_euler()
sun=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')); sun.data.energy=3; sun.data.color=(1,.86,.68); sun.data.angle=.2; sun.rotation_euler=(math.radians(55),0,math.radians(-32)); sc.collection.objects.link(sun)
sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; bg=sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value=(.34,.4,.6,1); bg.inputs[1].default_value=.9
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE,'jiin.blend'),compress=True)
sc.render.engine='CYCLES'; sc.cycles.samples=12; sc.cycles.device='CPU'; sc.render.resolution_x=1100; sc.render.resolution_y=700
sc.render.filepath=os.path.join(HERE,'jiin.png'); bpy.ops.render.render(write_still=True)
