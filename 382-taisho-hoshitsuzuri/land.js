/* 町の外：西＝田んぼのあぜ道と神社／東＝寺・川・茶屋・竹林。区画ごとにまとめて描き、遠い区画は消す。 */
window.makeLand=V=>{
const T=THREE,sc=V.sc,PI=Math.PI,W=40,chunks={},boxes=[],circles=[];
let seed=7;const R=(a,b)=>{seed=(seed*16807)%2147483647;const u=seed/2147483647;return b===undefined?u*a:a+u*(b-a)};
const noise=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#d8d8d8';g.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const v=R(150,255)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(R(256),R(256),R(1,4),R(1,4))}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t})();
const mat=new T.MeshLambertMaterial({vertexColors:true,map:noise}),glow=new T.MeshBasicMaterial({vertexColors:true}),water=new T.MeshPhongMaterial({color:0x2a3a66,specular:0xaabbee,shininess:90,emissive:0x0a1030});
const ch=x=>{const k=Math.floor(x/W);return chunks[k]||(chunks[k]={k,m:{P:[],N:[],C:[],U:[]},g:{P:[],N:[],C:[],U:[]},w:[],rice:[]})};
const col=new T.Color(),mx=new T.Matrix4(),q=new T.Quaternion(),eu=new T.Euler();
function add(geo,c,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,kind='m'){const g=geo.index?geo.toNonIndexed():geo.clone();mx.compose(new T.Vector3(x,y,z),q.setFromEuler(eu.set(rx,ry,rz)),new T.Vector3(sx,sy,sz));g.applyMatrix4(mx);const b=ch(x)[kind],p=g.attributes.position.array,n=g.attributes.normal.array;col.set(c);
 for(let i=0;i<p.length;i+=3){b.P.push(p[i],p[i+1],p[i+2]);b.N.push(n[i],n[i+1],n[i+2]);b.C.push(col.r,col.g,col.b);const up=Math.abs(n[i+1])>.5;b.U.push((up?p[i]:p[i]+p[i+2])/3,(up?p[i+2]:p[i+1])/3)}}
const BX=new T.BoxGeometry(1,1,1),CY=new T.CylinderGeometry(1,1,1,8),CN=new T.ConeGeometry(1,1,8),PY=new T.ConeGeometry(1,1,4),IC=new T.IcosahedronGeometry(1,0),PL=new T.PlaneGeometry(1,1);
const box=(c,x,y,z,sx,sy,sz,rx,ry,rz)=>add(BX,c,x,y,z,sx,sy,sz,rx,ry,rz),cyl=(c,x,y,z,r,h,rx,ry,rz)=>add(CY,c,x,y,z,r,h,r,rx,ry,rz),lit=(c,x,y,z,sx,sy,sz)=>add(BX,c,x,y,z,sx,sy,sz,0,0,0,'g');
/* 地面の板は区画をまたがないように切る */
function ground(c,x0,x1,z0,z1,y){for(let a=x0;a<x1;){const b=Math.min(x1,(Math.floor(a/W)+1)*W);add(PL,c,(a+b)/2,y,(z0+z1)/2,b-a,z1-z0,1,-PI/2);a=b}}
const solid=(x0,z0,x1,z1)=>boxes.push([x0,z0,x1,z1]),post=(x,z,r)=>circles.push([x,z,r]);
/* ---- 部品 ---- */
function roof(x,y,z,w,d,h,c){const a=Math.atan2(h,d/2),l=Math.hypot(h,d/2)+.25;for(const s of[-1,1])box(c,x,y+h/2,z+s*d/4,w+.6,.16,l,s*a);box('#1c2238',x,y+h+.08,z,w+.7,.24,.34);for(const s of[-1,1])box('#3b4361',x+s*(w/2+.3),y+h+.18,z,.22,.5,.44)}
function house(x,z,w,d,h,wall,rc,thatch){if(thatch){const c=ch(x);(c.hs||(c.hs=[])).push([x,z,w/6,h/2.6,d/4]);solid(x-w/2,z-d/2,x+w/2,z+d/2+.1);return}box(wall,x,h/2,z,w,h,d);roof(x,h,z,w,d+1,thatch?2.1:1.2,rc);box('#4a3020',x,h/2,z+d/2+.02,w,.12,.06);for(const s of[-w/2+.1,w/2-.1])box('#4a3020',x+s,h/2,z+d/2+.02,.16,h,.08);box('#33200f',x-w*.18,.85,z+d/2+.05,1.3,1.7,.06);lit('#ffc070',x+w*.22,1.3,z+d/2+.06,1.2,.8,.04);for(let i=-2;i<=2;i++)box('#4a3020',x+w*.22+i*.24,1.3,z+d/2+.09,.05,.84,.03);solid(x-w/2,z-d/2,x+w/2,z+d/2+.1)}
function lantern(x,z){box('#8d96b4',x,.12,z,.8,.24,.8);cyl('#8d96b4',x,.75,z,.14,1);box('#8d96b4',x,1.3,z,.6,.12,.6);lit('#ffcf87',x,1.55,z,.32,.34,.32);add(PY,'#6d7694',x,1.95,z,.62,.44,.62,0,PI/4);post(x,z,.4)}
function torii(x,z,s){for(const d of[-1,1]){cyl('#c8402e',x+d*1.9*s,1.9*s,z,.2*s,3.8*s);box('#2a2320',x+d*1.9*s,.18,z,.6*s,.36,.6*s);post(x+d*1.9*s,z,.34*s)}box('#c8402e',x,3.05*s,z,4.4*s,.24*s,.24*s);box('#c8402e',x,3.72*s,z,5*s,.26*s,.34*s);box('#1f1a1c',x,3.96*s,z,5.5*s,.22*s,.46*s);box('#1f1a1c',x,3.38*s,z,.5*s,.5*s,.12)}
function sakura(x,z,s,c){cyl('#4a333a',x,1.1*s,z,.22*s,2.2*s);for(let i=0;i<4;i++){const a=i*1.57+R(1);cyl('#4a333a',x+Math.cos(a)*.5*s,2.4*s,z+Math.sin(a)*.4*s,.08*s,1.4*s,Math.sin(a)*.6,0,-Math.cos(a)*.6)}const cs=c||['#f4b6ca','#ee9ebb','#fbd0dc'];for(let i=0;i<26;i++){const a=R(6.28),r=Math.sqrt(R(1))*1.9*s;add(IC,cs[i%3],x+Math.cos(a)*r,(2.9+R(-.3,1.1)*(1-r/(3*s)))*s,z+Math.sin(a)*r*.7,R(.35,.62)*s,R(.25,.45)*s,R(.35,.62)*s,R(3),R(3))}post(x,z,.4*s)}
function pine(x,z,s){cyl('#4a3526',x,1*s,z,.18*s,2*s);for(let i=0;i<4;i++)add(CN,['#1f4a3c','#25573f','#2c6348','#336b4c'][i],x,(1.7+i*.8)*s,z,(1.5-i*.3)*s,1.3*s,(1.5-i*.3)*s,0,R(3));post(x,z,.35*s)}
function bamboo(x,z){const h=R(4,6.5),c=R(1)<.5?'#5f8a4a':'#7aa054';cyl(c,x,h/2,z,.09,h,R(-.05,.05),0,R(-.05,.05));for(let y=1;y<h;y+=1.1)cyl('#b6c97a',x,y,z,.105,.05);for(let i=0;i<4;i++)add(IC,'#4f7a42',x+R(-.5,.5),h-R(1.2),z+R(-.5,.5),.5,.12,.3,R(1),R(3))}
function jizo(x,z){cyl('#8f95a6',x,.35,z,.2,.6);add(IC,'#9ca2b2',x,.83,z,.2,.2,.2);box('#c63b34',x,.6,z+.17,.3,.22,.05);box('#6d7488',x,.06,z,.5,.12,.5);post(x,z,.3)}
function kakashi(x,z){cyl('#6a4a30',x,.9,z,.05,1.8);cyl('#6a4a30',x,1.35,z,.04,1.4,0,0,PI/2);box('#3f5a80',x,1.15,z,.6,.65,.18);add(IC,'#e6d2a8',x,1.72,z,.22,.24,.22);add(CN,'#c9a45c',x,2,z,.5,.26,.5)}
function sign(text,x,z){const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle='#ede1cb';g.fillRect(0,0,256,96);g.strokeStyle='#4a2e20';g.lineWidth=10;g.strokeRect(5,5,246,86);g.fillStyle='#2a2030';g.font='bold 40px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,50);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(2.2,.82),new T.MeshBasicMaterial({map:t,color:0xd8d0c4}));m.position.set(x,2,z+.08);sc.add(m);(ch(x).sg||(ch(x).sg=[])).push(m);cyl('#4a2e20',x,1,z,.08,2);box('#4a2e20',x,2,z,2.3,.92,.08);post(x,z,.3)}

/* ==== 地面と道 ==== */
ground('#55683f',-200,-52,-34,24,.012);ground('#55683f',50,200,-34,24,.012);
ground('#9a7c5c',-190,-52,-1,3.4,.03);ground('#9a7c5c',50,190,-1,3.4,.03);
for(const s of[-1,1])for(let i=0;i<110;i++){const x=s*R(53,188),z=R(1)<.5?R(-1.7,-1):R(3.4,4);if(s>0&&x>117&&x<127)continue;add(CN,i%7?'#6f8a48':'#e8c94a',x,.1,z,.09,.22,.09)}

/* ==== 西：田んぼのあぜ道 ==== */
function paddy(x0,x1,z0,z1){ch((x0+x1)/2).w.push([x0,x1,z0,z1]);solid(x0+.15,z0+.15,x1-.15,z1-.15);const mxz=(x0+x1)/2,mz=(z0+z1)/2;
 for(const z of[z0,z1])box('#7a6442',mxz,.07,z,x1-x0+.3,.14,.3);for(const x of[x0,x1])box('#7a6442',x,.07,mz,.3,.14,z1-z0);
 for(let x=x0+.7;x<x1-.4;x+=.85)for(let z=z0+.6;z<z1-.3;z+=.8)ch(mxz).rice.push([x+R(-.08,.08),z+R(-.08,.08),R(.7,1.15)])}
/* 家の戸の前は道を空ける */
const DOORS=[-111.43,-103.65,-91.23,-63.02,183.77],row=(a,b,z0,z1)=>{let x=a;for(const d of DOORS.filter(d=>d>a-1.2&&d<b+1.2)){if(d-1.25-x>1.4)paddy(x,d-1.25,z0,z1);ground('#8d7350',d-1.1,d+1.1,z0-.4,z1+.4,.027);x=Math.max(x,d+1.25)}if(b-x>1.4)paddy(x,b,z0,z1)};
const paddies=(a,b)=>{for(let x=a;x<b-9;x+=13){row(x,x+11,-6,-2.4);row(x,x+11,-11.8,-7.8);paddy(x,x+11,5,10.5)}};
paddies(-128,-52);
for(const x of[-129.5,-116.5,-103.5,-90.5,-77.5,-64.5])ground('#8d7350',x-.6,x+1.4,-12,-1,.026);
kakashi(-70,-9.8);kakashi(-96,-4.2);kakashi(-121,-9.6);
house(-90,-15.5,6,4,2.6,'#b9a488','#7a6038',true);house(-110,-16,7,4.2,2.8,'#c4b094','#6e5634',true);house(-62,-15.8,5,3.6,2.4,'#a9937a','#7a6038',true);
for(let i=0;i<5;i++)jizo(-69.6+i*.8,-1.7);
/* 水車小屋 */
house(-103,-15,3.6,3,2.4,'#8a6a4a','#4a4a62');{const x=-100.6,z=-13;for(let i=0;i<12;i++){const a=i*PI/6;box('#5a3c28',x+Math.cos(a)*1.5,1.6+Math.sin(a)*1.5,z,.82,.12,.5,0,0,a+PI/2);box('#6b4c38',x+Math.cos(a)*.75,1.6+Math.sin(a)*.75,z,1.5,.08,.08,0,0,a)}cyl('#3a2a20',x,1.6,z,.16,.7,PI/2)}
for(const x of[-56,-96,-118])sakura(x,-13.6,R(.9,1.15));
sign('田んぼ道',-55,-1.5);sign('星見の洋館',-72.5,-7);sign('← 星見神社',-124,-1.5);

/* ==== 西の奥：神社 ==== */
ground('#8a8896',-161,-155,-13,-1,.04);for(let z=-12.6;z<-1;z+=1.1)for(let x=-160.4;x<-155.5;x+=1.2)box((x*3+z)%2>0?'#a4a2b0':'#93909f',x,.05,z,1.1,.04,1);
ground('#b0a796',-180,-138,-13.5,-1.5,.022);
torii(-158,.2-1.9,1);torii(-158,-5,.86);torii(-158,-7.6,.78);
for(const z of[-3.4,-6.2,-9])for(const d of[-1,1])lantern(-158+d*3.4,z);
for(let i=0;i<4;i++)box('#9a97a8',-158,.1+i*.18,-10.2-i*.45,6-i*.2,.2,.5);
{const x=-158,z=-15;box('#8a8494',x,.4,z,10,.8,5);for(const d of[-3.8,-1.6,1.6,3.8])cyl('#c8402e',x+d,2.4,z+2,.2,3.2);box('#e8dcc4',x,2.3,z-.4,8,3,3.4);box('#c8402e',x,3.85,z+2,8.6,.34,.3);roof(x,4,z,10,6.4,2.4,'#2f4a44');lit('#ffd9a0',x,2,z+1.35,2.2,2,.06);for(let i=-4;i<=4;i++)box('#6a2a1c',x+i*.26,2,z+1.42,.06,2.05,.04);
 for(let i=-6;i<=6;i++)cyl('#d9c27a',x+i*.34,3.5-Math.cos(i/6*PI/2)*.28,z+2.35,.1+(1-Math.abs(i)/7)*.08,.38,0,0,PI/2);for(const d of[-1.2,0,1.2])box('#f4efe2',x+d,2.85,z+2.36,.14,.44,.03);box('#5a3c28',x,1,z+3.1,1.4,.7,.6);solid(x-5,z-2.5,x+5,z+2.5)}
for(const d of[-1,1]){const x=-158+d*2.9,z=-9.6;box('#8f95a6',x,.45,z,.9,.9,.9);add(IC,'#a8aebc',x,1.2,z,.34,.42,.4);add(IC,'#a8aebc',x+-d*.1,1.65,z+.15,.3,.28,.3);for(const e of[-.18,.18])add(CN,'#a8aebc',x+e-d*.1,1.95,z+.1,.08,.18,.08);post(x,z,.55)}
/* 手水舎・絵馬・御神木 */
{const x=-147,z=-5.5;box('#8f95a6',x,.45,z,2,.9,1.1);lit('#5a80b0',x,.92,z,1.7,.04,.8);for(const a of[-1.2,1.2])for(const b of[-.8,.8])cyl('#8a5a3a',x+a,1.4,z+b,.08,2.8);roof(x,2.8,z,2.8,2.2,.8,'#2f4a44');solid(x-1.2,z-.9,x+1.2,z+.9)}
{const x=-170,z=-5;for(const d of[-1.8,1.8])cyl('#5a3c28',x+d,1,z,.08,2);roof(x,1.9,z,4,1,.4,'#2f4a44');for(let i=0;i<14;i++)box(['#d8b98a','#c9a470','#e4caa0'][i%3],x-1.5+(i%7)*.5,1.65-(i/7|0)*.45,z+.08,.38,.3,.04);solid(x-2,z-.3,x+2,z+.3)}
{const x=-150,z=-11;cyl('#5a3e30',x,2.6,z,.95,5.2);cyl('#d9c27a',x,2,z,1.02,.24);for(let i=0;i<6;i++)box('#f4efe2',x-.6+i*.24,1.65,z+1.02,.1,.4,.03);for(let i=0;i<34;i++){const a=R(6.28),r=Math.sqrt(R(1))*3.6;add(IC,['#245040','#2e6048','#1c4034'][i%3],x+Math.cos(a)*r,5.4+R(-.6,2.2),z+Math.sin(a)*r*.6,R(.9,1.5),R(.7,1.1),R(.9,1.5),R(3),R(3))}post(x,z,1.2)}
for(let i=0;i<46;i++){const x=-132-R(58),z=R(-23,-15);if(Math.abs(x+158)<7)continue;pine(x,z,R(1,1.7))}
for(let i=0;i<9;i++){const x=-166-i*2.8;pine(x,-10.5-R(1.5),R(.8,1.2))}
for(const x of[-136,-142,-175,-183])sakura(x,-3.6,R(.85,1.05));
sign('星見神社',-163.5,-1.6);

/* ==== 東：寺 ==== */
ground('#a89f90',54,114,-13.5,-1.4,.022);for(let z=-13;z<-1;z+=1.2)box('#9694a4',74,.05,z,2.6,.04,1.05);
/* 楼門・本堂・七重塔・鐘楼・梵鐘はBlender製（blender/jiin.py） */
const baked=(k,x,y,z,mm)=>{const m=window.bakedMesh(T,window.JIIN[k],mm||jiinM);m.position.set(x,y,z);(ch(x).extra||(ch(x).extra=[])).push(m);return m};
const jiinM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x0c0806}),monM=jiinM.clone();
{const x=74,z=-3.6;baked('mon',x,0,z,monM);for(const d of[-3,-1.4,1.4,3])post(x+d,z,.4);
 const c=document.createElement('canvas');c.width=256;c.height=108;const g=c.getContext('2d');g.fillStyle='#14100e';g.fillRect(0,0,256,108);g.strokeStyle='#d0a850';g.lineWidth=8;g.strokeRect(6,6,244,96);g.fillStyle='#f0d890';g.font='bold 62px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('月影寺',128,58);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 const pm=new T.MeshBasicMaterial({map:t,transparent:true}),pl=new T.Mesh(new T.PlaneGeometry(1.34,.57),pm);pl.position.set(x,5.08,z+.58);(ch(x).extra||(ch(x).extra=[])).push(pl);monM.userData.plate=pm;
 for(const d of[-1,1]){const w=10,cx=x+d*(3.5+w/2);box('#cfc4ab',cx,.9,z,w,1.8,.4);box('#353d5a',cx,1.9,z,w+.2,.22,.8);for(let i=0;i<5;i++)box('#e8e0cc',cx-4+i*2,.9,z+.22,.08,1.6,.02);solid(cx-w/2,z-.35,cx+w/2,z+.35)}}
baked('hall',74,0,-18);solid(66,-22,82,-13.6);for(const d of[-1.75,1.75])post(74+d,-12.45,.22);
baked('pagoda',96,0,-16);solid(93.2,-18.8,98.8,-13.2);
baked('shoro',61,0,-7.5);baked('bell',61,3.55,-7.5);solid(59,-9.5,63,-5.5);
const sotoba=[];
for(let i=0;i<24;i++){const x=104+(i%6)*1.5,z=-6-(i/6|0)*1.9;box('#7d8294',x,.15,z,.9,.3,.7);box(i%3?'#9aa0b0':'#868c9e',x,.8,z,.42,1+R(.3),.32);if(i%2===0)for(const d of[-.2,0,.2])sotoba.push([x+d,z-.36-R(.06),.9+R(.22)])}solid(103.2,-12.4,112.4,-5.4);
{const g=window.bakedMesh(T,window.JIIN.sotoba,jiinM).geometry,m=new T.InstancedMesh(g,jiinM,sotoba.length),D=new T.Object3D();sotoba.forEach(([x,z,k],i)=>{D.position.set(x,.05,z);D.scale.set(1,k,1);D.rotation.set(0,0,((i*37)%11-5)*.008);D.updateMatrix();m.setMatrixAt(i,D.matrix)});m.computeBoundingSphere();(ch(108).extra||(ch(108).extra=[])).push(m)}
lantern(71,-1.8);lantern(77,-1.8);lantern(70,-9);lantern(78,-9);
for(const x of[57,66,85,90,113])sakura(x,-5.5-R(3),R(.9,1.2));
sign('月影寺',68.5,-1.6);

/* ==== 東：川と太鼓橋 ==== */
{const x0=118,x1=126;for(const[z0,z1]of[[-34,-1],[3.4,24]]){ch(122).w.push([x0,x1,z0,z1]);solid(x0,z0,x1,z1)}
 for(const x of[x0,x1])for(let z=-30;z<18;z+=1.3){if(z>-1.5&&z<3.8)continue;add(IC,'#7c8094',x+R(-.2,.2),.1,z,R(.35,.65),R(.2,.4),R(.35,.65),R(3),R(3))}}
sign('眼鏡橋',112.6,-1.6);

/* ==== 東の奥：茶屋・竹林・田んぼ ==== */
house(134,-7,6,3.4,2.5,'#b9a488','#4a4a62');for(let i=0;i<6;i++)box(i%2?'#3f6a7a':'#ede1cb',131.9+i*.84,2.05,-5.1,.8,.6,.04);
for(const x of[131,137]){box('#a83230',x,.46,-3.2,2,.12,.8);for(const d of[-.85,.85])box('#3a2418',x+d,.22,-3.2,.1,.44,.6);solid(x-1,-3.6,x+1,-2.8)}
cyl('#3a2418',134,1.4,-3.4,.05,2.8);add(CN,'#c8402e',134,2.85,-3.4,1.5,.55,1.5);post(134,-3.4,.25);
for(let i=0;i<230;i++){const x=R(141,162),z=i%5?R(-19,-3.4):R(7.5,12);bamboo(x,z)}solid(141,-19,162,-3);
paddies(164,188);
house(185,-16,6,4,2.6,'#b9a488','#7a6038',true);
for(const x of[129,140,163,186])sakura(x,-13,R(1,1.25));lantern(140,-1.7);lantern(163,-1.7);jizo(166,-1.7);
sign('茶屋 星の茶',129.5,-1.6);
/* 果ての山 */
/* 端の柵 */
for(const x of[-190,190])for(let z=-14;z<9;z+=1){box('#6b4c38',x,.5,z,.16,1,.16);box('#6b4c38',x,.75,z+.5,.08,.1,1)}

/* ==== 雰囲気：道沿いの灯り・提灯の列・花びら・蛍 ==== */
const pools=[],pool=(x,z,s)=>{(ch(x).pool||(ch(x).pool=[])).push([x,z,s])};
for(const side of[-1,1])for(let a=55;a<=182;a+=11){const x=side*a===-77?-79.6:side*a;if(side>0&&x>112&&x<132)continue;const z=-1.75;box('#3a2a20',x,1,z,.14,2,.14);box('#2a1c14',x,2.3,z,.52,.08,.52);lit('#ffc46e',x,2.06,z,.36,.42,.36);post(x,z,.22);pool(x,z+1.2,5)}
function chochin(x0,x1,y,z){for(const x of[x0,x1])cyl('#3a2a20',x,y/2+.2,z,.08,y+.4);for(let x=x0;x<x1;x+=.5)box('#1c120c',x+.25,y+.24,z,.52,.025,.025);for(let x=x0+.45,i=0;x<x1-.2;x+=.75,i++){add(IC,i%3?'#ff5a3c':'#ffe6b0',x,y,z,.2,.25,.2,0,0,0,'g')}post(x0,z,.2);post(x1,z,.2);pool((x0+x1)/2,z+.6,(x1-x0))}
chochin(-166,-161,2.9,-2.2);chochin(64,69,2.9,-2.2);chochin(79,84,2.9,-2.2);chochin(130,138,2.7,-4.9);
for(const s of[-1,1])for(let i=0;i<1100;i++){const x=s*R(50,188);if(x>117&&x<127)continue;add(PL,i%3?'#f4b6ca':'#fbd5e0',x,.046+R(.006),i%2?R(-3,6):R(-6,3.4),R(.08,.15),R(.06,.1),1,-PI/2,0,R(6))}
const poolT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),a=g.createRadialGradient(32,32,2,32,32,31);a.addColorStop(0,'rgba(255,180,90,.7)');a.addColorStop(1,'rgba(255,150,70,0)');g.fillStyle=a;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})(),poolM=new T.MeshBasicMaterial({map:poolT,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
const flyM=new T.PointsMaterial({color:0xd8ff7a,size:.11,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false}),flies=[];
for(const[x0,x1,z0,z1,n]of[[-128,-52,-12,-2,110],[116,128,-9,4,50],[141,188,-9,5,70]]){for(let a=x0;a<x1;a+=W){const b=Math.min(x1,a+W),m=Math.round(n*(b-a)/(x1-x0)),P=[];for(let i=0;i<m;i++)P.push(R(a,b),R(.3,1.9),R(z0,z1));const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));const o=new T.Points(g,flyM);(ch((a+b)/2).extra||(ch((a+b)/2).extra=[])).push(o);flies.push({o,base:P.slice()})}}

/* ==== まとめて描画 ==== */
/* Blender製の藁葺き家・稲・畦草（blender/nouson.py） */
const nouM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x0c0a04}),nou=k=>window.bakedMesh(T,window.NOUSON[k],nouM).geometry;
const houseG=nou('house'),riceG=nou('ine'),kusaG=nou('kusa');
const many=(G,geo,arr,y)=>{const m=new T.InstancedMesh(geo,nouM,arr.length),D=new T.Object3D();arr.forEach(([x,z,s],i)=>{D.position.set(x,y,z);D.scale.setScalar(s);D.rotation.y=i*2.4;D.updateMatrix();m.setMatrixAt(i,D.matrix)});m.computeBoundingSphere();G.add(m)};
const mk=(b,m,shadow)=>{if(!b.P.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.N,3));g.setAttribute('color',new T.Float32BufferAttribute(b.C,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.U,2));g.computeBoundingSphere();const o=new T.Mesh(g,m);o.receiveShadow=!!shadow;return o};
const list=Object.values(chunks);
for(const c of list){const G=new T.Group();for(const o of[mk(c.m,mat,true),mk(c.g,glow)])if(o)G.add(o);
 for(const[x0,x1,z0,z1]of c.w){const m=new T.Mesh(PL,water);m.rotation.x=-PI/2;m.position.set((x0+x1)/2,.045,(z0+z1)/2);m.scale.set(x1-x0,z1-z0,1);G.add(m)}
 if(c.rice.length)many(G,riceG,c.rice,.04);
 const ku=[];for(const[x0,x1,z0,z1]of c.w)for(let x=x0+.2;x<x1;x+=.62)for(const z of[z0,z1])ku.push([x+R(-.2,.2),z+R(-.08,.08),R(.7,1.2)]);if(ku.length)many(G,kusaG,ku,.12);
 for(const[x,z,sx,sy,sz]of c.hs||[]){const m=new T.Mesh(houseG,nouM);m.position.set(x,0,z);m.scale.set(sx,sy,sz);G.add(m)}
 for(const m of c.sg||[])G.add(m);for(const m of c.extra||[])G.add(m);
 for(const[x,z,s]of c.pool||[]){const m=new T.Mesh(PL,poolM);m.rotation.x=-PI/2;m.position.set(x,.055,z);m.scale.set(s,s,1);G.add(m)}
sc.add(G);c.G=G}
const ZONES=[[-200,-128,'星見神社'],[-128,-50,'田んぼのあぜ道'],[-50,50,'星見町'],[50,115,'月影寺'],[115,128,'星川の太鼓橋'],[128,200,'茶屋と竹林']];
return{boxes,circles,zone:x=>ZONES.find(z=>x>=z[0]&&x<z[1]),update(px,t,pz){/* 楼門の奥に回ったら門を透かす */{const hide=pz<-3.9&&Math.abs(px-74)<8,k=hide?.05:1;if(monM.userData.k!==k){monM.userData.k=k;monM.transparent=hide;monM.opacity=k;monM.depthWrite=!hide;monM.needsUpdate=true;monM.userData.plate.opacity=k}}for(const f of flies){const a=f.o.geometry.attributes.position,q=a.array,b=f.base;if(!f.o.parent.visible)continue;for(let i=0;i<q.length;i+=3){q[i]=b[i]+Math.sin(t*.7+i)*.35;q[i+1]=b[i+1]+Math.sin(t*1.3+i*.7)*.2;q[i+2]=b[i+2]+Math.cos(t*.6+i*1.3)*.3}a.needsUpdate=true}flyM.opacity=.65+.35*Math.sin(t*2.6);for(const c of list)c.G.visible=Math.abs((c.k+.5)*W-px)<70}}};
