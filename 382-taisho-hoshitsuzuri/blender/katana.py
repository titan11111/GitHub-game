"""ゲーム画面用の日本刀メッシュ（刀身・刃文・鍔・柄・鞘）を作り、katana_mesh.js に書き出す。
座標はゲーム側（Y＝刀身の向き、+Z＝刃、-Z＝棟）。鍔の中心が原点。"""
import bpy, bmesh, json, math, os
from mathutils import Vector
HERE=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
PARTS={'hilt':[], 'steel':[], 'edge':[], 'saya':[]}
def rgb(h): return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def tri(part,a,b,c,col): PARTS[part].append((a,b,c,rgb(col)))
def quad(part,a,b,c,d,col): tri(part,a,b,c,col); tri(part,a,c,d,col)
def loft(part,rings,cols,cap0=None,cap1=None):
    n=len(rings[0])
    for i in range(len(rings)-1):
        for k in range(n):
            j=(k+1)%n
            col=cols(i,k)
            quad(part if isinstance(part,str) else part(k),rings[i][k],rings[i][j],rings[i+1][j],rings[i+1][k],col)
    for ring,col,flip in ((rings[0],cap0,True),(rings[-1],cap1,False)):
        if col:
            c=tuple(sum(p[x] for p in ring)/n for x in range(3))
            for k in range(n):
                a,b=ring[k],ring[(k+1)%n]
                tri(part if isinstance(part,str) else part(k),c,b if flip else a,a if flip else b,col)
def oval(y,z,rx,rz,n=12,x=0): return [(x+math.cos(2*math.pi*k/n)*rx,y,z+math.sin(2*math.pi*k/n)*rz) for k in range(n)]
# ---- 刀身：反り＋鎬＋切先＋波打つ刃文 ----
L=1.1; Y0=.045; N=40
sori=lambda t:-.075*t*t
sec=[]
for i in range(N+1):
    t=i/N; y=Y0+L*t; z=sori(t)
    w=.062-.016*t; th=.019-.006*t
    if t>.9:                       # 切先：刃側が棟へ回り込む
        u=(t-.9)/.1; w*=max(.03,math.sqrt(max(0,1-u*u))); th*=max(.08,1-u*.9)
    back=z-(.062-.016*t)/2
    edge=back+w
    ham=edge-w*(.30+.07*math.sin(t*58)+.03*math.sin(t*131))
    shi=back+w*.36
    sec.append([(0,y,back),(th/2,y,back+w*.1),(th/2*1.05,y,shi),(th*.30,y,ham),(0,y,edge),(-th*.30,y,ham),(-th/2*1.05,y,shi),(-th/2,y,back+w*.1)])
for i in range(N):
    A,B=sec[i],sec[i+1]
    for k in range(8):
        j=(k+1)%8
        part='edge' if k in (3,4) else 'steel'
        col={0:'8d97ab',7:'8d97ab',1:'aab4c8',6:'aab4c8',2:'e8eef8',5:'e8eef8',3:'ffffff',4:'ffffff'}[k]
        quad(part,A[k],A[j],B[j],B[k],col)
# ハバキ
loft('hilt',[oval(.006,-.002,.017,.037,8),oval(.07,-.003,.014,.033,8)],lambda i,k:'d8b25a' if k%2 else 'b8903e',None,'d8b25a')
# ---- 鍔：木瓜形＋金の覆輪＋星の象嵌 ----
def mokko(y,s):
    return [( math.cos(a)*(.078+.008*math.cos(4*a))*s, y, math.sin(a)*(.084+.009*math.cos(4*a))*s) for a in (2*math.pi*k/32 for k in range(32))]
loft('hilt',[mokko(-.011,.93),mokko(-.009,1),mokko(.009,1),mokko(.011,.93)],lambda i,k:'c9a45c',None,None)
loft('hilt',[mokko(-.0112,.93),mokko(-.0113,.01)],lambda i,k:'1c1a22'); loft('hilt',[mokko(.0112,.93),mokko(.0113,.01)],lambda i,k:'1c1a22')
for s in (-1,1):                      # 七つ星の象嵌
    for i,(sx,sz) in enumerate([(-.048,.026),(-.032,.045),(-.008,.052),(.018,.046),(.036,.026),(.052,.006),(.05,-.028)]):
        y=s*.0122; r=.0065
        pts=[(sx+math.cos(k*math.pi/4)*(r if k%2==0 else r*.35),y,sz+math.sin(k*math.pi/4)*(r if k%2==0 else r*.35)) for k in range(8)]
        for k in range(8): tri('hilt',(sx,y+s*.001,sz),pts[k],pts[(k+1)%8],'ffe9a8')
# ---- 柄：鮫皮の上に藍の柄巻（菱目）・縁・頭・目貫 ----
loft('hilt',[oval(-.012,0,.027,.038),oval(-.042,0,.027,.038)],lambda i,k:'c9a45c' if k%3 else '8a6a2c')   # 縁
H0,H1,M=-.042,-.262,14
rings=[oval(H0+(H1-H0)*i/M,0,.0225-.0025*math.sin(math.pi*i/M),.0325-.0035*math.sin(math.pi*i/M)) for i in range(M+1)]
loft('hilt',rings,lambda i,k:'1b2454')
for s in (-1,1):                      # 左右の面に鮫皮の菱と巻き糸の山
    for i in range(6):
        y=H0-.022-i*.035
        x=s*.0232
        quad('hilt',(x,y+.016,0),(x,y,.017),(x,y-.016,0),(x,y,-.017),'efe6d2')
        for dz in (-1,1):
            x2=s*.0244
            quad('hilt',(x2,y+.019,dz*.028),(x2,y+.014,dz*.031),(x2,y-.016,dz*.003),(x2,y-.011,0),'2b3a7c')
    quad('hilt',(s*.026,-.115,.012),(s*.026,-.135,.0),(s*.026,-.155,-.012),(s*.026,-.135,-.0),'e8c468')   # 目貫
loft('hilt',[oval(-.262,0,.026,.037),oval(-.29,0,.027,.039),oval(-.304,0,.014,.022)],lambda i,k:'c9a45c',None,'8a6a2c')  # 頭
# 下げ緒の房（柄頭）
for i in range(5): loft('hilt',[oval(-.304-i*.012,0,.006,.006,6,(i%2)*.004),oval(-.316-i*.012,.004,.008,.008,6)],lambda i,k:'c8402e')
# ---- 鞘：呂色（深紅の漆）・反り付き・鯉口・栗形・下げ緒・鐺 ----
SN=24; SL=1.13
S=[oval(.012+SL*i/SN,sori(i/SN)-.002,.0215-.004*i/SN,.040-.008*i/SN,14) for i in range(SN+1)]
loft('saya',S,lambda i,k:('5a1a2a' if k in (1,2,3) else '3a1020') if i%8 else '6e2436',None,None)
def band(y0,y1,col,g=.003):
    def at(y):
        t=(y-.012)/SL; return oval(y,sori(t)-.002,.0215-.004*t+g,.040-.008*t+g,14)
    loft('saya',[at(y0),at((y0+y1)/2),at(y1)],lambda i,k:col,col,col)
band(.012,.045,'14121a'); band(1.08,1.15,'c9a45c',.004)
for y in (.17,.19,.21,.23,.25): band(y,y+.014,'d9a441' if int(y*100)%4==1 else '24306a',.006)
loft('saya',[oval(.19,.052,.012,.012,8),oval(.24,.05,.012,.012,8)],lambda i,k:'14121a','14121a','14121a')  # 栗形
for i in range(7):                     # 下げ緒の垂れ
    a=(.025+.004*i,.21+i*.045,.055-.006*i); b=(.025+.004*(i+1),.21+(i+1)*.045,.055-.006*(i+1))
    quad('saya',a,(a[0],a[1],a[2]+.012),(b[0],b[1],b[2]+.012),b,'d9a441')
# 花びらの蒔絵
for j,y in enumerate((.46,.62,.71,.9)):
    t=(y-.012)/SL; z=sori(t)-.002+(j%2)*.012-.006; x=.0222-.004*t
    for s in (-1,1):
        for k in range(5):
            a=k*2*math.pi/5+j
            tri('saya',(s*x,y,z),(s*x,y+math.cos(a-.4)*.017,z+math.sin(a-.4)*.017),(s*x,y+math.cos(a+.4)*.017,z+math.sin(a+.4)*.017),'f3b4c6')
# ---- Blender に組んで保存・確認画像、そのあとゲーム用データへ ----
out={}
for name,tris in PARTS.items():
    me=bpy.data.meshes.new(name); V=[]; F=[]
    for a,b,c,_ in tris:
        i=len(V); V+=[a,b,c]; F.append((i,i+1,i+2))
    me.from_pydata([(v[0],-v[2],v[1]) for v in V],[],F)
    attr=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
    for ti,t in enumerate(tris):
        for k in range(3): attr.data[ti*3+k].color=(*t[3],1)
    ob=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(ob)
    out[name]={'p':[round(v*10000) for p in V for v in p],'c':['%02x%02x%02x'%tuple(round(x*255) for x in t[3]) for t in tris]}
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE,'katana.blend'))
open(os.path.join(HERE,'..','katana_mesh.js'),'w').write('window.KATANA='+json.dumps(out,separators=(',',':'))+';\n')
print('tris',{k:len(v) for k,v in PARTS.items()})
# 確認用レンダー（抜き身と鞘を並べる）
for n,dx in (('saya',.22),):
    o=bpy.data.objects[n]; o.location.x=dx
sc=bpy.context.scene
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=1.65
co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(3,0,.42); co.rotation_euler=(math.pi/2,0,math.pi/2)
for n,dx in (('saya',0),): pass
bpy.data.objects['saya'].location=(0,.28,0)
sc.render.engine='BLENDER_WORKBENCH'
sc.display.shading.light='STUDIO'; sc.display.shading.color_type='VERTEX'
sc.view_settings.view_transform='Standard'
sc.render.resolution_x=700; sc.render.resolution_y=900
w=bpy.data.worlds.new('w'); w.color=(.05,.05,.09); sc.world=w
sc.render.filepath=os.path.join(HERE,'katana.png'); bpy.ops.render.render(write_still=True)
