/* 星見の洋館：外観と応接間。形はすべてコード生成（参考画像は雰囲気の参照のみ）。extra.js から呼ぶ。 */
window.YOKAN=(()=>{
const tex=(T,w,h,draw,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return t};
const plane=(T,p,map,x,y,z,w,h,glow)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),glow?new T.MeshBasicMaterial({map,transparent:true}):new T.MeshLambertMaterial({map,transparent:true}));m.position.set(x,y,z);p.add(m);return m};
/* アーチ形のステンドグラス */
const glass=(g,w,h)=>{g.save();g.beginPath();g.moveTo(4,h-4);g.lineTo(4,w/2);g.arc(w/2,w/2,w/2-4,Math.PI,0);g.lineTo(w-4,h-4);g.closePath();g.clip();
 const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#fff3c8');sky.addColorStop(1,'#bfe0c0');g.fillStyle=sky;g.fillRect(0,0,w,h);
 const leaf=(x,y,rx,ry,a,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,7);g.fill();g.stroke()};g.strokeStyle='#3a2a18';g.lineWidth=3;
 for(let i=-3;i<=3;i++)leaf(w/2+Math.sin(i*.42)*w*.3,w/2-Math.cos(i*.42)*w*.3,7,18,i*.42,i%2?'#3aa6a0':'#e8b830');
 leaf(w/2,w*.42,11,30,0,'#d8342c');for(const s of[-1,1]){leaf(w/2+s*18,w*.5,8,24,s*.5,'#d8342c');leaf(w/2+s*22,h*.52,7,20,s*.6,'#4f9a58')}
 leaf(w/2,h*.47,13,20,0,'#d8342c');leaf(w/2,h*.87,9,22,0,'#3a8ab8');
 g.beginPath();for(let x=w/6;x<w;x+=w/6){g.moveTo(x,h*.56);g.lineTo(x,h)}for(let y=h*.56;y<h;y+=h*.08){g.moveTo(0,y);g.lineTo(w,y)}g.moveTo(w/2,w*.55);g.lineTo(w/2,h*.56);g.lineWidth=2;g.stroke();
 g.strokeStyle='#e8c040';g.lineWidth=5;g.strokeRect(12,h*.34,w-24,h*.63);g.restore();
 g.strokeStyle='#2a160c';g.lineWidth=12;g.beginPath();g.moveTo(6,h-6);g.lineTo(6,w/2);g.arc(w/2,w/2,w/2-6,Math.PI,0);g.lineTo(w-6,h-6);g.closePath();g.stroke();g.beginPath();g.moveTo(0,h*.53);g.lineTo(w,h*.53);g.stroke()};

function inside(g,K){const{T,box,cyl,ball,mesh,CN,PI}=K,W='#4a2617',W2='#5e3220',GOLD='#c9a45c',RED='#8e1622',RED2='#a8202c';
 const P=(map,x,y,z,w,h,glow)=>plane(T,g,map,x,y,z,w,h,glow);
 /* 寄木の床と絨毯 */
 const parquet=tex(T,128,128,(c,w,h)=>{c.fillStyle='#4a2a16';c.fillRect(0,0,w,h);for(let y=-32;y<160;y+=16)for(let x=0;x<128;x+=32){c.save();c.translate(x+16,y);c.rotate((x/32)%2?-.785:.785);c.fillStyle=['#5c371e','#4a2a16','#684024'][(x+y+96)/16%3|0];c.fillRect(-22,-5,44,10);c.restore()}},5,8);
 P(parquet,0,.012,4.2,7.6,12.4).rotation.x=-PI/2;
 const rug=tex(T,256,192,(c,w,h)=>{c.fillStyle='#6e1a22';c.fillRect(0,0,w,h);c.strokeStyle='#d8b878';for(const[i,l]of[[6,6],[18,2],[30,4]]){c.lineWidth=l;c.strokeRect(i,i,w-i*2,h-i*2)}c.fillStyle='#233058';c.beginPath();c.ellipse(w/2,h/2,70,48,0,0,7);c.fill();for(let i=0;i<12;i++){c.fillStyle=i%2?'#d8b878':'#b84a3a';c.beginPath();c.ellipse(w/2+Math.cos(i*.524)*52,h/2+Math.sin(i*.524)*34,9,5,i*.524,0,7);c.fill()}});
 P(rug,-.5,.022,1.2,4.4,3.2).rotation.x=-PI/2;
 /* 腰高の木パネル壁と白い漆喰、梁 */
 const panel=(w,x,z,ry)=>{const o=new T.Group();o.position.set(x,0,z);o.rotation.y=ry;g.add(o);box(o,W,0,1.25,0,w,2.5,.05);box(o,'#e6dcc6',0,3.05,0,w,1.1,.05);box(o,GOLD,0,2.52,.04,w,.04,.03);box(o,'#351a0e',0,.08,.04,w,.16,.05);
  const n=Math.round(w/.75),s=w/n;for(let i=0;i<n;i++){const px=-w/2+s*(i+.5);box(o,W2,px,1.72,.04,s-.16,1.2,.02);box(o,W,px,1.72,.055,s-.28,1.06,.015);box(o,W2,px,.62,.04,s-.16,.7,.02)}return o};
 panel(7.5,0,-1.87,0);for(const s of[-1,1])panel(5.8,s*3.7,1,-s*PI/2);
 box(g,W,0,3.55,-1.75,7.6,.28,.3);for(let x=-3.2;x<=3.2;x+=.4)box(g,W2,x,3.38,-1.72,.14,.1,.16);
 /* 吹き抜けの上壁：漆喰と化粧梁、高窓 */
 box(g,'#b9ad94',0,4.6,-1.9,7.6,1.85,.05);for(let x=-3.75;x<=3.8;x+=1.25)box(g,W,x,4.6,-1.85,.13,1.85,.05);box(g,W,0,5.6,-1.8,7.6,.24,.25);{const hg=tex(T,128,320,glass);for(const x of[-.5,.4,2.9])P(hg,x,4.4,-1.82,.6,1.3,true)}
 /* ステンドグラス2枚とレースのカーテン */
 const sg=tex(T,128,320,glass);for(const x of[-.55,.45]){box(g,W,x,1.93,-1.82,.94,2.38,.04);P(sg,x,2.0,-1.79,.82,2.1,true)}
 const lace=tex(T,64,256,(c,w,h)=>{c.fillStyle='rgba(240,232,212,.86)';c.fillRect(0,0,w,h);for(let x=6;x<w;x+=12){c.fillStyle='rgba(150,135,110,.35)';c.fillRect(x,0,4,h)}for(let y=8;y<h;y+=16)for(let x=8;x<w;x+=16){c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(x,y,3,0,7);c.fill()}});
 for(const[x,s]of[[-1.17,-1],[1.07,1]]){P(lace,x,2.05,-1.68,.34,2.4);box(g,GOLD,x-s*.02,1.3,-1.66,.38,.07,.03)}cyl(g,'#3a2418',-.05,3.27,-1.66,.03,2.7).rotation.z=PI/2;
 /* 本棚 */
 box(g,W,-3.05,1.3,-1.66,1.2,2.6,.3);box(g,GOLD,-3.05,2.62,-1.5,1.24,.05,.04);
 const BC=['#7a1c20','#1e3a4a','#4a5a2a','#8a6a2a','#3a2038','#5a3018'];for(let r=0;r<4;r++){box(g,'#2a140a',-3.05,.62+r*.52,-1.5,1.06,.46,.02);for(let i=0;i<11;i++){const h=.3+((i*7+r*3)%4)*.035;box(g,BC[(i+r*2)%6],-3.52+i*.094,.41+r*.52+h/2,-1.47,.075,h,.04)}}
 /* 大きな柱時計 */
 box(g,'#3a1c10',-2.05,1,-1.65,.44,2,.3);box(g,W2,-2.05,2.2,-1.65,.56,.52,.34);const face=cyl(g,'#f4ecd4',-2.05,2.22,-1.46,.18,.03);face.rotation.x=PI/2;box(g,'#1a1008',-2.05,2.27,-1.44,.02,.12,.01);box(g,'#1a1008',-2.01,2.22,-1.44,.09,.02,.01);
 for(const s of[-1,1])ball(g,GOLD,-2.05+s*.22,2.54,-1.6,.055);box(g,'#1a0e08',-2.05,1.1,-1.49,.22,.9,.02);const pend=new T.Group();pend.position.set(-2.05,1.5,-1.47);g.add(pend);box(pend,GOLD,0,-.3,0,.02,.6,.01);const bob=cyl(pend,GOLD,0,-.62,0,.09,.02);bob.rotation.x=PI/2;
 /* 赤い長椅子（ボタン締め） */
 box(g,RED,-.05,.42,-1.3,1.9,.26,.6);box(g,RED,-.05,.95,-1.55,1.9,.8,.18);for(let r=0;r<2;r++)for(let i=0;i<7;i++)ball(g,'#5a0a12',-.8+i*.25+(r?.12:0),.82+r*.28,-1.455,.028);
 box(g,W,-.05,1.38,-1.55,1.98,.07,.2);for(const s of[-1,1]){box(g,RED2,-.05+s*1.02,.66,-1.3,.18,.34,.62);box(g,W,-.05+s*1.02,.85,-1.3,.22,.07,.66);for(const z of[-1.05,-1.55])box(g,W,-.05+s*.9,.15,z,.09,.3,.09)}
 /* ひじかけ椅子と低い卓 */
 const arm=(x,z,ry)=>{const o=new T.Group();o.position.set(x,0,z);o.rotation.y=ry;g.add(o);box(o,RED,0,.44,0,.78,.24,.7);box(o,RED,0,.96,-.3,.74,.86,.16);box(o,W,0,1.42,-.3,.8,.08,.2);ball(o,GOLD,0,1.5,-.3,.05);for(const s of[-1,1]){box(o,RED2,s*.42,.66,0,.14,.24,.68);box(o,W,s*.42,.8,.02,.18,.06,.72);for(const q of[-.28,.28])box(o,W,s*.34,.16,q,.08,.32,.08)}for(let i=-1;i<=1;i++)for(let r=0;r<2;r++)ball(o,'#5a0a12',i*.18,.82+r*.26,-.21,.028)};
 arm(-1.9,-.6,.9);arm(1.55,-.75,-.8);
 box(g,W,-.2,.52,-.62,1,.07,.56);for(const x of[-.62,.22])for(const z of[-.84,-.4])box(g,W,x,.25,z,.07,.5,.07);box(g,'#f6f0e0',-.2,.562,-.62,.56,.008,.32);cyl(g,'#e8ecf0',-.05,.62,-.6,.075,.11);cyl(g,'#c8a060',-.4,.6,-.66,.1,.06);
 /* ランプと鉢植え */
 const lampstand=(x,z)=>{cyl(g,GOLD,x,.04,z,.2,.08);cyl(g,GOLD,x,.9,z,.025,1.7);mesh(g,CN,'#ffd9a0',x,1.93,z,.32,.38,.32,true);cyl(g,GOLD,x,1.74,z,.33,.03,true)};
 const fern=(x,z)=>{cyl(g,W,x,.42,z,.05,.84);cyl(g,W,x,.86,z,.2,.05);cyl(g,'#d8dce0',x,1,z,.14,.22);for(let i=0;i<11;i++){const a=i*.571,l=mesh(g,CN,i%2?'#3f7a3a':'#569a48',x+Math.cos(a)*.19,1.22+(i%3)*.05,z+Math.sin(a)*.19,.05,.5,.05);l.rotation.set(Math.sin(a)*1.05,0,-Math.cos(a)*1.05)}};
 lampstand(-3.35,-.55);fern(-1.38,-1.4);fern(1.3,-1.45);
 /* 蓄音機 */
 box(g,W,1.72,.36,-1.45,.5,.72,.44);box(g,'#3a1c10',1.72,.83,-1.45,.44,.22,.4);const disc=new T.Group();disc.position.set(1.72,.96,-1.45);g.add(disc);cyl(disc,'#101014',0,0,0,.17,.02);cyl(disc,'#c8402e',0,.015,0,.055,.01);box(disc,'#3a3a44',.1,.012,0,.07,.004,.012);
 const horn=new T.Mesh(new T.ConeGeometry(.34,.56,16,1,true),new T.MeshLambertMaterial({color:0xd9b45a,side:T.DoubleSide}));horn.position.set(1.72,1.38,-1.42);horn.rotation.x=-PI*.62;g.add(horn);cyl(g,GOLD,1.72,1.1,-1.58,.035,.3);
 /* 大階段（右）：手すりと赤い踏み敷き */
 for(let i=0;i<9;i++){const h=.22*(i+1),z=.35-i*.25;box(g,W,3.02,h/2,z,1.24,h,.26);box(g,'#7a1424',3.02,h+.008,z,.74,.016,.25);box(g,'#7a1424',3.02,h-.11,z+.132,.74,.2,.006);for(const s of[-1,1])box(g,GOLD,3.02+s*.33,h+.018,z,.03,.01,.25);
  cyl(g,W2,2.44,h+.36,z,.026,.72)}
 const rail=box(g,W,2.44,1.86,-.65,.1,.09,2.9);rail.rotation.x=Math.atan2(.22,.25);box(g,W,2.44,.55,.52,.16,1.1,.16);ball(g,W2,2.44,1.18,.52,.11);box(g,W,2.44,2.48,-1.74,.16,1,.16);ball(g,W2,2.44,3.05,-1.74,.1);
 /* 額縁とシャンデリア、壁の灯 */
 const art=tex(T,64,48,(c,w,h)=>{c.fillStyle='#e8dcc0';c.fillRect(0,0,w,h);c.fillStyle='#8aa0a8';c.beginPath();c.moveTo(0,34);c.lineTo(22,14);c.lineTo(40,30);c.lineTo(50,22);c.lineTo(64,36);c.fill();c.fillStyle='#4a5a40';c.fillRect(0,34,w,14)});
 for(const[x,y]of[[1.72,2.25],[-3.05,3.05]]){box(g,GOLD,x,y,-1.8,.74,.58,.04);P(art,x,y,-1.775,.62,.46)}
 const ch=new T.Group();ch.position.set(-.9,3.05,-.7);g.add(ch);cyl(ch,GOLD,0,.4,0,.015,.7);ball(ch,GOLD,0,.06,0,.1);ball(ch,'#fff0c0',0,-.08,0,.13,true);for(let i=0;i<6;i++){const a=i*PI/3,x=Math.cos(a)*.46,z=Math.sin(a)*.46,b=box(ch,GOLD,x/2,.04,z/2,.46,.025,.025);b.rotation.y=-a;mesh(ch,CN,'#ffe4b0',x,.1,z,.1,.17,.1,true)}
 for(const x of[-1.5,1.4]){box(g,GOLD,x,2.35,-1.76,.07,.24,.08);mesh(g,CN,'#ffd9a0',x,2.55,-1.7,.1,.17,.1,true)}
 return{pend,disc}}

/* 外観：赤レンガに石の縁取り、三連アーチの玄関、鉄の手すりのバルコニー、右に張り出した塔屋、蔦 */
function outside(g,K){const{T,box,cyl,ball,mesh,CN,PI}=K,STONE='#b8b2a4',STONE2='#d2ccbc',IRON='#1e1e24',SLATE='#56606e',GREEN='#3f5a4a';
 const brick=tex(T,128,128,(c,w,h)=>{c.fillStyle='#b9a596';c.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let i=-1;i<8;i++){c.fillStyle=['#9a3e30','#8a3428','#a64a38','#7e3026'][(r*3+i*5+16)%4];c.fillRect(i*18+(r%2)*9+1,r*8+1,16,6)}},1,1);
 const wall=(x,y,z,w,h,d,ry=0)=>{const m=brick.clone();m.needsUpdate=true;m.repeat.set(w/2,h/2);const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({map:m}));o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o};
 const glassMap=tex(T,128,320,glass);
 /* 石で縁取ったアーチ窓（上げ下げ窓の暖かい灯り） */
 const pane=tex(T,64,128,(c,w,h)=>{const a=c.createLinearGradient(0,0,0,h);a.addColorStop(0,'#5a6a74');a.addColorStop(1,'#ffca78');c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle='#f4ead0';for(const s of[[0,0,9,h],[w-9,0,9,h]])c.globalAlpha=.75,c.fillRect(...s);c.globalAlpha=1;c.strokeStyle=GREEN;c.lineWidth=5;c.strokeRect(2,2,w-4,h-4);c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.moveTo(0,h*.42);c.lineTo(w,h*.42);c.stroke()});
 const arch=(x,y,z,r,ry,c,th=.07)=>{const m=mesh(g,new T.TorusGeometry(r,th,8,20,PI),c,x,y,z);m.rotation.y=ry;return m};
 const win=(x,y,z,w,h,ry=0,map=pane)=>{const o=new T.Group();o.position.set(x,y,z);o.rotation.y=ry;g.add(o);plane(T,o,map,0,0,.02,w,h,true);const half=new T.Mesh(new T.CircleGeometry(w/2,20,0,PI),new T.MeshBasicMaterial({color:0xe8c888}));half.position.set(0,h/2,.015);o.add(half);
  const t=mesh(o,new T.TorusGeometry(w/2+.04,.06,8,20,PI),STONE2,0,h/2,.04);box(o,STONE2,0,h/2+w/2+.08,.05,.13,.17,.08);box(o,STONE2,0,-h/2-.05,.07,w+.22,.1,.16);for(const s of[-1,1])box(o,STONE2,s*(w/2+.04),0,.03,.08,h,.06);box(o,GREEN,0,h/2,.04,w,.05,.03)};
 box(g,'#8a847a',0,.25,0,8.8,.5,3.8);
 /* 本体 */
 wall(-.7,2.75,-.2,6.8,4.5,3);for(const y of[.55,2.75,5])box(g,STONE,-.7,y,-.2,6.96,.18,3.16);for(let x=-3.95;x<=2.6;x+=.34)box(g,STONE2,x,4.87,1.38,.14,.12,.14);
 for(const x of[-4.05])for(let y=.75;y<5;y+=.36)box(g,STONE2,x,y,1.31,(y*10|0)%2?.34:.24,.2,.08);
 for(const x of[-3.25,-2.25])win(x,1.5,1.32,.6,1.1);for(const x of[-3.25,-2.25,-.9,.35,1.6])win(x,3.7,1.32,.6,1.1,0,x===-.9||x===1.6?pane:glassMap);
 /* 三連アーチの玄関 */
 box(g,'#2a1a16',.15,1.55,1.32,3.5,2,.04);box(g,'#5a3420',.15,1.4,1.35,.9,1.7,.04);for(const s of[-1,1]){box(g,'#ffcf87',.15+s*.2,1.75,1.38,.22,.6,.02);ball(g,'#d9b45a',.15+s*.06,1.25,1.4,.035)}
 for(const x of[-1.65,-.45,.75,1.95]){cyl(g,STONE2,x,1.15,2.35,.12,1.5);box(g,STONE,x,.43,2.35,.34,.16,.34);box(g,STONE,x,1.95,2.35,.34,.12,.34)}
 for(const x of[-1.05,.15,1.35]){arch(x,2,2.35,.55,0,STONE2,.1);box(g,STONE,x,2.57,2.38,.16,.2,.2)}
 box(g,STONE,.15,2.74,1.9,3.9,.2,1.15);
 /* バルコニーと鉄の手すり */
 for(let x=-1.7;x<=2.02;x+=.19){box(g,IRON,x,3.1,2.42,.03,.52,.03);const s=mesh(g,new T.TorusGeometry(.06,.012,6,12),IRON,x+.095,3.05,2.42)}box(g,IRON,.15,3.37,2.42,3.8,.05,.06);
 /* 石段と親柱、門灯 */
 for(let i=0;i<4;i++)box(g,i%2?STONE:STONE2,.15,.42-i*.11,2.55+i*.24,2.2+i*.12,.11,.26);
 for(const s of[-1,1]){box(g,STONE,.15+s*1.42,.55,2.95,.4,1.1,.4);box(g,STONE2,.15+s*1.42,1.14,2.95,.5,.1,.5);cyl(g,IRON,.15+s*1.42,1.5,2.95,.035,.65);box(g,'#ffd98a',.15+s*1.42,1.95,2.95,.22,.3,.22,true);mesh(g,CN,IRON,.15+s*1.42,2.2,2.95,.22,.22,.22);
  for(let i=1;i<=7;i++){const x=.15+s*(1.62+i*.3);cyl(g,STONE2,x,.52,2.9,.06,.55);}box(g,STONE,.15+s*2.75,.84,2.9,2.3,.1,.18)}
 /* 右の塔屋（八角） */
 const oct=(y,r,h,mat)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,h,8),mat);o.position.set(3.35,y,.6);o.rotation.y=PI/8;g.add(o);return o};
 const bm=brick.clone();bm.needsUpdate=true;bm.repeat.set(5,3);oct(3.1,1.35,5.2,new T.MeshLambertMaterial({map:bm}));const sm=new T.MeshLambertMaterial({color:STONE});for(const y of[.6,2.75,5,5.75])oct(y,1.43,.17,sm);
 for(const[a,dx]of[[0,0],[-PI/4,-1],[PI/4,1]]){const x=3.35+Math.sin(a)*1.27,z=.6+Math.cos(a)*1.27;win(x,1.5,z,.55,1.1,a);win(x,3.7,z,.55,1.1,a,glassMap)}
 const cap=new T.Mesh(new T.ConeGeometry(1.7,1.7,8),new T.MeshLambertMaterial({color:SLATE}));cap.position.set(3.35,6.65,.6);cap.rotation.y=PI/8;g.add(cap);box(g,'#3a4450',3.35,7.55,.6,.5,.1,.5);cyl(g,'#c9a45c',3.35,8,.6,.025,.8);ball(g,'#c9a45c',3.35,8.45,.6,.08);
 /* 屋根（スレート）と屋根窓・煙突 */
 const roof=new T.Mesh(new T.CylinderGeometry(.68,1,1,4),new T.MeshLambertMaterial({color:SLATE}));roof.rotation.y=PI/4;const rg=new T.Group();rg.position.set(-.8,5.75,-.2);rg.scale.set(5,1.35,2.35);rg.add(roof);g.add(rg);box(g,'#3a4450',-.8,6.46,-.2,4.9,.1,2.3);
 for(const x of[-2.5,0]){box(g,STONE,x,5.65,1.15,.8,.75,.5);win(x,5.58,1.42,.4,.45);mesh(g,CN,SLATE,x,6.25,1.15,.6,.5,.45)}
 for(const x of[-3.2,1.3]){wall(x,6.7,-.5,.4,1.1,.4);box(g,STONE,x,7.3,-.5,.52,.14,.52)}
 /* 蔦と落ち葉 */
 const ivy=['#5a7a34','#6f8a38','#8a8a30','#a8742a'];for(let i=0;i<260;i++){const h=.55+((i*37)%100)/100*3.2*(1-((i*13)%7)/14),a=-.2+((i*53)%100)/100*1.5,r=1.39;const l=box(g,ivy[i%4],3.35+Math.sin(a)*r,h,.6+Math.cos(a)*r,.13,.11,.03);l.rotation.set(0,a,(i%5)*.4);if(h>.9&&h<2.1&&Math.abs(a)<.25)l.visible=false;if(h>3.1&&h<4.4&&Math.abs(a)<.25)l.visible=false}
 for(let i=0;i<60;i++){const l=box(g,['#c8782a','#d8a030','#a8521e'][i%3],-3.8+((i*61)%77)/10,.03,3+((i*29)%23)/14,.14,.012,.1);l.rotation.y=i}}
return{inside,outside}})();
/* Blender製メッシュ（window.XXX={cols,p,c,s}）を頂点カラー付きの1メッシュにする */
window.bakedMesh=(T,d,mat)=>{const s=d.s||500,P=new Float32Array(d.p.length),C=new Float32Array(d.p.length),cs=d.cols.map(h=>new T.Color('#'+h)),K='0123456789';
 for(let i=0;i<d.p.length;i++)P[i]=d.p[i]/s;for(let t=0;t<d.c.length;t++){const c=cs[d.cols.length<=10?K.indexOf(d.c[t]):d.c.charCodeAt(t)-65];for(let v=0;v<3;v++){const o=t*9+v*3;C[o]=c.r;C[o+1]=c.g;C[o+2]=c.b}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();return new T.Mesh(g,mat||new T.MeshLambertMaterial({vertexColors:true}))};
