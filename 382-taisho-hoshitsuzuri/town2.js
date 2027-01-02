/* 月影寺の庭／墓地の幽霊とお皿投げ／眼鏡橋・川流れ・海 */
window.makeTown2=function(V,H){
const T3=window.THREE,PI=Math.PI,S=Math.sin,hyp=Math.hypot,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sc=V.sc;
const mats={},M=(c,o=1,basic)=>{const k=c+o+(basic?'b':'');return mats[k]||(mats[k]=new (basic?T3.MeshBasicMaterial:T3.MeshLambertMaterial)({color:c,transparent:o<1,opacity:o,depthWrite:o>=1,side:T3.DoubleSide}))};
const add=(g,geo,c,x,y,z,o,basic)=>{const m=new T3.Mesh(geo,M(c,o,basic));m.position.set(x,y,z);g.add(m);return m};
const box=(g,c,x,y,z,w,h,d,o,b)=>add(g,new T3.BoxGeometry(w,h,d),c,x,y,z,o,b),cyl=(g,c,x,y,z,r,h,n=12)=>add(g,new T3.CylinderGeometry(r,r,h,n),c,x,y,z),
 flat=(g,geo,c,x,y,z,o,b)=>{const m=add(g,geo,c,x,y,z,o,b);m.rotation.x=-PI/2;return m},group=(x,z)=>{const g=new T3.Group();g.position.set(x,0,z);sc.add(g);return g};
const S2={onigiri:0,friend:false,plates:0,thrown:0,ghostTalk:0,swim:null,view:0};

/* ---- 月影寺の庭（枯山水と池） ---- */
const GX=87,garden=group(GX,-7.6);
box(garden,0xd8d2c0,0,.06,0,12,.06,7);
for(let i=0;i<17;i++)box(garden,0xb3ac9a,0,.095,-3.2+i*.4,11.6,.01,.07);
for(const[x,z,r]of[[-3.6,-.8,.75],[-2.7,.1,.4],[1.2,-1.7,.6],[3.9,1.1,.5]]){flat(garden,new T3.RingGeometry(r+.15,r+.3,28),0xb3ac9a,x,.11,z);flat(garden,new T3.RingGeometry(r+.5,r+.62,28),0xb3ac9a,x,.112,z);const k=add(garden,new T3.DodecahedronGeometry(r,0),0x5a606e,x,r*.55,z);k.rotation.set(x,z,r);add(garden,new T3.SphereGeometry(r*.55,8,6),0x4e7a3c,x+r*.45,.15,z+r*.3).scale.y=.45}
const pond=flat(garden,new T3.CircleGeometry(1.9,30),0x2a5a8a,2.6,.13,.5);pond.scale.y=.62;
for(let i=0;i<18;i++){const a=i/18*PI*2;add(garden,new T3.DodecahedronGeometry(.24,0),0x767c8a,2.6+Math.cos(a)*2,.16,.5+S(a)*1.28)}
const koi=[0xff6a3a,0xf4efe2,0xffb02e].map((c,i)=>{const f=add(garden,new T3.SphereGeometry(.11,8,6),c,2.6,.16,.5);f.scale.set(2.2,.5,.8);return f});
for(let i=0;i<7;i++){const x=1.1+i*.5,y=.3+S(i/6*PI)*.45;box(garden,0x9a3226,x,y,.5,.52,.09,.9);for(const d of[-.45,.45])cyl(garden,0x7a2418,x,y+.25,.5+d,.035,.5)}
for(const[x,z,c]of[[-5,-2.2,0xd84335],[5.1,-2,0xe8702e],[-.6,-2.9,0x6f9a4a]]){cyl(garden,0x4a2e20,x,.8,z,.14,1.6);for(let i=0;i<9;i++)add(garden,new T3.IcosahedronGeometry(.55,0),c,x+S(i*2.4)*.75,1.75+(i%3)*.28,z+Math.cos(i*2.4)*.55)}
for(let x=-6;x<=6;x+=.6)box(garden,0x9a8a4a,x,.55,-3.55,.08,1.1,.08);box(garden,0x7a6a36,0,.9,-3.55,12,.07,.1);
for(const[x,z]of[[-5.2,1.8],[5.3,2.2]]){box(garden,0x8f95a6,x,.15,z,.6,.3,.6);cyl(garden,0x8f95a6,x,.65,z,.12,.75);box(garden,0xffe2a0,x,1.18,z,.4,.36,.4,1,true);add(garden,new T3.ConeGeometry(.48,.34,4),0x6d7488,x,1.53,z).rotation.y=PI/4}

/* ---- 墓地の幽霊 お菊 ---- */
const ghost=V.human({fem:true,kimono:0xeef4ff,obi:0x9ab8e8,eri:0xffffff,hakama:0xdbe6fa,boot:0xdbe6fa,skin:0xdfe8f8,hair:0x14141c,style:'hime',ol:false,s:.95});
ghost.root.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.6;o.castShadow=false}});
const GP=[107.6,-4.3];ghost.root.position.set(GP[0],.3,GP[1]);sc.add(ghost.root);
const fires=[0,1,2].map(()=>add(sc,new T3.SphereGeometry(.12,8,6),0x8fd8ff,0,0,0,.85,true));
function talkGhost(){if(S2.plates>0){H.say('お菊',[`お皿はあと${S2.plates}枚。大入道に、ぶつけてくださいまし。`]);return}
 H.say('お菊',['……もし。大入道を、見ませんでしたか。','あれが現れてから、怖くて眠れないのです。','このお皿を九枚、ぶつけてやってくださいまし。'],()=>{S2.plates=9;S2.thrown=0;H.se('star');H.toast('お皿を9枚あずかった。大入道の近くで Y',3)})}
const COUNT=['いちまーい','にまーい','さんまーい','よんまーい','ごまーい','ろくまーい','ななまーい','はちまーい','くまーい'];
const plates=[];let cd=0;
function throwPlate(from,to,hit){if(cd>0||S2.plates<=0)return;cd=.45;S2.plates--;H.se('dodge');const g=new T3.Group();const a=add(g,new T3.CylinderGeometry(.34,.24,.07,18),0xffffff,0,0,0,1,true);const r=add(g,new T3.TorusGeometry(.24,.035,6,20),0x2a5aa0,0,.045,0,1,true);r.rotation.x=PI/2;sc.add(g);plates.push({g,a:[from.x,1.5,from.z],b:to,t:0,hit,n:S2.thrown++})}

/* ---- 眼鏡橋（東の川 x118-126） ---- */
const deckH=1.75,bridgeY=(x,z)=>{if(z<-1.1||z>3.5||x<113.5||x>130.5)return 0;return x<118?(x-113.5)/4.5*deckH:x>126?(130.5-x)/4.5*deckH:deckH+S((x-118)/8*PI)*.3};
{const g=group(0,0);const face=new T3.Shape();face.moveTo(113.5,0);for(let x=113.5;x<=130.5;x+=.5)face.lineTo(x,bridgeY(x,1));face.lineTo(130.5,0);face.lineTo(125.75,0);face.absarc(124,0,1.6,0,PI,false);face.lineTo(121.6,0);face.absarc(120,0,1.6,0,PI,false);face.lineTo(113.5,0);
 for(const z of[-1,3.28]){add(g,new T3.ExtrudeGeometry(face,{depth:.12,bevelEnabled:false,curveSegments:20}),0x8a8a92,0,0,z)}
 for(const cx of[120,124]){for(let i=0;i<=12;i++){const a=i/12*PI,m=box(g,i%2?0xb4b4ba:0xa2a2aa,cx+Math.cos(a)*1.76,S(a)*1.76,3.44,.4,.36,.1);m.rotation.z=a+PI/2}
  /* 水面の映り込み：上の半円と合わせて眼鏡の形になる */
  flat(g,new T3.RingGeometry(1.55,1.9,30,1,PI,PI),0xc8d4ff,cx,.075,3.45,.55,true)}
 for(let x=113.5;x<130.5;x+=.5){const y=bridgeY(x+.25,1),m=box(g,(x*2|0)%2?0x9a96a0:0x8e8a96,x+.25,y-.04,1.2,.52,.14,4.4);m.rotation.z=Math.atan2(bridgeY(x+.5,1)-bridgeY(x,1),.5)}
 for(const z of[-.95,3.35])for(let x=113.8;x<=130.3;x+=1.1){box(g,0x77767e,x,bridgeY(x,1)+.22,z,.24,.42,.22);const a=bridgeY(x,1),b=bridgeY(x+1.1,1);if(x<129.5){const m=box(g,0xa8a6ae,x+.55,(a+b)/2+.42,z,1.14,.14,.2);m.rotation.z=Math.atan2(b-a,1.1)}}}

/* ---- 海（流れ着く先） ---- */
const sea=group(122,75);sea.visible=false;
flat(sea,new T3.PlaneGeometry(90,70),0x173a6a,0,.05,0);
const waves=[];for(let i=0;i<70;i++){const m=box(sea,i%3?0x4a7ab8:0xd8e8ff,(i*37%60)-30,.09,(i*53%44)-26,1.2+(i%4)*.4,.03,.09,.8,true);waves.push(m)}
add(sea,new T3.CircleGeometry(2.6,36),0xfff2c8,-9,10,-30,1,true);
cyl(sea,0xf4efe2,11,2.2,-18,.8,4.4);cyl(sea,0xc8402e,11,4.6,-18,.9,.5);add(sea,new T3.ConeGeometry(1,1,12),0x3a2a30,11,5.4,-18);add(sea,new T3.SphereGeometry(.34,10,8),0xffe9a8,11,4.9,-17.2,1,true);
for(const[x,z,r]of[[11,-18,2.6],[-16,-22,3.4],[19,-6,1.6]])add(sea,new T3.DodecahedronGeometry(r,0),0x3a4254,x,-.2,z).scale.y=.45;
const boat=new T3.Group();box(boat,0x6a4a30,0,.3,0,2.6,.4,1);box(boat,0x4a2e20,0,.55,0,2.2,.12,.8);cyl(boat,0x3a2418,0,1.6,0,.05,2.2);box(boat,0xf4efe2,.55,1.8,0,1,1.4,.04);boat.position.set(-7,0,-9);sea.add(boat);

function startSwim(){S2.swim={t:0,mode:'river'};H.se('guard');H.toast('川に流される……！',2.5);V.ring(122,.2,5,0xc8e8ff,3)}
function ashore(){const p=H.p();S2.swim=null;sea.visible=false;V.saku.root.rotation.set(0,0,0);p.x=116;p.z=1.4;p.a=PI/2;V.cp.set(p.x,4,p.z+7);V.lk.set(p.x,1.4,p.z);H.se('ok');H.toast('なんとか岸へ戻った',2)}
/* 1ステップ（1/60秒）ぶん。流されている間は主人公の操作を止める */
function swimStep(dt,press){const w=S2.swim,p=H.p();if(!w)return false;w.t+=dt;p.sp=0;
 if(w.mode==='river'){p.x=122+S(w.t*1.7)*1.4;p.z=4.6+w.t*3.4;p.a=S(w.t*.9)*2.4;if(Math.floor(w.t*3)!==w.k){w.k=Math.floor(w.t*3);V.burst(p.x,.2,p.z,[0xc8e8ff,0xffffff],6,2,.1,3,.5)}
  if(w.t>5.6){w.mode='sea';w.t=0;sea.visible=true;V.cp.set(122,4,85);V.lk.set(122,.5,72);H.toast('海まで流されてしまった',3);H.se('big')}}
 else{p.x=122+S(w.t*.35)*3;p.z=73+S(w.t*.23)*2;p.a=S(w.t*.4)*1.5;if(w.t>.8&&press)ashore();else if(w.t>25)ashore()}
 return true}
/* 描画のあと：主人公を水に寝かせる／橋の高さに合わせる */
function pose(T){const u=V.saku.root,w=S2.swim,p=H.p();if(!w){return}
 u.position.set(p.x,-.35+S(T*3)*.08,p.z);u.rotation.order='YXZ';u.rotation.set(-1.15+S(T*2.2)*.1,p.a,S(T*1.7)*.18);
 const tall=H.tall();if(w.mode==='river'){V.cp.lerp(new T3.Vector3(p.x,tall?6:4.6,p.z+(tall?11:8)),.08);V.lk.lerp(new T3.Vector3(p.x,.4,p.z),.12)}else{V.cp.lerp(new T3.Vector3(122+S(w.t*.2)*2,tall?5:3.6,tall?87:83),.05);V.lk.lerp(new T3.Vector3(122,.8,68),.05)}
 V.cam.position.copy(V.cp);V.cam.lookAt(V.lk)}

/* ---- ネズミ：おにぎりを供えると仲間になる ---- */
const HOLE=[-99,-3.2],mouse=group(HOLE[0]+.6,HOLE[1]);
{const b=add(mouse,new T3.SphereGeometry(.16,10,8),0x9a9aa8,0,.15,0);b.scale.set(.85,.8,1.35);add(mouse,new T3.SphereGeometry(.1,10,8),0xa8a8b6,0,.2,.2);for(const s of[-1,1]){add(mouse,new T3.SphereGeometry(.06,8,6),0xe8a8b0,s*.08,.31,.18);add(mouse,new T3.SphereGeometry(.018,6,5),0x111118,s*.045,.23,.285,1,true)}add(mouse,new T3.SphereGeometry(.022,6,5),0xe87a8a,0,.19,.305);add(mouse,new T3.CylinderGeometry(.008,.02,.42,5),0xe8a8b0,0,.12,-.38).rotation.x=PI/2-.15}
mouse.scale.setScalar(1.35);
{const g=group(HOLE[0],HOLE[1]-.5);box(g,0x6a4a34,0,.22,0,.8,.44,.3);add(g,new T3.CircleGeometry(.16,16),0x120c0a,0,.14,.16)}
let onigiriMesh=null,biteT=4,sqT=5;
function feed(){if(S2.onigiri<=0){H.toast('ネズミがこちらを見ている。おにぎりがあれば……（水車小屋で米を5回つく）',3.5);H.se('squeak');return}
 S2.onigiri--;onigiriMesh=group(mouse.position.x,mouse.position.z+.4);add(onigiriMesh,new T3.ConeGeometry(.2,.3,3),0xffffff,0,.16,0);box(onigiriMesh,0x18241a,0,.07,.1,.16,.12,.04);H.se('squeak');
 H.say('ネズミ',['チュウ！（おにぎりを、むしゃむしゃ食べた）','チュウチュウ！（ついて行く、と言っているようだ）'],()=>{S2.friend=true;sc.remove(onigiriMesh);H.se('star');H.toast('ネズミが仲間になった！',3)})}
function friend(dt,T){const p=H.p();if(!S2.friend){mouse.position.y=Math.abs(S(T*3))*.04;mouse.rotation.y=.5+S(T*1.3)*.4;return}
 const tx=p.x-S(p.a)*.9+.25,tz=p.z-Math.cos(p.a)*.9,dx=tx-mouse.position.x,dz=tz-mouse.position.z,d=hyp(dx,dz);
 if(d>14){mouse.position.x=tx;mouse.position.z=tz}else if(d>.25){const v=Math.min(d,dt*Math.max(3,d*4));mouse.position.x+=dx/d*v;mouse.position.z+=dz/d*v;mouse.rotation.y=Math.atan2(dx,dz)}
 mouse.position.y=bridgeY(mouse.position.x,mouse.position.z)+(d>.25?Math.abs(S(T*16))*.1:0);
 if((sqT-=dt)<=0){sqT=7+Math.random()*6;H.pop(mouse.position.x,.9,mouse.position.z,'チュウ','star');H.se('squeak')}
 if(H.boss()&&(biteT-=dt)<=0){biteT=6;H.pop(mouse.position.x,1,mouse.position.z,'チュウ！ がぶっ','star');H.se('squeak');H.bite()}}
/* ---- 雪をいただく山脈（町の左右の奥） ---- */
{let sd=11;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 const mm=new T3.MeshLambertMaterial({vertexColors:true,flatShading:true,emissive:0x141a34,fog:false});
 const range=(x0,x1,z,base,peak,depth)=>{const nx=Math.round((x1-x0)/2.6),nz=9,P=[],C=[],col=new T3.Color();
  const ridge=x=>base+peak*Math.pow(Math.abs(S(x*.071+z))*.55+Math.abs(S(x*.029+z*.7))*.45,2.1)+S(x*.23)*1.4;
  const V3=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=j/nz,x=x0+(x1-x0)*i/nx+(R()-.5)*1.6,k=Math.pow(S(u*PI*.92),1.25),edge=Math.min(1,Math.min(i,nx-i)/5);
    V3.push([x,Math.max(0,ridge(x)*k*edge*(.86+R()*.28))-.2,z-depth/2+depth*(1-u)+(R()-.5)*2])}
  const tri=(a,b,c)=>{const y=(a[1]+b[1]+c[1])/3,h=y/(base+peak);col.set(h>.6+R()*.1?0xe8eefc:h>.42?0x7a78a8:h>.2?0x4a4c7a:0x2c3456);for(const v of[a,b,c]){P.push(...v);C.push(col.r,col.g,col.b)}};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=V3[j*(nx+1)+i],b=V3[j*(nx+1)+i+1],c=V3[(j+1)*(nx+1)+i],d=V3[(j+1)*(nx+1)+i+1];tri(a,b,c);tri(b,d,c)}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.computeVertexNormals();const m=new T3.Mesh(g,mm);m.material.side=T3.DoubleSide;sc.add(m)};
 for(const[a,b]of[[-245,-52],[52,245]]){range(a,b,-38,3,9,16);range(a-6,b+6,-54,7,20,22);range(a-10,b+10,-74,10,30,24)}}

/* ---- 田んぼの家のおばあさん：話すと山姥になる。刀は効かないので、逃げる ---- */
const BA=[183.4,-12.2],granny=V.human({fem:true,kimono:0x5a4a6a,obi:0xc9a45c,haori:0x6a3a4a,hakama:0x3a3448,boot:0x2a1c17,skin:0xe8c4a4,hair:0xd8d4cc,style:'bob',s:.82});
const hag=V.human({fem:true,kimono:0x6a1a22,obi:0x14141c,hakama:0x24181c,boot:0x14100c,skin:0xb8c4a8,hair:0xf4f4ff,style:'hime',s:1.28});
granny.root.position.set(BA[0],0,BA[1]);hag.root.visible=false;sc.add(granny.root,hag.root);cyl(granny.root,0x6a4a30,.34,.55,.2,.025,1.2);
for(const s of[-1,1]){add(hag.root,new T3.SphereGeometry(.05,8,6),0xff2a1a,s*.07,1.86,.2,1,true);add(hag.root,new T3.ConeGeometry(.05,.24,6),0xe8dcc4,s*.13,2.14,.04)}
const Y={on:false,t:0,hit:0,cool:0,say:0};
function talkGranny(){H.say('おばあさん',['おやまあ、こんな夜ふけに。よう来たねえ。','温かいお茶でも、飲んでおいき。'],()=>H.say('山姥',['……ひひひ。帰れると、思うたかえ？'],()=>{Y.on=true;Y.t=0;Y.hit=1.5;granny.root.visible=false;hag.root.visible=true;hag.root.position.set(BA[0],0,BA[1]);H.se('roar');V.shake(.4);H.bikeNear();H.toast('山姥に刃は通らない！自転車で逃げろ',4)}))}
function endHag(msg){Y.on=false;Y.cool=20;hag.root.visible=false;granny.root.visible=true;if(msg){H.toast(msg,3);H.se('star')}}
function yamanba(dt,T){Y.cool-=dt;if(!Y.on)return;const p=H.p(),r=hag.root;Y.t+=dt;Y.hit-=dt;Y.say-=dt;if(H.boss()||S2.swim){endHag();return}
 const dx=p.x-r.position.x,dz=p.z-r.position.z,d=hyp(dx,dz),v=d>9?H.speed*1.05:H.speed*.8;
 if(d>.6){r.position.x+=dx/d*v*dt;r.position.z+=dz/d*v*dt;r.rotation.y=Math.atan2(dx,dz)}r.position.y=.12+Math.abs(S(T*9))*.22+bridgeY(r.position.x,r.position.z);
 hag.pose({rx:-2.3+S(T*14)*.5,lx:-2.3-S(T*14)*.5,re:-.4,le:-.4,bx:.38,ax:S(T*13)*.8,cx:-S(T*13)*.8,hx:-.3},.5);
 if(Y.say<=0){Y.say=2.6;H.pop(r.position.x,2.8,r.position.z,['待てぇ〜！','喰ろうてやる！','逃がさんぞぇ'][Math.random()*3|0],'hurt')}
 if(p.st==='atk'&&d<2.4&&Y.hit<=.4){Y.hit=1;H.pop(r.position.x,2.2,r.position.z,'刃が通らぬ！','weak');H.se('guard')}
 if(d<1&&Y.hit<=0){Y.hit=1.8;H.grab(10,r.position)}
 if(d>24||p.x<118)endHag('山姥から逃げ切った！');else if(Y.t>45)endHag('一番鶏が鳴いた。山姥は帰っていった')}
function update(dt,T){if(!dt)return;cd-=dt;friend(dt,T);yamanba(dt,T);if(!Y.on){granny.pose({bx:.32,hx:-.18+S(T*1.4)*.04,rx:-.6,re:-.5,lx:-.2},.2)}
 koi.forEach((f,i)=>{const a=T*.7+i*2.1;f.position.set(2.6+Math.cos(a)*(1.2-i*.22),.16,.5+S(a)*(.75-i*.14));f.rotation.y=-a-PI/2});
 ghost.root.position.y=.3+S(T*1.8)*.14;const p=H.p();ghost.root.rotation.y=hyp(p.x-GP[0],p.z-GP[1])<5?Math.atan2(p.x-GP[0],p.z-GP[1]):S(T*.4)*.6;ghost.pose({rx:-1.15,lx:-1.15,re:-.5,le:-.5,hx:.22,ry:.15,ly:-.15},.2);
 fires.forEach((f,i)=>{const a=T*1.3+i*2.09;f.position.set(GP[0]+Math.cos(a)*.95,1.1+S(T*3+i)*.22,GP[1]+S(a)*.95);f.scale.y=1.4+S(T*9+i)*.3});
 for(let i=plates.length-1;i>=0;i--){const q=plates[i];q.t+=dt*1.25;const k=Math.min(1,q.t);q.g.position.set(q.a[0]+(q.b[0]-q.a[0])*k,q.a[1]+(q.b[1]-q.a[1])*k+S(k*PI)*2.6,q.a[2]+(q.b[2]-q.a[2])*k);q.g.rotation.x+=dt*14;q.g.rotation.z+=dt*6;
  if(k>=1){V.burst(q.b[0],q.b[1],q.b[2],[0xffffff,0x6a9ae0],26,7,.17,8,.6);V.ring(q.b[0],q.b[1],q.b[2],0xffffff,2.4);H.se('hit');H.pop(q.b[0],q.b[1]+.5,q.b[2],`ガシャン！ ${COUNT[q.n%9]}`,'star');q.hit&&q.hit();sc.remove(q.g);plates.splice(i,1);
   if(q.n===8)H.say('お菊',['九枚……ぜんぶ、当たりました。','今夜は、ぐっすり眠れそうです。ありがとう。'],()=>{H.heal();H.se('star')})}}
 if(sea.visible){waves.forEach((m,i)=>{m.position.x+=dt*(.5+(i%5)*.14);if(m.position.x>32)m.position.x=-32;m.position.y=.09+S(T*2+i)*.05});boat.position.y=S(T*1.4)*.14;boat.rotation.z=S(T*1.1)*.07}}
function near(p){if(!Y.on&&Y.cool<=0&&hyp(p.x-BA[0],p.z-BA[1])<2.6)return{n:'おばあさんに話しかける',f:talkGranny,x:BA[0],z:BA[1],y:2};if(!S2.friend&&hyp(p.x-HOLE[0],p.z-HOLE[1])<2.2)return{n:'おにぎりを供える',f:feed,x:HOLE[0]+.6,z:HOLE[1],y:1.4};if(hyp(p.x-GP[0],p.z-GP[1])<2.4)return{n:'話しかける',f:talkGhost,x:GP[0],z:GP[1],y:2.4};
 if(p.x>118.5&&p.x<125.5&&p.z>-1.2&&p.z<3.6)return{n:'川へ飛び込む',f:startSwim,x:p.x,z:p.z,y:3.6};
 if(p.x>81&&p.x<93&&p.z<.6)return{n:'庭を眺める',f:()=>{S2.view=5;H.toast('月影寺の庭。静かな水音がする',3)},x:GX,z:-2.6,y:2.4};return null}
const vp=new T3.Vector3(),vl=new T3.Vector3();let vk=0;
function viewStep(dt,moved){if(S2.view>0){S2.view=moved?0:S2.view-dt}vk=cl(vk+(S2.view>0?dt*1.6:-dt*2.5),0,1);if(vk<=0)return;const tall=H.tall(),e=vk*vk*(3-2*vk);
 vp.set(GX,tall?9:6.5,tall?5.5:2.5);vl.set(GX,0,-7.8);V.cam.position.lerp(vp,e);vl.lerp(V.lk,1-e);V.cam.lookAt(vl)}
return{get hag(){return Y.on?hag.root.position:null},update,near,throwPlate,bridgeY,swimStep,pose,viewStep,get S(){return S2},reset(){endHag();Y.cool=0;S2.onigiri=0;S2.friend=false;mouse.position.set(HOLE[0]+.6,0,HOLE[1]);if(onigiriMesh)sc.remove(onigiriMesh);S2.plates=0;S2.thrown=0;S2.view=0;S2.swim=null;sea.visible=false;V.saku.root.rotation.set(0,0,0);for(const q of plates)sc.remove(q.g);plates.length=0}}};
