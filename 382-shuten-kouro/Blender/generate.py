"""Original low-poly Shuten Kouro assets. Blender 4.3+. No downloads."""
from pathlib import Path
import bpy, math, json, random
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'UnityProject/Assets/Resources/Models'
OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,c,metal=0,rough=.43,emit=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if emit:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=emit
 return m
RED=mat('Lacquer',(.40,.025,.035),.4); GOLD=mat('Gold',(.83,.49,.105),.7); IVORY=mat('Ivory',(.89,.77,.49),.1); JADE=mat('Jade',(.03,.7,.49),.15,emit=.8); NIGHT=mat('Indigo',(.025,.057,.11),.2); DARK=mat('Obsidian',(.045,.024,.035),.3); CORAL=mat('SpiritRed',(.85,.13,.08),.2,emit=.3); MOON=mat('MoonWhite',(.83,.94,.83),.05,emit=.5); BAM=mat('BambooGreen',(.10,.29,.12)); LEAF=mat('Leaf',(.21,.44,.12)); ROCK=mat('Slate',(.10,.15,.19)); PINK=mat('Sakura',(.83,.25,.45)); PALE=mat('Petal',(.98,.55,.66)); WOOD=mat('Wood',(.16,.065,.035))
def finish(o,name,m):
 o.name=name;o.data.materials.append(m);return o
def cube(n,loc,scale,m,bevel=.03):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.scale=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);finish(o,n,m)
 if bevel:
  mod=o.modifiers.new('Edge bevel','BEVEL');mod.width=bevel;mod.segments=1;mod=o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def uv(n,loc,scale,m,seg=16,rings=8):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,location=loc);o=bpy.context.object;o.scale=scale;finish(o,n,m);return o
def cone(n,a,b,r1,r2,m,verts=12):
 a,b=Vector(a),Vector(b);v=b-a;bpy.ops.mesh.primitive_cone_add(vertices=verts,radius1=r1,radius2=r2,depth=v.length,location=(a+b)*.5);o=bpy.context.object;o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return finish(o,n,m)
def ring(n,loc,r,minor,m):
 bpy.ops.mesh.primitive_torus_add(major_segments=20,minor_segments=6,location=loc,major_radius=r,minor_radius=minor);return finish(bpy.context.object,n,m)
def prism(n,points,z0,z1,m):
 verts=[(x,y,z) for z in (z0,z1) for x,y in points];k=len(points);faces=[tuple(reversed(range(k))),tuple(range(k,2*k))]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)]
 mesh=bpy.data.meshes.new(n);mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new(n,mesh);bpy.context.collection.objects.link(o);return finish(o,n,m)
def beam(n,a,b,w,h,m):
 a,b=Vector(a),Vector(b);o=cube(n,(a+b)/2,(w,(b-a).length,h),m,.018);o.rotation_euler=(b-a).to_track_quat('Y','Z').to_euler();return o
def ship():
 # tapered lacquer body, swept segmented wings, golden trim, jade cabin, ringed thrusters
 p=[(0,1.50),(.36,.9),(.49,-.65),(.26,-1.24),(-.26,-1.24),(-.49,-.65),(-.36,.9)]
 prism('GoldHullRim',p,-.13,.11,GOLD);prism('RedHull',[(x*.88,y*.94) for x,y in p],.08,.31,RED)
 uv('Cabin',(0,.34,.33),(.28,.47,.24),NIGHT);uv('SpiritGlass',(0,.48,.5),(.19,.29,.10),JADE)
 for s in (-1,1):
  wing=[(s*.28,.65),(s*1.42,.3),(s*1.9,-.58),(s*.85,-.46),(s*.45,-.95)]
  if s<0:wing=wing[::-1]
  prism('GildedSpar',wing,-.02,.09,GOLD);cx=s*.9;prism('IvoryWing',[(cx+(x-cx)*.89,y*.88) for x,y in wing],.09,.15,IVORY)
  for i in range(3):beam('WingRib',(s*(.44+i*.31),.30-i*.08,.16),(s*(.66+i*.32),-.45,.16),.04,.035,RED)
  cone('Engine', (s*.32,-.55,.15),(s*.32,-1.28,.15),.17,.21,GOLD)
  cone('JadeExhaust',(s*.32,-1.22,.15),(s*.32,-1.8,.15),.15,.015,JADE)
  uv('NoseLamp',(s*.26,.87,.27),(.07,.12,.07),JADE,12,6)
 prism('Crest',[(0,.99),(.11,.72),(0,.53),(-.11,.72)],.32,.40,GOLD)
def wisp():
 uv('Orb',(0,0,.2),(.37,.42,.30),DARK);uv('SpiritCore',(0,0,.37),(.22,.23,.18),CORAL);ring('Seal',(0,0,.24),.49,.045,GOLD)
 for s in (-1,1):prism('CrescentWing',[(s*.2,.20),(s*.78,.12),(s*.56,-.4),(s*.20,-.22)],.0,.12,RED)
def kite():
 prism('Kite',[(0,-.76),(.68,.1),(0,.69),(-.68,.1)],.0,.14,GOLD)
 prism('Body',[(0,-.64),(.56,.1),(0,.56),(-.56,.1)],.12,.24,RED)
 uv('Eye',(0,.02,.31),(.23,.15,.14),CORAL);beam('Canopy',(-.54,.09,.25),(.54,.09,.25),.05,.06,IVORY)
 for i in (-1,1):cone('Tail',(i*.26,.31,.11),(i*.53,.73,.02),.09,.015,IVORY)
def oni():
 # face laid flat in XY facing aerial camera, horns north, chin south.
 uv('MainMask',(0,0,.25),(1.45,1.55,.64),RED,24,12);uv('Jaw',(0,-.87,.16),(.92,.78,.49),RED,20,10)
 for s in (-1,1):
  uv('Cheek',(s*.9,-.31,.61),(.45,.47,.25),RED)
  uv('EyeSocket',(s*.57,.26,.70),(.49,.28,.17),DARK)
  o=uv('Eye',(s*.57,.26,.84),(.29,.10,.08),CORAL);o.rotation_euler.z=s*.25
  beam('GoldBrow',(s*.19,.51,.78),(s*1.06,.74,.62),.18,.13,GOLD)
  a=(s*.88,.89,.26);b=(s*1.17,1.53,.38);c=(s*1.34,2.0,.30);d=(s*1.24,2.37,.18)
  cone('HornBase',a,b,.33,.21,GOLD);cone('HornMiddle',b,c,.21,.12,IVORY);cone('HornTip',c,d,.12,.006,IVORY)
  uv('Ear',(s*1.46,.1,.25),(.32,.65,.16),GOLD,12,8)
 uv('Nose',(0,-.19,.89),(.26,.36,.28),GOLD)
 uv('Mouth',(0,-.85,.69),(.66,.29,.13),DARK)
 for i in range(5):cube('GoldTooth',((i-2)*.23,-.71,.81),(.15,.18,.12),IVORY,.015)
 for s in (-1,1):cone('Fang',(s*.45,-.62,.85),(s*.40,-1.08,.78),.15,.009,IVORY)
 uv('ForeheadGem',(0,.99,.71),(.24,.31,.18),JADE);ring('ForeheadSeal',(0,.99,.74),.30,.045,GOLD)
def torii():
 for s in (-1,1):
  cone('Column',(s*.78,0,0),(s*.68,0,1.86),.12,.11,RED);cube('Plinth',(s*.78,0,.09),(.36,.33,.18),DARK)
 cube('CrossRail',(0,0,1.45),(1.93,.16,.14),RED);cube('CentralPlaque',(0,0,1.65),(.19,.14,.32),GOLD)
 cube('Upper',(0,0,1.92),(2.28,.29,.17),RED);cube('BlackCap',(0,0,2.07),(2.44,.34,.13),DARK)
 for s in (-1,1):beam('CurvedCap',(s*.93,0,2.07),(s*1.38,0,2.22),.35,.12,DARK)
def lantern():
 cone('Base',(0,0,0),(0,0,.18),.27,.19,ROCK,8);cone('Stem',(0,0,.17),(0,0,.83),.12,.10,ROCK,8)
 cube('Platform',(0,0,.77),(.53,.53,.14),ROCK);cube('Glow',(0,0,.99),(.32,.32,.34),IVORY)
 for x in (-.19,.19):
  for y in (-.19,.19):cube('Corner',(x,y,.99),(.065,.065,.45),DARK)
 cone('Roof',(0,0,1.21),(0,0,1.45),.43,.03,ROCK,4);uv('Finial',(0,0,1.49),(.075,.075,.08),GOLD,12,6)
def bamboo():
 rng=random.Random(9)
 for x,y,h in [(-.24,.1,2.2),(.20,-.16,1.9),(.08,.36,2.5)]:
  cone('Stalk',(x,y,0),(x,y,h),.065,.047,BAM,8)
  for i in range(1,6):
   z=i*h/6;cone('Node',(x,y,z),(x,y,z+.035),.078,.075,LEAF,8)
   if i%2==0:
    s=rng.choice([-1,1]);end=(x+s*.47,y+.15,z+.32);cone('Twig',(x,y,z),end,.024,.008,BAM,6);uv('Leaf',end,(.23,.07,.045),LEAF,10,5)
def rock():
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,location=(0,0,.35));o=bpy.context.object;o.scale=(.75,.58,.62);finish(o,'RockLarge',ROCK)
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,location=(.48,.18,.21));o=bpy.context.object;o.scale=(.39,.4,.32);finish(o,'RockSmall',NIGHT)
def sakura():
 cone('Trunk',(0,0,0),(0,0,1.55),.16,.075,WOOD,8)
 rng=random.Random(10)
 for i in range(7):
  ang=i*2.4;z=1.05+i*.11;end=(math.cos(ang)*.7,math.sin(ang)*.55,z+.5);cone('Branch',(0,0,z*.85),end,.07,.025,WOOD,8)
  for j in range(3):uv('PetalMass',(end[0]+rng.uniform(-.22,.22),end[1]+rng.uniform(-.18,.18),end[2]+rng.uniform(-.12,.17)),(.36,.28,.22),PINK if j%2 else PALE,12,6)
# export each original model at origin, then arrange in editable collection in master
builders=[('Ship',ship),('Wisp',wisp),('Kite',kite),('OniBoss',oni),('Torii',torii),('Lantern',lantern),('Bamboo',bamboo),('Rock',rock),('Sakura',sakura)]
manifest=[]
for idx,(name,fn) in enumerate(builders):
 before=set(bpy.context.scene.objects);fn();objs=list(set(bpy.context.scene.objects)-before)
 col=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(col)
 for ob in objs:
  for old in list(ob.users_collection):old.objects.unlink(ob)
  col.objects.link(ob)
 bpy.ops.object.select_all(action='DESELECT')
 for ob in objs:ob.select_set(True)
 bpy.context.view_layer.objects.active=objs[0]
 path=OUT/(name+'.fbx')
 bpy.ops.export_scene.fbx(filepath=str(path),use_selection=True,axis_forward='-Z',axis_up='Y',apply_unit_scale=True,add_leaf_bones=False,bake_anim=False,mesh_smooth_type='FACE')
 manifest.append({'file':name+'.fbx','mesh_objects':len(objs),'vertices':sum(len(ob.data.vertices) for ob in objs),'bytes':path.stat().st_size})
 # arranged view (raw FBX origin preserved, master collection transforms editable)
 positions=[(-3.8,1.9,0),(-1.2,2.0,0),(1.0,2.0,0),(3.7,1.7,0),(-4.3,-2.2,0),(-2.1,-2.2,0),(.05,-2.2,0),(2.0,-2.2,0),(4.2,-2.2,0)]
 offset=Vector(positions[idx])
 for ob in objs:ob.location+=offset
# studio presentation
floor=cube('StudioFloor',(0,0,-.24),(13,9,.18),NIGHT,0)
def light(n,l,power,size,color):
 bpy.ops.object.light_add(type='AREA',location=l);o=bpy.context.object;o.name=n;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=color;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
light('WarmKey',(-4,-2,7),1250,7,(1,.77,.55));light('MoonFill',(4,4,6),1600,6,(.36,.66,1));light('Rim',(0,5,4),900,5,(.3,1,.73))
bpy.ops.object.camera_add(location=(0,-9,15));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,.3))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=12.8;bpy.context.scene.camera=cam
sc=bpy.context.scene;sc.render.engine='BLENDER_EEVEE_NEXT';sc.render.resolution_x=1440;sc.render.resolution_y=960;sc.render.resolution_percentage=100
sc.world=bpy.data.worlds.new('Midnight');sc.world.color=(.08,.1,.15)
sc.render.image_settings.file_format='PNG';sc.render.filepath=str(ROOT/'Blender/asset-preview.png')
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Blender/ShutenAssets.blend'))
bpy.ops.render.render(write_still=True)
(ROOT/'Blender/manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
print('EXPORT',json.dumps(manifest))
