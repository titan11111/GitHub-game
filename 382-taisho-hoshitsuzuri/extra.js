/* 町の出来事：入れる建物5軒、星のしるし6つ、自転車を追う唐傘、市電の自動運行。 */
window.makeExtra=C=>{
const{V,se,say,toast,pop,star,heal}=C,T=V.T,sc=V.sc,PI=Math.PI,hyp=Math.hypot,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const mats={},M=(c,basic)=>{const k=c+(basic?'b':'');return mats[k]||(mats[k]=basic?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}))};
const BX=new T.BoxGeometry(1,1,1),CY=new T.CylinderGeometry(1,1,1,12),SP=new T.SphereGeometry(1,12,8),CN=new T.ConeGeometry(1,1,12);
const mesh=(p,g,c,x,y,z,sx=1,sy=1,sz=1,basic)=>{const m=new T.Mesh(g,M(c,basic));m.position.set(x,y,z);m.scale.set(sx,sy,sz);p.add(m);return m};
const box=(p,c,x,y,z,sx,sy,sz,b)=>mesh(p,BX,c,x,y,z,sx,sy,sz,b),cyl=(p,c,x,y,z,r,h,b)=>mesh(p,CY,c,x,y,z,r,h,r,b),ball=(p,c,x,y,z,r,b)=>mesh(p,SP,c,x,y,z,r,r,r,b);
const group=(x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);sc.add(g);return g};
const label=(text,x,y,z,w=1.7)=>{const c=document.createElement('canvas');c.width=256;c.height=72;const g=c.getContext('2d');g.fillStyle='rgba(30,20,50,.82)';g.fillRect(0,0,256,72);g.strokeStyle='#ffd98a';g.lineWidth=5;g.strokeRect(3,3,250,66);g.fillStyle='#fff3d0';g.font='bold 36px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,38);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true}));s.scale.set(w,w*72/256,1);s.position.set(x,y,z);sc.add(s);return s};
const person=(o,parent,x,z,ry=0)=>{const h=V.human({obi:0x2a2230,eri:0xfff5e4,boot:0x3a221c,skin:0xf0c8a4,hair:0x2a2430,...o});parent.add(h.root);h.root.position.set(x,0,z);h.root.rotation.y=ry;h.pose({},1);return h};
const doors=[],points=[],marks=[];
const marker=(x,z,text,y=3)=>{const s=label(text,x,y,z),r=new T.Mesh(new T.RingGeometry(.55,.75,24),new T.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:.7,side:T.DoubleSide}));r.rotation.x=-PI/2;r.position.set(x,.08,z);sc.add(r);marks.push({s,r,x,y})};

/* ==== 星のしるし ==== */
const NAMES={fox:'狐火',bell:'鐘',hen:'にわとり',lantern:'灯籠',dango:'団子',bamboo:'光る竹'};
let S={};const count=()=>Object.keys(S.got).length;
function stamp(k){if(S.got[k]){se('ok');return}S.got[k]=1;se('star');star(1);const n=count();toast(`星のしるし「${NAMES[k]}」 ${n}／6`,3);
 if(n===6){S.fire=14;heal();star(3);say('朔',['六つの町の灯が、そろった。','……空に、花が咲く。'])}}

/* ==== 入れる建物 ==== */
const planks=(()=>{const c=document.createElement('canvas');c.width=512;c.height=768;const g=c.getContext('2d');let s=5;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<12;i++){const x=i*512/12,w=512/12;let y=-R()*200;while(y<768){const h=160+R()*220,v=205+R()*50|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,w,h);g.strokeStyle='rgba(60,40,25,.18)';for(let k=0;k<4;k++){g.beginPath();const a=x+4+R()*(w-8);g.moveTo(a,y);g.bezierCurveTo(a+6,y+h*.3,a-6,y+h*.7,a,y+h);g.stroke()}g.fillStyle='rgba(30,18,10,.75)';g.fillRect(x,y,w,2);y+=h}g.fillStyle='rgba(30,18,10,.75)';g.fillRect(x,0,2,768)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})();
function room(id,o){const g=group(o.x,0,60);g.visible=false;
 /* 板張りの床（一枚の面に描くので、ちらつかない） */
 box(g,o.floor,0,-.07,4.2,7.6,.12,12.4);{const m=new T.Mesh(new T.PlaneGeometry(7.6,12.4),new T.MeshLambertMaterial({map:planks,color:o.floor}));m.rotation.x=-PI/2;m.position.set(0,.002,4.2);g.add(m)}
 box(g,o.wall,0,1.9,-2,7.6,3.8,.12);for(const s of[-1,1]){box(g,o.wall,s*3.8,1.9,1,.12,3.8,6);for(const z of[-1.9,1])cyl(g,'#4a2e20',s*3.65,1.9,z,.13,3.8)}
 box(g,'#4a2e20',0,3.6,-1.85,7.6,.24,.2);for(const s of[-1,1]){box(g,'#e8dcc4',s*2.4,2.1,-1.92,1.6,1.4,.03,true);for(let i=-2;i<=2;i++)box(g,'#5a3c28',s*2.4+i*.33,2.1,-1.9,.04,1.4,.02);box(g,'#ffcf87',s*3.2,2.9,.2,.28,.4,.28,true)}
 box(g,'#1c120e',0,7.2,-2,8.4,7,.12);for(const q of[-1,1])box(g,'#1c120e',q*3.86,7.2,1,.12,7,6);
 const npc=person(o.npc,g,o.nx??0,o.nz??-.85,0);o.deco(g);doors.push({id,g,...o,h:npc})}
room('shrine',{name:'星見神社の本殿',x:-158,door:[-158,-12.1],floor:'#8a6a44',wall:'#6a2a22',who:'巫女',act:'おみくじを引く',npc:{fem:true,kimono:0xf4efe2,hakama:0xc8402e,style:'hime',rib:0xc8402e},nx:1.2,
 deco:g=>{box(g,'#c8402e',0,.55,-1.45,2.4,1.1,.7);cyl(g,'#c9a45c',0,1.65,-1.5,.06,1);const m=cyl(g,'#dfefff',0,2.3,-1.5,.55,.08,true);m.rotation.x=PI/2;for(const s of[-1,1]){cyl(g,'#f4efe2',s*.85,1.35,-1.35,.1,.5);ball(g,'#6f8a48',s*.85,1.75,-1.35,.22)}},
 use(){const q=[['大吉','待ち人、星の夜に来る。'],['中吉','探し物は、足元を見よ。'],['小吉','急がば、あぜ道。'],['末吉','唐傘には、鈴を三度。'],['吉','鐘の音が、道をひらく。']][S.omi++%5];say('巫女',[`おみくじは「${q[0]}」。`,q[1]])}});
room('temple',{name:'月影寺の本堂',x:74,door:[74,-12.1],floor:'#9a8a5a',wall:'#3a2a30',who:'和尚',act:'話を聞く',npc:{kimono:0x3a3a4a,haori:0xc9a45c,hakama:0x2a2a34,hair:0xc8a488},nx:1.4,
 deco:g=>{const b=window.bakedMesh(T,window.DAIBUTSU,new T.MeshPhongMaterial({vertexColors:true,shininess:60,specular:0x8a6a2a,emissive:0x1a1004}));b.scale.setScalar(1.12);b.position.set(0,0,-1.12);g.add(b);
  for(const s of[-1,1]){cyl(g,'#8a2a2a',s*1.9,.7,-1.4,.06,1.4);ball(g,'#ffb060',s*1.9,1.5,-1.4,.11,true);cyl(g,'#c9a45c',s*1.45,.3,-.9,.14,.6);ball(g,'#f4b6ca',s*1.45,.72,-.9,.16)}
  box(g,'#4a2e20',0,.2,-.02,1,.4,.3);cyl(g,'#c9a45c',0,.5,-.02,.14,.16)},
 use(){say('和尚',['外の鐘は、三度ついてくだされ。','町に残った星のしるしは六つ。集めれば、空に良いことがありますぞ。'])}});
/* 水車小屋：鉢巻きの若い衆が杵でつき、おばあさんが合いの手で返す */
room('mill',{name:'水車小屋',x:-103,door:[-103.65,-12.2],floor:'#5a3e2c',wall:'#7a5a3e',who:'おばあさん',act:'一緒につく',npc:{fem:true,kimono:0x5a4a66,obi:0x8a6a44,hakama:0x3a3440,hair:0xd8d4d0,rib:0x5a4a66,s:.9},nx:.95,nz:-.9,
 deco:g=>{const M3=S.mill={t:0,beat:0,steam:[],fire:[]};
  /* 臼と餅 */
  cyl(g,'#6a4428',0,.36,-.9,.52,.72);cyl(g,'#8a5c36',0,.74,-.9,.56,.1);for(const y of[.14,.56])cyl(g,'#2a1c14',0,y,-.9,.535,.05);cyl(g,'#3a2616',0,.8,-.9,.44,.02);
  M3.mochi=ball(g,'#fffaf0',0,.84,-.9,.34,true);M3.mochi.scale.set(.34,.13,.34);M3.str=cyl(g,'#fffaf0',0,.9,-.9,.05,.01,true);
  /* 杵 */
  const k=M3.kine=new T.Group();k.position.set(-.75,1.15,-.9);g.add(k);const h=cyl(k,'#b8885a',.42,0,0,.035,.9);h.rotation.z=PI/2;cyl(k,'#a8744a',.85,0,0,.15,.46);cyl(k,'#5a3c28',.85,.17,0,.155,.04);cyl(k,'#5a3c28',.85,-.17,0,.155,.04);
  /* 鉢巻きの若い衆 */
  const m=M3.man=person({kimono:0x23426a,obi:0xc8402e,hakama:0x2a2a34,hair:0x16121a,eri:0xfff5e4,s:1.04},g,-1.12,-.9,PI/2);
  const band=mesh(m.J.hd,new T.TorusGeometry(.176,.026,8,28),'#fbf6ea',0,.285,-.012);band.rotation.x=PI/2-.28;for(const q of[-1,1]){const tl=box(m.J.hd,'#fbf6ea',q*.045,.17,-.22,.04,.17,.015);tl.rotation.z=q*.45}ball(m.J.hd,'#c8402e',0,.33,.165,.022);
  /* おばあさんの腰掛けと手水桶 */
  box(g,'#4a2e20',1.05,.17,-.9,.5,.34,.5);cyl(g,'#8a5a3a',.75,.16,-.15,.24,.32);cyl(g,'#9ac8e8',.75,.325,-.15,.21,.015,true);cyl(g,'#3a2418',.75,.24,-.15,.248,.035);
  /* かまど・釜・せいろ・湯気 */
  box(g,'#6a625a',-2.6,.4,-1.35,1.1,.8,.9);box(g,'#1a1210',-2.6,.3,-.89,.5,.4,.04);for(let i=0;i<3;i++)M3.fire.push(ball(g,['#ff6a2a','#ffb04a','#ff8a2a'][i],-2.75+i*.15,.24,-.86,.1,true));
  cyl(g,'#2a2a30',-2.6,.88,-1.35,.42,.18);for(let i=0;i<3;i++){box(g,'#c9a05c',-2.6,1.07+i*.22,-1.35,.68,.19,.68);box(g,'#7a5a30',-2.6,1.17+i*.22,-1.35,.72,.03,.72)}
  for(let i=0;i<7;i++){const q=new T.Mesh(SP,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.3,depthWrite:false}));g.add(q);M3.steam.push(q)}
  /* 丸めた餅の台 */
  box(g,'#8a6440',2.35,.52,-1.2,1.5,.08,.8);for(const a of[1.7,3])box(g,'#4a2e20',a,.26,-1.2,.09,.52,.6);
  for(let r=0;r<2;r++)for(let i=0;i<5;i++){const q=ball(g,'#fffaf0',1.78+i*.22,.62,-1.38+r*.24,.1,true);q.scale.y=.065}
  for(const[a,c]of[[2.05,'#d9b45a'],[2.65,'#5a2430']]){cyl(g,'#e8dcc4',a,.62,-.92,.17,.12);ball(g,c,a,.68,-.92,.14).scale.y=.06}
  /* 米俵と軒先の干し物 */
  for(const[a,b]of[[-3.15,.22],[-3.15,.62],[3.2,.22]]){const q=cyl(g,'#c9a860',a,b,-.35,.22,.7);q.rotation.x=PI/2;for(const z of[-.52,-.18]){const r=mesh(g,new T.TorusGeometry(.225,.018,6,16),'#7a5a30',a,b,z)}}
  for(let i=0;i<5;i++){const q=cyl(g,'#f1ead8',-1.5+i*.24,2.85,-1.8,.055,.46);ball(g,'#6f8a48',-1.5+i*.24,3.14,-1.8,.08)}
  for(let i=0;i<5;i++)ball(g,'#d97a2a',1+i*.14,3-i*.1,-1.8,.09);
  /* 外で回る水車 */
  const w=mesh(g,new T.TorusGeometry(.62,.06,8,20),'#4a3020',2.55,2.25,-1.84);S.gear=w;for(let i=0;i<4;i++){const q=box(w,'#4a3020',0,0,0,1.24,.06,.05);q.rotation.z=i*PI/4}},
 use(){S.rice++;S.mill.t=.9;if(S.rice%5===0&&C.gift)C.gift();if(S.rice%5){pop(this.x,2.3,59.1,`いいぞ！ ${S.rice%5}／5`,'star')}else{heal();say('おばあさん',['ええ腰の入りじゃったねえ。つきたてを丸めたよ。','（体力がすっかり戻った。おみやげのおにぎりも、もらった）'])}}});
/* 星見の洋館（yokan.js）：外観は田んぼ道の奥 */
const KIT={T,box,cyl,ball,mesh,CN,PI};window.YOKAN.outside(group(-77,0,-16.6),KIT);let YK=null;
room('yokan',{name:'星見の洋館',x:-77,door:[-76.85,-12.2],floor:'#6a3e22',wall:'#4a2617',who:'令嬢',act:'蓄音機を聴く',npc:{fem:true,kimono:0x7a2a4a,obi:0xc9a45c,hakama:0x2a2440,style:'hime',rib:0xd84335},nx:.95,nz:-.55,
 deco:g=>{YK=window.YOKAN.inside(g,KIT)},
 use(){S.disc=9;se('waltz');pop(-75.3,2,58.8,'♪','star');say('令嬢',['父が横浜から持ち帰った蓄音機ですの。','一曲、いかが？'],()=>{heal();toast('ゆったりした三拍子に、体力が戻った',2.6)})}});
room('farm',{name:'農家',x:-90,door:[-91.23,-12.2],floor:'#7a5a38',wall:'#b9a488',who:'じいさま',act:'話しかける',npc:{kimono:0x6b5a4a,hakama:0x4a4238,hair:0xbfb8b0,hat:0xc9a45c},nx:1.3,
 deco:g=>{box(g,'#3a2418',-.9,.12,-.9,1.6,.24,1.2);box(g,'#1a1210',-.9,.26,-.9,1,.06,.7);ball(g,'#ff7a3a',-.9,.34,-.9,.17,true);cyl(g,'#222026',-.9,.9,-.9,.3,.35);cyl(g,'#3a2a20',-.9,2.4,-.9,.02,2.6);for(let i=0;i<5;i++)box(g,'#c9a45c',-2.8+i*.16,1.2,-1.8,.07,1.9,.07)},
 use(){if(S.got.hen)say('じいさま',['にわとりが帰ってきて、ありがたいのう。']);else if(S.hen){say('じいさま',[`まだ${S.hens.filter(h=>h.g.visible).length}羽、道で遊んどる。`])}else say('じいさま',['にわとりが3羽、あぜ道の通りへ逃げてしもうた。','近づいて、つかまえてくれんかのう。'],()=>{S.hen=1;S.hens.forEach((h,i)=>{h.g.visible=true;h.x=-96+i*9;h.z=.6+i*.7});toast('通りのにわとりをつかまえよう',2.5)})}});
room('tea',{name:'茶屋 星の茶',x:134,door:[132.92,-4.4],floor:'#7a5a38',wall:'#c4b094',who:'看板娘',act:'団子を食べる',npc:{fem:true,kimono:0xb8475d,hakama:0x355a63,style:'braid',rib:0xF5AD16},nx:1.1,
 deco:g=>{box(g,'#a83230',-1,.46,-.9,2.2,.12,.8);for(const d of[-1.9,-.1])box(g,'#3a2418',d,.22,-.9,.1,.44,.6);cyl(g,'#e8dcc4',-1,.54,-.9,.4,.04);for(let i=0;i<3;i++){ball(g,['#f4b6ca','#f4efe2','#a8c86a'][i],-1.2+i*.17,.64,-.9,.09)}box(g,'#8a6a30',-1.05,.64,-.9,.6,.025,.025);box(g,'#3f6a7a',0,3,-1.8,2.4,.7,.05)},
 use(){heal();say('看板娘',['お団子とお茶、どうぞ。','（体力がすっかり戻った）'],()=>stamp('dango'))}});
room('chiyogami',{name:'千代紙小間物屋',x:30,door:[-10.66,-6.9],floor:'#7a5a38',wall:'#d9c9ae',who:'店のおねえさん',act:'千代紙を選ぶ',npc:{fem:true,kimono:0x355a63,obi:0xd84335,hakama:0x5a3a5a,style:'braid',rib:0xd84335},nx:1.2,
 deco:g=>{const C=['#d84335','#234d69','#F5AD16','#35b878','#8a62d8','#e88aa0','#EDE1CB'];
  for(let r=0;r<3;r++){box(g,'#4a2e20',-1.3,.75+r*.75,-1.72,3.4,.08,.34);for(let i=0;i<8;i++){const x=-2.75+i*.41,y=1.08+r*.75,c=C[(i+r*2)%7],d=C[(i+r*2+3)%7];box(g,c,x,y,-1.75,.32,.54,.05);for(let k=-1;k<=1;k++){const q=box(g,d,x+(k&1?.07:0),y+k*.16,-1.71,.09,.09,.02);q.rotation.z=.785}}}
  box(g,'#6a4a30',-1.3,.42,-.6,2.4,.84,.7);for(let i=0;i<5;i++){box(g,C[i],-2.2+i*.46,.86+i*.004,-.55,.36,.02,.4);}
  for(let i=0;i<4;i++)ball(g,C[(i*2)%7],-2.1+i*.5,3.05-(i%2)*.2,-1,.17);
  for(const s of[2.3,3]){cyl(g,'#c9a45c',s,1,-1.2,.025,2);for(let k=0;k<4;k++){const q=box(g,C[k],s+Math.cos(k*1.57)*.13,2+Math.sin(k*1.57)*.13,-1.17,.2,.09,.02);q.rotation.z=k*1.57+.6}}},
 use(){const q=[['市松','途切れない柄。商いが長く続きますように。'],['麻の葉','すくすく育つ柄。子どもの着物にも。'],['青海波','穏やかな波が、ずっと続くように。'],['矢絣','射た矢は戻らない。門出の柄です。'],['七宝','輪がつながる、ご縁の柄ですよ。']][S.paper++%5];se('ok');say('店のおねえさん',[`本日の一枚は「${q[0]}」。`,q[1]])}});
room('jail',{name:'警察署の牢屋',x:-36,door:[0,999],jail:true,floor:'#5a564e',wall:'#6a6a72',who:'刑事',act:'',npc:{kimono:0x2a2a34,haori:0x4a3a2a,hakama:0x22222c,hat:0x3a2e22},nx:0,
 deco:g=>{for(let i=-7;i<=7;i++)cyl(g,'#15161c',i*.5,1.25,1.45,.032,2.5);for(const y of[.08,1.75,2.5])box(g,'#15161c',0,y,1.45,7.4,.08,.08);box(g,'#c9a45c',1.25,1.1,1.5,.2,.28,.06);box(g,'#8a7a50',-1.9,.05,-1.1,1.8,.06,1);box(g,'#4a3a2a',2,.22,-1.5,1.3,.44,.5);cyl(g,'#3a2a1c',-3,.22,.6,.24,.44);box(g,'#1a1216',-2.9,1,-1.9,1,2,.06);box(g,'#9ab8e8',2.9,2,-1.9,.9,.7,.06,true);for(let i=-1;i<=1;i++)box(g,'#22242c',2.9+i*.22,2,-1.86,.05,.7,.03)},use(){}});
for(const d of doors)if(!d.jail)marker(d.door[0],d.door[1],'入れる',2.7);

/* ==== 外の出来事 ==== */
const point=(x,z,name,f,sign)=>{points.push({x,z,name,f});if(sign)marker(x,z,sign,3.2)};
{const g=group(-152.5,0,-9.2);box(g,'#6a4a30',0,.4,0,1.1,.8,.7);for(let i=-3;i<=3;i++)box(g,'#3a2418',i*.14,.82,0,.05,.05,.72);for(const s of[-1,1])cyl(g,'#c8402e',s*.7,1.3,-.2,.07,2.6);box(g,'#c8402e',0,2.6,-.2,1.6,.14,.16);ball(g,'#d9b45a',0,2.3,-.2,.22);cyl(g,'#f4efe2',0,1.7,-.18,.04,1)}
point(-152.5,-8,'鈴を鳴らす',()=>{se('bell');if(S.got.fox){toast('狐火は、もう帰ったようだ',2);return}if(S.fox)return toast('狐火を追いかけよう',2);say('朔',['鈴の音に、狐火が三つ……。','追いかけて、ふれてみよう。'],()=>{S.fox=1;S.foxes.forEach((f,i)=>{f.g.visible=true;f.x=[-147,-168,-160][i];f.z=[-2.6,-3,.8][i]})})},'狐火の鈴');
point(61,-4.4,'鐘をつく',()=>{if(S.cool>0)return;S.cool=1.4;S.swing=1;se('gong');C.shake(.3);S.gong++;V.ring(61,2.3,-6.6,0xffe9a8,6);pop(61,3.4,-6,'ごぉぉん','star');if(S.gong===3)stamp('bell');else if(S.gong<3)toast(`鐘 ${S.gong}／3`,1.4)},'除夜の鐘');
const ringer=group(61,2.3,-7.5);box(ringer,'#6a4a30',1.5,-.2,0,1.5,.2,.2);
point(115.6,1.4,'灯籠を流す',()=>{if(S.cool>0)return;S.cool=1;se('ok');const l=S.floats[S.fn++%S.floats.length];l.g.visible=true;l.g.position.set(119.5+Math.random()*5,.18,-1.6);l.t=0;if(S.fn===3)stamp('lantern');else if(S.fn<3)toast(`灯籠 ${S.fn}／3`,1.4)},'灯籠流し');
point(151,-2,'光る竹を調べる',()=>{if(S.got.bamboo)return toast('竹は静かに揺れている',2);say('朔',['竹の中に、小さな月のかけら。','……そっと、持っていこう。'],()=>stamp('bamboo'))},'光る竹');
const shine=group(151,0,-2.8);cyl(shine,'#d8ff9a',0,1.6,0,.14,3.2,true);for(let y=.6;y<3;y+=.8)cyl(shine,'#6f9a4a',0,y,0,.17,.07);

/* ==== 動くもの ==== */
const foxes=[0,1,2].map(()=>{const g=group(0,1,0);ball(g,'#7fd8ff',0,0,0,.22,true);const t=mesh(g,CN,'#bfeaff',0,.34,0,.15,.42,.15,true);ball(g,'#ffffff',0,0,.12,.1,true);g.visible=false;return{g,t,x:0,z:0}});
const hens=[0,1,2].map(()=>{const g=group(0,0,0);const b=ball(g,'#f4efe2',0,.34,0,.24);b.scale.set(.2,.22,.3);ball(g,'#f4efe2',0,.62,.24,.13);box(g,'#c8402e',0,.77,.23,.04,.1,.12);const k=mesh(g,CN,'#e8a030',0,.6,.4,.05,.12,.05);k.rotation.x=PI/2;for(const s of[-1,1]){box(g,'#1a1210',s*.07,.65,.34,.035,.035,.035);box(g,'#e8a030',s*.08,.08,0,.035,.18,.035)}g.visible=false;return{g,x:0,z:0,d:1}});
const floats=Array.from({length:6},()=>{const g=group(0,0,0);box(g,'#5a3c28',0,0,0,.4,.06,.4);box(g,'#ffc46e',0,.22,0,.3,.34,.3,true);box(g,'#c8402e',0,.42,0,.36,.05,.36);g.visible=false;return{g,t:0}});
/* 唐傘お化け */
const kasa=group(0,0,0);{const u=mesh(kasa,CN,'#8a3a8a',0,1.75,0,.8,.9,.8);cyl(kasa,'#6a2a6a',0,1.28,0,.4,.18);for(let i=0;i<8;i++){const a=i*PI/4;const r=box(kasa,'#3a1a3a',Math.sin(a)*.4,1.74,Math.cos(a)*.4,.025,1.16,.025);r.rotation.set(-Math.cos(a)*.72,0,Math.sin(a)*.72)}
 ball(kasa,'#fff8e0',0,1.62,.52,.22,true);ball(kasa,'#c8402e',0,1.62,.72,.08,true);const t=box(kasa,'#ff6a7a',0,1.14,.52,.2,.52,.05,true);t.rotation.x=-.25;S.tongue=t;cyl(kasa,'#e8c4a0',0,.66,0,.11,1.1);box(kasa,'#6a4a30',0,.1,.05,.36,.08,.5);for(const z of[-.06,.18])box(kasa,'#6a4a30',0,.04,z,.34,.1,.07)}kasa.visible=false;
/* 花火 */
const fw=[];{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(90*3),3));for(let i=0;i<4;i++){const m=new T.PointsMaterial({color:[0xffd76a,0xff7aa8,0x8ad8ff,0xb8ff8a][i],size:.5,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),o=new T.Points(g.clone(),m);o.visible=false;o.frustumCulled=false;sc.add(o);fw.push({o,m,t:9,v:[]})}}
const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),a=g.createRadialGradient(16,16,1,16,16,15);a.addColorStop(0,'#fff');a.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=a;g.fillRect(0,0,32,32);return new T.CanvasTexture(c)})();for(const f of fw){f.m.map=dot;f.m.size=.75}
const lamp=new T.PointLight(0xffb870,0,14,1.4);sc.add(lamp);

Object.assign(S,{foxes,hens,floats});
function reset(){Object.assign(S,{got:{},omi:0,paper:0,disc:0,rice:0,pound:0,gong:0,swing:0,cool:0,fox:0,hen:0,fn:0,fire:0,room:null,ride:0,gh:null,rings:0,gcd:3,tram:{dir:1,wait:10,ring:0}});for(const a of[foxes,hens,floats])for(const q of a)q.g.visible=false;kasa.visible=false;show(null)}
function show(id){for(const d of doors)d.g.visible=d.id===id;const d=doors.find(d=>d.id===id);S.room=d||null;lamp.intensity=d?22:0;if(d)lamp.position.set(d.x,3,61)}

/* 自転車のベル。唐傘は3回で逃げる */
function ring(){se('ring');const b=C.bikePos();pop(b.x,2.4,b.z,'チリンチリン');if(S.gh){S.rings++;S.gh.d+=1.2;if(S.rings>=3){pop(kasa.position.x,2.8,kasa.position.z,'ひゃあ〜','dull');V.burst(kasa.position.x,1.4,kasa.position.z,[0x8a3a8a,0xffffff],26,5,.16);S.gh=null;kasa.visible=false;S.gcd=14;star(1);toast('唐傘を追いはらった！',2)}else toast(`唐傘がひるんだ ${S.rings}／3`,1.2)}}

function chaser(dt,t){const ride=C.ride();if(ride!=='bike'||C.fighting()){S.gh=null;kasa.visible=false;S.ride=0;S.gcd=Math.min(S.gcd,3);return}
 const b=C.bikePos(),v=C.speed(),h=C.heading(),fx=Math.cos(h),fz=-Math.sin(h);S.gcd-=dt;
 if(!S.gh){if(v>2&&S.gcd<=0){S.gh={x:b.x-fx*5,z:cl(b.z-fz*5,-6,6),t:0,d:0};S.rings=0;kasa.visible=true;se('tellp');toast('唐傘お化けだ！ Xのベル3回',3.2)}return}
 const q=S.gh;q.t+=dt;q.d=Math.max(0,q.d-dt*2);const dx=b.x-q.x,dz=b.z-q.z,d=hyp(dx,dz)||1,spd=d>5?9:d>2.6?Math.max(4,v*.94):Math.max(5.6,v*.85);
 q.x+=(dx/d*spd-(q.d>0?dx/d*9:0))*dt;q.z+=(dz/d*spd-(q.d>0?dz/d*9:0))*dt;
 const hop=Math.abs(Math.sin(t*7));kasa.position.set(q.x,hop*.55,q.z);kasa.rotation.set(0,Math.atan2(dx,dz),Math.sin(t*7)*.12);kasa.scale.y=1-(1-hop)*.08;S.tongue.rotation.z=Math.sin(t*11)*.25;
 if(d<1.3){C.slow(.25);q.d=1;pop(b.x,2.4,b.z,'べろーん！','dull');se('hurt');C.shake(.35)}
 if(q.t>30){S.gh=null;kasa.visible=false;S.gcd=12;toast('唐傘は、飽きて帰っていった',2)}}

/* 市電は自分で走り、停留所でチンチンと鳴る */
function tram(dt,px,pz){const m=V.tram.position,q=S.tram;if(C.ride()==='tram'){q.wait=4;return}if(C.fighting())return;
 if(q.wait>0){q.wait-=dt;if(q.wait<=0&&Math.abs(m.x-px)<22)se('tram');return}
 const near=Math.abs(m.x-px)<20,ahead=(px-m.x)*q.dir;
 if(Math.abs(pz+5.5)<1.9&&ahead>0&&ahead<7){if(q.ring<=0){q.ring=1.4;se('tram');pop(m.x,3.6,-5.5,'チンチン！','weak')}q.ring-=dt;return}
 const stops=V.STOPS.map(s=>s[0]),next=q.dir>0?stops.find(s=>s>m.x+.05):[...stops].reverse().find(s=>s<m.x-.05),to=next??(q.dir>0?40:-42),step=dt*4;
 const car=V.car.position;if(Math.abs(car.z+5.5)<1.7&&(car.x-m.x)*q.dir>0&&(car.x-m.x)*q.dir<5.2)return;
 if(next!==undefined&&near&&Math.abs(to-m.x)<7&&q.called!==to){q.called=to;se('tram');pop(m.x,3.6,-5.5,'チンチン','star')}
 if(Math.abs(to-m.x)<=step){m.x=to;q.called=null;if(next!==undefined)q.wait=6;else{q.dir*=-1;q.wait=3}}else m.x+=q.dir*step}

const ease=k=>k*k*(3-2*k);
function millStep(dt,t){const M3=S.mill,h=S.room.h,m=M3.man,X=S.room.x,P=1.7,was=M3.t;M3.t+=dt;
 /* 0〜0.9 振り上げ、0.9〜1.1 つく、1.1〜 杵が上がり始め、返しが入る */
 const u=M3.t,lift=u<.9?ease(u/.9):u<1.1?1-((u-.9)/.2)**2:u<1.4?0:ease((u-1.4)/.3)*.12;
 const a=-.45+2.35*lift;M3.kine.rotation.z=a;
 m.pose({rx:-.9-1.8*lift,lx:-.9-1.8*lift,re:-.45,le:-.45,bx:.55-.7*lift,ax:-.35,ak:.25,cx:.3,ck:.2,sp:.14,y:-.08*(1-lift),hx:.15},1);m.wind(t,0);
 const turn=u>1.12&&u<1.55;
 h.pose({y:-.42,ax:-1.45,cx:-1.45,ak:2.1,ck:2.1,bx:turn?.75:.35,hx:turn?.25:-.05,rx:turn?-1.35:-.75,lx:turn?-1.25:-.75,re:turn?-.3:-1.2,le:turn?-.4:-1.2,sp:.12},turn?.35:.18);h.root.rotation.y=-PI/2;h.wind(t,0);
 if(was<1.1&&u>=1.1){V.burst(X,.9,59.1,0xffffff,16,1.9,.07,3,.4);se('guard');M3.beat++;pop(X,1.9,59.1,'ぺったん！','star')}
 if(was<1.3&&u>=1.3)pop(X+(M3.beat%2?.9:-1.1),2.75,59.1,M3.beat%2?'はいっ':'よいしょ！','star');
 const sq=u>1.08&&u<1.35?1:0;M3.mochi.scale.set(.34+sq*.08,.13-sq*.06,.34+sq*.08);
 /* 杵を上げると餅がのびる */
 const st=u>1.4&&u<1.68?Math.sin((u-1.4)/.28*PI):0;M3.str.visible=st>.02;M3.str.scale.set(.06*(1-st*.5),.02+st*.5,.06*(1-st*.5));M3.str.position.y=.86+st*.25;
 if(M3.t>=P)M3.t-=P;
 M3.steam.forEach((q,i)=>{const k=(t*.45+i/M3.steam.length)%1,r=.1+k*.28;q.position.set(-2.6+Math.sin(i*2.3+t)*.18*k,1.7+k*1.3,-1.35);q.scale.set(r,r,r);q.material.opacity=.34*(1-k)});
 M3.fire.forEach((q,i)=>{const r=.08+Math.abs(Math.sin(t*9+i*2))*.06;q.scale.set(r,r*1.5,r*.6)});
 if(S.gear)S.gear.rotation.z=t*.8}
function update(dt,t,px,pz,playing){
 marks.forEach((m,i)=>{m.s.position.y=m.y+Math.sin(t*2+i)*.08;const n=Math.abs(m.x-px)<22;m.s.visible=m.r.visible=n&&!C.fighting()});shine.visible=!S.got.bamboo||Math.sin(t*2)>0;
 if(YK&&S.room&&S.room.id==='yokan'){YK.pend.rotation.z=Math.sin(t*3.14)*.22;if(S.disc>0){const n=Math.floor(S.disc*1.6);S.disc-=dt;YK.disc.rotation.y+=dt*8;if(Math.floor(S.disc*1.6)!==n)pop(-75.3+Math.random()*.6-.3,1.9,58.8,Math.random()<.5?'♪':'♫','star')}}
 if(S.room&&S.room.id==='mill')millStep(dt,t);else if(S.room){const h=S.room.h;h.pose({rx:-.3,lx:-.3,re:-.7,le:-.7,hy:Math.sin(t*.5)*.25},.1);h.wind(t,0);if(S.gear)S.gear.rotation.z=t*.8}
 S.cool=Math.max(0,S.cool-dt);S.swing=Math.max(0,S.swing-dt*.6);ringer.position.x=61+Math.sin(S.swing*14)*S.swing*.5;
 if(!playing)return;
 tram(dt,px,pz);chaser(dt,t);
 if(S.fox===1)foxes.forEach((f,i)=>{if(!f.g.visible)return;const dx=f.x-px,dz=f.z-pz,d=hyp(dx,dz);if(d<4&&d>0){f.x=cl(f.x+dx/d*2.4*dt,-176,-142);f.z=cl(f.z+dz/d*2.4*dt,-6,3)}f.g.position.set(f.x,1+Math.sin(t*3+i*2)*.25,f.z);f.t.scale.y=.42+Math.sin(t*9+i)*.08;if(d<1.2){f.g.visible=false;se('link',i+2);V.burst(f.x,1.2,f.z,[0x7fd8ff,0xffffff],20,4,.14);if(foxes.every(o=>!o.g.visible)){S.fox=2;stamp('fox')}}});
 if(S.hen===1)hens.forEach((h,i)=>{if(!h.g.visible)return;const dx=h.x-px,dz=h.z-pz,d=hyp(dx,dz);let mx,mz;if(d<3.6){mx=dx/(d||1)*2.8;mz=dz/(d||1)*2.8+Math.sin(t*5+i)}else{mx=Math.sin(t*.8+i*2)*.9;mz=Math.cos(t*1.1+i)*.5}h.x=cl(h.x+mx*dt,-118,-62);h.z=cl(h.z+mz*dt,-.6,3);h.g.position.set(h.x,Math.abs(Math.sin(t*9+i))*(d<3.6?.18:.04),h.z);h.g.rotation.y=Math.atan2(mx,mz);if(d<.95){h.g.visible=false;se('ok');pop(h.x,1.6,h.z,'コケッ！','star');if(hens.every(o=>!o.g.visible)){S.hen=2;stamp('hen')}else toast(`あと${hens.filter(o=>o.g.visible).length}羽`,1.4)}});
 for(const l of floats){if(!l.g.visible)continue;l.t+=dt;l.g.position.z+=dt*(l.g.position.z>-2&&l.g.position.z<4.4?2.2:.9);l.g.position.y=.18+Math.sin(t*2+l.t)*.03;l.g.rotation.y+=dt*.3;if(l.g.position.z>16)l.g.visible=false}
 if(S.fire>0){S.fire-=dt;for(const f of fw){f.t+=dt;if(f.t>1.5){f.t=-Math.random()*.6;const cx=px+(Math.random()-.5)*16,cy=7+Math.random()*3,a=f.o.geometry.attributes.position;f.c=[cx,cy,-12];f.v=Array.from({length:90},()=>{const u=Math.random()*6.28,w=Math.acos(Math.random()*2-1),r=3+Math.random()*.6;return[Math.sin(w)*Math.cos(u)*r,Math.cos(w)*r,Math.sin(w)*Math.sin(u)*r*.5]});a.array.fill(0)}f.o.visible=f.t>0&&!!f.c;if(f.o.visible){const a=f.o.geometry.attributes.position,k=1-Math.exp(-f.t*3.2);f.v.forEach((v,i)=>a.setXYZ(i,f.c[0]+v[0]*k,f.c[1]+v[1]*k-f.t*f.t*.7,f.c[2]+v[2]*k));a.needsUpdate=true;f.m.opacity=Math.max(0,1-f.t/1.5);if(f.t<dt*1.5)se('link',(Math.random()*7)|0)}}}else for(const f of fw)f.o.visible=false}

/* 今できること（町の中） */
function near(px,pz){for(const q of points)if(hyp(px-q.x,pz-q.z)<1.9)return{n:q.name,f:q.f,x:q.x,z:q.z,y:2.2};return null}
/* 建物の中 */
function inside(px,pz){const d=S.room;if(pz<(d.id==='mill'?61.9:61)&&Math.abs(px-d.x-(d.nx||0))<(d.id==='mill'?3:1.9))return{n:d.act,f:()=>d.use(),x:d.x+(d.nx||0),z:60,y:2.4};return null}
reset();
return{reset,show,ring,update,near,inside,get chase(){return S.gh?kasa.position:null},get room(){return S.room},get S(){return S},doors,points,stamp,kit:{T,box,cyl,ball,mesh,CN,room}}};
