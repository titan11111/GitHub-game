from pathlib import Path
import bpy,json
from mathutils import Vector
root=Path(__file__).resolve().parents[1]; results=[]
for p in sorted((root/'UnityProject/Assets/Resources/Models').glob('*.fbx')):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.fbx(filepath=str(p))
 mesh=[o for o in bpy.context.scene.objects if o.type=='MESH']
 assert mesh and all(len(o.data.vertices)>0 for o in mesh),p.name
 pts=[o.matrix_world@Vector(v) for o in mesh for v in o.bound_box]
 span=[round(max(a[i] for a in pts)-min(a[i] for a in pts),3) for i in range(3)]
 assert all(0<s<12 for s in span),(p.name,span)
 mats=sorted({m.name for o in mesh for m in o.data.materials if m})
 assert mats,p.name
 results.append({'file':p.name,'meshes':len(mesh),'vertices':sum(len(o.data.vertices) for o in mesh),'bounds_xyz':span,'materials':mats})
(root/'Blender/fbx-reimport.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
print('PASS',len(results),'FBX files')
