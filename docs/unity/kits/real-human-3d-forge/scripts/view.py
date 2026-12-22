import bpy,math,sys
from mathutils import Vector
def setup(w,h,samples=40,bg=(.30,.31,.34)):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.render.resolution_x=w; s.render.resolution_y=h
    s.cycles.max_bounces=4; s.cycles.transparent_max_bounces=16; s.view_settings.view_transform='AgX'; s.render.threads_mode='AUTO'
    wd=bpy.data.worlds.new('W'); s.world=wd; wd.use_nodes=True; n=next(x for x in wd.node_tree.nodes if x.bl_idname=='ShaderNodeBackground'); n.inputs[0].default_value=(*bg,1); n.inputs[1].default_value=.8
def light(loc,to,e,size,col=(1,1,1)):
    l=bpy.data.lights.new('L','AREA'); l.energy=e; l.size=size; l.color=col; o=bpy.data.objects.new('L',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(loc,to,ortho=None,lens=70):
    c=bpy.data.cameras.new('C'); o=bpy.data.objects.new('C',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    else: c.lens=lens
    bpy.context.scene.camera=o; return o
def shot(p): bpy.context.scene.render.filepath=p; bpy.context.scene.render.image_settings.file_format='JPEG'; bpy.ops.render.render(write_still=True)
