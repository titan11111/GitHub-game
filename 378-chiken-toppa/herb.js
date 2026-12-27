// 野草。食べられる草と、よく似た毒草を6組。特徴は厚生労働省・農林水産省・自治体の資料にもとづく（図鑑に出典）。絵は見分ける所を強調した図で、本物の判定には使えない
import * as THREE from 'three'; import {P,G,CX,EV} from './world.js'; import {Mat} from './gfx.js';
export const SRC='出典：厚生労働省「有毒植物による食中毒に注意しましょう」「自然毒のリスクプロファイル」、農林水産省リーフレット、東京都薬用植物園、山形県衛生研究所、国立医薬品食品衛生研究所';
export const WARN='本物の山では、採らない・食べない。見た目だけで決めるのは、くわしい人でも危険！';
// ok＝食べられる / pair＝まちがえやすい相手 / see＝観察できること / why＝正体の説明 / ill＝食べた時の症状
export const HERB={
 fuki:{n:'フキノトウ',ok:1,pair:'hashiri',see:['白いわた毛が、びっしり生えている','中に小さなつぼみが、たくさん見える','さわると、強い香りがする'],why:'フキのつぼみ。春を告げる山菜で、天ぷらやふきみそにする。'},
 hashiri:{n:'ハシリドコロ',pair:'fuki',see:['毛がほとんどなく、つやつやしている','葉が重なっているだけで、つぼみの集まりがない','とくに強い香りはしない'],why:'芽がフキノトウそっくり。「わた毛」と「つぼみの集まり」がないのが目印。',ill:'1〜2時間で、おう吐・けいれん・こん睡。食べると走り回って苦しむ、というのが名前の由来。'},
 seri:{n:'セリ',ok:1,pair:'dokuzeri',see:['たけが低い（10〜15cmほど）','根もとは細く、白いひげ根だけ','セリのさわやかな香りがする'],why:'春の七草のひとつ。水辺に生え、おひたしや鍋に使う。'},
 dokuzeri:{n:'ドクゼリ',pair:'seri',see:['大きくて、葉の柄が長い','根もとが、タケノコのように太く節がある','セリの香りがしない'],why:'セリと同じ水辺に生える。太い根もと（地下茎）が目印。日本の代表的な毒草。',ill:'おう吐・けいれん・呼吸困難。死ぬこともある。'},
 uru:{n:'オオバギボウシ（ウルイ）',ok:1,pair:'bai',see:['まん中の太い脈から、横の脈が枝分かれする','葉に、長い柄がある','苦みのにおいはしない'],why:'若い葉を「ウルイ」とよび、おひたしにする。'},
 bai:{n:'バイケイソウ',pair:'uru',see:['葉の脈が、ぜんぶ平行にならぶ','葉に柄がなく、茎をつつんでいる','葉に、深いひだがある'],why:'芽出しのころがウルイとそっくり。加熱しても毒は消えない。',ill:'おう吐・手足のしびれ・めまい・血圧の低下。死ぬこともある。'},
 gyoja:{n:'ギョウジャニンニク',ok:1,pair:'inu',see:['葉をもむと、ニンニクのにおいがする','葉は1本の茎に、2〜3枚だけ','根もとは、あみ目のせんいに包まれる'],why:'山で修行する行者が食べたといわれる。しょうゆ漬けが有名。'},
 inu:{n:'イヌサフラン',pair:'gyoja',see:['葉をもんでも、ニンニクのにおいがしない','つやのある葉が、何枚も重なって出る','土の中に、球根がある'],why:'庭にも植えられる。においがないのが、いちばんの目印。',ill:'おう吐・下痢・呼吸困難。毎年のように事故があり、死ぬこともある。'},
 nira:{n:'ニラ',ok:1,pair:'suisen',see:['葉をもむと、ニラの強いにおいがする','葉がうすく、平べったい','大きな球根はない'],why:'ギョウザやレバニラでおなじみ。野生化したものもある。'},
 suisen:{n:'スイセン',pair:'nira',see:['葉をもんでも、ニラのにおいがしない','葉があつく、少し白っぽい緑色','タマネギのような球根がある'],why:'有毒植物の食中毒で、いちばん件数が多い。ニラと同じ場所に植えないこと。',ill:'30分以内に、はき気・おう吐・頭痛。'},
 nirin:{n:'ニリンソウ',ok:1,pair:'tori',see:['白い花が咲いている','葉が、根もとの1か所から出ている','茎は細く、やわらかい'],why:'生のままだと有毒。必ずゆでてから食べる。トリカブトとまざって生えることがあり、とても危険。'},
 tori:{n:'トリカブト',pair:'nirin',see:['花もつぼみもない','葉が、のびた茎に互いちがいにつく','葉の切れこみが深い'],why:'日本三大有毒植物のひとつ。秋に、かぶとの形の紫の花が咲く。',ill:'10〜20分で口や手足のしびれ、おう吐、不整脈。死ぬこともある。'}};
export const IDS=Object.keys(HERB);
// ---- 絵：見分ける所が分かるように、葉脈・毛・根もとを描く
const S=420, rnd=k=>{ const n=Math.sin(k*91.7)*43758.5; return n-Math.floor(n) };
function leaf(g,x,y,a,L,w,c,v='pin',gl=0){ g.save(); g.translate(x,y); g.rotate(a); const q=g.createLinearGradient(-w,0,w,0); q.addColorStop(0,c[0]); q.addColorStop(.5,c[1]); q.addColorStop(1,c[0]); g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(-w*1.25,-L*.3,-w*.8,-L*.78,0,-L); g.bezierCurveTo(w*.8,-L*.78,w*1.25,-L*.3,0,0); g.fillStyle=q; g.fill(); g.lineWidth=2.4; g.strokeStyle='#16321e'; g.stroke(); g.clip(); g.strokeStyle=c[2]; g.lineWidth=2.2;
  if(v==='par')for(let i=-3;i<=3;i++){ g.lineWidth=i?2.2:2.6; g.beginPath(); g.moveTo(i*1.5,0); g.bezierCurveTo(i*w*.36,-L*.3,i*w*.30,-L*.72,0,-L); g.stroke() }
  else if(v==='pin'){ g.lineWidth=4; g.beginPath(); g.moveTo(0,0); g.lineTo(0,-L*.97); g.stroke(); g.lineWidth=1.8; for(let i=1;i<8;i++)for(const s of[-1,1]){ const h=-L*(.06+i*.10); g.beginPath(); g.moveTo(0,h); g.quadraticCurveTo(s*w*.6,h-L*.05,s*w*1.1,h-L*.19); g.stroke() } }
  else if(v==='mid'){ g.beginPath(); g.moveTo(0,0); g.lineTo(0,-L); g.stroke() }
  if(gl){ g.fillStyle='#ffffff66'; g.beginPath(); g.ellipse(-w*.38,-L*.55,w*.13,L*.27,.08,0,7); g.fill() } g.restore() }
const stem=(g,p,w,c)=>{ for(const [W,C] of[[w+4,'#16321e'],[w,c]]){ g.strokeStyle=C; g.lineWidth=W; g.lineCap='round'; g.beginPath(); g.moveTo(p[0],p[1]); g.quadraticCurveTo(p[2],p[3],p[4],p[5]); g.stroke() } };
const GR=['#3f7a3a','#6fb055','#d6efb0'],DK=['#2c5f34','#4d9148','#b9dc9c'],BL=['#4c7f6a','#7fb59a','#d5f0e2'];
const bulb=(g,x,y,r,c)=>{ g.fillStyle=c; g.strokeStyle='#4a3520'; g.lineWidth=3; g.beginPath(); g.ellipse(x,y,r,r*1.1,0,0,7); g.fill(); g.stroke(); g.lineWidth=1.6; for(const k of[-.5,0,.5]){ g.beginPath(); g.moveTo(x,y-r); g.quadraticCurveTo(x+r*k*1.8,y,x,y+r); g.stroke() } roots(g,x,y+r,8,r) };
const roots=(g,x,y,n,w)=>{ g.strokeStyle='#e8dcc0'; g.lineWidth=2.4; for(let i=0;i<n;i++){ const k=(i/(n-1)-.5)*2; g.beginPath(); g.moveTo(x+k*w*.3,y); g.quadraticCurveTo(x+k*w,y+14,x+k*w*1.3+rnd(i)*8-4,y+34+rnd(i+3)*14); g.stroke() } };
const cut=(g,x,y,a,L,c,n=5,deep=1)=>{ for(let i=0;i<n;i++){ const k=i-(n-1)/2,b=a+k*.52,l=L*(1-Math.abs(k)*.13); leaf(g,x,y,b,l,L*(deep>1?.13:.19),c,'mid'); for(const s of[-1,1])leaf(g,x+Math.sin(b)*l*.45,y-Math.cos(b)*l*.45,b+s*.55,l*.42,L*(deep>1?.07:.10),c,'mid') } };
const pinn=(g,x,y,a,L,c,n,w)=>{ const tx=x+Math.sin(a)*L,ty=y-Math.cos(a)*L; stem(g,[x,y,(x+tx)/2+Math.cos(a)*10,(y+ty)/2,tx,ty],5,c[1]); for(let i=1;i<=n;i++){ const t=.45+.5*i/n-.08; for(const s of[-1,1])leaf(g,x+Math.sin(a)*L*t+Math.cos(a)*7*(1-t),y-Math.cos(a)*L*t,a+s*1.05,w*(1.15-t*.4),w*.3,c,'mid') } leaf(g,tx,ty,a,w,w*.34,c,'mid') };
const DRAW={
 fuki(g){ const c=['#6f9a44','#a9cc6a','#e3f2b8']; for(const [a,l,w] of[[-1.05,150,46],[1.05,150,46],[-.62,185,50],[.62,185,50]])leaf(g,210,350,a,l,w,c,'par'); for(let i=0;i<34;i++){ const a=i*2.4,r=Math.sqrt(i/34)*78,x=210+Math.cos(a)*r,y=205+Math.sin(a)*r*.72; g.fillStyle='#f7f2d0'; g.strokeStyle='#7e8a3c'; g.lineWidth=2.4; g.beginPath(); g.arc(x,y,13,0,7); g.fill(); g.stroke(); g.fillStyle='#d9c45a'; for(let k=0;k<5;k++){ g.beginPath(); g.arc(x+Math.cos(k*1.26)*5,y+Math.sin(k*1.26)*5,1.9,0,7); g.fill() } } for(const [a,l,w] of[[-.32,150,48],[.34,146,48],[0,116,52]])leaf(g,210,366,a,l,w,c,'par'); g.strokeStyle='#ffffffe0'; g.lineWidth=1.7; for(let i=0;i<330;i++){ const a=rnd(i)*6.28,r=40+rnd(i+.5)*115,x=210+Math.cos(a)*r*.86,y=285+Math.sin(a)*r*.62; g.beginPath(); g.moveTo(x,y); g.lineTo(x+(rnd(i+7)-.5)*17,y-6-rnd(i+9)*11); g.stroke() } },
 hashiri(g){ const c=['#5a6238','#8b9a52','#c4cf90'],p=['#5b3a4a','#8a5c62','#c79aa0']; for(const [a,l,w,k] of[[-.8,170,44,p],[.8,170,44,p],[-.48,225,50,c],[.48,225,50,c],[-.2,262,50,c],[.22,255,50,c],[0,285,48,c],[-.3,150,44,p],[.32,146,44,p]])leaf(g,210,370,a,l,w,k,'mid',1) },
 seri(g){ for(const [a,l] of[[-.55,150],[.5,160],[-.16,205],[.2,190]])pinn(g,210,310,a,l,GR,3,44); roots(g,210,312,9,34) },
 dokuzeri(g){ for(const [a,l] of[[-.38,235],[.36,240],[0,262]])pinn(g,210,280,a,l,DK,4,58); g.fillStyle='#cfd69a'; g.strokeStyle='#4a4a20'; g.lineWidth=3.5; g.beginPath(); g.moveTo(172,275); g.bezierCurveTo(140,325,160,392,210,398); g.bezierCurveTo(260,392,280,325,248,275); g.closePath(); g.fill(); g.stroke(); g.lineWidth=3; for(let i=0;i<5;i++){ const y=295+i*21,w=[46,55,57,51,36][i]; g.beginPath(); g.moveTo(210-w,y); g.quadraticCurveTo(210,y+11,210+w,y); g.stroke() } roots(g,160,352,4,14); roots(g,262,352,4,14) },
 uru(g){ for(const [x,y,a,l,w] of[[120,235,-.5,150,56],[300,230,.5,152,56],[170,180,-.16,160,60],[258,172,.18,158,58]]){ stem(g,[210,385,(210+x)/2,(385+y)/2+10,x,y],11,'#b7d68a'); leaf(g,x,y,a,l,w,GR,'pin') } leaf(g,214,258,.02,150,56,GR,'pin'); stem(g,[210,388,212,320,214,256],12,'#cfe6a6') },
 bai(g){ stem(g,[210,395,210,250,210,150],26,'#7fae5c'); for(const [y,a,l,w] of[[330,-.95,185,60],[318,.95,185,60],[260,-.72,190,58],[248,.72,190,58],[195,-.4,170,50],[185,.42,168,50],[175,0,160,48]])leaf(g,210,y+18,a,l,w,GR,'par') },
 gyoja(g){ stem(g,[206,350,206,290,196,240],14,'#a8565e'); stem(g,[214,350,214,290,232,235],14,'#a8565e'); leaf(g,196,246,-.28,215,58,GR,'par'); leaf(g,232,240,.36,205,56,GR,'par'); g.fillStyle='#9a7a4c'; g.beginPath(); g.ellipse(210,362,17,30,0,0,7); g.fill(); g.strokeStyle='#5a4020'; g.lineWidth=1.6; for(let i=-3;i<4;i++){ g.beginPath(); g.moveTo(210+i*7-14,336); g.lineTo(210+i*7+14,390); g.moveTo(210+i*7+14,336); g.lineTo(210+i*7-14,390); g.stroke() } roots(g,210,384,6,16) },
 inu(g){ bulb(g,210,356,30,'#8a5a34'); for(const [a,l,w] of[[-.72,215,40],[.72,215,40],[-.42,258,44],[.44,252,44],[-.12,285,44],[.16,280,44]])leaf(g,210,332,a,l,w,DK,'par',1) },
 nira(g){ for(let i=0;i<11;i++){ const k=i-5; leaf(g,210+k*3,350,k*.115,270-Math.abs(k)*8,8,GR,'mid') } stem(g,[210,372,210,360,210,338],22,'#eef2dc'); roots(g,210,374,9,26) },
 suisen(g){ bulb(g,210,350,38,'#c8a068'); for(let i=0;i<6;i++){ const k=i-2.5; leaf(g,210+k*5,318,k*.17,268-Math.abs(k)*9,17,BL,'mid',1) } },
 nirin(g){ for(const [x,y,a] of[[95,250,-.7],[325,250,.7],[150,190,-.3],[272,190,.3]]){ stem(g,[210,385,(210+x)/2,320,x,y],7,'#8fbf6a'); cut(g,x,y,a,78,GR) } for(const [x,y] of[[180,92],[250,70]]){ stem(g,[210,385,x,240,x,y],5,'#a5cc80'); for(let i=0;i<5;i++){ const a=i*1.257; g.save(); g.translate(x,y); g.rotate(a); g.fillStyle='#ffffff'; g.strokeStyle='#9aa7b8'; g.lineWidth=2; g.beginPath(); g.ellipse(0,-20,13,20,0,0,7); g.fill(); g.stroke(); g.restore() } g.fillStyle='#e8d34a'; g.beginPath(); g.arc(x,y,8,0,7); g.fill() } },
 tori(g){ stem(g,[210,400,204,240,212,60],12,'#6d9a58'); for(const [y,s,l] of[[330,-1,112],[265,1,112],[200,-1,100],[140,1,88]]){ const x=210+s*62; stem(g,[208,y+22,210+s*30,y+8,x,y],6,'#6d9a58'); cut(g,x,y,s*.95,l,DK,5,2) } cut(g,212,70,0,62,DK,5,2) }};
const cv={}, url={}; export function pic(id){ if(cv[id])return cv[id]; const c=document.createElement('canvas'); c.width=c.height=S; const g=c.getContext('2d'); g.lineJoin='round'; DRAW[id](g); return cv[id]=c }
export const img=id=>url[id]??=pic(id).toDataURL('image/png');
// ---- 道ばたに生やす。毎回ちがう場所に、ちがう草
const AT=[23,50,64,80,143,154,176,186,214,223,252,262,284,296,441,466,490,516,541].filter(s=>EV.every(e=>Math.abs(e.s-s)>5.5));
export class Herbs{
  constructor(scene,W){ this.s=scene; this.W=W; this.L=[]; this.m={}; this.geo=new THREE.PlaneGeometry(1,1).translate(0,.45,0) }
  clear(){ for(const h of this.L)h.o.removeFromParent(); this.L=[] }
  plant(from=0){ this.clear(); const sh=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]] } return a }, ids=sh([...IDS]), at=sh([...AT]).slice(0,IDS.length).sort((a,b)=>a-b); at.forEach((s,i)=>{ if(s<from+3)return; const id=ids[i],l=(Math.random()<.5?-1:1)*(1.25+Math.random()*.4),o=new THREE.Group(),t=this.m[id]??=(()=>{ const t=new THREE.CanvasTexture(pic(id)); t.colorSpace=THREE.SRGBColorSpace; return Mat({map:t,alphaTest:.45,side:THREE.DoubleSide,roughness:.9,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.28}) })(); for(const r of[0,1.57]){ const m=new THREE.Mesh(this.geo,t); m.rotation.y=r+.4; m.scale.setScalar(.72); o.add(m) } const g=new THREE.Sprite(new THREE.SpriteMaterial({map:this.W.glowTex,color:'#b8ff8a',transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})); g.scale.setScalar(1.5); g.position.y=.35; o.add(g); o.position.set(CX(s)+l,G(s,l)-.04,-s); this.s.add(o); this.L.push({id,s,l,o,g}) }) }
  near(s,l){ return this.L.find(h=>Math.abs(h.s-s-.3)<1.25&&Math.abs(h.l-l)<1.5) }
  take(h){ h.o.removeFromParent(); this.L=this.L.filter(x=>x!==h) }
  update(t,s){ for(const h of this.L){ const v=h.s>s-6&&h.s<s+45; h.o.visible=v; if(v)h.g.material.opacity=.26+.16*Math.sin(t*2.6+h.s) } }
}
