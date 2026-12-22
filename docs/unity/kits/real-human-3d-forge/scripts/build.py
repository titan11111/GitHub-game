"""cast.json の人物を組み立てて、blend / glb / fbx / Web用glb を書き出す。引数に id を並べると、その人だけ"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from chars import *; import anim, json
ids=[c['id'] for c in json.load(open(PROJ+'cast.json'))]; only=sys.argv[1:] or ids
for d in('blend','out','web'): os.makedirs(PROJ+d,exist_ok=True)
for w in only:
    bpy.ops.wm.read_factory_settings(use_empty=True); c=next(x for x in cast() if x['id']==w); anim.PROP_EAR=None
    a,obs,P=build(c); anim.animate(a,c); bpy.context.scene.render.fps=24; a.animation_data.action=bpy.data.actions[f"{w}|{'sit' if c.get('role')=='seat' else 'idle'}"]
    bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=PROJ+f'blend/{w}.blend')
    for o in bpy.data.objects: o.select_set(o is a or o in obs)
    bpy.ops.export_scene.fbx(filepath=PROJ+f'out/{w}.fbx',use_selection=True,axis_forward='-Z',axis_up='Y',add_leaf_bones=False,path_mode='COPY',embed_textures=True,bake_anim_use_all_actions=True,bake_anim_use_nla_strips=False)
    main=c.get('role','main')=='main'
    for im in bpy.data.images:
        if im.size[0]>512 and (not main or (im.size[0]>1024 and 'skinfit' not in im.name)): im.scale(max(512,im.size[0]//2),max(512,im.size[1]//2))
    if c.get('role')=='seat':
        for o in obs:
            if len(o.data.polygons)>6000: m=o.modifiers.new('D','DECIMATE'); m.ratio=.5; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_move_to_index(modifier='D',index=0); bpy.ops.object.modifier_apply(modifier='D')
    bpy.ops.export_scene.gltf(filepath=PROJ+f'web/{w}.glb',use_selection=True,export_animation_mode='ACTIONS',export_image_format='WEBP',export_image_quality=82,export_optimize_animation_size=True,export_influence_nb=4)
    print('OK',w,'面',sum(len(o.data.polygons) for o in obs),'Web用',os.path.getsize(PROJ+f'web/{w}.glb')//1024,'KB')
