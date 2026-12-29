# 使う文字だけを美咲フォントから切り出して font.js を作る
import glob,sys
from PIL import Image,ImageFont,ImageDraw
d=sys.argv[1]; f=ImageFont.truetype(sys.argv[2],8)
s=set(chr(c) for c in range(33,127))|set(chr(c) for c in range(0x3041,0x3097))|set(chr(c) for c in range(0x30a1,0x30f7))|set('ー、。！？「」…・→←↑↓★♥♪％×')
for p in glob.glob(d+'/*.js'):
    if p.endswith('font.js') or 'fc-ios' in p: continue
    s|={c for c in open(p,encoding='utf8').read() if ord(c)>0x2000}
out=[]
for c in sorted(s):
    im=Image.new('1',(8,8),0); dr=ImageDraw.Draw(im); dr.fontmode='1'; dr.text((0,0),c,font=f,fill=1)
    px=im.load(); h=''.join('%02x'%sum((128>>x) for x in range(8) if px[x,y]) for y in range(8))
    if h!='0'*16: out.append(c+h)
js=''.join(out).replace('\\','\\\\').replace("'","\\'")
open(d+'/font.js','w',encoding='utf8').write("/* 8x8ドット文字。美咲フォント（門真なむ氏）から使用文字だけを変換 */\nconst FONT_SRC='"+js+"';\n")
print(len(out),'glyphs')
