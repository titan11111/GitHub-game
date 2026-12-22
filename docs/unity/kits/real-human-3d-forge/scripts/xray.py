import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); import bpy,cv2,math,numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from pack import PROJ
S=PROJ+'check/'; __import__('os').makedirs(S,exist_ok=True); D=math.degrees
def ang(a,b,c): u=(a-b).normalized();v=(c-b).normalized(); return D(math.acos(max(-1,min(1,u.dot(v)))))
def load(w): bpy.ops.wm.open_mainfile(filepath=PROJ+f'blend/{w}.blend'); return bpy.data.objects[w]
def setact(a,n): act=bpy.data.actions[f'{a.name}|{n}']; a.animation_data.action=act; a.animation_data.action_slot=act.slots[0]; return act
def verts(a,names):
    dg=bpy.context.evaluated_depsgraph_get(); out=[]
    for o in a.children:
        if o.type=='MESH' and any(o.name.endswith(n) for n in names):
            e=o.evaluated_get(dg); m=e.to_mesh(); V=np.empty(len(m.vertices)*3,np.float32); m.vertices.foreach_get('co',V); out.append((o,V.reshape(-1,3).copy(),[tuple(p.vertices) for p in m.polygons])); e.to_mesh_clear()
    return out
def draw(a,yaw,W=230,H=430,sc=205):
    im=np.full((H,W,3),(26,20,16),np.uint8).astype(np.float32); c,s=math.cos(yaw),math.sin(yaw)
    pr=lambda P:np.stack([W/2+(P[:,0]*c-P[:,1]*s)*sc,H-24-P[:,2]*sc],1)
    lay=np.zeros((H,W),np.float32)
    for o,V,F in verts(a,('_Suit','_Body','_Hair','_Shoes','_Props')):
        q=pr(V); 
        for f in F: 
            p=np.round(q[list(f)]).astype(np.int32); t=np.zeros(0)
        # 密度で半透明の体を描く
        ij=np.round(q).astype(int); k=(ij[:,0]>=0)&(ij[:,0]<W)&(ij[:,1]>=0)&(ij[:,1]<H); np.add.at(lay,(ij[k,1],ij[k,0]),1.)
    lay=cv2.GaussianBlur(cv2.dilate(np.minimum(lay,3),np.ones((4,4))),(0,0),1.5); im+=(lay/3)[...,None]*np.array([130,95,50]); im=im.clip(0,255).astype(np.uint8)
    cv2.line(im,(0,H-24),(W,H-24),(90,90,90),1)
    for b in a.pose.bones:
        n=b.name
        if 'Eye' in n or n=='Jaw': continue
        h=pr(np.array([b.head[:]]))[0]; t=pr(np.array([b.tail[:]]))[0]; col=(80,200,255) if 'Left' in n else (120,255,140) if 'Right' in n else (240,240,240); th=1 if 'Hand' in n and n[-1].isdigit() else 2
        cv2.line(im,tuple(int(x) for x in h),tuple(int(x) for x in t),col,th,cv2.LINE_AA); 
        if th==2: cv2.circle(im,tuple(int(x) for x in h),3,(60,60,255),-1,cv2.LINE_AA)
    return im
def report(w,clips):
    a=load(w); sc=bpy.context.scene; print('=====',w)
    for n in clips:
        act=setact(a,n); f0,f1=map(int,act.frame_range); R=[]
        for f in range(f0,f1+1):
            sc.frame_set(f); B=lambda k:(a.pose.bones[k].head.copy()); r={}
            for s in('Left','Right'):
                r[s+'elbow']=ang(B(s+'Arm'),B(s+'ForeArm'),B(s+'Hand')); r[s+'knee']=ang(B(s+'UpLeg'),B(s+'Leg'),B(s+'Foot')); r[s+'toe']=B(s+'ToeBase'); r[s+'foot']=B(s+'Foot'); r[s+'hand']=B(s+'Hand')
                k=(B(s+'Leg')-(B(s+'UpLeg')+B(s+'Foot'))/2).y; r[s+'kneeY']=k; r[s+'wrist']=ang(B(s+'ForeArm'),B(s+'Hand'),B(s+'HandMiddle1'))
            sh=verts(a,('_Shoes',)); mz=min(V[:,2].min() for _,V,_ in sh) if sh else 0; r['floor']=mz
            su=verts(a,('_Suit',)); 
            r['pen']=0
            if su and f%3==1:
                o,V,F=su[0]; g={x.index:x.name for x in o.vertex_groups}; tor=np.array([sum(z.weight for z in v.groups if not any(k in g[z.group] for k in('Arm','Hand','Shoulder')))>.9 for v in o.data.vertices]); FF=[q for q in F if tor[list(q)].all()]; T=BVHTree.FromPolygons([Vector(v) for v in V],FF); d=0
                for s in('Left','Right'):
                    for bn in('Hand','HandMiddle1','HandMiddle3','ForeArm'):
                        p=B(s+bn); h=T.find_nearest(p)
                        if h[0] is not None and (p-h[0]).dot(h[1])<0: d=max(d,h[3])
                r['pen']=d
            R.append(r)
        g=lambda k:np.array([x[k] for x in R],float); fl=g('floor'); sp=[]
        line=f"{n:9s} 床 {fl.min()*100:+.1f}〜{fl.max()*100:+.1f}cm  肘 {min(g('Leftelbow').min(),g('Rightelbow').min()):.0f}〜{max(g('Leftelbow').max(),g('Rightelbow').max()):.0f}°  膝 {min(g('Leftknee').min(),g('Rightknee').min()):.0f}〜{max(g('Leftknee').max(),g('Rightknee').max()):.0f}° 膝前後 {max(g('LeftkneeY').max(),g('RightkneeY').max())*100:+.1f}cm 手首 {min(g('Leftwrist').min(),g('Rightwrist').min()):.0f}° 体へのめり込み {g('pen').max()*100:.1f}cm"
        if n=='walk':
            VS=[]
            for f in range(f0,f1+1):
                sc.frame_set(f); VS.append(verts(a,('_Shoes',))[0][1])
            VS=np.array(VS); side=VS[0][:,0]>0; dev=[]
            T=f1-f0
            for m,ph in ((side,0),(~side,.5)):
                Q=VS[:,m]
                for t in range(T):
                    k=Q[t][:,2].argmin()
                    if Q[t][k,2]>.006 or Q[t+1][k,2]>.006: continue   # 床についている間だけ測る
                    dev.append((Q[t+1][k,1]-Q[t][k,1])*24)
            dev=np.array(dev); line+=f"\n          接地点の速さ 平均{dev.mean():.2f} m/s すべり(ばらつき){dev.std():.2f}"
            hp=[]; 
            for f in range(f0,f1+1): sc.frame_set(f); hp.append(a.pose.bones['Hips'].head.z)
            line+=f" 腰高 {min(hp):.3f}〜{max(hp):.3f}"
        jm=max(np.abs(np.diff(g(k))).max() for k in('Leftelbow','Rightelbow','Leftknee','Rightknee')); line+=f" 最大角速度 {jm*24:.0f}°/s"; print(line)
    return a
def strip(w,items,out):
    a=load(w); r=[]
    for n,f,y in items: setact(a,n); bpy.context.scene.frame_set(f); i=draw(a,y); cv2.putText(i,f'{n} {f}',(6,16),0,.45,(0,255,255),1,cv2.LINE_AA); r.append(i)
    cv2.imwrite(out,np.hstack(r))

if __name__=='__main__':
    cs={c['id']:c for c in __import__('json').load(open(PROJ+'cast.json'))}
    for w in (sys.argv[1:] or list(cs)):
        role=cs[w].get('role','main')
        if role=='boss': continue
        cl=['idle','walk','talk','surprise','special'] if role=='main' else ['sit','nod','wake','alert']; report(w,cl); q=math.pi/2
        a=strip(w,[('walk',1+3*k,q) for k in range(8)],S+w+'_walk.jpg') if role=='main' else None
        strip(w,[(n,f,y) for n,f in((('idle',1),('talk',18),('surprise',8),('special',14)) if role=='main' else (('sit',1),('nod',8),('wake',40))) for y in(0,q)],S+w+'_pose.jpg')
    print('透視画像:',S)
