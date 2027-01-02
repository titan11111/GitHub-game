/* 洪水の川 → 大荒れの海 → 漁師。5000両あれば送ってもらえ、なければ大物釣りで稼ぐ。town2.js から呼ぶ。 */
window.makeSea=function(V,H,S2){
const T3=window.THREE,PI=Math.PI,S=Math.sin,C=Math.cos,hyp=Math.hypot,sc=V.sc,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),R=Math.random;
const CX=122,CZ=75,GOAL=5000;
const lam=(c,o)=>new T3.MeshLambertMaterial({color:c,...o}),bas=(c,o)=>new T3.MeshBasicMaterial({color:c,...o});
const add=(g,geo,mat,x,y,z)=>{const m=new T3.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m},box=(g,c,x,y,z,w,h,d)=>add(g,new T3.BoxGeometry(w,h,d),lam(c),x,y,z);
const group=(x,z,v)=>{const g=new T3.Group();g.position.set(x,0,z);g.visible=!!v;sc.add(g);return g};
const div=css=>{const d=document.createElement('div');d.style.cssText='position:fixed;pointer-events:none;display:none;'+css;document.body.append(d);return d};
const flash=div('inset:0;background:#dfeaff;z-index:1'),hud=div('left:50%;top:104px;transform:translateX(-50%);z-index:3;font:700 15px serif;color:#ffe9b0;background:#0c1230d0;border:1px solid #c9a45c;padding:5px 14px;text-align:center;white-space:nowrap');
const bar=div('left:50%;top:62%;transform:translateX(-50%);z-index:3;width:min(70%,300px);height:14px;background:#0c1230d0;border:1px solid #c9a45c');const fill=document.createElement('i');fill.style.cssText='display:block;height:100%;background:#d84335;transform-origin:left';bar.append(fill);
/* ---- 洪水の川 ---- */
const flood=group(CX,0);
{const m=add(flood,new T3.PlaneGeometry(17,78),lam(0x6a5238),0,.14,37);m.rotation.x=-PI/2;for(const s of[-1,1]){box(flood,0x3a3038,s*9,.35,37,1,.7,78);for(let z=2;z<76;z+=3.4)add(flood,new T3.DodecahedronGeometry(.55+(z%3)*.14,0),lam(0x4a4650),s*(8.3+(z%2)*.3),.35,z)}}
const foam=[],junk=[];for(let i=0;i<120;i++){const m=add(flood,new T3.BoxGeometry(.12+R()*.5,.04,.7+R()*2.2),bas(i%3?0xc9b494:0xf4efe2),(R()-.5)*15.6,.18,R()*76);foam.push(m)}
for(let i=0;i<10;i++){const g=new T3.Group();if(i%3){const l=add(g,new T3.CylinderGeometry(.22,.26,2.4,8),lam(0x5a3c28),0,0,0);l.rotation.z=PI/2}else{box(g,0x8a6a40,0,0,0,.9,.7,.9)}g.position.set((R()-.5)*13,.35,i*7.6);flood.add(g);junk.push(g)}
/* ---- 大荒れの海 ---- */
const sea=group(CX,CZ);
const wy=(x,z,t)=>.55*S(x*.34+t*2.1)+.45*S(z*.52+t*2.7)+.26*S((x+z)*.83+t*3.9);
const geo=new T3.PlaneGeometry(90,70,64,50);geo.rotateX(-PI/2);const N=geo.attributes.position.count,col=new Float32Array(N*3);geo.setAttribute('color',new T3.BufferAttribute(col,3));
add(sea,geo,new T3.MeshLambertMaterial({vertexColors:true,flatShading:true}),0,.1,0);
const deep=new T3.Color(0x0b1f3e),mid=new T3.Color(0x1d4a6e),foamC=new T3.Color(0xd8ecf6),tc=new T3.Color();
add(sea,new T3.PlaneGeometry(130,34),bas(0x232840),0,12,-34);for(let i=0;i<22;i++){const m=add(sea,new T3.SphereGeometry(3+(i%4),8,6),bas(i%2?0x2c3250:0x1c2036),-52+i*5,17+(i%5)*2.4,-32);m.scale.y=.5}
for(const[x,z,r]of[[14,-18,2.8],[-18,-22,3.6],[20,-6,1.8],[-13,2,1.3]])add(sea,new T3.DodecahedronGeometry(r,0),lam(0x2a3040),x,.2,z).scale.y=.6;
const rg=new T3.BufferGeometry(),rp=new Float32Array(420*6);rg.setAttribute('position',new T3.BufferAttribute(rp,3));const drops=Array.from({length:420},()=>[(R()-.5)*34,R()*12,(R()-.5)*30]);const rain=new T3.LineSegments(rg,new T3.LineBasicMaterial({color:0xaac4e8,transparent:true,opacity:.55}));rain.frustumCulled=false;sea.add(rain);
/* ---- 漁船と漁師 ---- */
const boat=new T3.Group();boat.rotation.order='YXZ';box(boat,0x7a5a38,0,.15,0,4.4,.3,1.7);for(const s of[-1,1]){box(boat,0x5a3c28,0,.48,s*.86,4.4,.42,.14);const b=box(boat,0x5a3c28,s*2.4,.4,0,.9,.4,1);b.rotation.z=s*.45}
add(boat,new T3.CylinderGeometry(.06,.06,3,8),lam(0x3a2418),-1.5,1.6,-.4);box(boat,0xe8dcc4,-.95,2.1,-.4,1.05,1.5,.05);add(boat,new T3.SphereGeometry(.14,8,6),bas(0xffd98a),-1.5,3.2,-.4);sea.add(boat);
const man=V.human({kimono:0x2f4a6a,obi:0xc8402e,hakama:0x2a2a30,hair:0x2a2420,skin:0xd9a47c,boot:0x2a1c14,eri:0xfff5e4,s:.98});boat.add(man.root);man.root.position.set(1.35,.3,0);
{const h=add(man.J.hd,new T3.TorusGeometry(.176,.028,8,24),bas(0xfbf6ea),0,.285,-.012);h.rotation.x=PI/2-.28}
const rod=new T3.Group();{const r=add(rod,new T3.CylinderGeometry(.018,.035,2.6,6),lam(0xb8885a),0,1.2,0)}rod.rotation.set(-1.05,0,0);rod.position.set(-.25,1.05,-.25);boat.add(rod);
const line=new T3.Line(new T3.BufferGeometry().setFromPoints([new T3.Vector3(),new T3.Vector3()]),new T3.LineBasicMaterial({color:0xf4efe2}));line.frustumCulled=false;sea.add(line);
const float=add(sea,new T3.SphereGeometry(.17,10,8),bas(0xff4a3a),0,0,0);
const FISH=[['アジ',200,.4,0x8aa8b8,.18],['大鯛',1200,.9,0xe0605a,.24],['寒ぶり',1600,1.15,0x5a7aa8,.24],['本まぐろ',2500,1.6,0x2a3a6a,.2],['主の大まぐろ',3500,2.1,0x1a2450,.14]];
function fishMesh(f){const g=new T3.Group(),k=f[2];const b=add(g,new T3.SphereGeometry(.5,14,10),lam(f[3]),0,0,0);b.scale.set(1.6*k,.62*k,.46*k);const belly=add(g,new T3.SphereGeometry(.5,14,10),lam(0xe8eef4),0,-.07*k,0);belly.scale.set(1.45*k,.46*k,.47*k);
 const t=add(g,new T3.ConeGeometry(.34,.5,4),lam(f[3]),-.98*k,0,0);t.rotation.z=-PI/2;t.scale.set(k,k,.25*k);const fin=add(g,new T3.ConeGeometry(.16,.34,4),lam(f[3]),0,.38*k,0);fin.scale.set(k,k,.2*k);
 for(const s of[-1,1]){add(g,new T3.SphereGeometry(.07*k,8,6),bas(0xffffff),.55*k,.06*k,s*.19*k);add(g,new T3.SphereGeometry(.035*k,8,6),bas(0x0c0c14),.58*k,.06*k,s*.245*k)}return g}
let catchMesh=null,heap=[];
const dropCatch=()=>{if(catchMesh){boat.remove(catchMesh);catchMesh=null}};
const clearFish=()=>{dropCatch();for(const m of heap)boat.remove(m);heap=[]};
const cur=()=>S2.swim;
function hideAll(){flood.visible=sea.visible=false;flash.style.display=hud.style.display=bar.style.display='none';float.visible=line.visible=false;rod.visible=false;clearFish();V.saku.root.rotation.set(0,0,0)}
hideAll();
function start(){S2.swim={t:0,mode:'river',found:R()<.75};flood.visible=true;H.se('big');H.toast('鉄砲水だ！ 一気に流される！',2.5);H.shake(.6);V.ring(CX,.4,4,0xe8d8b8,4)}
function ashore(msg){const p=H.p();S2.swim=null;hideAll();p.x=116;p.z=1.4;p.a=PI/2;V.cp.set(p.x,4,p.z+7);V.lk.set(p.x,1.4,p.z);H.se('ok');H.toast(msg||'なんとか岸へ戻った',2.5)}
const to=m=>{const w=cur();w.mode=m;w.t=0};
function toSea(){to('sea');flood.visible=false;sea.visible=true;boat.visible=!!cur().found;boat.position.set(-16,0,-7);V.cp.set(CX,5,CZ+12);V.lk.set(CX,.8,CZ-3);H.toast('海は大荒れだ！',2.5);H.se('big');H.shake(.6)}
function rescue(){to('deck');H.se('star');H.say('漁師',['おおい、しっかりしろ！ ……よし、引き上げた！'],()=>H.say('漁師',['ところでおまえさん、5000両は持っとるか？','持っとるなら、岸まで送ってやる。'],()=>H.choose(`漁師「5000両、持っとるか？」（所持金 ${S2.ryo}両）`,['はい','いいえ'],k=>{
 if(k===0&&S2.ryo>=GOAL){S2.ryo-=GOAL;return H.say('漁師',['たしかに受け取った。岸まで送ろう。'],()=>ashore('5000両を払って、岸まで送ってもらった'))}
 H.say('漁師',[k===0?'懐は空っぽじゃねえか！ 調子のいいやつだ。':'持っとらんのか。なら話は早い。','代わりに釣りをしろ！ でかいやつを釣って、5000両分働いてもらう。'],fishStart)})))}
function fishStart(){const w=cur();w.earn=0;to('ready');rod.visible=true;H.toast('Y で糸を垂らす',2.5)}
function pick(){let r=R(),a=0;for(const f of FISH){a+=f[4];if(r<a)return f}return FISH[1]}
const splash=(x,z,n=14)=>V.burst(CX+x,wy(x,z,now)+.2,CZ+z,[0xffffff,0xbfe0f4],n,3.4,.14,7,.6);
const FX=-1.2,FZ=-4.2;let now=0,thunder=3,big=1.2,lit=0;
/* 1/60秒ぶん。press=決定、mash=連打（X/A/Y） */
function step(dt,press,mash){const w=cur(),p=H.p();if(!w)return false;w.t+=dt;p.sp=0;
 if(w.mode==='river'){p.z=3+w.t*12+w.t*w.t*.5;p.x=CX+S(w.t*3.1)*2.6+S(w.t*7)*.6;p.a+=dt*5.5;const k=Math.floor(w.t*8);if(k!==w.k){w.k=k;V.burst(p.x,.5,p.z,[0xf4efe2,0xc9b494],10,4,.15,6,.5);if(k%6===0){H.se('guard');H.shake(.35)}}if(p.z>68)toSea();return true}
 if(w.mode==='sea'){p.x=CX+S(w.t*.8)*2.4;p.z=CZ-2+S(w.t*.55)*1.6;p.a=S(w.t*1.3)*2;
  if(w.found){if(w.t>3){if(!w.seen){w.seen=1;H.toast('漁師「人が溺れとるぞ！」',2.5);H.se('ok')}const tx=p.x-CX+2.6,tz=p.z-CZ,dx=tx-boat.position.x,dz=tz-boat.position.z,d=hyp(dx,dz);if(d>.4){const s=Math.min(d,5*dt);boat.position.x+=dx/d*s;boat.position.z+=dz/d*s}else rescue()}}
  else if(w.t>6&&press){p.hp=Math.max(1,p.hp*.6|0);ashore('必死に泳いで岸へ。体力を削られた')}else if(w.t>22){p.hp=Math.max(1,p.hp*.5|0);ashore('波に打ち上げられて、岸に流れ着いた')}
  return true}
 p.x=CX+boat.position.x-.55;p.z=CZ+boat.position.z;p.a=PI;
 if(w.mode==='ready'){if(press){to('wait');w.need=1.2+R()*2;H.se('dodge');splash(FX,FZ,8)}}
 else if(w.mode==='wait'){if(w.t>w.need){to('bite');w.fish=pick();H.se('gong');H.shake(.25);splash(FX,FZ,16);H.pop(CX+FX,2,CZ+FZ,'！','hurt')}else if(press&&w.t>.3){to('ready');H.toast('早すぎた！',1.2)}}
 else if(w.mode==='bite'){if(press){to('fight');w.pow=.35;H.se('hit');H.toast(w.fish[2]>1?'大物だ！ 連打で引け！':'かかった！ 連打で引け！',1.8)}else if(w.t>1.1){to('ready');H.toast('逃げられた……',1.5)}}
 else if(w.mode==='fight'){if(mash){w.pow+=.115;H.se('guard');splash(FX,FZ,6)}w.pow-=dt*(.16+w.fish[2]*.09);
  if(w.pow<=0){to('ready');H.toast('糸が切れた……！',1.5);H.se('ng')}
  else if(w.pow>=1){to('show');const f=w.fish;w.earn+=f[1];dropCatch();catchMesh=fishMesh(f);boat.add(catchMesh);H.se('star');splash(FX,FZ,30);H.shake(.4);H.toast(`${f[0]}を釣った！ ＋${f[1]}両`,2.4)}}
 else if(w.mode==='show'){if(w.t>1.8){if(catchMesh){const m=catchMesh;catchMesh=null;const n=heap.length;m.scale.setScalar(.6);m.position.set(.25+(n%3)*.55,.5+Math.floor(n/3)*.25,.3);m.rotation.set(PI/2,(n%2)*.5,0);heap.push(m);if(heap.length>6)boat.remove(heap.shift())}
   if(w.earn>=GOAL){to('paid');const extra=w.earn-GOAL;S2.ryo+=extra;H.say('漁師',['でかした！ 5000両分、きっちり働いたな。',extra?`釣りすぎた分の${extra}両は、おまえさんの取り分だ。`:'約束どおり、岸まで送ろう。'],()=>ashore(`漁師に送ってもらった（所持金 ${S2.ryo}両）`))}else to('ready')}}
 return true}
const LABEL={ready:'糸を垂らす',wait:'待つ……',bite:'合わせる！',fight:'引け！（連打）'};
const label=()=>{const w=cur();if(!w)return null;return w.mode==='sea'?(!w.found&&w.t>6?'自力で岸へ泳ぐ':null):LABEL[w.mode]||null};
/* 波・雨・漂流物（毎フレーム） */
function update(dt,T){now=T;const w=cur();if(!w)return;
 if(flood.visible){foam.forEach((m,i)=>{m.position.z+=dt*(17+(i%7)*2);if(m.position.z>76)m.position.z-=76});junk.forEach((g,i)=>{g.position.z+=dt*(9+(i%4));if(g.position.z>76)g.position.z-=76;g.rotation.y+=dt*(1+i%3);g.position.y=.35+S(T*6+i)*.12})}
 if(!sea.visible)return;
 const a=geo.attributes.position;for(let i=0;i<N;i++){const x=a.getX(i),z=a.getZ(i),y=wy(x,z,T);a.setY(i,y);const k=(y+1.26)/2.52;if(k>.76)tc.copy(mid).lerp(foamC,(k-.76)*4.2);else tc.copy(deep).lerp(mid,k/.76);col[i*3]=tc.r;col[i*3+1]=tc.g;col[i*3+2]=tc.b}a.needsUpdate=true;geo.attributes.color.needsUpdate=true;geo.computeVertexNormals();
 drops.forEach((d,i)=>{d[1]-=dt*16;d[0]-=dt*4;if(d[1]<0){d[1]+=12}if(d[0]<-17)d[0]+=34;rp.set([d[0],d[1],d[2],d[0]-.18,d[1]-.7,d[2]],i*6)});rg.attributes.position.needsUpdate=true;
 big-=dt;if(big<=0){big=1.4+R()*1.6;const p=H.p(),x=p.x-CX+(R()-.5)*4,z=p.z-CZ+(R()-.5)*3;splash(x,z,46);H.shake(.45);H.se('guard');H.pop(CX+x,2.6,CZ+z,'ザブーン！','star')}
 thunder-=dt;if(thunder<=0){thunder=3.5+R()*4;lit=.25;H.se('gong')}lit=Math.max(0,lit-dt);flash.style.display=lit>0?'block':'none';flash.style.opacity=lit*1.6;
 const bx=boat.position.x,bz=boat.position.z;boat.position.y=wy(bx,bz,T)*.8+.15;boat.rotation.z=(wy(bx+1.5,bz,T)-wy(bx-1.5,bz,T))*.14;boat.rotation.x=(wy(bx,bz-1,T)-wy(bx,bz+1,T))*.16;man.wind(T,1);
 man.pose(w.mode==='fight'?{rx:-2.4,lx:-.4,bx:.1}:{rx:-.5+S(T*3)*.12,lx:-.5-S(T*3)*.12,bx:.12,sp:.16},.2);man.root.rotation.y=w.mode==='sea'?-PI/2:-2.2;
 const fishing=['ready','wait','bite','fight','show','paid'].includes(w.mode);hud.style.display=fishing?'block':'none';if(fishing)hud.textContent=`稼ぎ ${w.earn} ／ ${GOAL}両`;
 bar.style.display=w.mode==='fight'?'block':'none';if(w.mode==='fight')fill.style.transform=`scaleX(${cl(w.pow,0,1)})`;
 const inLine=w.mode==='wait'||w.mode==='bite'||w.mode==='fight';float.visible=line.visible=inLine;
 if(inLine){const fx=FX+(w.mode==='fight'?S(T*13)*.9*(1-w.pow):0),fz=FZ+(w.mode==='fight'?w.pow*2.4:0),fy=wy(fx,fz,T)+.16-(w.mode!=='wait'?.14+S(T*20)*.1:0);float.position.set(fx,fy,fz);
  const q=line.geometry.attributes.position;q.setXYZ(0,bx-.25,boat.position.y+2.3,bz-2.5);q.setXYZ(1,fx,fy,fz);q.needsUpdate=true}
 if(catchMesh){const k=cl(w.t/.8,0,1),f=w.fish;catchMesh.position.set(-.25+S(k*PI)*0,(-.4+S(k*PI*.62)*3.1),-3.6+k*3);catchMesh.rotation.set(0,0,S(T*16)*.35)}}
function pose(T){const u=V.saku.root,w=cur(),p=H.p();if(!w)return;u.rotation.order='YXZ';const tall=H.tall();let cp,lk,k=.09;
 if(w.mode==='river'){u.position.set(p.x,.05+S(T*11)*.16,p.z);u.rotation.set(-1.2+S(T*8)*.35,p.a,S(T*9)*.6);cp=[p.x*.5+CX*.5,tall?6.4:4.8,p.z+(tall?9:7)];lk=[p.x,.4,p.z-1];k=.25}
 else if(w.mode==='sea'){u.position.set(p.x,wy(p.x-CX,p.z-CZ,T)-.35,p.z);u.rotation.set(-1.05+S(T*3.2)*.25,p.a,S(T*2.6)*.35);cp=[CX+S(w.t*.3)*1.5,tall?5.4:4,CZ+(tall?11:9)];lk=[CX,.6,CZ-3]}
 else{u.position.set(p.x,boat.position.y+.3,p.z);u.rotation.set(boat.rotation.x,p.a,boat.rotation.z*-1);cp=[CX+boat.position.x+.6,tall?5:3.6,CZ+boat.position.z+(tall?9.5:7)];lk=[CX+boat.position.x,1,CZ+boat.position.z-2.6];
  V.saku.pose(w.mode==='fight'?{rx:-1.9,lx:-1.7,re:-.5,le:-.6,bx:-.25-S(T*14)*.08,ax:-.35,cx:.3}:{rx:-1,lx:-.85,re:-.6,le:-.7,bx:.08},.4)}
 V.cp.lerp(V.c3(...cp),k);V.lk.lerp(V.c3(...lk),k+.04);V.cam.position.copy(V.cp);V.cam.lookAt(V.lk)}
return{start,step,update,pose,label,ashore,reset(){S2.swim=null;hideAll()}}};
