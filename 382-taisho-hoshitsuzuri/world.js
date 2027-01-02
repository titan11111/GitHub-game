/* 見た目だけを担当。判定は game.js */
const W3=(()=>{
const T=THREE,PI=Math.PI,host=document.getElementById('view');
let seed=7;const R=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)};
const re=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});re.shadowMap.enabled=true;re.shadowMap.type=T.PCFSoftShadowMap;re.toneMapping=T.ACESFilmicToneMapping;re.toneMappingExposure=1.3;host.prepend(re.domElement);
const sc=new T.Scene();sc.fog=new T.Fog(0x42305c,28,105);sc.background=new T.Color(0x0c1230);
const cam=new T.PerspectiveCamera(42,1,.1,220);
let pr=Math.min(devicePixelRatio||1,2);
function size(){const w=host.clientWidth||1,h=host.clientHeight||1;re.setPixelRatio(pr);re.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1?56:w/h<1.4?48:40;cam.updateProjectionMatrix()}
const viewObs=new ResizeObserver(size);viewObs.observe(host);size();
// ---- 光
const hemi=new T.HemisphereLight(0xc0a8e8,0x6a4438,1.5);sc.add(hemi);
const moon=new T.DirectionalLight(0xffc09a,2.2);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:50});moon.shadow.bias=-.002;sc.add(moon,moon.target);
/* 明るさ：背景が見えるように、露出・環境光・霧をまとめて切り替える */
const light=k=>{re.toneMappingExposure=[1.3,1.65,2.0][k];hemi.intensity=[1.5,2.5,3.2][k];sc.fog.near=[28,46,60][k];sc.fog.far=[105,150,180][k];sc.fog.color.set([0x42305c,0x5c4a7a,0x6c5a88][k])};
// ---- 材質
const gm=new T.DataTexture(new Uint8Array([110,185,255]),3,1,T.RedFormat);gm.minFilter=gm.magFilter=T.NearestFilter;gm.needsUpdate=true;
const cache={};const toon=c=>cache[c]||(cache[c]=new T.MeshToonMaterial({color:c,gradientMap:gm}));
const outM=new T.MeshBasicMaterial({color:0x0a0c1c,side:T.BackSide});outM.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*.022;')};
const glow=(c,o=1)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide});
const M=(g,c,x=0,y=0,z=0,ol=true)=>{const m=new T.Mesh(g,typeof c==='number'?toon(c):c);m.position.set(x,y,z);m.castShadow=true;if(ol){const o=new T.Mesh(g,outM);m.add(o)}return m};
const Cy=(a,b,h,s=10)=>new T.CylinderGeometry(a,b,h,s),Bx=(x,y,z)=>new T.BoxGeometry(x,y,z),Sp=(r,a=14,b=10)=>new T.SphereGeometry(r,a,b);
// ---- 画像テクスチャ（すべてコードで生成。素材ファイルは持たない）
const tex=(w,h,f,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,re.capabilities.getMaxAnisotropy());return t};
const speck=(g,W,H,n,a,s=2)=>{for(let i=0;i<n;i++){const v=R(1)<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${R(a)})`;g.fillRect(R(W),R(H),R(1,s),R(1,s))}};
const blot=(g,W,H,n,c,r)=>{for(let i=0;i<n;i++){const x=R(W),y=R(H),q=R(r*.4,r),gr=g.createRadialGradient(x,y,0,x,y,q);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-q,y-q,q*2,q*2)}};
// 高さ画像→法線
const normalFrom=(t,k)=>{const s=t.image,W=s.width,H=s.height,d=s.getContext('2d').getImageData(0,0,W,H).data;return tex(W,H,g=>{const o=g.createImageData(W,H),h=(x,y)=>d[(((y+H)%H)*W+(x+W)%W)*4]/255;for(let y=0;y<H;y++)for(let x=0;x<W;x++){let nx=(h(x-1,y)-h(x+1,y))*k,ny=(h(x,y+1)-h(x,y-1))*k,l=Math.hypot(nx,ny,1),i=(y*W+x)*4;o.data[i]=(nx/l*.5+.5)*255;o.data[i+1]=(ny/l*.5+.5)*255;o.data[i+2]=(1/l*.5+.5)*255;o.data[i+3]=255}g.putImageData(o,0,0)},false)};
// 灰色ベースの質感（色は頂点色で付ける）
const TX={
 plaster:tex(512,512,(g,W,H)=>{g.fillStyle='#e4e4e4';g.fillRect(0,0,W,H);blot(g,W,H,70,'rgba(60,50,40,.13)',70);blot(g,W,H,40,'rgba(255,255,255,.2)',60);speck(g,W,H,9000,.16);for(let i=0;i<26;i++){g.fillStyle=`rgba(40,30,25,${R(.05,.16)})`;g.fillRect(R(W),R(H),R(1,4),R(30,160))}}),
 wood:tex(512,512,(g,W,H)=>{for(let i=0;i<10;i++){const x=i*51.2,v=R(165,225)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,0,51.2,H);for(let j=0;j<26;j++){g.strokeStyle=`rgba(30,20,10,${R(.06,.28)})`;g.lineWidth=R(.6,2.2);g.beginPath();let px=x+R(3,48);g.moveTo(px,0);for(let y=40;y<=H+40;y+=40){px+=R(-3,3);g.lineTo(px,y)}g.stroke()}if(R(1)<.6){g.fillStyle='rgba(30,18,8,.45)';g.beginPath();g.ellipse(x+R(10,40),R(H),R(3,7),R(8,16),0,0,7);g.fill()}g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x,0,2.5,H)}speck(g,W,H,5000,.14)}),
 brick:tex(512,512,(g,W,H)=>{g.fillStyle='#b9b4ac';g.fillRect(0,0,W,H);for(let y=0;y<16;y++)for(let x=-1;x<9;x++){const v=R(150,235)|0;g.fillStyle=`rgb(${v},${v-R(4,14)|0},${v-R(6,18)|0})`;g.fillRect(x*64+(y%2)*32+2,y*32+2,60,27);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x*64+(y%2)*32+2,y*32+2,60,2)}blot(g,W,H,50,'rgba(20,10,10,.16)',60);speck(g,W,H,8000,.2)}),
 stone:tex(512,512,(g,W,H)=>{g.fillStyle='#777';g.fillRect(0,0,W,H);for(let y=0,r=0;y<H;r++){const h=64;for(let x=-(r%2)*50;x<W;){const w=R(80,140),v=R(155,230)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.roundRect(x+3,y+3,w-6,h-6,12);g.fill();x+=w}y+=h}blot(g,W,H,60,'rgba(30,45,30,.22)',50);speck(g,W,H,12000,.3,3)}),
 tile:tex(256,256,(g,W,H)=>{g.fillStyle='#bbb';g.fillRect(0,0,W,H);blot(g,W,H,30,'rgba(0,0,0,.28)',50);blot(g,W,H,24,'rgba(255,255,255,.3)',34);speck(g,W,H,3000,.22);for(let y=0;y<H;y+=64){g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,y,W,6);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,y+6,W,3)}})};
const std=(o)=>new T.MeshStandardMaterial({vertexColors:true,...o});
TX.moss=tex(512,512,(g,W,H)=>{g.fillStyle='#2b3a2c';g.fillRect(0,0,W,H);blot(g,W,H,90,'rgba(70,58,44,.55)',60);blot(g,W,H,110,'rgba(62,104,62,.55)',44);for(let i=0;i<9000;i++){g.strokeStyle=['#47704a','#5b8a55','#2f5138','#73905a'][i%4];g.lineWidth=R(1,2);const x=R(W),y=R(H);g.beginPath();g.moveTo(x,y);g.lineTo(x+R(-4,4),y-R(3,10));g.stroke()}for(let i=0;i<260;i++){const v=R(90,150)|0;g.fillStyle=`rgb(${v},${v},${v+8})`;g.beginPath();g.ellipse(R(W),R(H),R(2,6),R(2,4),R(6),0,7);g.fill()}});
const MAT={
 plaster:std({map:TX.plaster,bumpMap:TX.plaster,bumpScale:.6,roughness:.95}),
 wood:std({map:TX.wood,bumpMap:TX.wood,bumpScale:1.2,roughness:.78}),
 brick:std({map:TX.brick,bumpMap:TX.brick,bumpScale:2,roughness:.9}),
 stone:std({map:TX.stone,bumpMap:TX.stone,bumpScale:2.5,roughness:.82}),
 tile:std({map:TX.tile,roughness:.42,metalness:.28}),
 metal:std({roughness:.35,metalness:.65}),
 plain:std({roughness:.85}),moss:std({map:TX.moss,bumpMap:TX.moss,bumpScale:1.5,roughness:.96})};
// ---- 背景を材質ごとにまとめる（UVは実寸から作る）
function batch(tile){const P=[],N=[],C=[],U=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color();return{
 add(g,col,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){g=g.index?g.toNonIndexed():g.clone();m.compose(new T.Vector3(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),new T.Vector3(sx,sy,sz));g.applyMatrix4(m);c.set(col);const p=g.attributes.position.array,n=g.attributes.normal.array,s=tile||1;for(let i=0;i<p.length;i+=9){const ax=Math.abs(n[i]+n[i+3]+n[i+6]),ay=Math.abs(n[i+1]+n[i+4]+n[i+7]),az=Math.abs(n[i+2]+n[i+5]+n[i+8]);for(let k=i;k<i+9;k+=3){P.push(p[k],p[k+1],p[k+2]);N.push(n[k],n[k+1],n[k+2]);C.push(c.r,c.g,c.b);if(ay>=ax&&ay>=az)U.push(p[k]/s,p[k+2]/s);else if(ax>=az)U.push(p[k+2]/s,p[k+1]/s);else U.push(p[k]/s,p[k+1]/s)}}},
 mesh(mat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return new T.Mesh(g,mat)}}}
const BT={plaster:batch(3),wood:batch(1.6),brick:batch(1.7),stone:batch(1.6),tile:batch(1),metal:batch(1),plain:batch(1),moss:batch(4)},L=batch();const box=new T.BoxGeometry(1,1,1);
const b=(c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,k='wood')=>BT[k].add(box,c,x,y,z,rx,ry,rz,sx,sy,sz),l=(c,x,y,z,sx,sy,sz)=>L.add(box,c,x,y,z,0,0,0,sx,sy,sz);
const bk=k=>(c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>b(c,x,y,z,sx,sy,sz,rx,ry,rz,k);
const pl=bk('plaster'),wd=bk('wood'),br=bk('brick'),st=bk('stone'),tl=bk('tile'),mt=bk('metal'),pn=bk('plain');
const cylG=new T.CylinderGeometry(1,1,1,7),cyl=(k,c,x,y,z,r,h,rx=0,ry=0,rz=0)=>BT[k].add(cylG,c,x,y,z,rx,ry,rz,r,h,r);
const gtx=tex(128,128,g=>{const a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#fff');a.addColorStop(.25,'rgba(255,255,255,.45)');a.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=a;g.fillRect(0,0,128,128)});gtx.wrapS=gtx.wrapT=T.ClampToEdgeWrapping;
const spr=(c,s,o=1)=>{const m=new T.Sprite(new T.SpriteMaterial({map:gtx,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.scale.setScalar(s);return m};
// 障子・格子窓（明かりは lightM と同じ色で明滅）
const lightM=new T.MeshBasicMaterial({vertexColors:true});
const winTex=kind=>tex(256,256,(g,W,H)=>{const a=g.createRadialGradient(W*R(.3,.7),H*.62,10,W/2,H/2,190);a.addColorStop(0,'#ffe2a6');a.addColorStop(.55,'#eea356');a.addColorStop(1,'#8a4a24');g.fillStyle=a;g.fillRect(0,0,W,H);
 if(kind===1){g.fillStyle='rgba(60,25,15,.55)';g.beginPath();g.ellipse(W*.66,H*.52,20,24,0,0,7);g.fill();g.fillRect(W*.66-30,H*.6,60,H*.4)}if(kind===2){g.fillStyle='rgba(120,30,30,.6)';for(const x of[0,W-46]){g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+(x?-10:56),H*.5,x+(x?20:26),H);g.lineTo(x?W:0,H);g.lineTo(x?W:0,0);g.fill()}}
 speck(g,W,H,1500,.12);g.fillStyle='#2a1a12';const nx=kind===0?9:4,ny=kind===0?3:4;for(let i=0;i<=nx;i++)g.fillRect(i*(W-9)/nx,0,kind===0?9:6,H);for(let i=0;i<=ny;i++)g.fillRect(0,i*(H-9)/ny,W,kind===0?5:7)});
const stained=tex(256,256,(g,W,H)=>{const a=g.createLinearGradient(0,0,0,H);a.addColorStop(0,'#fff0c8');a.addColorStop(1,'#e2a75c');g.fillStyle=a;g.fillRect(0,0,W,H);const q=(c,pts)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()};q('#b8432f',[[128,22],[154,52],[128,82],[102,52]]);for(let i=0;i<5;i++){const x=28+i*50;q(['#3f7d6a','#c9a45c','#4a6d9a'][i%3],[[x,256],[x-20,210],[x,176],[x+20,210]]);g.fillStyle='#a83a4a';g.beginPath();g.arc(x,188,9,0,7);g.fill()}g.strokeStyle='#3a2416';g.lineWidth=5;for(let x=0;x<=256;x+=42){g.beginPath();g.moveTo(x,0);g.lineTo(x,256);g.stroke()}for(const y of[0,104,170,252]){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke()}for(let i=0;i<5;i++){g.beginPath();g.moveTo(i*64,256);g.lineTo(i*64+32,170);g.lineTo(i*64+64,256);g.stroke()}});
const winMs=[0,1,2].map(k=>{const m=new T.MeshBasicMaterial({map:winTex(k)});m.color=lightM.color;return m});
const stM=new T.MeshBasicMaterial({map:stained});stM.color=lightM.color;
const streakT=tex(64,256,(g,W,H)=>{for(let y=0;y<H;y+=3){const u=y/H,a=Math.pow(1-u,1.4)*Math.min(1,u*8)*R(.35,1),w=R(10,44);g.fillStyle=`rgba(255,255,255,${a})`;g.fillRect(W/2-w/2+R(-5,5),y,w,2)}});streakT.wrapS=streakT.wrapT=T.ClampToEdgeWrapping;
const streakM=[0xff6a30,0xffc070,0xff9ab8].map(c=>new T.MeshBasicMaterial({map:streakT,color:c,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));
const streak=(k,x,z,len,w=.5)=>put(streakM[k],new T.PlaneGeometry(w,len),x,.03,z+len/2,-PI/2);
const spill=new T.MeshBasicMaterial({map:gtx,color:0xff9d4a,transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false});
const still=new Map(),put=(mat,g,x,y,z,rx=0,sy=1)=>{g=g.toNonIndexed();g.scale(1,sy,1);if(rx)g.rotateX(rx);g.translate(x,y,z);(still.get(mat)||still.set(mat,[]).get(mat)).push(g)},glows=[];
const win=(k,x,y,z,w,h)=>put(winMs[k],new T.PlaneGeometry(w,h),x,y,z);
const pool=(x,z,w,d,y=.025)=>put(spill,new T.PlaneGeometry(w,d),x,y,z,-PI/2);
// 瓦屋根：板＋丸瓦の筋＋軒瓦＋垂木
function roof(cx,y,cz,w,d,pitch,col='#39415e'){const s=Math.sin(pitch),c=Math.cos(pitch);tl(col,cx,y,cz,w,.09,d,pitch);const n=Math.round(w/.34);for(let i=0;i<=n;i++){const x=cx-w/2+i*w/n;cyl('tile',i%3?'#444d6e':'#3b4361',x,y+.075*c,cz+.075*s,.072,d,PI/2+pitch);cyl('tile','#59628a',x,y-s*d/2+.06,cz+c*d/2+.02,.095,.09,PI/2+pitch)}for(let i=0;i<Math.round(w/.6);i++)wd('#2a1b14',cx-w/2+.3+i*.6,y-.13*c,cz-.13*s,.1,.1,d*.96,pitch)}
const ridge=(x,y,z,w)=>{tl('#262d46',x,y,z,w,.3,.42);cyl('tile','#4a5376',x,y+.2,z,.13,w,0,0,PI/2);for(const s of[-1,1])tl('#3b4361',x+s*w/2,y+.14,z,.2,.55,.5)};
// 提灯
const chTex=tex(128,128,(g,W,H)=>{const a=g.createRadialGradient(64,70,4,64,64,80);a.addColorStop(0,'#ffd9a0');a.addColorStop(.5,'#ee5a34');a.addColorStop(1,'#9c2218');g.fillStyle=a;g.fillRect(0,0,W,H);g.fillStyle='rgba(60,8,4,.3)';for(let y=8;y<H;y+=12)g.fillRect(0,y,W,2);g.fillStyle='#2a0d08';g.font='800 46px "Shippori Mincho",serif';g.textAlign='center';for(const x of[32,96])g.fillText('星',x,80)});
const chM=new T.MeshBasicMaterial({map:chTex}),chG=new T.SphereGeometry(.2,14,10);
function chochin(x,y,z){put(chM,chG,x,y,z,0,1.3);glows.push(x,y,z);pn('#171010',x,y+.29,z,.2,.06,.2);pn('#171010',x,y-.29,z,.2,.06,.2);pn('#171010',x,y+.43,z,.02,.24,.02)}
const chC=new T.MeshBasicMaterial({map:tex(64,64,(g,W,H)=>{const a=g.createRadialGradient(32,36,2,32,32,40);a.addColorStop(0,'#fffbe8');a.addColorStop(.6,'#ffd58a');a.addColorStop(1,'#c98a3a');g.fillStyle=a;g.fillRect(0,0,W,H);g.fillStyle='rgba(90,50,10,.25)';for(let y=4;y<H;y+=7)g.fillRect(0,y,W,1)})});
function lanternRow(x0,x1,y,z){const n=Math.max(2,Math.round((x1-x0)/.62));wd('#1c120c',(x0+x1)/2,y+.27,z,x1-x0+.3,.025,.025);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,red=i%3!==1;put(red?chM:chC,chG,x,y,z,0,1.25);glows.push(x,y,z);pn('#171010',x,y+.22,z,.16,.05,.16);pn('#171010',x,y-.22,z,.16,.05,.16);if(i%2===0)streak(red?0:1,x,z+.25,R(2.2,4.2))}}
// 縦看板
function vsign(txt,x,y,z,bg='#23160f',fg='#EDE1CB'){const a=[...txt],h=a.length*.5+.2;const t=tex(128,64*a.length+24,(g,W,H)=>{const d=()=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='#c9a45c';g.lineWidth=7;g.strokeRect(5,5,W-10,H-10);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='800 56px "Shippori Mincho",serif';a.forEach((c,i)=>g.fillText(c,W/2,44+i*64))};d();document.fonts&&document.fonts.load('800 56px "Shippori Mincho"',txt).then(()=>{d();t.needsUpdate=true}).catch(()=>{})});
 const m=new T.Mesh(new T.PlaneGeometry(.55,h),new T.MeshBasicMaterial({map:t,color:0xe8ddcc}));m.position.set(x,y,z+.04);sc.add(m);wd('#2a1b14',x,y,z,.65,h+.1,.05);mt('#20242e',x,y+h/2+.08,z-.3,.05,.05,.7)}
function sign(txt,x,y,z,w,h,bg='#23160f',fg='#EDE1CB'){const t=tex(512,128,(g,W,H)=>{const d=()=>{g.fillStyle=bg;g.fillRect(0,0,W,H);for(let i=0;i<60;i++){g.fillStyle=`rgba(0,0,0,${R(.04,.16)})`;g.fillRect(0,R(H),W,R(1,3))}g.strokeStyle='#c9a45c';g.lineWidth=7;g.strokeRect(6,6,W-12,H-12);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font=`800 ${Math.min(80,(W-60)/[...txt].length)}px "Shippori Mincho",serif`;g.fillText(txt,W/2,H/2+4)};d();document.fonts&&document.fonts.load('800 80px "Shippori Mincho"',txt).then(()=>{d();t.needsUpdate=true}).catch(()=>{})});
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,color:0xd8d2c8}));m.position.set(x,y,z+.06);sc.add(m);wd('#2a1b14',x,y,z,w+.16,h+.16,.08)}
// 暖簾
function norenAt(x,y,z,col,n=4){cyl('wood','#2a1b14',x+(n-1)*.26,y+.44,z,.035,n*.54,0,0,PI/2);for(let i=0;i<n;i++){for(let j=0;j<4;j++)pn(col,x+i*.52,y+.3-j*.2,z+Math.sin(i*2+j*.9)*.025*j,.47,.205,.025);pn('#eadfca',x+i*.52,y+.16,z+.05,.14,.14,.012,0,0,PI/4)}}
const barrel=(x,z)=>{cyl('wood','#8a6a4a',x,.45,z,.36,.9);for(const y of[.18,.5,.78])cyl('metal','#3a3030',x,y,z,.372,.05);cyl('wood','#5a4332',x,.91,z,.33,.03)};
const crate=(x,y,z,s=.6)=>{wd('#9a7a55',x,y+s/2,z,s,s,s,0,R(-.2,.2));wd('#5a432c',x,y+s/2,z+s/2+.02,s*1.02,.08,.02)};
// 町家
function machiya(x,w,h,wall,noren){const z=-10;pl(wall,x,h/2,z,w,h,4);st('#77727a',x,.2,z+2.06,w+.1,.4,.16);wd('#3a261b',x,.55,z+2.03,w,.35,.08);
 for(const s of[-1,1,0])wd('#3a261b',x+s*(w/2-.06),h/2,z+2.05,.18,h,.14);wd('#33221a',x,2.45,z+2.06,w,.2,.16);wd('#33221a',x,h-.1,z+2.06,w,.2,.14);
 roof(x,h+.75,z+1.25,w+.8,3.1,.5);roof(x,h+.75,z-1.25,w+.8,3.1,-.5);ridge(x,h+1.55,z,w+.9);
 roof(x,2.78,z+2.72,w+.5,1.5,.34,'#343b56');
 win(0,x-w*.24,1.45,z+2.07,w*.36,1.45);win(0,x+w*.2,h-.85,z+2.07,w*.42,.82);wd('#2a1b14',x-w*.24,2.21,z+2.12,w*.38,.1,.14);wd('#2a1b14',x-w*.24,.7,z+2.14,w*.4,.09,.2);
 for(let i=0;i<15;i++)wd('#24170f',x-w*.42+i*w*.36/14,1.45,z+2.17,.035,1.45,.035);
 wd('#120c10',x+w*.12+.75,1.05,z+2.02,2,1.9,.06);win(1,x+w*.12+.75,.95,z+2.06,1.5,1.5);norenAt(x+w*.12,1.75,z+2.2,noren);pool(x-w*.24,z+2.9,w*.5,2.2);pool(x+w*.12+.75,z+2.9,2.4,2.6);
 lanternRow(x-w/2+.35,x+w/2-.35,2.3,z+3.38);
 cyl('metal','#2a3340',x+w/2-.14,h/2,z+2.22,.05,h)}
// 洋館
const half=new T.CylinderGeometry(1,1,1,18,1,false,-PI/2,PI);
function yokan(x,w,h,wall,trim){const z=-10.5;br(wall,x,h/2,z,w,h,5);pl(trim,x,h+.1,z,w+.5,.28,5.5);pl(trim,x,h+.34,z,w+.7,.14,5.7);pl(trim,x,3.1,z+2.55,w+.1,.24,.22);st('#8a8288',x,.35,z+2.56,w+.14,.7,.24);
 for(let i=0;i<Math.round(w/.4);i++)pl(trim,x-w/2+.2+i*.4,h-.08,z+2.58,.18,.16,.16);
 {const tri=new T.CylinderGeometry(1,1,1,3,1,false,-PI/2,PI*2);BT.brick.add(tri,wall,x,h+.95,z+2.7,PI/2,PI,0,w*.2,.22,1.05);for(const d of[-1,1])pl(trim,x+d*w*.087,h+1.02,z+2.82,w*.21,.16,.16,0,0,-d*.55);L.add(new T.CircleGeometry(.24,18),'#ffd9a0',x,h+.85,z+2.83);st('#d9d2c4',x,h+2.08,z+2.75,.24,.3,.24)}
 roof(x,h+1.05,z+1.5,w*.86,2.6,.55);roof(x,h+1.05,z-1.1,w*.86,2.6,-.55);ridge(x,h+1.8,z+.2,w*.66);
 for(let i=0;i<4;i++){const X=x-w/2+.16+i*(w-.32)/3;pl(trim,X,h/2,z+2.56,.3,h,.18);pl(trim,X,h-.35,z+2.6,.44,.16,.24);pl(trim,X,2.9,z+2.6,.44,.16,.24)}
 for(const y of[1.55,4.3])for(let i=0;i<3;i++){const X=x-w/3+i*w/3;if(y<2&&i===1){wd('#2e1c14',X,1.1,z+2.55,1.35,2.2,.1);win(1,X,1.35,z+2.61,.9,1.4);mt('#c9a45c',X+.42,1,z+2.67,.07,.07,.07);L.add(half,'#ffcf87',X,2.2,z+2.6,PI/2,0,0,.68,.05,.68);st('#9a929a',X,.12,z+2.85,1.8,.24,.55);pool(X,z+3.4,2.2,2.4);continue}
  if(x===-21&&y<2){put(stM,new T.PlaneGeometry(1.12,1.55),X,y,z+2.54);glows.push(X,y+.45,z+2.8)}else win(i===2?2:1,X,y,z+2.53,1,1.5);L.add(half,'#e8a95e',X,y+.77,z+2.53,PI/2,0,0,.5,.04,.5);wd(trim,X,y,z+2.6,.06,1.5,.04);
  for(const s of[-1,1])pl(trim,X+s*.56,y,z+2.58,.12,1.62,.12);pl(trim,X,y+.8,z+2.6,1.12,.08,.1);pl(trim,X,y-.82,z+2.66,1.34,.12,.28);if(y>2){for(let k=0;k<8;k++)mt('#20242e',X-.56+k*.16,y-.55,z+2.82,.025,.42,.025);mt('#20242e',X,y-.34,z+2.82,1.18,.04,.04)}}
 lanternRow(x-w/2+.5,x+w/2-.5,2.72,z+2.95);for(let i=0;i<3;i++)streak(i===1?0:1,x-w/3+i*w/3,z+3,R(3,4.5),1)}
yokan(-21,9.5,6.6,'#a4584a','#d9c7a4');machiya(-12.2,6.6,4.4,'#b8a48c','#2c5a80');machiya(-5.2,6.4,4,'#d6c8aa','#8e3138');yokan(2.6,8,7.2,'#7f98a8','#e2d6bd');
// 活動写真館「星世界座」：平屋根＝大入道の舞台
{const x=10,w=6.4,h=5.8,z=-10.5,f=z+2.2;br('#9a5a4c',x,h/2,z,w,h,4.4);pl('#e2d6bd',x,h+.12,z,w+.4,.24,4.9);for(const s of[-1,1])pl('#e2d6bd',x+s*w/2,h+.5,z,.22,.6,4.8);pl('#e2d6bd',x,h+.5,z-2.3,w,.6,.22);for(let i=0;i<9;i++)pl('#e2d6bd',x-w/2+.4+i*.7,h+.42,f+.12,.18,.42,.18);pl('#e2d6bd',x,h+.68,f+.12,w,.14,.24);
 for(const s of[-1,-.36,.36,1])pl('#e2d6bd',x+s*(w/2-.15),h/2,f+.06,.26,h,.14);
 pl('#cbb89a',x,3.05,f+.5,w,.18,1.1);for(let i=0;i<20;i++)mt('#20242e',x-w/2+.2+i*.32,3.45,f+1,.035,.66,.035);mt('#20242e',x,3.8,f+1,w-.1,.06,.06);
 const paint=(ttl,c1,c2,X)=>{const t=tex(256,320,(g,W,H)=>{const a=g.createLinearGradient(0,0,0,H);a.addColorStop(0,c1);a.addColorStop(1,c2);g.fillStyle=a;g.fillRect(0,0,W,H);g.fillStyle='#f4e7c4';g.beginPath();g.arc(180,80,42,0,7);g.fill();g.fillStyle='#14101c';g.beginPath();g.moveTo(30,H);g.quadraticCurveTo(70,120,120,150);g.lineTo(150,110);g.quadraticCurveTo(165,190,235,H);g.fill();g.fillStyle='#fff4d6';g.strokeStyle='#5a1418';g.lineWidth=8;g.font='bold 52px serif';g.textAlign='center';[...ttl].forEach((ch,i)=>{g.strokeText(ch,46,62+i*56);g.fillText(ch,46,62+i*56)})});const m=new T.Mesh(new T.PlaneGeometry(1.7,2.1),new T.MeshBasicMaterial({map:t,color:0xd8d0c4}));m.position.set(X,4.5,f+.16);sc.add(m)};
 paint('怪傑星影','#a8323c','#e09a48',x-1.95);paint('月下の恋','#1d3566','#7a5a9c',x);paint('大入道','#234b43','#c8783c',x+1.95);
 wd('#120c10',x,1.15,f+.04,2.6,2.3,.06);win(1,x,1.2,f+.09,2.2,1.9);for(const s of[-1,1]){wd('#5a3424',x+s*2.15,.75,f+.35,1.1,1.5,.5);win(1,x+s*2.15,1.15,f+.61,.6,.5)}
 sign('活動写真　星世界座',x,2.62,f+1.1,5,.62,'#7a1f28','#ffe9b0');for(let i=0;i<22;i++){const X=x-2.7+i*.257;L.add(box,'#fff0b8',X,2.98,f+1.14,0,0,0,.08,.08,.08);if(i%3===0)glows.push(X,2.98,f+1.2)}
 vsign('大入道あらわる',x-w/2-.05,2.4,f+1.05,'#7a1f28','#ffe9b0');vsign('弁士　星野一声',x+w/2+.05,2.4,f+1.05,'#234D69','#fff4d6');pool(x,f+2.4,4,3)}
// 百貨店（後列）と火の見櫓
{const x=-5,z=-16;pl('#8f86a8',x,5.5,z,8,11,3);pl('#d9cdb4',x,11.15,z,8.5,.3,3.4);pl('#d9cdb4',x,12,z,3,1.6,2);for(let j=0;j<5;j++){pl('#d9cdb4',x,2+j*2,z+1.56,8.1,.14,.12);for(let i=0;i<7;i++)l((i+j)%3?'#ffd28a':'#c88a50',x-3.3+i*1.1,3+j*2,z+1.53,.6,.95,.04)}}
{const x=17.6,z=-13;for(const s of[-1,1])for(const t of[-1,1])mt('#3a2a24',x+s*.7,5,z+t*.7,.14,10,.14);for(let y=1.5;y<10;y+=1.7){mt('#3a2a24',x,y,z+.72,1.5,.08,.08);mt('#3a2a24',x,y+.8,z+.72,1.9,.06,.06,0,0,.75)}wd('#4a3226',x,10,z,2,.16,2);for(const s of[-1,1])wd('#4a3226',x,10.55,z+s*.95,2,.08,.08);roof(x,12.2,z+.5,2.4,1.2,.5);roof(x,12.2,z-.5,2.4,1.2,-.5)}
machiya(16.6,6.4,4.8,'#cbbba0','#6e5a98');yokan(25,9,6.4,'#96604c','#d9c7a4');machiya(-30,7.5,4.2,'#b8a48c','#2c5a80');machiya(-39.6,7,4.4,'#d6c8aa','#8e3138');yokan(-47.8,8,6.4,'#7f98a8','#e2d6bd');machiya(33.4,7,4.4,'#b8a48c','#3f7d6a');yokan(42,8,6.6,'#a4584a','#d9c7a4');
sign('喫茶 星待ち',-21,3.75,-7.5,4.4,.95);sign('千代紙 小間物',-12.2,3.5,-6.95,3.6,.72,'#EDE1CB','#7a2a30');sign('星影商會',2.6,3.75,-7.5,3.4,.8,'#1e2b38');sign('薬',16.6,3.55,-6.95,1.1,.8,'#EDE1CB','#234D69');
for(const x of[-8.8,-1.5,13.3,-16.3]){barrel(x,-7.4);if(x>-10)barrel(x+.68,-7.55)}for(const x of[6.7,-25.7,20.4]){crate(x,0,-7.5,.7);crate(x+.75,0,-7.45,.55);crate(x+.1,.7,-7.55,.5)}
// 店先の花鉢とベンチ
for(const x of[-24.6,-17.4,-10.2,-3.2,.6,8.4,14.6,17.6,22]){const z=-7.02;cyl('plain','#a0563a',x,.17,z,.19,.34);cyl('plain','#3f6a44',x,.4,z,.2,.14);for(let i=0;i<9;i++)pn(['#f2ead8','#e8b83a','#e0607a'][(i+(x|0)+90)%3],x+R(-.16,.16),R(.47,.62),z+R(-.14,.14),.09,.07,.09,R(1),R(1),0)}
for(const x of[-6.9,19]){for(let i=0;i<3;i++){wd('#7a5434',x,.45,-7.3-i*.17,1.5,.06,.14);wd('#7a5434',x,.68+i*.14,-7.72-i*.02,1.5,.09,.05)}for(const s of[-.65,.65])mt('#22242e',x+s,.23,-7.47,.07,.46,.55)}
// 望楼（洋館の塔）
for(const[x,y,c]of[[5.4,7.4,'#7f98a8'],[-24,6.8,'#a4584a'],[27.5,6.6,'#96604c']]){const z=-10;br(c,x,y+1,z,2,2,2);pl('#e2d6bd',x,y+2.05,z,2.3,.14,2.3);for(const s of[-.5,.5]){win(2,x+s,y+1.1,z+1.02,.55,.9);pl('#e2d6bd',x+s,y+1.6,z+1.05,.7,.08,.1)}BT.tile.add(new T.ConeGeometry(1.75,1.2,4),'#39415e',x,y+2.72,z,0,PI/4);mt('#c9a45c',x,y+3.55,z,.08,.6,.08)}
// 日よけ
for(const[x,w,c]of[[-24.1,2.6,'#8e3138'],[-.1,2.4,'#2f6257'],[5.3,2.4,'#2f6257'],[28,2.6,'#8e3138']]){const n=Math.round(w/.3);for(let i=0;i<n;i++)pn(i%2?'#e8dcc0':c,x-w/2+(i+.5)*w/n,2.55,-7.55,w/n,.05,1,.42)}
vsign('和洋菓子',-16.1,3.4,-7.4,'#4a1c1c');vsign('時計店',-1.5,3.7,-7.5,'#122b3a');vsign('写真館',7.1,3.5,-7.5);vsign('氷',13.4,2.9,-7.3,'#EDE1CB','#a8323a');vsign('文具',21.2,3.3,-7.5,'#23402f');
// 自転車
const ringG=new T.TorusGeometry(.34,.028,6,22);for(const x of[-7.9,3.9,4.7,12.2]){const z=-7.05;for(const s of[-.42,.42]){BT.metal.add(ringG,'#1a1c24',x+s,.37,z);for(let i=0;i<4;i++)mt('#6a7080',x+s,.37,z,.012,.64,.012,0,0,i*PI/4)}mt('#22242e',x,.55,z,.86,.04,.04,0,0,.12);mt('#22242e',x-.18,.55,z,.04,.55,.04,0,0,.5);mt('#22242e',x+.24,.6,z,.04,.62,.04,0,0,-.4);mt('#3a2418',x-.33,.84,z,.26,.07,.12);mt('#22242e',x+.38,.92,z,.3,.035,.035)}
// 電柱と電線（大正の町並み）
{const xs=[-45,-36,-27,-17,-8.6,6.2,13.4,22,31,40];for(const x of xs){cyl('wood','#4a3526',x,3.6,-7.15,.11,7.2);for(const y of[6.7,6.2]){wd('#3a281c',x,y,-7.15,1.1,.09,.09);for(const s of[-.45,-.2,.2,.45])cyl('plain','#cfe0e0',x+s,y+.1,-7.15,.035,.1)}}
 const P=[];for(let i=0;i<xs.length-1;i++)for(const[y,d]of[[6.78,-.45],[6.78,.45],[6.28,-.2],[6.28,.2]]){let q=null;for(let j=0;j<=8;j++){const u=j/8,v=[xs[i]+(xs[i+1]-xs[i])*u+d*.1,y-Math.sin(u*PI)*.35,-7.15+d*.3];if(q)P.push(...q,...v);q=v}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));sc.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x0b0e1c})))}
// 地面：濡れた石畳（法線と水たまり）
const cob=tex(1024,1024,(g,W,H)=>{g.fillStyle='#20232c';g.fillRect(0,0,W,H);const rows=16,h=H/rows;for(let r=0;r<rows;r++){const ws=[];let s=0;while(s<W-70){const w=R(70,130);ws.push(w);s+=w}const k=W/s;let x=(r%2)*40;for(const w0 of ws){const w=w0*k,v=R(96,160)|0;for(const ox of[0,-W]){g.fillStyle=`rgb(${v-6},${v},${v+16})`;g.beginPath();g.roundRect(x+ox+3,r*h+3,w-6,h-6,15);g.fill();g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.roundRect(x+ox+8,r*h+7,w-18,h*.35,9);g.fill()}x+=w}}blot(g,W,H,90,'rgba(10,14,30,.28)',90);speck(g,W,H,26000,.22,3)});
const nrm=normalFrom(cob,3.2);
const wet=tex(512,512,(g,W,H)=>{g.fillStyle='#b4b4b4';g.fillRect(0,0,W,H);for(let i=0;i<34;i++){const x=R(60,452),y=R(60,452),r=R(18,58),a=g.createRadialGradient(x,y,r*.2,x,y,r);a.addColorStop(0,'rgba(14,14,14,1)');a.addColorStop(.7,'rgba(30,30,30,.9)');a.addColorStop(1,'rgba(40,40,40,0)');g.fillStyle=a;g.save();g.translate(x,y);g.scale(R(.9,2),1);g.translate(-x,-y);g.fillRect(x-r,y-r,r*2,r*2);g.restore()}speck(g,W,H,6000,.25)},false);
for(const t of[cob,nrm])t.repeat.set(24,24);wet.repeat.set(9,9);
// 映り込み用の夜空（提灯の色を含む）
const envRT=(()=>{const es=new T.Scene();es.background=new T.Color(0x1c2754);const add=(c,x,y,z,r)=>{const m=new T.Mesh(new T.SphereGeometry(r,12,8),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);es.add(m)};add(0xdfe6ff,-20,30,-30,5);for(let i=0;i<26;i++){const a=i/26*PI*2;add(i%3?0xff9a48:0xffd28a,Math.cos(a)*30,3+R(9),Math.sin(a)*30,R(.8,1.9))}add(0x2a2030,0,-60,0,48);const p=new T.PMREMGenerator(re),rt=p.fromScene(es,.02);p.dispose();return rt.texture})();
const gr=new T.Mesh(new T.PlaneGeometry(128,128),new T.MeshStandardMaterial({map:cob,normalMap:nrm,normalScale:new T.Vector2(.4,.4),roughnessMap:wet,roughness:1,metalness:.04,envMap:envRT,envMapIntensity:.45,color:0xd8c6c2}));gr.rotation.x=-PI/2;gr.receiveShadow=true;sc.add(gr);
for(const z of[-6,-5]){mt('#aab4cc',0,.06,z,100,.1,.1);mt('#3a3f52',0,.035,z+.11,100,.05,.08)}for(let i=0;i<117;i++)wd('#3b2c24',-50+i*.86,.018,-5.5,.3,.04,1.7);
for(let i=0;i<106;i++)st(i%2?'#8c93ae':'#7e85a0',-48+i*.9,.07,-3.75,.87,.14,.36);
// 庭（通れない所）と塀
const KEEP={...BT},NEAR=[];for(const[k,t]of[['plaster',3],['wood',1.6],['brick',1.7],['stone',1.6],['tile',1],['metal',1],['plain',1],['moss',4]])BT[k]=batch(t);
for(const[x,z,w,d]of[[-3.2,6.1,9,5.4],[-20,9,11,10.8],[21,3,10,8.4],[-6,17.2,17,5]])BT.moss.add(box,'#ffffff',x,.05,z,0,0,0,w,.1,d);
const wall=(x,z,w,d)=>{const far=z>=7&&{...BT};if(far)Object.assign(BT,KEEP);const lx=w>d,len=lx?w:d;st('#8a8490',x,.2,z,w+.06,.4,d+.06);pl('#cfc4ab',x,.5,z,w,.24,d);tl('#353d5a',x,.7,z,w+(lx?.1:.25),.12,d+(lx?.25:.1));cyl('tile','#4a5376',x,.8,z,.09,len,lx?0:PI/2,0,lx?PI/2:0);for(let i=0;i<=len/.3;i++){const u=-len/2+i*.3;cyl('tile','#59628a',x+(lx?u:0),.74,z+(lx?0:u),.055,(lx?d:w)+.3,lx?PI/2:0,0,lx?0:PI/2)}if(far)Object.assign(BT,far)};
wall(-20,3.5,13.6,.3);wall(-13.3,6.2,.3,5.6);wall(-3,3.5,9.6,.3);wall(-7.7,6.2,.3,5);wall(-3.4,8.8,8.6,.3);wall(1.6,6.2,.3,5.3);wall(-6.4,14.6,15.8,.3);wall(-14.4,11.6,.3,5.6);wall(7.7,5.4,.3,4);wall(12.4,5.4,.3,4);wall(16,3.5,7,.3);wall(16.2,7.2,7,.3);wall(5.7,7.2,3.6,.3);wall(20,13,.3,11.8);wall(12,19,16,.3);wall(3.6,16.4,.3,5.2);wall(3.6,8.5,.3,2.2);
const GARDEN=[[-7,1,4,8.4],[-25,-14.5,4,14],[17,25,-1,6.6],[-14,2,15.2,19]];
for(let i=0;i<26;i++){const g=GARDEN[i%4],x=R(g[0],g[1]),z=R(g[2],g[3]),s=R(.15,.4);st(i%3?'#6c7088':'#57607a',x,s*.3,z,s*1.4,s*.7,s,R(-.2,.2),R(3),R(-.2,.2))}
const NB={...BT};Object.assign(BT,KEEP);
// 電停（3駅）
const STOPS=[[-29,'天の橋'],[7,'星見町'],[27,'天文台前']];
for(const[X,NM]of STOPS){
st('#8a8fa8',X,.12,-3.75,5,.24,.9);for(const x of[X-2.1,X+2.1]){wd('#234b43',x,1.4,-3.9,.12,2.8,.12);st('#77708a',x,.3,-3.9,.26,.22,.26)}roof(X,3.0,-3.82,5.3,1.3,.3,'#39415e');ridge(X,3.22,-4.4,5.4);for(const x of[X-2.1,X+2.1])for(const d of[-1,1])wd('#4a3020',x+d*.3,2.6,-3.9,.09,.8,.09,0,0,-d*.8);wd('#4a3020',X,2.9,-3.9,4.5,.12,.14);for(let i=0;i<6;i++)wd('#7a5434',X-.8,.66+i*.11,-4.06-i*.012,1.8,.07,.04);wd('#5a3c28',X+.9,1.6,-4.0,1,1.2,.08);pn('#3f6a50',X+.9,1.6,-3.95,.86,1.02,.02);for(const[x,y]of[[X+.68,1.85],[X+1.1,1.8],[X+.9,1.35]])pn('#e8dcc0',x,y,-3.93,.3,.36,.012);wd('#6a4c38',X-.8,.55,-3.85,1.8,.1,.5);for(const x of[X-1.6,X])wd('#3a281c',x,.3,-3.85,.1,.5,.4);mt('#8e3138',X+1.4,.75,-3.75,.45,1,.4);mt('#591c22',X+1.4,1.28,-3.75,.55,.1,.5);pn('#1a1010',X+1.4,1.05,-3.54,.24,.04,.02);
sign('電停 '+NM,X,2.45,-3.35,2.6,.46,'#EDE1CB','#234D69');chochin(X-1.85,2.35,-3.4);chochin(X+1.85,2.35,-3.4);
}
// 小間物の台
wd('#6b4c38',-9.5,.4,-3.35,2,.8,.7);pn('#8e3138',-9.5,.82,-3.35,2.1,.04,.78);pn('#EDE1CB',-9.9,.88,-3.3,.4,.08,.35);pn('#c65b74',-9.2,.9,-3.35,.35,.12,.3);pn('#F5AD16',-8.8,.88,-3.3,.25,.08,.25);
// 喫茶の椅子と机
wd('#4a2e20',-23.5,.75,-3.9,1.1,.08,.8);wd('#33201a',-23.5,.37,-3.9,.1,.75,.1);for(const x of[-24.5,-22.5]){pn('#8e3138',x,.45,-3.9,.5,.08,.5);wd('#4a2e20',x+(x<-23.5?-.22:.22),.8,-3.9,.06,.7,.5);for(const s of[-.2,.2])wd('#33201a',x+s,.22,-3.9,.05,.44,.4)}pn('#EDE1CB',-23.6,.86,-3.8,.16,.14,.16);
// 広場の石灯籠
for(const[x,z]of[[5.2,8.6],[18.4,8.6],[5.2,17.8],[18.4,17.8]]){st('#8d96b4',x,.12,z,1,.24,1);cyl('stone','#8d96b4',x,.32,z,.34,.18);cyl('stone','#8d96b4',x,.85,z,.16,.9);st('#8d96b4',x,1.35,z,.72,.14,.72);l('#ffcf87',x,1.62,z,.38,.38,.38);for(const i of[-.22,.22])for(const j of[-.22,.22])st('#6d7694',x+i,1.62,z+j,.09,.42,.09);BT.stone.add(new T.ConeGeometry(.72,.42,4),'#6d7694',x,2.02,z,0,PI/4);cyl('stone','#8d96b4',x,2.3,z,.09,.16);pool(x,z,3,3)}
// 遠景：町並み → 霞 → 城 → 山
for(let i=6;i<24;i++){const x=-84+i*5.8,h=R(3,6),z=-19-R(7);pl('#2b3666',x,h/2,z,5.6,h,3);for(const s of[-1,1])tl('#1c2448',x,h+.45,z+s*.8,6.2,.16,2,s*.55);ridge(x,h+1.02,z,6.2);for(let k=0;k<3;k++)if(R(1)<.55)l(R(1)<.5?'#d99a52':'#a8743c',x-1.7+k*1.7,h*R(.45,.75),z+1.53,.55,.6,.06)}
{const cx=-14,cz=-44;st('#39406a',cx,3,cz,19,6,10);st('#434b78',cx,7,cz,15,2.4,8);const tier=(y,w,h,d)=>{pl('#b9bfdc',cx,y+h/2,cz,w,h,d);wd('#1a1c30',cx,y+h*.25,cz+d/2+.02,w,h*.45,.06);for(let i=0;i<Math.round(w/1.3);i++)l('#e8a85a',cx-w/2+.7+i*1.3,y+h*.7,cz+d/2+.06,.4,.45,.06);for(const s of[-1,1])tl('#20284c',cx,y+h+.5,cz+s*(d/2+.2),w+2,.22,d*.62,s*.5);ridge(cx,y+h+1.05,cz,w*.7)};tier(8.2,11,2.4,7);tier(11.4,8,2.2,5.5);tier(14.4,5.2,2,4);for(const s of[-1,1])mt('#d9b25c',cx+s*1.7,18,cz,.25,.8,.25,0,0,-s*.4)}
for(const k in BT){const m=BT[k].mesh(MAT[k]);m.receiveShadow=true;m.castShadow=k!=='plain'&&k!=='moss';sc.add(m)}
for(const k in NB){const m=NB[k].mesh(MAT[k]);m.receiveShadow=true;m.castShadow=k!=='plain'&&k!=='moss';sc.add(m);NEAR.push(m)}
sc.add(L.mesh(lightM));
for(const[mat,list]of still){const g=new T.BufferGeometry();for(const n of['position','uv']){const a=[];for(const q of list)a.push(...q.attributes[n].array);g.setAttribute(n,new T.Float32BufferAttribute(a,n==='uv'?2:3))}sc.add(new T.Mesh(g,mat))}
{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(glows,3));sc.add(new T.Points(g,new T.PointsMaterial({map:gtx,color:0xff5a30,size:1.5,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false,fog:false})))}
const town={material:new T.MeshLambertMaterial({vertexColors:true})};
{const m=new T.SpriteMaterial({map:gtx,color:0x8fa0e0,transparent:true,opacity:.07,depthWrite:false,fog:false});for(let i=0;i<22;i++){const p=new T.Sprite(m);p.position.set(-32+i*3+R(-1,1),.55,-7.2+R(-.4,.8));p.scale.set(R(4,7),R(1,1.8),1);sc.add(p)}}
// 霞と山
const ridgeLine=(z,base,amp,col,op=1)=>{const s=new T.Shape();s.moveTo(-130,-2);for(let x=-130;x<=130;x+=5)s.lineTo(x,base+Math.sin(x*.045+z)*amp+Math.sin(x*.13+z*2)*amp*.4+R(-.6,.6));s.lineTo(130,-2);const m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:col,fog:false,transparent:op<1,opacity:op}));m.position.z=z;sc.add(m)};
ridgeLine(-70,8,3,0x2c2250);ridgeLine(-86,13,5,0x4c2f5c);
const mist=(z,y,h,o)=>{const m=new T.Mesh(new T.PlaneGeometry(260,h),new T.MeshBasicMaterial({map:tex(8,128,g=>{const a=g.createLinearGradient(0,0,0,128);a.addColorStop(0,'rgba(120,140,220,0)');a.addColorStop(.6,'rgba(120,140,220,1)');a.addColorStop(1,'rgba(120,140,220,0)');g.fillStyle=a;g.fillRect(0,0,8,128)}),transparent:true,opacity:o,depthWrite:false,fog:false}));m.position.set(0,y,z);sc.add(m)};
mist(-30,3,9,.2);mist(-58,7,16,.24);
// 街灯
const lamps=[],postM=new T.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.55});const lampAt=(x,z)=>{const post=batch(1),K='#2a3a44';post.add(Cy(.05,.08,3.1,10),K,x,1.6,z);post.add(Cy(.17,.25,.35,10),K,x,.17,z);post.add(Cy(.1,.1,.1,10),K,x,1.1,z);post.add(Cy(.2,.1,.14,6),K,x,3.16,z);for(let i=0;i<6;i++){const a=i*PI/3;post.add(box,K,x+Math.sin(a)*.22,3.46,z+Math.cos(a)*.22,0,0,0,.03,.5,.03)}post.add(new T.ConeGeometry(.38,.26,6),K,x,3.84,z);post.add(Sp(.06,8,6),K,x,4.02,z);const g=new T.Mesh(Sp(.19,12,10),new T.MeshBasicMaterial({color:0xffd9a0}));g.position.set(x,3.44,z);const h=spr(0xffa552,3.6,.7);h.position.copy(g.position);const f=new T.Mesh(new T.PlaneGeometry(1.3,6.5),new T.MeshBasicMaterial({map:gtx,color:0xff9a4a,transparent:true,opacity:.45,blending:T.AdditiveBlending,depthWrite:false}));f.rotation.x=-PI/2;f.position.set(x,.032,z+2);const pm=post.mesh(postM);sc.add(g,h,f,pm);lamps.push({g,h,f,x,z,pm})};
[[-24.5,-3.6],[-15.5,-3.6],[-6.5,-3.6],[2.2,-3.6],[12.5,-3.6],[-13,8.6],[-2,14.1],[4.3,13.9],[16.6,8.3],[19.4,12.5],[-42,-3.6],[-33,-3.6],[22,-3.6],[31,-3.6],[40,-3.6]].forEach(a=>lampAt(...a));
const pls=[0,1,2].map(()=>{const p=new T.PointLight(0xffa85c,30,11,1.6);sc.add(p);return p});
// 葉と花のカード
const card=(draw)=>tex(256,256,draw);
const blossom=card((g)=>{for(let i=0;i<46;i++){const a=R(6.28),r=Math.sqrt(R(1))*104,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,s=R(9,17),c=['#ffe4ec','#f9c3d5','#f0a6c0','#ffd3e0'][i%4];for(let k=0;k<5;k++){const t=k*1.2566+a;g.fillStyle=c;g.beginPath();g.ellipse(x+Math.cos(t)*s*.62,y+Math.sin(t)*s*.62,s*.62,s*.42,t,0,7);g.fill()}g.fillStyle='#c2486c';g.beginPath();g.arc(x,y,s*.22,0,7);g.fill()}});
const leaf=card(g=>{for(let i=0;i<150;i++){const a=R(6.28),r=Math.sqrt(R(1))*108;g.fillStyle=['#3f7a55','#2f6446','#55905f','#28523d'][i%4];g.beginPath();g.ellipse(128+Math.cos(a)*r,128+Math.sin(a)*r,R(12,20),R(5,9),R(6.28),0,7);g.fill()}});
const cardG=new T.PlaneGeometry(1,1);
function cards(map,n,place,mat={}){const m=new T.InstancedMesh(cardG,new T.MeshLambertMaterial({map,alphaTest:.45,side:T.DoubleSide,...mat}),n),D=new T.Object3D(),c=new T.Color();for(let i=0;i<n;i++){const[x,y,z,s,v]=place(i);D.position.set(x,y,z);D.rotation.set(R(-.7,.7),R(-1.2,1.2),R(6.28));D.scale.setScalar(s);D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,c.setScalar(v))}return m}
const bush=cards(leaf,900,i=>{const g=GARDEN[i%4],n=(i/6|0)*7.3+i%4*3.1,fx=(Math.sin(n*12.9)*43758.5)%1,fz=(Math.sin(n*78.2)*12543.1)%1,s=R(.3,.75);return[g[0]+Math.abs(fx)*(g[1]-g[0])+R(-.35,.35),s*.32+R(.2),g[2]+Math.abs(fz)*(g[3]-g[2])+R(-.3,.3),s,R(.75,1.15)]},{emissive:0x0c2018});sc.add(bush);NEAR.push(bush);
const fallen=tex(64,64,g=>{g.fillStyle='#f4b6ca';g.beginPath();g.ellipse(32,32,28,18,.5,0,7);g.fill()});
{const n=900,m=new T.InstancedMesh(cardG,new T.MeshLambertMaterial({map:fallen,alphaTest:.5}),n),D=new T.Object3D(),TS=[[-18,9.4],[-24,9.2],[-4.8,6.2],[-1,6.4],[15.5,5.3],[21.8,7],[-15.8,-7.2],[6.4,-7.4],[-10,17],[1.5,17.5]];for(let i=0;i<n;i++){const t=TS[i%10],a=R(6.28),r=Math.pow(R(1),.7)*(i%3?3.2:6.5);D.position.set(t[0]+Math.cos(a)*r,.028+R(.008),Math.max(-7.6,t[1]+Math.sin(a)*r));D.rotation.set(-PI/2,0,R(6.28));D.scale.setScalar(R(.07,.13));D.updateMatrix();m.setMatrixAt(i,D.matrix)}sc.add(m)}
// 通りの上へ張り出す桜の枝（天蓋）
{const C=[[-27,5.9],[-16,5.4],[-8,6],[-1.8,5.6],[21,6]];const br2=batch(1);for(const[x,y]of C)for(let i=0;i<5;i++){const d=(i-2)*.75;br2.add(Cy(.025,.08,2,5),'#3a2730',x+d*.7,y-.2+Math.abs(d)*-.12+.2,-7.6+i%2*.3,.25,0,PI/2-d*.22*(d>0?1:-1))}sc.add(br2.mesh(new T.MeshLambertMaterial({vertexColors:true})));
 sc.add(cards(blossom,C.length*110,i=>{const[x,y]=C[i%C.length],a=R(6.28),r=Math.sqrt(R(1));return[x+Math.cos(a)*r*2.6,y+Math.sin(a)*r*.95+R(-.2,.3),-7.5+R(-.5,.9),R(.45,.85),R(.8,1.12)]},{emissive:0x3a1a30,emissiveMap:blossom}))}
// 和傘・喫茶の客・自動車
const umbrella=col=>{const g=new T.Group();const top=M(new T.ConeGeometry(.72,.28,16,1,true),new T.MeshToonMaterial({color:col,gradientMap:gm,side:T.DoubleSide}),0,0,0,false);g.add(top);for(let i=0;i<8;i++){const a=i*PI/4,r=M(Bx(.012,.012,.77),0x3a2418,Math.sin(a)*.36,0,Math.cos(a)*.36,false);r.rotation.set(.37,a,0,'YXZ');g.add(r)}g.add(M(Cy(.016,.016,1.1,6),0x3a2418,0,-.5,0,false),M(Sp(.035,8,6),0x3a2418,0,.17,0,false));return g};
const car=new T.Group();{const B={metal:batch(1),wood:batch(1)},a=(k,c,x,y,z,sx,sy,sz)=>B[k].add(box,c,x,y,z,0,0,0,sx,sy,sz);a('metal','#20242c',0,.55,0,2.7,.22,1.15);a('metal','#1b2a2a',-.35,1,0,1.5,.7,1.2);a('metal','#14161c',-.35,1.72,0,1.6,.1,1.26);for(const x of[-1.08,-.35,.38])for(const z of[-.58,.58])a('metal','#14161c',x,1.45,z,.07,.5,.07);a('metal','#1b2a2a',.95,.88,0,.95,.45,.8);a('metal','#c9a45c',1.45,.9,0,.08,.52,.66);a('wood','#4a2e20',-.35,1.1,0,1.52,.06,1.22);for(const x of[-.95,.95]){for(const z of[-.62,.62]){B.metal.add(cylG,'#0d0e12',x,.38,z,PI/2,0,0,.38,.14,.38);B.metal.add(cylG,'#8a8f9c',x,.38,z,PI/2,0,0,.12,.17,.12);B.metal.add(new T.TorusGeometry(.46,.05,6,14,PI),'#14161c',x,.38,z)}}for(const k in B)car.add(B[k].mesh(MAT[k]));for(const z of[-.42,.42]){const h=M(Sp(.11,10,8),new T.MeshBasicMaterial({color:0xfff0c4}),1.52,1,z,false),g=spr(0xffe0a0,1.3,.7);g.position.copy(h.position);car.add(h,g)}car.visible=false;sc.add(car)}
// 大正の実用車（黒塗り・大車輪・荷台・角灯）
const BIKES=[[-25,4.8,.15],[-3.4,5.4,-.35],[16.5,5.8,.3],[-53,2.6,0],[52,2.6,0]],bikeObjs=[];
for(const[x,z,ry]of BIKES){const g=new T.Group(),B={metal:batch(1),wood:batch(1),plain:batch(1)},a=(k,c,px,py,pz,sx,sy,sz,rz=0)=>B[k].add(box,c,px,py,pz,0,0,rz,sx,sy,sz);
 const tube=(x1,y1,x2,y2,t=.045,c='#15171d',pz=0)=>a('metal',c,(x1+x2)/2,(y1+y2)/2,pz,Math.hypot(x2-x1,y2-y1),t,t,Math.atan2(y2-y1,x2-x1));
 const wheels=[];for(const w of[-.62,.62]){const Q={metal:batch(1)},s=(c,rz)=>Q.metal.add(box,c,0,0,0,0,0,rz,.77,.012,.012);Q.metal.add(new T.TorusGeometry(.43,.035,8,28),'#101116',0,0,0);Q.metal.add(new T.TorusGeometry(.385,.012,6,28),'#b9bfcc',0,0,0);for(let i=0;i<8;i++)s(i%4?'#9aa0ae':'#e8c468',i*PI/8);Q.metal.add(cylG,'#c9a45c',0,0,0,PI/2,0,0,.05,.13,.05);Q.metal.add(box,'#c63b34',.3,0,.02,0,0,0,.09,.05,.02);const wm=Q.metal.mesh(MAT.metal);wm.position.set(w,.46,0);g.add(wm);wheels.push(wm);B.metal.add(new T.TorusGeometry(.5,.028,5,18,PI*.85),'#15171d',w,.46,0,0,0,PI*.07)}
 tube(-.62,.46,-.08,.4);tube(-.08,.4,-.3,1.02);tube(-.62,.46,-.27,.92);tube(-.27,.92,.4,.98,.05);tube(-.08,.4,.43,.88,.05);tube(.62,.46,.38,1.14,.05);
 a('wood','#5a2f1c',-.32,1.08,0,.34,.08,.2);a('wood','#5a2f1c',-.4,1.07,0,.12,.1,.24);
 tube(.38,1.14,.35,1.26,.04,'#b9bfcc');a('metal','#b9bfcc',.35,1.27,0,.05,.04,.62);for(const s of[-.3,.3]){a('metal','#b9bfcc',.27,1.27,s,.18,.035,.035);a('wood','#3a2418',.18,1.27,s,.13,.055,.055)}
 a('metal','#c9a45c',.55,1.07,0,.13,.15,.13);a('plain','#fff0c4',.625,1.07,0,.02,.1,.1);B.metal.add(cylG,'#c9a45c',.33,1.32,.2,0,0,0,.055,.05,.055);
 for(const s of[-.16,.16])tube(-1.0,.93,-.38,.9,.03,'#15171d',s);for(let i=0;i<4;i++)a('metal','#15171d',-.96+i*.17,.93,0,.035,.025,.36);tube(-.9,.93,-.62,.46,.025);
 a('wood','#8a6a44',-.73,1.05,0,.36,.2,.34);a('plain','#7a2f35',-.73,1.17,0,.38,.04,.36);
 B.metal.add(new T.TorusGeometry(.13,.018,5,18),'#8a8f9c',-.08,.4,.06);tube(-.08,.4,.06,.24,.03,'#8a8f9c',.09);a('metal','#15171d',.07,.23,.14,.11,.035,.1);tube(-.35,.46,-.5,.02,.03,'#15171d',-.14);
 for(const k in B){const m=B[k].mesh(MAT[k]);m.castShadow=true;g.add(m)}g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);bikeObjs.push({g,home:[x,z,ry],wheels})}
// 桜（手前に来たら薄く）
const trees=[];function sakura(x,z,s=1){const g=new T.Group(),tr=batch(1.2),K='#4a333a';tr.add(Cy(.17,.34,1.5,9),K,0,.75,0);tr.add(Cy(.13,.19,1.2,8),K,.08,1.95,0,0,0,-.13);for(let i=0;i<5;i++){const a=i*1.26+R(.6);tr.add(Cy(.045,.11,1.7,6),K,Math.cos(a)*.62,2.95,Math.sin(a)*.62,Math.sin(a)*.85,0,-Math.cos(a)*.85);tr.add(Cy(.02,.05,1.1,5),K,Math.cos(a)*1.4,3.55,Math.sin(a)*1.4,Math.sin(a)*1.25,0,-Math.cos(a)*1.25)}for(let i=0;i<5;i++){const a=i*1.26;tr.add(Cy(.04,.12,.7,5),K,Math.cos(a)*.35,.12,Math.sin(a)*.35,Math.sin(a)*1.2,0,-Math.cos(a)*1.2)}
 const fm=new T.MeshLambertMaterial({map:blossom,alphaTest:.4,side:T.DoubleSide,transparent:true,emissive:0x3a1a30,emissiveMap:blossom});
 const f=new T.InstancedMesh(cardG,fm,210),D=new T.Object3D(),c=new T.Color();for(let i=0;i<210;i++){const a=R(6.28),r=Math.sqrt(R(1))*2.25,y=3.35+R(-.55,1.25)*(1.25-r/3.2)-(i%11===0?R(.8):0);D.position.set(Math.cos(a)*r,y,Math.sin(a)*r);D.rotation.set(R(-.6,.6),R(-1,1),R(6.28));D.scale.setScalar(R(.55,.95));D.updateMatrix();f.setMatrixAt(i,D.matrix);f.setColorAt(i,c.setScalar(R(.82,1.15)))}
 const t=tr.mesh(new T.MeshStandardMaterial({vertexColors:true,map:TX.wood,roughness:.95,transparent:true}));t.castShadow=true;g.add(t,f);g.position.set(x,0,z);g.scale.setScalar(s);sc.add(g);trees.push({g,m:[fm,t.material],x,z,f})}
[[-18,9.4,.9],[-24,9.2,.95],[-4.8,6.2,.85],[-1,6.4,.8],[15.5,5.3,.85],[21.8,7,1],[-15.8,-7.2,.9],[6.4,-7.4,.85],[-10,17,.9],[1.5,17.5,1],[-35,-7.4,.85],[-43,6,1],[28,6,.95],[37.5,-7.4,.85]].forEach(a=>sakura(...a));
// 空：雲と天の川
const sky=new T.Mesh(new T.SphereGeometry(150,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;
float h3(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1)),f.x),f.y),f.z);}
float fbm(vec3 q){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(q);q*=2.1;a*=.5;}return s;}
void main(){float y=max(p.y,0.);
vec3 c=mix(vec3(.95,.46,.22),vec3(.62,.26,.36),smoothstep(0.,.1,y));c=mix(c,vec3(.25,.17,.44),smoothstep(.07,.24,y));c=mix(c,vec3(.04,.07,.24),smoothstep(.2,.5,y));c=mix(c,vec3(.015,.025,.1),smoothstep(.45,.9,y));
float west=.6+.4*smoothstep(.6,-.8,p.x);c=mix(mix(vec3(.16,.14,.36),vec3(.04,.07,.24),smoothstep(.1,.4,y)),c,mix(west,1.,smoothstep(.15,.4,y)));
float band=exp(-pow((p.y-.62-p.x*.45)*5.,2.));c+=vec3(.1,.1,.2)*band*fbm(p*7.);
float cl=smoothstep(.47,.76,fbm(vec3(p.x*2.6,p.y*9.,p.z*2.6)+3.));vec3 cc=mix(vec3(1.,.5,.35),vec3(.3,.2,.42),smoothstep(.04,.3,y));c=mix(c,cc,cl*.7*smoothstep(0.,.05,p.y)*(1.-smoothstep(.28,.55,p.y)));
gl_FragColor=vec4(pow(c,vec3(.8)),1.);}`}));sc.add(sky);
const sp=[];for(let i=0;i<900;i++){const a=R(6.28),y=R(.06,1),r=Math.sqrt(1-y*y);sp.push(Math.cos(a)*r*140,y*140,Math.sin(a)*r*140)}
const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));const starM=new T.PointsMaterial({color:0xdfe8ff,size:2,sizeAttenuation:false,transparent:true,opacity:.75,fog:false,depthWrite:false});const stars=new T.Points(sg,starM);sc.add(stars);
const dip=new T.Group(),dips=DATA.dipper.map(([x,y])=>{const s=spr(0xfff0b8,7);s.position.set((x-50)*.62,(30-y)*.62,0);dip.add(s);return s});
const dl=new T.Line(new T.BufferGeometry().setFromPoints([...dips,dips[3]].map(s=>s.position)),new T.LineBasicMaterial({color:0xbfd0ff,transparent:true,opacity:.4,fog:false}));dip.add(dl);sc.add(dip);
const mo=new T.Mesh(new T.CircleGeometry(5,48),new T.MeshBasicMaterial({map:tex(256,256,(g,W,H)=>{g.fillStyle='#fffbe6';g.beginPath();g.arc(128,128,126,0,7);g.fill();blot(g,W,H,30,'rgba(150,140,110,.25)',18);g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.beginPath();g.arc(84,104,118,0,7);g.fill()}),transparent:true,fog:false,depthWrite:false}));sc.add(mo);const mog=spr(0x8fa8ff,34,.55);sc.add(mog);
// ---- 人物
const KG={};for(const k in window.KATANA){const d=window.KATANA[k],g=new T.BufferGeometry(),P=new Float32Array(d.p.length),C=new Float32Array(d.p.length),c=new T.Color();for(let i=0;i<d.p.length;i++)P[i]=d.p[i]/10000;d.c.forEach((h,t)=>{c.set('#'+h);for(let v=0;v<3;v++)C.set([c.r,c.g,c.b],t*9+v*3)});g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();KG[k]=g}
function human(o){
 const root=new T.Group(),hip=new T.Group();hip.position.y=.93;root.add(hip);const J={};const G=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.order='YXZ';p.add(g);return g};
 const ol=o.ol!==false,m=(g,c,x,y,z)=>M(g,c,x,y,z,ol);
 const sp=J.sp=G(hip,0,0,0);
 sp.add(m(Cy(.2,.235,.56),o.kimono,0,.3,0));sp.add(m(Cy(.245,.245,.13),o.obi,0,.07,0));
 const col=m(Bx(.05,.3,.04),o.eri,-.055,.46,.185);col.rotation.set(-.12,0,.45);const co2=m(Bx(.05,.3,.04),o.eri,.055,.46,.185);co2.rotation.set(-.12,0,-.45);sp.add(col,co2);
 if(o.haori){for(const s of[-1,1]){const h=m(Bx(.13,.98,.4),o.haori,s*.215,.08,-.03);h.rotation.z=s*.09;sp.add(h)}const bk=J.coat=G(sp,0,.55,-.17);const c=m(Bx(.46,1.05,.07),o.haori,0,-.5,-.03);bk.add(c);bk.add(m(Cy(.07,.07,.03,8),o.eri,0,-.16,-.08));bk.children[1].rotation.x=PI/2;sp.add(m(Bx(.54,.12,.34),o.haori,0,.56,-.01))}
 const hd=J.hd=G(sp,0,.63,0);hd.add(m(Cy(.06,.07,.12,8),o.skin,0,.02,0));const f=m(Sp(.165,16,12),o.skin,0,.2,0);f.scale.set(.94,1.08,.96);hd.add(f);
 for(const s of[-1,1]){const e=M(Sp(.024,8,6),0x1a1530,s*.06,.2,.15,false);e.scale.set(o.cool?1.2:.85,o.cool?.8:1.35,.5);if(o.cool)e.rotation.z=s*.2;hd.add(e);const br=M(Bx(.055,.012,.012),o.hair,s*.062,o.cool?.244:.255,.155,false);br.rotation.z=s*(o.fem?-.05:o.cool?.24:.16);hd.add(br);hd.add(M(Sp(.035,8,6),o.skin,s*.158,.19,0,false))}
 hd.add(M(Bx(.04,.009,.01),0xa8483f,0,.115,.155,false));hd.add(M(new T.ConeGeometry(.014,.04,5),o.skin,0,.165,.165,false));
 // 髪：土台＋束。束は風で揺れる
 const cap=m(new T.SphereGeometry(.182,18,12,0,PI*2,0,PI*.56),o.hair,0,.215,-.018);cap.rotation.x=-.42;hd.add(cap);J.lock=[];
 const lk=(x,y,z,rx,rz,h,r=.045)=>{const g=G(hd,x,y,z);g.rotation.set(rx,0,rz);const c=m(new T.ConeGeometry(r,h,6),o.hair,0,-h/2,0);c.rotation.x=PI;c.scale.z=.6;g.add(c);g.userData=[rx,rz];J.lock.push(g);return g};
 // 後ろ髪：まとまり（面）の下に毛先の束を重ねる
 const flow=len=>{const z=o.haori?-.23:-.19,g=G(hd,0,.27,z);g.rotation.x=.24;g.flow=1;const c=m(Cy(.15,.115,len*.62,10),o.hair,0,-len*.31,-.02);c.scale.z=.42;g.add(c);g.userData=[.24,0];J.lock.push(g);for(let i=0;i<7;i++){const t=m(new T.ConeGeometry(.04,len*(i%2?.5:.4),6),o.hair,(i-3)*.036,-len*.62-len*(i%2?.23:.18),-.02);t.rotation.x=PI;t.scale.z=.5;g.add(t)}};
 const bow=(c,y,z,k=1)=>{for(const s of[-1,1]){const rb=m(new T.ConeGeometry(.075*k,.17*k,4),c,s*.1*k,y,z);rb.rotation.z=s*PI/2;hd.add(rb)}hd.add(m(Sp(.035*k,8,6),c,0,y,z))};
 if(o.style==='long'){ // 朔：分け目のある前髪と長い黒髪
  [[-.13,.33,.085,.55,.19],[-.085,.355,.12,.75,.12],[-.035,.368,.14,.9,.1],[.035,.368,.14,-.9,.1],[.085,.355,.12,-.75,.12],[.13,.33,.085,-.55,.17]].forEach(([x,y,z,rz,h])=>lk(x,y,z,-.3,rz,h,.042));
  lk(-.17,.3,.05,-.05,-.05,.46,.04);lk(.172,.29,.03,0,.05,.34,.035);for(const s of[-1,1])lk(s*.17,.27,-.11,.5,s*.1,.46,.05);flow(o.long||.8)}
 else if(o.style==='hime'){ // 千代：ぱっつん前髪と姫カットの長髪、白いリボン
  for(let i=0;i<7;i++){const a=(i-3)*.27;lk(Math.sin(a)*.155,.34,Math.cos(a)*.14,-.2,a*.12,.115,.038)}for(const s of[-1,1]){lk(s*.165,.27,.055,0,s*.03,.3,.05);lk(s*.17,.27,-.11,.46,s*.12,.44,.05)}flow(o.long||.74);bow(o.rib,.4,-.08,1.15)}
 else if(o.style==='braid'){ // 紬：横分けの前髪と二本の三つ編み
  for(let i=0;i<6;i++){const a=(i-2.5)*.3;lk(Math.sin(a)*.155,.345,Math.cos(a)*.138,-.2,a*.25+.3,.11+(i%3)*.012,.04)}
  for(const s of[-1,1]){const g=G(hd,s*.15,.17,-.02);g.userData=[-.12,s*.1];g.rotation.set(-.12,0,s*.1);for(let i=0;i<7;i++){const b=m(Sp(.058-i*.004,8,6),o.hair,s*(i%2?.018:-.008),-i*.062,i*.014);b.scale.y=1.2;g.add(b)}g.add(m(Sp(.032,8,6),o.rib,s*.004,-.44,.1));const t=m(new T.ConeGeometry(.038,.11,6),o.hair,0,-.51,.11);t.rotation.x=PI;g.add(t);J.lock.push(g)}bow(o.rib,.36,-.19,.8)}
 else if(o.style==='bob'){for(let i=0;i<7;i++){const a=(i-3)*.27;lk(Math.sin(a)*.155,.34,Math.cos(a)*.14,-.2,a*.1,.11,.038)}for(let i=0;i<11;i++){const a=PI/2+i*PI/10;lk(Math.sin(a)*.165,.3,Math.cos(a)*.16,.04,0,.24,.06)}hd.add(m(Cy(.17,.19,.13,16),o.hat,0,.4,0));hd.add(m(Cy(.34,.34,.022,20),o.hat,0,.345,0));hd.add(m(Cy(.192,.192,.04,16),o.rib,0,.37,0))}
 else if(o.fem){for(let i=0;i<7;i++){const a=(i-3)*.3;lk(Math.sin(a)*.155,.335,Math.cos(a)*.135,-.18,a*.2,.13,.036)}for(const s of[-1,1])lk(s*.165,.27,.045,0,s*.04,.32,.045);const bn=m(Sp(.1,12,8),o.hair,0,.3,-.2);bn.scale.set(1.25,1,.8);hd.add(bn);for(let i=0;i<5;i++)lk((i-2)*.055,.2,-.15,.12,(i-2)*-.05,.42,.06);bow(o.rib,.39,-.2)}
 else{for(let i=0;i<6;i++){const a=(i-2.5)*.38;lk(Math.sin(a)*.155,.35,Math.cos(a)*.14,-.28,a*.42+.12,i===1||i===3?.18:.14,.044)}for(let i=0;i<8;i++){const a=PI+(i-3.5)*.42;lk(Math.sin(a)*.165,.25-Math.abs(i-3.5)*.008,Math.cos(a)*.16,.5*-Math.cos(a)*.7,Math.sin(a)*.4,.18,.05)}for(let i=0;i<4;i++){const a=i*1.5+.4;const c=m(new T.ConeGeometry(.05,.14,5),o.hair,Math.sin(a)*.07,.4,Math.cos(a)*.07-.03);c.rotation.set(Math.cos(a)*.9-.4,0,-Math.sin(a)*.9);hd.add(c)}if(o.hat){hd.add(m(Cy(.17,.18,.15,14),o.hat,0,.38,0));hd.add(m(Cy(.29,.29,.02,16),o.hat,0,.31,0))}}
 // 左肩の袖鎧と、羽織の桜
 if(o.armor){for(let i=0;i<3;i++){const pl=m(Bx(.2,.075,.3-i*.01),0x1b1a2c,.295+i*.018,.53-i*.078,0);pl.rotation.z=.42;sp.add(pl);const tr=m(Bx(.205,.014,.305-i*.01),0xb8475d,.281+i*.018,.5-i*.078,0);tr.rotation.z=.42;sp.add(tr)}}
 if(o.sakura){const fl=(x,y,z,k,p)=>{for(let i=0;i<5;i++){const a=i*PI*.4;p.add(M(new T.CircleGeometry(.026*k,8),new T.MeshBasicMaterial({color:0xf3b4c6,side:T.DoubleSide}),x+Math.sin(a)*.029*k,y+Math.cos(a)*.029*k,z,false))}};fl(-.1,-.72,-.072,1.3,J.coat);fl(.11,-.86,-.072,1,J.coat);fl(.02,-.93,-.072,.7,J.coat);fl(-.215,-.22,.173,.9,sp)}
 // 肩：鎖骨（肩甲帯）→上腕→前腕→手。腕を上げる・前に出すと肩甲帯が一緒に動く
 const arm=s=>{const cl=G(sp,s*.07,.52,0),sc2=m(Sp(.085,10,8),o.haori||o.kimono,s*.1,-.07,-.12);sc2.scale.set(1,1.25,.5);sc2.rotation.z=s*.35;cl.add(sc2);
  const a=G(cl,s*.175,0,0);a.add(m(Sp(.085,10,8),o.haori||o.kimono,0,0,0));a.add(m(Cy(.075,.085,.28,8),o.haori||o.kimono,0,-.13,0));const e=G(a,0,-.27,0);const sl=m(Bx(.13,.3,.3),o.haori||o.kimono,0,-.12,-.07);e.add(sl);e.add(m(Cy(.042,.036,.24,7),o.skin,0,-.19,.02));const h=G(e,0,-.32,.02);
  if(o.sword){ // 柄の軸に指4本と親指を巻きつける
   const gr=G(h,0,0,0);gr.rotation.x=2.15;const palm=m(Bx(.036,.13,.075),o.skin,s*.047,0,0);gr.add(palm);
   for(let i=0;i<4;i++)for(let k=0;k<4;k++){const t=.75+k*.85,r=.045,q=m(Bx(.027,.028,.044),o.skin,Math.cos(t)*r*s,.048-i*.032,Math.sin(t)*r);q.rotation.y=-t*s;gr.add(q)}
   for(let k=0;k<3;k++){const t=-.8-k*.75,q=m(Bx(.028,.034,.042),o.skin,Math.cos(t)*.047*s,.062-k*.012,Math.sin(t)*.047);q.rotation.y=-t*s;gr.add(q)}}
  else{h.add(m(Bx(.07,.09,.06),o.skin,0,0,0));h.add(m(Bx(.025,.06,.03),o.skin,-s*.045,.01,.03))}
  return[a,e,h,cl]};
 [J.aR,J.eR,J.hR,J.cR]=arm(-1);[J.aL,J.eL,J.hL,J.cL]=arm(1);
 const leg=s=>{const a=G(hip,s*.115,0,0);a.add(m(Cy(.135,.18,.46,9),o.hakama,0,-.22,0));const k=G(a,0,-.44,0);k.add(m(Cy(.18,.225,.32,9),o.hakama,0,-.13,0));k.add(m(Cy(.06,.065,.22,8),o.boot,0,-.34,0));const ft=G(k,0,-.45,.0);ft.add(m(Bx(.11,.09,.26),o.boot,0,.0,.05));return[a,k,ft]};
 [J.lR,J.kR,J.fR]=leg(-1);[J.lL,J.kL,J.fL]=leg(1);
 if(o.fem){const sk=J.sk=m(Cy(.24,.44,.8,14),o.hakama,0,-.4,0);hip.add(sk)}
 if(o.sword){ // 日本刀：Blender で作ったメッシュ（blender/katana.py → katana_mesh.js）
  const L=(o.blade||1.1)/1.1,toon=new T.MeshToonMaterial({vertexColors:true,gradientMap:gm,side:T.DoubleSide}),steel=new T.MeshPhongMaterial({vertexColors:true,specular:0xffffff,shininess:110,emissive:0x1c2233,flatShading:true,side:T.DoubleSide}),edge=new T.MeshBasicMaterial({color:0xdce8ff,side:T.DoubleSide});
  const part=(k,mat)=>new T.Mesh(KG[k],mat);
  const s=J.sw=new T.Group(),bl=new T.Group();bl.add(part('steel',steel),part('edge',edge));bl.position.y=.12;bl.scale.y=L;const hv=part('hilt',toon);hv.position.y=.12;s.add(bl,hv);s.rotation.x=2.15;J.hR.add(s);J.blade=edge;
  const sh=J.sh=G(hip,.27,.06,.02);sh.rotation.set(-2.0,0,-.12);const sy=part('saya',toon);sy.scale.y=L;sh.add(sy);
  const hl=J.hl=G(sh,0,0,0);hl.add(part('hilt',toon))}
 root.traverse(q=>{if(q.isMesh){q.geometry.computeBoundingSphere();if(q.geometry.boundingSphere.radius<.09){q.castShadow=false;if(q.material!==outM)for(const c of[...q.children])if(c.material===outM)q.remove(c)}else if(q.material===outM)q.castShadow=false}});
 root.scale.setScalar(o.s||1);sc.add(root);
 const P={};return{root,hip,J,P,t:R(9),
  pose(q,k){for(const n in Z)P[n]=(P[n]??Z[n])+((q[n]??Z[n])-(P[n]??Z[n]))*k;this.put()},
  put(){hip.position.y=.93+P.y;J.sp.rotation.set(P.bx,P.by,P.bz);J.hd.rotation.set(P.hx,P.hy,0);J.aR.rotation.set(P.rx,P.ry,P.rz);J.eR.rotation.x=P.re;J.hR.rotation.set(P.rh,0,0);J.aL.rotation.set(P.lx,P.ly,P.lz);J.eL.rotation.x=P.le;J.lR.rotation.set(P.ax,0,-P.sp);J.kR.rotation.x=P.ak;J.lL.rotation.set(P.cx,0,P.sp);J.kL.rotation.x=P.ck;J.fR.rotation.x=-(P.ax+P.ak)*.7;J.fL.rotation.x=-(P.cx+P.ck)*.7;girdle(J);if(J.sw&&P.grip>.01)twoHand(J,P.grip);hip.rotation.x=P.fx;hip.rotation.z=P.fz;hip.rotation.y=P.fy;if(J.sk){J.sk.rotation.x=(P.ax+P.cx)*.3;J.sk.scale.z=1+Math.abs(P.ax-P.cx)*.25}},
  wind(t,v){J.lock.forEach((g,i)=>{const u=g.userData;if(g.flow){g.rotation.x=u[0]+v*.55+Math.max(0,-J.hd.rotation.x)+Math.sin(t*3+i)*.025;g.rotation.z=u[1]+Math.sin(t*2.3+i)*.03;return}g.rotation.x=u[0]+Math.sin(t*3+i)*.05+v*.35*(g.position.z<0?1:.25);g.rotation.z=u[1]+Math.sin(t*2.3+i*1.7)*.05});if(J.coat)J.coat.rotation.x=.08+v*.5+Math.sin(t*2.6)*.05}}}
const Z={y:0,bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.1,re:-.25,rh:0,lx:0,ly:0,lz:.1,le:-.25,ax:0,ak:0,cx:0,ck:0,sp:.03,fx:0,fy:0,fz:0,grip:0};
// 肩甲上腕リズム：腕の向きに合わせて鎖骨を挙上・前突させる
const _v=new T.Vector3(),_t=new T.Vector3(),_p=new T.Vector3(),_e=new T.Vector3(),_q=new T.Quaternion(),_r=new T.Quaternion(),DOWN=new T.Vector3(0,-1,0),XA=new T.Vector3(1,0,0);
function girdle(J){for(const[a,c,s]of[[J.aR,J.cR,-1],[J.aL,J.cL,1]]){_v.copy(DOWN).applyQuaternion(a.quaternion);const up=Math.max(0,Math.acos(Math.max(-1,Math.min(1,-_v.y)))-.5);c.rotation.set(0,-s*Math.max(0,_v.z)*.28,s*up*.24)}}
// 2関節の逆運動学：手首を sp 座標の T へ。肘は外下（s=左+1/右-1）
function reach(J,a,e,c,s,T3v,w){_t.copy(T3v).sub(c.position).applyQuaternion(_q.copy(c.quaternion).invert()).sub(a.position);
 const L1=.27,L2=Math.hypot(.32,.02),d=Math.max(.12,Math.min(L1+L2-.004,_t.length())),bend=Math.acos(Math.max(-1,Math.min(1,(d*d-L1*L1-L2*L2)/(2*L1*L2))))-Math.atan2(.02,.32);
 _v.set(0,-.32,.02).applyAxisAngle(XA,-bend).add(_e.set(0,-L1,0)).normalize();_t.normalize();_q.setFromUnitVectors(_v,_t);
 _e.set(0,-1,0).applyQuaternion(_q).addScaledVector(_t,-_e.dot(_t)).normalize();_p.set(.8*s,-.7,-.4).addScaledVector(_t,-_p.dot(_t)).normalize();
 let ang=Math.acos(Math.max(-1,Math.min(1,_e.dot(_p))));if(_v.crossVectors(_e,_p).dot(_t)<0)ang=-ang;_q.premultiply(_r.setFromAxisAngle(_t,ang));
 a.quaternion.slerp(_q,w);e.rotation.x+=(-bend-e.rotation.x)*w}
// 両手持ち：届かない分は右手を体の中心へ寄せてから、左手を柄尻へ
const _h=new T.Vector3(),_s=new T.Vector3(),_w=new T.Vector3();
function twoHand(J,w){for(let n=0;n<4;n++){J.sp.updateWorldMatrix(true,true);_h.set(0,-.125,0);J.sw.localToWorld(_h);J.sp.worldToLocal(_h);_s.copy(J.aL.position).applyQuaternion(J.cL.quaternion).add(J.cL.position);
  const over=_h.distanceTo(_s)-.575;if(over<=.004)break;J.hR.getWorldPosition(_w);J.sp.worldToLocal(_w);_w.addScaledVector(_s.sub(_h).normalize(),over*1.15);reach(J,J.aR,J.eR,J.cR,-1,_w,w);girdle(J)}
 J.sp.updateWorldMatrix(true,true);_h.set(0,-.125,0);J.sw.localToWorld(_h);J.sp.worldToLocal(_h);reach(J,J.aL,J.eL,J.cL,1,_h,w);girdle(J);
 J.sp.updateWorldMatrix(true,true);_h.set(0,-.125,0);J.sw.localToWorld(_h);J.sp.worldToLocal(_h);reach(J,J.aL,J.eL,J.cL,1,_h,w);
}

const walk=(t,a)=>{const s=Math.sin(t),c=Math.cos(t);return{y:-.03*a+Math.abs(s)*.035*a,by:s*.16*a,bx:.1*a,hy:-s*.12*a,ax:-s*.72*a,ak:(c>0?c*.95:0)*a+.08,cx:s*.72*a,ck:(c<0?-c*.95:0)*a+.08,rx:s*.55*a,lx:-s*.55*a,re:-.5,le:-.5}};
const saku=human({kimono:0x2a2c48,obi:0x8a2a3c,eri:0xEDE1CB,haori:0x1d3566,hakama:0x262844,boot:0x231a22,skin:0xf4d3b8,hair:0x17162a,sword:true,blade:1.1,style:'long',cool:true,armor:true,sakura:true});
const chiyo=human({fem:true,kimono:0xb8475d,obi:0xF5AD16,eri:0xfff5e4,hakama:0x5a3566,boot:0x3a221c,skin:0xf7d5b8,hair:0x2e1c26,rib:0xf7efe0,s:.94,style:'hime',sword:true,blade:.84});chiyo.J.sw.visible=false;
const tsumugi=human({fem:true,kimono:0x6d9fae,obi:0xEDB5C7,eri:0xfff5e4,hakama:0x355a63,boot:0x3a221c,skin:0xf7d5b8,hair:0x4a3028,rib:0xD84335,s:.92,style:'braid'});
const folk=[human({ol:false,kimono:0x6b5a4a,obi:0x2a2230,eri:0xdccfb4,haori:0x4a4f5e,hakama:0x33364f,boot:0x2a1c17,skin:0xe8bf9c,hair:0x2a2430,hat:0x2c2a38}),human({ol:false,fem:true,kimono:0x8472B0,obi:0xE98439,eri:0xfff5e4,hakama:0x4b3b70,boot:0x3a221c,skin:0xf2cba8,hair:0x2a2030,rib:0xF5AD16,s:.93}),human({ol:false,kimono:0x3f7d6a,obi:0x2a2230,eri:0xdccfb4,hakama:0x4a4238,boot:0x2a1c17,skin:0xe8bf9c,hair:0x3a2c28,s:.78})];
// 猫
const cat=(()=>{const g=new T.Group(),K=0x2b2b3c;const bd=M(Sp(.16,10,8),K,0,.24,0);bd.scale.set(.8,.8,1.5);g.add(bd);const hd=new T.Group();hd.position.set(0,.33,.22);g.add(hd);hd.add(M(Sp(.12,10,8),K,0,.03,.02));for(const s of[-1,1]){hd.add(M(new T.ConeGeometry(.045,.09,4),K,s*.065,.15,.02,false));hd.add(M(Sp(.018,6,5),new T.MeshBasicMaterial({color:0xffe08a}),s*.045,.05,.125,false))}const lg=[];for(const[x,z]of[[-.07,.14],[.07,.14],[-.07,-.14],[.07,-.14]]){const q=new T.CylinderGeometry(.03,.03,.2,6);q.translate(0,-.1,0);const l=M(q,K,x,.2,z,false);lg.push(l);g.add(l)}const tq=new T.CylinderGeometry(.02,.03,.36,6);tq.translate(0,.18,0);const tl=M(tq,K,0,.28,-.22,false);tl.rotation.x=-.4;g.add(tl);sc.add(g);return{g,bd,hd,lg,tl}})();
// ---- 市電
const tram=new T.Group();{const B={wood:batch(1.6),metal:batch(1),brick:batch(1)},K=[];const a=(k,c,x,y,z,sx,sy,sz)=>B[k].add(box,c,x,y,z,0,0,0,sx,sy,sz);
 a('wood','#2f6257',0,.95,0,6.4,1,1.9);a('wood','#d8c9a6',0,1.45,0,6.46,.12,1.96);a('wood','#4b2f26',0,2.42,0,6.5,.14,1.95);a('metal','#5a5058',0,2.56,0,6.9,.14,2.15);a('wood','#59463d',0,2.75,0,5,.24,1.3);a('metal','#3a3f52',0,2.9,0,5.3,.08,1.5);
 for(const z of[-.93,.93]){a('wood','#d8c9a6',0,2.28,z,6.4,.16,.08);for(let i=0;i<=7;i++)a('wood','#6a4a34',-3.05+i*.871,1.9,z,.14,.8,.09);for(let i=0;i<14;i++)a('metal','#c9a45c',-3+i*.46,.95,z*1.03,.03,.82,.02);a('metal','#c9a45c',0,.5,z*1.03,6.4,.05,.03)}
 for(const x of[-2.2,-1.3,1.3,2.2])for(const z of[-.78,.78])B.metal.add(cylG,'#22242e',x,.3,z,PI/2,0,0,.3,.12,.3);a('metal','#1b1f2c',0,.45,0,5.6,.2,1.3);B.metal.add(cylG,'#22242e',0,3.5,0,0,0,.5,.025,1.3,.025);
 for(const k in B)tram.add(B[k].mesh(MAT[k]));for(const z of[-.9,.9])for(let i=0;i<7;i++){const w=new T.Mesh(new T.PlaneGeometry(.73,.66),winMs[i%3===1?1:0]);w.position.set(-2.61+i*.871,1.9,z);if(z<0)w.rotation.y=PI;tram.add(w)}
 for(let i=0;i<9;i++){const p=new T.Mesh(new T.PlaneGeometry(.34,.14),winMs[0]);p.position.set(-2+i*.5,2.76,.66);tram.add(p)}
 {const q=(x,y,z,sx,sy,rz)=>{const m=M(Bx(sx,sy,.035),0x14161c,x,y,z,false);m.rotation.z=rz;tram.add(m)};for(const z of[-.35,.35]){q(-.3,3.4,z,.04,1.05,.55);q(.3,3.4,z,.04,1.05,-.55);q(-.3,4.15,z,.04,.8,-.55);q(.3,4.15,z,.04,.8,.55)}const bar=M(Bx(.1,.05,1.3),0x14161c,0,4.5,0,false);tram.add(bar)}
 for(const x of[-3.24,3.24]){const h=new T.Mesh(Sp(.14,10,8),new T.MeshBasicMaterial({color:0xfff0c4}));h.position.set(x,1,0);const g=spr(0xffe0a0,1.6,.6);g.position.copy(h.position);tram.add(h,g)}tram.position.set(-70,0,-5.5);sc.add(tram)}
// ---- 手掛かりの光
const clueObj=DATA.clues.map((c,i)=>{const g=new T.Group();const it=M(i===0?Bx(.42,.03,.42):Bx(.46,.03,.3),[0xffffff,0xf5ead2,0xEDE1CB][i],0,0,0);it.rotation.x=.7;g.add(it,spr(0xffe9a8,1.7,.8));const p=new T.Mesh(Cy(.16,.3,3,10,1),glow(0xffe9a8,.16));p.position.y=.6;g.add(p);g.position.set(c.x,1.25,c.z-.3);sc.add(g);return g});
const guide=new T.Group();{const s=new T.Shape();s.moveTo(0,.42);s.lineTo(.3,-.18);s.lineTo(0,-.04);s.lineTo(-.3,-.18);const m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:0xffe9a8,transparent:true,opacity:.9,depthWrite:false}));m.rotation.x=PI/2;m.position.z=1.15;m.position.y=.06;guide.add(m);sc.add(guide)}
// 結界の幕
const veils=[[2.4,11.6,PI/2,3.6],[10,7,0,4]].map(([x,z,r,w])=>{const m=new T.Mesh(new T.PlaneGeometry(w,2.4,12,1),new T.MeshBasicMaterial({color:0x1a1238,transparent:true,opacity:.82,side:T.DoubleSide,depthWrite:false}));m.position.set(x,1.2,z);m.rotation.y=r;const e=new T.Mesh(new T.PlaneGeometry(w,.12),glow(0xD84335,.9));e.position.y=1.2;m.add(e);sc.add(m);return m});
// ---- 怪異
const inkM=toon(0x15122c),paperM=new T.MeshToonMaterial({color:0xf3e9d6,gradientMap:gm,side:T.DoubleSide});
const eyeM=c=>new T.MeshBasicMaterial({color:c});
function mkEnemy(k){const g=new T.Group(),v={g,k,parts:[],eyes:eyeM(0xff5a48)};
 if(k==='kami'){const c=v.core=M(Sp(.42,14,10),inkM,0,1,0);g.add(c);for(let i=0;i<14;i++){const p=M(Bx(.5,.72,.015),paperM,0,0,0);p.userData=[i*.9,R(.3,1.8),R(.45,.75)];g.add(p);v.parts.push(p)}for(const s of[-1,1]){const e=M(Bx(.15,.05,.05),v.eyes,s*.14,1.1,.4,false);e.rotation.z=s*.35;g.add(e)}}
 if(k==='hi'){const c=v.core=new T.Group();c.position.y=1.25;const lm=v.lm=new T.MeshBasicMaterial({color:0xff9a48});for(let i=0;i<6;i++){const r=[.3,.42,.48,.48,.42,.3][i];c.add(M(Cy(r,r,.15,12),i%2?lm:toon(0xb8432f),0,-.4+i*.155,0))}c.add(M(Cy(.24,.24,.1,10),inkM,0,.48,0),M(Cy(.24,.24,.1,10),inkM,0,-.52,0));for(const s of[-1,1]){const e=M(Sp(.09,8,6),eyeM(0x15122c),s*.17,.08,.44,false);e.scale.y=1.5;c.add(e)}const tg=M(Bx(.2,.34,.06),0xD84335,0,-.25,.5);v.tongue=tg;c.add(tg);g.add(c);v.fl=spr(0xffb04a,2.4,.8);v.fl.position.y=1.3;g.add(v.fl);for(let i=0;i<6;i++){const p=M(new T.ConeGeometry(.1,.8,6),inkM,0,.4,0);p.rotation.x=PI;p.userData=[i*1.05];g.add(p);v.parts.push(p)}}
 if(k==='boss'){const c=v.core=new T.Group();c.position.y=2.1;const f=M(Sp(.85,22,16),toon(0xf0e4cd),0,0,0);f.scale.set(.85,1.12,.5);c.add(f);for(const s of[-1,1]){const e=M(Sp(.17,10,8),eyeM(0x120d20),s*.3,.12,.36,false);e.scale.set(1.25,.5,.5);e.rotation.z=s*.35;c.add(e);const pu=M(Sp(.05,8,6),v.eyes,s*.3,.12,.46,false);c.add(pu);const ck=M(Bx(.07,.34,.05),0xD84335,s*.36,-.24,.36,false);ck.rotation.z=s*.25;c.add(ck);const h=M(new T.ConeGeometry(.12,.75,7),0x33244c,s*.42,1,0);h.rotation.z=-s*.35;c.add(h);const bw=M(Bx(.3,.07,.06),0x15122c,s*.3,.4,.4,false);bw.rotation.z=-s*.3;c.add(bw)}const mo=M(Bx(.4,.07,.06),0x8a2230,0,-.55,.34,false);c.add(mo);const cr=M(Bx(.03,.7,.03),0x6a5648,.12,.55,.4,false);cr.rotation.z=.3;c.add(cr);g.add(c);
  for(let i=0;i<9;i++){const r=new T.Group();r.userData=[i*PI*2/9];for(let j=0;j<10;j++){const s=M(Bx(Math.max(.1,.34-j*.028),.5,Math.max(.07,.16-j*.01)),inkM,0,0,0,j<6);s.visible=j<6;r.add(s)}g.add(r);v.parts.push(r)}v.pp=[];for(let i=0;i<10;i++){const p=M(Bx(.34,.46,.015),paperM,0,0,0);g.add(p);v.pp.push(p)}
  v.mouth=mo;const D2=new T.Object3D();v.D=D2;
  v.spit=new T.InstancedMesh(new T.PlaneGeometry(.3,.42),paperM,70);v.spit.frustumCulled=false;v.spit.visible=false;g.add(v.spit);
  v.coil=[];for(let i=0;i<4;i++){const t=new T.Mesh(new T.TorusGeometry(1,.09,6,28),new T.MeshBasicMaterial({color:0xf3e9d6,transparent:true,opacity:.8,depthWrite:false}));t.visible=false;g.add(t);v.coil.push(t)}
  v.orbs=[];for(let i=0;i<6;i++){const o=M(Sp(.34,14,10),inkM,0,0,0);o.add(new T.Mesh(Sp(.5,12,8),glow(0x8a5ac8,.35)));o.visible=false;g.add(o);v.orbs.push(o)}
  v.sh=new T.Mesh(Sp(1.75,24,16),glow(0xEDE1CB,.22));v.sh.position.y=1.6;g.add(v.sh);v.ring=new T.Mesh(new T.TorusGeometry(1.8,.04,6,40),glow(0xfff3c4,.9));v.ring.rotation.x=PI/2;v.ring.position.y=1.5;g.add(v.ring);v.weak=spr(0xff6a4a,2.6,0);v.weak.position.set(0,2.1,.5);g.add(v.weak)}
 sc.add(g);
 // 予兆の床
 const mk=(geo,c)=>{const a=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide,fog:false})),z=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide,fog:false}));const h=new T.Group();h.add(a,z);h.position.y=.07;h.visible=false;sc.add(h);h.fill=z;return h};
 v.tele={};for(const m of DATA.enemies[k].moves){let ge;if(m.k==='fan'){ge=new T.CircleGeometry(m.len,28,PI/2-m.half,m.half*2);ge.rotateX(PI/2)}else if(m.k==='ring'){ge=new T.CircleGeometry(m.len,40);ge.rotateX(PI/2)}else{const w=m.wid||1.3,n=m.len||m.dist+.8;ge=new T.PlaneGeometry(w,n);ge.rotateX(PI/2);ge.translate(0,0,n/2)}v.tele[m.k]=mk(ge,m.parry?0xffe08a:0xff3a2a)}
 v.kill=()=>{sc.remove(g);for(const k in v.tele)sc.remove(v.tele[k])};return v}
// ---- 粒子
const N=220,pm=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.95,depthWrite:false}),N);pm.frustumCulled=false;sc.add(pm);const pt=Array.from({length:N},()=>({l:0}));let pi=0;const D=new T.Object3D(),K=new T.Color();for(let i=0;i<N;i++)pm.setColorAt(i,K.set(0xffffff));
function burst(x,y,z,c,n=10,v=4,s=.14,g=6,l=.5){for(let i=0;i<n;i++){const p=pt[pi],a=Math.random()*6.28,u=Math.random();Object.assign(p,{x,y,z,vx:Math.cos(a)*v*(.3+u),vy:v*(.2+Math.random()*.8),vz:Math.sin(a)*v*(.3+u),s:s*(.6+u*.8),g,l:l*(.6+u*.6),L:l,r:Math.random()*6});pm.setColorAt(pi,K.set(Array.isArray(c)?c[i%c.length]:c));pi=(pi+1)%N}pm.instanceColor.needsUpdate=true}
const NP=130,pe=new T.InstancedMesh(new T.PlaneGeometry(.13,.09),new T.MeshBasicMaterial({color:0xffc6d6,side:T.DoubleSide}),NP);pe.frustumCulled=false;sc.add(pe);const pet=Array.from({length:NP},()=>[Math.random()*30-15,Math.random()*9,Math.random()*30-15,Math.random()*9]);
// 斬撃
const arcs=Array.from({length:8},()=>{const g=new T.RingGeometry(1.25,2.5,28,1,-1.35,2.7);const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const a=(Math.atan2(p.getY(i),p.getX(i))+1.35)/2.7,r=Math.hypot(p.getX(i),p.getY(i))>1.9?1:.05,v=Math.pow(Math.max(a,0),1.6)*r;c.push(v,v,v)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.visible=false;sc.add(m);m.rotation.order='YXZ';return{m,t:0}});let ai=0;
/* 筆で描いたような斬撃：墨のかすれ＋朱の縁、火の粉、煙 */
const inkT=tex(512,128,(g,W,H)=>{g.clearRect(0,0,W,H);g.lineCap='round';{const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(12,6,8,0)');gr.addColorStop(.25,'rgba(12,6,8,.92)');gr.addColorStop(1,'rgba(12,6,8,.98)');g.fillStyle=gr;g.beginPath();g.moveTo(0,H*.62);g.quadraticCurveTo(W*.6,H*.12,W-6,H*.14);g.lineTo(W-2,H*.86);g.quadraticCurveTo(W*.6,H*.9,0,H*.66);g.fill();g.strokeStyle=(()=>{const o=g.createLinearGradient(0,0,W,0);o.addColorStop(.1,'rgba(232,104,36,0)');o.addColorStop(1,'rgba(255,138,48,1)');return o})();g.lineWidth=7;g.beginPath();g.moveTo(W*.1,H*.68);g.quadraticCurveTo(W*.6,H*.93,W-3,H*.88);g.stroke()}for(let i=0;i<150;i++){const v=Math.pow(Math.random(),.7),y=H-v*H*.9-6,x0=Math.random()*W*.55,x1=Math.min(W-4,x0+W*(.2+Math.random()*.7)),hot=v<.14||Math.random()<.06,gr=g.createLinearGradient(x0,0,x1,0),col=hot?'214,92,34':'16,8,10';gr.addColorStop(0,`rgba(${col},0)`);gr.addColorStop(.6,`rgba(${col},${.35+Math.random()*.4})`);gr.addColorStop(1,`rgba(${col},${.7+Math.random()*.3})`);g.strokeStyle=gr;g.lineWidth=1+Math.random()*Math.random()*11;g.beginPath();g.moveTo(x0,y+(Math.random()-.5)*8);g.bezierCurveTo((x0+x1)/2,y+(Math.random()-.5)*14,x1-30,y+(Math.random()-.5)*6,x1,y);g.stroke()}});
const inks=Array.from({length:8},()=>{const g=new T.RingGeometry(1.05,2.65,40,1,-1.75,3.3),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<uv.count;i++){const x=p.getX(i),y=p.getY(i);uv.setXY(i,(Math.atan2(y,x)+1.75)/3.3,1-(Math.hypot(x,y)-1.05)/1.6)}const m=new T.Mesh(g,new T.MeshBasicMaterial({map:inkT,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));m.visible=false;m.renderOrder=3;m.rotation.order='YXZ';sc.add(m);return{m,t:0}});let ii=0;
const smT=tex(128,128,(g,W)=>{g.clearRect(0,0,W,W);for(let i=0;i<14;i++){const x=34+Math.random()*60,y=34+Math.random()*60,r=16+Math.random()*22,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(150,138,138,.55)');gr.addColorStop(1,'rgba(150,138,138,0)');g.fillStyle=gr;g.fillRect(0,0,W,W)}});
const smokes=Array.from({length:24},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:smT,transparent:true,depthWrite:false}));s.visible=false;sc.add(s);return{s,t:0}});let smi=0;
const inkStep=dt=>{for(const q of inks){if(q.t<=0)continue;q.t-=dt;const age=.46-q.t;q.m.geometry.setDrawRange(0,Math.ceil(40*Math.min(1,age/.1))*6);q.m.material.opacity=Math.min(1,q.t/.26);q.m.scale.multiplyScalar(1+dt*.18);if(q.t<=0)q.m.visible=false}
 for(const q of smokes){if(q.t<=0)continue;q.t-=dt;const k=1-q.t/q.L;q.s.position.y+=dt*.55;q.s.scale.setScalar(q.sz*(.5+k*1.1));q.s.material.opacity=.9*Math.sin(Math.PI*Math.min(1,k*.9+.1));q.s.material.rotation+=dt*.5;if(q.t<=0)q.s.visible=false}};
function slash(x,y,z,a,tilt,c,s=1,flip=1){{const q=inks[ii++%inks.length];q.t=.46;q.m.visible=true;q.m.position.set(x,y,z);q.m.rotation.set(-PI/2,a-PI/2,0);q.m.rotateX(tilt+(Math.abs(tilt)<.8?.5:0));q.m.scale.set(s,s*flip,s);q.m.geometry.setDrawRange(0,0);
 for(let i=0;i<4;i++){const b=a+(i-1.5)*.5*flip,r=2.05*s,sx=x+Math.sin(b)*r,sz=z+Math.cos(b)*r,k=smokes[smi++%24];k.t=k.L=.45+Math.random()*.25;k.sz=(.85+Math.random()*.6)*s;k.s.position.set(sx,y-.35+Math.random()*.3,sz);k.s.visible=true;k.s.material.opacity=0;burst(sx,y,sz,['#ffb04a','#ff6a2a','#ffe2a0'],3,2.6,.05,3,.55)}}const q=arcs[ai++%arcs.length];q.t=q.T=.2;q.m.visible=true;q.m.position.set(x,y,z);q.m.rotation.set(-PI/2,a-PI/2,0);q.m.rotateX(tilt);q.m.scale.set(s,s*flip,s);q.m.material.color.set(c)}
const shock=Array.from({length:4},()=>{const m=new T.Mesh(new T.RingGeometry(.85,1,40),glow(0xffffff,1));m.rotation.x=-PI/2;m.visible=false;sc.add(m);return{m,t:0}});let si=0;
function ring(x,y,z,c,s=3){const q=shock[si++%4];q.t=.35;q.s=s;q.m.visible=true;q.m.position.set(x,y,z);q.m.material.color.set(c)}
const c3=(x,y,z)=>new T.Vector3(x,y,z),lk=c3(0,2,0),cp=c3(-20,2,8);const tmp=c3(0,0,0);
function proj(x,y,z){tmp.set(x,y,z).project(cam);return[(tmp.x*.5+.5)*host.clientWidth,(-tmp.y*.5+.5)*host.clientHeight,tmp.z<1]}
const guest=human({fem:true,kimono:0xb7a488,obi:0x6e8a50,eri:0xfff5e4,hakama:0x8c7a62,boot:0x3a221c,skin:0xf7d5b8,hair:0x1c141c,hat:0x8a6440,rib:0x3a2416,style:'bob',s:.92});guest.root.position.set(-24.45,0,-3.9);guest.root.rotation.y=PI/2;
folk[0].root.add(umbrella(0x3c3a68));folk[1].root.add(umbrella(0xa8384a));for(const h of[folk[0],folk[1]])h.umb=h.root.children[h.root.children.length-1],h.umb.position.set(-.2,2.12,.12);
// ---- 喫茶「星待ち」の店内（千代と話すあいだだけ映す）
const cafe=new T.Group();{const B={wood:batch(1.6),plaster:batch(3),plain:batch(1),metal:batch(1)},a=(k,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>B[k].add(box,c,x,y,z,rx,ry,rz,sx,sy,sz),cy=(k,c,x,y,z,r,h,rx=0,rz=0)=>B[k].add(cylG,c,x,y,z,rx,0,rz,r,h,r);
 const add=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);cafe.add(o);return o},basic=o=>new T.MeshBasicMaterial(o);
 a('wood','#8a5a38',0,-.02,0,13,.1,11);a('plaster','#e3cfa8',0,2.6,-3.6,13,5.2,.2);a('wood','#4a2a1a',0,.6,-3.45,13,1.2,.1);a('wood','#3a2014',0,1.24,-3.42,13,.1,.16);
 for(const s of[-1,1]){a('plaster','#d8c29a',s*5.9,2.6,0,.2,5.2,9);a('wood','#4a2a1a',s*5.76,.6,0,.1,1.2,9)}
 for(const z of[-2.6,0,2.4])a('wood','#3a2014',0,4.25,z,12,.2,.22);for(const x of[-3,0,3])a('wood','#3a2014',x,4.3,0,.22,.18,9);
 // 半円窓と夜の町
 const view=tex(256,384,(g,W,H)=>{const s=g.createLinearGradient(0,0,0,H);s.addColorStop(0,'#101c4a');s.addColorStop(.7,'#4a3a6a');s.addColorStop(1,'#a0587a');g.fillStyle=s;g.fillRect(0,0,W,H);for(let i=0;i<60;i++){g.fillStyle='#fff';g.fillRect(R(W),R(H*.5),1.5,1.5)}for(let i=0;i<5;i++){const x=i*56-10,y=R(230,290);g.fillStyle='#171a34';g.fillRect(x,y,52,H-y);g.beginPath();g.moveTo(x-6,y);g.lineTo(x+26,y-22);g.lineTo(x+58,y);g.fill();g.fillStyle='#ffc26e';for(let k=0;k<4;k++)if(R(1)<.7)g.fillRect(x+8+(k%2)*22,y+14+(k>1)*30,12,18)}g.strokeStyle='#3a2014';g.lineWidth=9;g.strokeRect(0,0,W,H);for(const x of[W/3,W*2/3]){g.beginPath();g.moveTo(x,128);g.lineTo(x,H);g.stroke()}for(const y of[128,230,310]){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}for(let i=1;i<6;i++){g.beginPath();g.moveTo(W/2,128);g.lineTo(W/2-Math.cos(i*PI/6)*128,128-Math.sin(i*PI/6)*128);g.stroke()}});
 const vm=basic({map:view,alphaTest:.5});const arch=new T.Shape();arch.moveTo(-.65,-1.2);arch.lineTo(.65,-1.2);arch.lineTo(.65,.55);arch.absarc(0,.55,.65,0,PI,false);arch.lineTo(-.65,-1.2);const ag=new T.ShapeGeometry(arch,24),uv=ag.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+.65)/1.3,(uv.getY(i)+1.2)/2.4);
 for(const x of[-1.7,0,1.7]){add(ag,vm,x,2.55,-3.48);B.wood.add(new T.TorusGeometry(.68,.07,8,24,PI),'#3a2014',x,3.1,-3.46);for(const s of[-1,1])a('wood','#3a2014',x+s*.68,2.22,-3.46,.12,1.8,.08);a('wood','#4a2a1a',x,1.34,-3.38,1.55,.1,.22);for(const s of[-1,1])for(let i=0;i<3;i++)a('plain','#e8ddc4',x+s*(.62-i*.08),2.45-i*.12,-3.36+i*.01,.09,1.7-i*.25,.03)}
 // ステンドグラスの吊り灯
 const shade=tex(256,64,(g,W,H)=>{g.fillStyle='#ffe0a0';g.fillRect(0,0,W,H);for(let i=0;i<16;i++){g.fillStyle=['#c8503a','#e8a83a','#5a8a5a','#ffe9b8'][i%4];g.beginPath();g.moveTo(i*16,H);g.lineTo(i*16+8,H*.3);g.lineTo(i*16+16,H);g.fill();g.strokeStyle='#4a2a14';g.lineWidth=2;g.strokeRect(i*16,0,16,H)}});
 const sm=basic({map:shade,side:T.DoubleSide});for(const[x,z]of[[-2.9,-1],[-.9,-2.4],[1.1,-2.4],[3,-.8]]){add(new T.ConeGeometry(.48,.36,16,1,true),sm,x,3.25,z);cy('metal','#8a6a30',x,3.85,z,.015,.9);const h=spr(0xffc070,1.8,.55);h.position.set(x,3.08,z);cafe.add(h)}
 // カウンター、サイフォン、蓄音機、柱時計、酒瓶の棚
 a('wood','#5a3220',-3.9,.55,-.8,1,1.1,4.6);a('wood','#8a4e2c',-3.85,1.13,-.8,1.2,.08,4.8);
 const glass=basic({color:0xffd9a0,transparent:true,opacity:.55});for(const z of[-.2,.6]){cy('metal','#c9a45c',-3.8,1.21,z,.16,.07);cy('metal','#c9a45c',-3.98,1.55,z,.02,.7);add(Sp(.15),glass,-3.8,1.42,z);add(Cy(.14,.09,.3,14),glass,-3.8,1.75,z);cy('plain','#4a2414',-3.8,1.68,z,.1,.1)}
 for(const z of[-1.6,-1.15,1.3]){cy('plain','#f2ead8',-3.55,1.2,z,.08,.1);cy('plain','#f2ead8',-3.55,1.18,z,.14,.02)}
 a('wood','#4a2a1a',-4.9,1.7,-2.9,.9,.5,.8);B.metal.add(new T.ConeGeometry(.42,.7,16,1,true),'#c9a45c',-4.7,2.3,-2.75,1.25,0,-.6);cy('metal','#c9a45c',-4.9,2.05,-2.9,.04,.3);
 a('wood','#4a2a1a',-3.55,2.75,-3.45,.46,1.15,.14);cy('plain','#f2ead8',-3.55,3.05,-3.36,.17,.04,PI/2);a('plain','#1a1010',-3.55,3.1,-3.33,.015,.12,.01);a('plain','#1a1010',-3.5,3.05,-3.33,.1,.015,.01);cy('metal','#c9a45c',-3.55,2.45,-3.36,.08,.03,PI/2);
 for(const y of[1.9,2.5,3.1]){a('wood','#3a2014',-5.65,y,-.4,.34,.07,3.4);for(let i=0;i<12;i++)cy('plain',['#3f6a50','#8e3138','#c9a45c','#dfe8ea'][(i+y*3|0)%4],-5.62,y+.2,-1.9+i*.27,.07,.32)}
 // 臙脂のビロード席と机
 for(const z of[-2.3,.1]){for(const d of[-.75,.75]){a('plain','#7a2438',4.6,.45,z+d,1.5,.3,.55);a('plain','#8e2c44',4.6,1.05,z+d*1.38,1.5,1,.22);for(let i=0;i<5;i++)a('plain','#c9a45c',4.05+i*.28,1.15,z+d*1.38-Math.sign(d)*.12,.045,.045,.02);a('metal','#c9a45c',4.6,1.64,z+d*1.38,1.6,.06,.06)}a('wood','#8a4e2c',4.5,.85,z,1.1,.08,.7);cy('wood','#3a2014',4.5,.42,z,.06,.84);cy('plain','#f2ead8',4.3,.94,z,.07,.1);cy('plain','#dfe8ea',4.75,1.04,z+.1,.08,.3)}
 cy('wood','#8a4e2c',0,.78,-1.7,.55,.07);cy('wood','#3a2014',0,.39,-1.7,.06,.78);cy('plain','#f2ead8',-.15,.89,-1.6,.12,.16);cy('plain','#f2ead8',.2,.84,-1.75,.07,.08);for(const s of[-1,1]){a('plain','#7a2438',s*.95,.48,-1.7,.55,.12,.55);a('wood','#4a2a1a',s*1.2,.95,-1.7,.08,.9,.55);for(const x of[-.2,.2])a('wood','#3a2014',s*.95+x,.22,-1.7,.06,.44,.45)}
 for(const k in B)cafe.add(B[k].mesh(MAT[k]));const pt1=new T.PointLight(0xffb870,26,13,1.5);pt1.position.set(0,3,.5);cafe.add(pt1)}
cafe.position.set(0,0,60);cafe.visible=false;sc.add(cafe);
const CF=(()=>{const H=(o,x,z,r)=>{const h=human(o);cafe.add(h.root);h.root.position.set(x,0,z);h.root.rotation.y=r;return h},part=(p,g,c,x,y,z)=>{const q=M(g,c,x,y,z);p.add(q);return q};
 const master=H({ol:false,kimono:0xeee6d6,obi:0x2a2230,eri:0xffffff,hakama:0x2c2a34,boot:0x1c1412,skin:0xe8bf9c,hair:0x6a6670},-4.8,.3,PI/2);
 part(master.J.sp,Bx(.3,.55,.04),0x3a2014,0,.16,.235);for(const s of[-1,1]){const q=part(master.J.hd,Bx(.07,.022,.02),0x55505a,s*.036,.135,.16);q.rotation.z=-s*.25}
 const maid=H({fem:true,kimono:0x8a3a5a,obi:0xefe4cf,eri:0xfff5e4,hakama:0x3a2a4a,boot:0x3a221c,skin:0xf7d5b8,hair:0x3a2418,rib:0xfff5e4,s:.9},-2.4,-.75,0);
 part(maid.J.sp,Bx(.34,.5,.03),0xfdf8ee,0,.1,.24);
 const tray=new T.Group();part(tray,Cy(.2,.2,.025,18),0xc9a45c,0,0,0);tray.position.set(0,1.02,.34);maid.root.add(tray);
 // お客さん（ビロード席と小卓）
 const g1=H({ol:false,kimono:0x5a6a52,obi:0x2a2230,eri:0xdccfb4,haori:0x3a3f52,hakama:0x33364f,boot:0x2a1c17,skin:0xe8bf9c,hair:0x241c22,hat:0x6a5a48},2.35,-2.35,PI/2),
  g2=H({fem:true,kimono:0xd08a9a,obi:0x5a7a58,eri:0xfff5e4,hakama:0x6a4a6a,boot:0x3a221c,skin:0xf7d5b8,hair:0x1c141c,rib:0xd84335,s:.92,style:'braid'},3.85,-2.35,-PI/2),
  g3=H({fem:true,kimono:0x6d8fb0,obi:0xF5AD16,eri:0xfff5e4,hat:0x8a6440,rib:0x3a2416,hakama:0x4a5a72,boot:0x3a221c,skin:0xf2cba8,hair:0x2a1c22,style:'bob',s:.92},3.9,.5,-PI*.7);
 part(cafe,Cy(.46,.46,.06,20),0x8a4e2c,3.1,.78,-2.35);part(cafe,Cy(.05,.07,.78,8),0x3a2014,3.1,.39,-2.35);
 part(cafe,Cy(.36,.36,.06,18),0x8a4e2c,3.3,.76,.05);part(cafe,Cy(.05,.07,.76,8),0x3a2014,3.3,.38,.05);
 const stool=(x,z,y)=>{part(cafe,Bx(.46,.09,.46),0x7a2438,x,y,z);part(cafe,Cy(.05,.09,y,8),0x3a2014,x,y/2,z)};stool(2.35,-2.35,.48);stool(3.85,-2.35,.44);stool(3.9,.5,.44);
 for(const[x,z]of[[2.95,-2.25],[3.28,-2.45],[3.3,.1]]){part(cafe,Cy(.06,.05,.1,10),0xf2ead8,x,.86,z);part(cafe,Cy(.11,.11,.015,14),0xf2ead8,x,.815,z)}
 // 注文の品
 const items=[0,1,2].map(i=>{const g=new T.Group();if(i===0){part(g,Cy(.1,.075,.13,14),0xf2ead8,0,.07,0);part(g,Cy(.086,.086,.012,14),0x3a1c0c,0,.14,0);part(g,Cy(.17,.17,.02,18),0xf2ead8,0,0,0)}else if(i===1){part(g,Cy(.09,.065,.27,14),0x35b878,0,.14,0);part(g,Sp(.085,14,10),0xfff3d0,0,.31,0);part(g,Sp(.035,10,8),0xd8302a,.05,.4,0);const s=part(g,Cy(.011,.011,.34,6),0xffffff,-.05,.38,0);s.rotation.z=.35}else{part(g,Cy(.19,.19,.02,18),0x2c4a7a,0,0,0);for(const x of[-.075,.075]){part(g,Bx(.11,.1,.18),0xf2c24a,x,.065,0);part(g,Bx(.112,.022,.182),0x7a3a14,x,.125,0)}}g.visible=false;cafe.add(g);return g});
 return{master,maid,tray,guests:[g1,g2,g3],items}})();
const waiters=[];{const base={boot:0x2a1c17,skin:0xe8bf9c},W=[{ol:false,kimono:0x4a5a6a,obi:0x2a2230,eri:0xdccfb4,haori:0x2f3440,hakama:0x33364f,hair:0x241c22,hat:0x2c2a38},{fem:true,kimono:0xa85a6a,obi:0xefe4cf,eri:0xfff5e4,hakama:0x4b3b70,hair:0x2a2030,rib:0xF5AD16,style:'braid',s:.92},{ol:false,kimono:0x6a5a40,obi:0x3a2a20,eri:0xdccfb4,hakama:0x4a4438,hair:0x5a5660,hat:0x6a5a48},{fem:true,kimono:0x6d8fb0,obi:0xE98439,eri:0xfff5e4,hakama:0x355a63,hair:0x1c141c,hat:0x8a6440,rib:0x3a2416,style:'bob',s:.92},{ol:false,kimono:0x2f4a5a,obi:0x8a2a3c,eri:0xffffff,hakama:0x2a2c3a,hair:0x17162a,s:.8},{fem:true,kimono:0x7a8a5a,obi:0xEDB5C7,eri:0xfff5e4,hakama:0x5a4a3a,hair:0x4a3028,rib:0xD84335,s:.94}];
 W.forEach((o,i)=>{const[sx,nm]=STOPS[i>>1],h=human({...base,...o}),x=sx+(i%2?.75:-1.05),z=i%2?-3.3:-3.45;h.root.position.set(x,0,z);waiters.push({h,sx,x,z,st:'wait',i})})}
/* 足もとの金の輪：人混みでも主人公を見失わない */
{const r=new T.Mesh(new T.RingGeometry(.5,.66,32),new T.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.85,depthWrite:false,fog:false}));r.rotation.x=-PI/2;r.position.y=.04;saku.root.add(r)}
let shk=0;return{light,bikeObjs,near:v=>{for(const m of NEAR)m.visible=v},shake:v=>{shk=Math.max(shk,v)},takeShake:()=>{const v=shk;shk=0;return v},human,inkStep,STOPS,waiters,cafe,CF,guest,car,T,sc,cam,re,R,saku,chiyo,tsumugi,folk,cat,tram,clueObj,guide,veils,mkEnemy,burst,slash,ring,walk,proj,lk,cp,c3,dips,dl,dip,starM,stars,sky,mo,mog,lamps,pls,trees,lightM,moon,hemi,pt,pm,D,pe,pet,arcs,shock,
 low(){pr=1;re.shadowMap.enabled=false;moon.castShadow=false;size()}}
})();
