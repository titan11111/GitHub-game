"""第3話の小物：名前のハンコ、番号印（ゴム面は裏返し）、バケツ、台帳。部品づくりは hanko.py と道具箱の関数を使う"""
import sys; sys.path.insert(0,'/home/claude/human/custom'); from hanko import *
from PIL import ImageOps
bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(2)
def nolink(o,arm,b): return o
import hanko; hanko.rigid=nolink
def tex(n,im): p=TMP+n+'.png'; im.save(p); return p
def face(n,w,h,m,c,rx):
    me=bpy.data.meshes.new(n); q=Matrix.Rotation(rx,3,'X'); vs=[tuple(Vector(c)+q@Vector((x*w/2,y*h/2,0))) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))]; me.from_pydata(vs,[],[(0,1,2,3)]); me.materials.append(m); u=me.uv_layers.new(name='UVMap')
    for l,v in zip(u.data,((0,0),(1,0),(1,1),(0,1))): l.uv=v
    o=bpy.data.objects.new(n,me); bpy.context.collection.objects.link(o); return o
def rbox(n,s,c,m,b=.004):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c); o=bpy.context.object; o.name=n; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False); d=o.modifiers.new('b','BEVEL'); d.width=b; d.segments=2; bpy.ops.object.modifier_apply(modifier='b'); o.data.materials.append(m); return o
def group(n,L):
    e=bpy.data.objects.new(n,None); bpy.context.collection.objects.link(e)
    for o in L: o.parent=e
    return e
mw=mat('Wood3',wood(),.3,spec=.6); red=solid('Ink3',(.62,.012,.008),.25); blk=solid('Blk3',(.02,.02,.022),.35); met=solid('Met3',(.55,.57,.6),.28,met=.85); blue=solid('Bucket',(.05,.18,.42),.4); rub=solid('Rub',(.35,.05,.04),.6)
# 名前のハンコ（森下）。面は裏返しの文字
def seal(txt,S=512):
    im=Image.new('RGB',(S,S),(120,18,12)); d=ImageDraw.Draw(im); d.ellipse((14,14,S-14,S-14),outline=(226,60,44),width=24); f=ImageFont.truetype(FT,int(S*.36))
    for i,ch in enumerate(txt): d.text((S/2,S*(.31+i*.36)),ch,font=f,fill=(226,60,44),anchor='mm')
    return ImageOps.mirror(im)
P1=[lathe('s',[(.0085,0),(.009,.002),(.009,.045),(.0083,.055),(.005,.0595)],(0,0,0),mw,None,'',n=28)]
bpy.ops.mesh.primitive_circle_add(vertices=40,radius=.0083,fill_type='NGON',location=(0,0,-.0002),calc_uvs=True); o=bpy.context.object; o.rotation_euler.x=math.pi; bpy.ops.object.transform_apply(); o.data.materials.append(mat('Seal3',tex('seal',seal('森下')),.4)); P1.append(o); group('Hanko',P1)
# 番号印：四角いゴム面に、裏返しの4桁
SEG={'0':'abcdef','1':'bc','2':'abged','5':'afgcd','7':'abc'}
def num(t,W=768,Hh=288):
    im=Image.new('RGB',(W,Hh),(74,16,13)); d=ImageDraw.Draw(im); col=(238,92,72); w=104; h=196; g=24; k=11
    for i,ch in enumerate(t):
        x=64+i*178; y=(Hh-h)//2; m=y+h//2; q={'a':((x,y),(x+w,y)),'d':((x,y+h),(x+w,y+h)),'g':((x,m),(x+w,m)),'f':((x,y),(x,m)),'e':((x,m),(x,y+h)),'b':((x+w,y),(x+w,m)),'c':((x+w,m),(x+w,y+h))}
        for s in SEG[ch]:
            (a,b),(c,e)=q[s]; hor=b==e; d.rounded_rectangle((a+(k if hor else -g/2),b+(-g/2 if hor else k),c-(k if hor else -g/2),e-(-g/2 if hor else k)),6,fill=col)
    return ImageOps.mirror(im)
P2=[rbox('b',(.062,.026,.034),(0,0,.021),met),rbox('r',(.060,.0235,.006),(0,0,.003),rub,.001),face('f',.0585,.0222,mat('Num3',tex('num',num('5271')),.55),(0,0,-.0002),math.pi),lathe('n',[(.006,0),(.005,.018)],(0,0,.037),met,None,'',n=16),lathe('h',[(.009,0),(.0125,.006),(.0125,.03),(.017,.045),(.0165,.056),(.009,.064)],(0,0,.052),blk,None,'',n=28)]
for i in range(4): P2.append(lathe(f'd{i}',[(.0105,-.0045),(.0115,-.004),(.0115,.004),(.0105,.0045)],(-.022+i*.0148,-.008,.026),blk,None,'',n=18,axis=Vector((1,0,0))))
group('NumStamp',P2)
# バケツと「承認待ち」の札
ring=[(.105,0),(.112,.004),(.140,.25),(.148,.252),(.148,.262),(.136,.262),(.130,.02),(.0,.018)]
P3=[lathe('k',ring,(0,0,0),blue,None,'',n=40)]; from props import tube,link
vs,fs=tube([(.143*math.cos(a),-.02-.12*math.sin(a)*.8,.245+.10*math.sin(a)) for a in np.linspace(0,math.pi,17)],.0035); P3.append(link('hd',vs,fs,met,None,None))
im=Image.new('RGB',(512,320),(240,232,206)); d=ImageDraw.Draw(im); d.rectangle((10,10,502,310),outline=(196,40,28),width=10); d.text((256,110),'承認待ち',font=ImageFont.truetype(FT,104),fill=(196,40,28),anchor='mm'); d.text((256,232),'備品使用願  32日目',font=ImageFont.truetype(FT,46),fill=(50,44,36),anchor='mm')
P3.append(face('tag',.13,.081,mat('Tag3',tex('tag',im),.8),(0,-.139,.145),math.pi/2-.11)); group('Bucket',P3)
# 決裁台帳（革表紙）
cv=Image.new('RGB',(600,840),(66,24,20)); d=ImageDraw.Draw(cv); d.rectangle((34,34,566,806),outline=(196,160,92),width=6); d.text((300,300),'決裁台帳',font=ImageFont.truetype(FT,104),fill=(214,180,110),anchor='mm'); d.text((300,620),'総務部',font=ImageFont.truetype(FT,52),fill=(214,180,110),anchor='mm')
P4=[rbox('c',(.21,.297,.022),(0,0,.014),solid('Pg3',(.78,.74,.64),.9),.002),rbox('cv',(.222,.305,.004),(0,0,.0275),solid('Lea3',(.09,.02,.015),.5),.001),rbox('cb',(.222,.305,.004),(0,0,.002),solid('Lea4',(.09,.02,.015),.5),.001),face('ct',.214,.30,mat('Cov3',tex('cover',cv),.5),(0,0,.0298),0)]; group('Ledger',P4)
for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=PROJ+'web/Props3.glb',use_selection=True,export_image_format='WEBP',export_image_quality=88)
bpy.ops.wm.save_as_mainfile(filepath=PROJ+'blend/Props3.blend')
import view
