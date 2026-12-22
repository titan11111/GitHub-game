"""顔画像に目盛りを重ねる。目印21点の座標(1536基準)を読み取るため。使い方: facegrid.py 画像 [cast.jsonのid=点を描いて確認]"""
import sys,cv2,json,os
im=cv2.resize(cv2.imread(sys.argv[1]),(1536,1536))
if len(sys.argv)>2:
    c=next(x for x in json.load(open(os.environ.get('HUMAN_PROJ','.')+'/cast.json')) if x['id']==sys.argv[2]); N='左目外 左目内 左目上 左目下 右目内 右目外 右目上 右目下 小鼻左 小鼻右 鼻下 口角左 口角右 上唇 口中央 下唇 あご あご左 あご右 顔左端 顔右端'.split()
    for i,(x,y) in enumerate(c['face_fit']['pts']): cv2.circle(im,(int(x),int(y)),5,(0,0,255),-1); cv2.putText(im,str(i),(int(x)+7,int(y)-5),0,.6,(255,60,0),2)
else:
    for g in range(0,1536,50): cv2.line(im,(g,0),(g,1536),(0,0,255) if g%100==0 else (170,140,80),1); cv2.line(im,(0,g),(1536,g),(0,0,255) if g%100==0 else (170,140,80),1); (g%100==0) and (cv2.putText(im,str(g),(g+2,14),0,.45,(0,255,255),1),cv2.putText(im,str(g),(2,g+14),0,.45,(0,255,255),1))
o=os.path.splitext(sys.argv[1])[0]+'_grid.jpg'; cv2.imwrite(o,im); print(o)
