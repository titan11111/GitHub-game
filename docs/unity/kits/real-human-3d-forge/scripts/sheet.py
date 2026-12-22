"""三面図＋顔＋表情の確認シートを作る。引数に id"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from view import *; from pack import PROJ; import cv2,numpy as np
os.makedirs(PROJ+'check',exist_ok=True); T='/tmp/_sheet.jpg'
for who in sys.argv[1:]:
    bpy.ops.wm.open_mainfile(filepath=PROJ+f'blend/{who}.blend'); a=bpy.data.objects[who]; a.data.pose_position='REST'; s=bpy.context.scene
    setup(420,640,28,(.62,.62,.64)); light((-2,-4,3.5),(0,0,1.1),230,2.5); light((3,-3,2),(0,0,1.1),120,2.5,(.88,.94,1)); light((0,3,3.4),(0,0,1.3),150,1.5); cm=cam((0,-8,.88),(0,0,.88),2.0); r=[]
    for z in(0,1.5708,3.14159): a.rotation_euler.z=z; shot(T); r.append(cv2.imread(T))
    ez=a.data.bones['LeftEye'].head_local.z; a.rotation_euler.z=.3; bpy.data.objects.remove(cm); cam((0,-1.9,ez+.02),(0,0,ez-.03),lens=140); s.render.resolution_x=540; shot(T); r.append(cv2.imread(T)); top=np.hstack(r); e=[]; a.rotation_euler.z=.12; W=top.shape[1]//6; s.render.resolution_x=W; s.render.resolution_y=330; s.camera.data.lens=190
    for k in('blink','smile','tired','surprise','angry','talk'):
        for o in a.children:
            if o.data.shape_keys:
                for q in o.data.shape_keys.key_blocks: q.value=float(q.name==k)
        shot(T); i=cv2.imread(T); cv2.putText(i,k,(8,22),0,.6,(30,30,30),2); e.append(i)
    b=np.hstack(e); b=cv2.copyMakeBorder(b,0,0,0,top.shape[1]-b.shape[1],cv2.BORDER_CONSTANT); cv2.imwrite(PROJ+f'check/{who}_sheet.jpg',np.vstack([top,b])); print('OK',PROJ+f'check/{who}_sheet.jpg')
