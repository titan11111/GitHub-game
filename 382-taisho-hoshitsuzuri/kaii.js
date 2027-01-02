/* 星世界座の大入道（30の所作）と、町の人びと。見せ場の演出で、当たり判定や攻撃はない。 */
window.makeTown=(V)=>{
const T=THREE,{sc,human,burst,ring,slash,walk}=V,PI=Math.PI;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---- 和装の人：ポーズを焼き込んで 1人あたり描画1〜2回にする ---- */
const gm=new T.DataTexture(new Uint8Array([110,185,255]),3,1,T.RedFormat);gm.minFilter=gm.magFilter=T.NearestFilter;gm.needsUpdate=true;
const toonM=new T.MeshToonMaterial({vertexColors:true,gradientMap:gm}),basicM=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function bake(h,pose){h.pose(pose,1);h.root.position.set(0,0,0);h.root.updateMatrixWorld(true);const B=[[[],[],[]],[[],[],[]]];
 h.root.traverseVisible(q=>{if(!q.isMesh||q.material.side===T.BackSide)return;const b=B[q.material.isMeshToonMaterial?0:1],g=q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone();g.applyMatrix4(q.matrixWorld);const p=g.attributes.position.array,n=g.attributes.normal.array,c=q.material.color;for(let i=0;i<p.length;i+=3){b[0].push(p[i],p[i+1],p[i+2]);b[1].push(n[i],n[i+1],n[i+2]);b[2].push(c.r,c.g,c.b)}});
 const out=new T.Group();B.forEach(([p,n,c],i)=>{if(!p.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));out.add(new T.Mesh(g,i?basicM:toonM))});return out}
const base={ol:false,skin:0xe8bf9c,boot:0x2a1c17,eri:0xdccfb4};
const LOOK=[{kimono:0x4a5a6a,obi:0x2a2230,haori:0x2f3440,hakama:0x33364f,hair:0x241c22,hat:0x2c2a38},{fem:true,kimono:0xa85a6a,obi:0xefe4cf,hakama:0x4b3b70,hair:0x2a2030,rib:0xF5AD16,style:'braid',s:.92},{kimono:0x6a5a40,obi:0x3a2a20,hakama:0x4a4438,hair:0x5a5660,hat:0x6a5a48},{fem:true,kimono:0x6d8fb0,obi:0xE98439,hakama:0x355a63,hair:0x1c141c,hat:0x8a6440,rib:0x3a2416,style:'bob',s:.92},{fem:true,kimono:0x8472B0,obi:0xF5AD16,hakama:0x5a3566,hair:0x2a2030,rib:0xD84335,s:.93},{kimono:0x2f5a4a,obi:0x8a2a3c,hakama:0x2a2c3a,hair:0x17162a,s:.8}];
const POSE={wow:{rx:-2.9,lx:-2.9,rz:-.72,lz:.72,re:-.12,le:-.12,hx:-.42,bx:-.24,sp:.14},stand:{},chat:{rx:-.5,re:-1,hy:.4},look:{hx:-.45},point:{rx:-2.5,re:-.1,hx:-.45},call:{rx:-1.9,re:-1.4,lx:-.4,le:-.8,hx:-.15},hold:{rx:-.7,re:-1.3,lx:-.7,le:-1.3,hx:.2},lean:{bx:.25,rx:-.9,re:-.6,lx:-.9,le:-.6}};
const cache={},figure=(i,pn,fr)=>{const k=i+pn+fr;if(!cache[k]){const h=human({...base,...LOOK[i]});h.root.scale.setScalar(LOOK[i].s||1);const pose=pn==='walk'?walk(fr*PI/2,.55):POSE[pn];cache[k]=bake(h,pose);sc.remove(h.root)}return cache[k].clone()};
const crowd=[],solid=[];
const put=(i,pn,x,y,z,ry,col=false)=>{const g=figure(i,pn,0);g.position.set(x,y,z);g.rotation.y=ry;sc.add(g);crowd.push({g,x,i,y,z,ph:crowd.length*1.7,ry});if(col)solid.push([x,z,.32])};
// 電停の行列
[[-29,3],[7,5],[27,4]].forEach(([X,n],s)=>{for(let k=0;k<n;k++)put((k+s*2)%6,k%3===2?'chat':k%4===1?'hold':'stand',X-2.3+k*.74,0,-2.75+(k%2)*.08,PI/2+(k%3===2?-2.4:0),true)});
// 星世界座の前：呼び込みと見上げる人
put(2,'call',9,0,-7.5,.25);put(4,'hold',11.9,0,-7.6,-.2);
[[0,'point',10.4,-2.85],[1,'look',11.15,-2.6],[5,'point',11.8,-2.9],[3,'look',12.6,-2.65]].forEach(([i,p,x,z])=>put(i,p,x,0,z,Math.atan2(10-x,-10.5-z),true));
// 二階の露台・屋上・火の見櫓
put(1,'lean',8.2,3.14,-7.7,.15);put(3,'point',10.3,3.14,-7.75,Math.PI);put(0,'lean',12,3.14,-7.7,-.2);put(4,'lean',1.2,3.25,-7.75,.5);put(2,'look',17.6,10.08,-12.6,-1.2);

/* ---- 通りを歩く人（4コマを切り替え） ---- */
const movers=[];[[0,-22,-1,1],[1,-14,1.5,-1],[4,-3,-1.15,-1],[3,9,1.7,1],[2,18,-.9,-1],[5,21,-.9,-1],[4,30,2.2,1],[1,-36,.4,1],[3,-62,.4,1],[0,-80,2,-1],[4,-97,.6,1],[1,-118,2.2,-1],[5,-152,1.6,1],[2,-164,.2,-1],[5,66,2.2,1],[2,82,.4,-1],[0,104,1.8,1],[3,136,.2,-1],[1,150,2.4,1],[4,176,.8,-1],[2,-56,2.6,-1],[5,-70,.1,-1],[1,-88,1.9,1],[3,-108,.3,-1],[4,-134,2.4,1],[0,-156,-3.6,1],[3,-160,1.8,-1],[1,-178,.8,1],[4,58,.2,-1],[3,74,-5,1],[1,75,1.9,-1],[5,94,.6,-1],[2,122,1.6,1],[0,133,-1,-1],[5,167,2,1]].forEach(([i,x,z,d],n)=>{const g=new T.Group(),f=[0,1,2,3].map(k=>{const m=figure(i,'walk',k);g.add(m);return m});g.position.set(x,0,z);sc.add(g);movers.push({g,f,i,x,z,d,x0:x,sp:.55+n%3*.16,t:n})});

/* ---- 大入道（身の丈 約10m） ---- */
const ink=c=>new T.MeshToonMaterial({color:c,gradientMap:gm}),bk=ink(0x2a2046),bk2=ink(0x181228),paper=ink(0xe9ddc4),red=new T.MeshBasicMaterial({color:0xd84335}),eyeM=new T.MeshBasicMaterial({color:0xffd24a}),rim=new T.MeshBasicMaterial({color:0x8a62d8,side:T.BackSide});
const M=(p,g,m,x=0,y=0,z=0,o=true)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);p.add(q);if(o){const r=new T.Mesh(g,rim);r.scale.setScalar(1.045);q.add(r)}return q};
const G3=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const root=G3(sc,10,5.95,-10.7),body=G3(root);
/* 造形は Blender（blender/nyudo.py → nyudo_mesh.js） */
const dec=(t,A)=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
const skinM=new T.MeshToonMaterial({vertexColors:true,gradientMap:gm,emissive:0x0c0818}),geo={};
for(const n in window.NYUDO){const d=window.NYUDO[n],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(dec(d.p,Int16Array),v=>v/1000),3));g.setAttribute('color',new T.Float32BufferAttribute(Float32Array.from(dec(d.c,Uint8Array),v=>Math.pow(v/255,2.2)),3));g.setIndex(new T.BufferAttribute(dec(d.i,Uint16Array),1));g.computeVertexNormals();geo[n]=g}
M(body,geo.body,skinM);
const straws=[];for(let i=0;i<11;i++){const q=G3(body,-2+i*.4,5.3-Math.abs(i-5)*.07,1.62-Math.abs(i-5)*.07);for(let j=0;j<4;j++)M(q,new T.BoxGeometry(.26,.36,.04),i%4===2?red:paper,(j%2?.1:-.1),-.2-j*.34,0,false);straws.push(q)}
const head=G3(body,0,6.5,.25),face=G3(head);
M(head,geo.head,skinM);M(head,geo.horns,skinM);M(face,geo.mask,skinM);
const eyes=[-1,1].map(q=>{const e=M(face,new T.SphereGeometry(.2,10,8),eyeM,q*.4,.18,1.38,false);e.scale.set(1.25,.6,.5);return e});
const mouth=M(face,new T.SphereGeometry(.42,14,8),bk2,0,-.55,1.3,false);for(let i=0;i<6;i++)M(face,new T.ConeGeometry(.07,.2,4),paper,-.35+i*.14,-.43,1.47,false).rotation.x=PI;
const arm=s=>{const sh=G3(body,s*2.05,5,.1);M(sh,geo.upper,skinM);const el=G3(sh,0,-2.6,0);M(el,geo.fore,skinM);const ha=G3(el,0,-2.45,0);M(ha,geo.hand,skinM).scale.x=-s;return{sh,el,ha,s}};
const AL=arm(-1),AR=arm(1);
const orbs=[];for(let i=0;i<6;i++){const o=G3(root);const m=M(o,new T.CylinderGeometry(.42,.36,.1,7),paper);m.rotation.x=PI/2;for(const s of[-1,1])M(o,new T.BoxGeometry(.18,.06,.04),red,s*.14,.08,.08,false);orbs.push(o)}
const glow=new T.PointLight(0x9a6ae0,30,16,1.4);glow.position.set(10,11,-7);sc.add(glow);

/* ---- 建物の影を割って出る ---- */
const wallM=new T.MeshToonMaterial({color:0x6a6488,gradientMap:gm}),trimM=new T.MeshToonMaterial({color:0xcfc2a8,gradientMap:gm}),litM=new T.MeshBasicMaterial({color:0xe8b468}),darkM=new T.MeshBasicMaterial({color:0x08050f});
const halves=[-1,1].map(q=>{const g=G3(sc,10+q*3.7,0,-14.4),b=G3(g,-q*1.85,0,0);M(b,new T.BoxGeometry(3.7,10.4,1.4),wallM,0,5.2,0,false);M(b,new T.BoxGeometry(4,.3,1.7),trimM,0,10.5,0,false);for(let j=0;j<4;j++){M(b,new T.BoxGeometry(3.75,.12,.1),trimM,0,2+j*2.2,.74,false);for(let i=0;i<3;i++)M(b,new T.BoxGeometry(.62,.95,.06),(i+j)%3?litM:darkM,-1.1+i*1.1,3+j*2.2,.73,false)}
 for(let i=0;i<9;i++){const c=M(b,new T.ConeGeometry(.22+(i%3)*.08,.9,3),darkM,-q*1.85,1+i*1.1,.6,false);c.rotation.z=q*PI/2}return{g,q}});
const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'#fff');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
const shade=new T.Mesh(new T.PlaneGeometry(11,17),new T.MeshBasicMaterial({map:glowT,color:0x7a3ae0,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false}));shade.position.set(10,6,-16.2);sc.add(shade);
const INTRO=5.2;let stage=0,it=0,shake=0,beat=0,scare=0;
const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
function intro(dt){it+=dt;const crack=ease((it-.6)/1.8),rise=ease((it-1.4)/2.4),step=ease((it-3.2)/1.6);
 for(const h of halves){h.g.position.x=10+h.q*(3.7+crack*1.6);h.g.rotation.z=-h.q*crack*.2}
 shade.material.opacity=.95*crack*(1-step);
 root.position.set(10,-10+rise*13+step*2.95,-16+step*5.3);root.scale.setScalar(1);
 const roar=ease((it-3.8)/.6)*(1-ease((it-4.7)/.5));
 Object.assign(P,Z,{ls:.35+2.1*rise*(1-step)+roar,rs:.35+2.1*rise*(1-step)+roar,le:.25+roar,re:.25+roar,bx:.5*(1-rise)-.2*roar,hx:.45*(1-rise)-.45*roar,mo:.2+roar*2.8,ey:.2+rise+roar*.6});
 if(it>.5&&it<4){shake=Math.max(shake,.22);beat-=dt;if(beat<=0){beat=.16;burst(10+(Math.random()-.5)*5,6+Math.random()*4,-13.4,[0x8a8098,0x4a4460,0x8a62d8],10,5,.34,11,1.2)}}
 if(it>4&&it-dt<=4){boom(10,6.3,-8.4,0x8a62d8,9);boom(10,.3,-3,0xffa040,4);shake=.6}
 if(it>=INTRO){stage=2;go(0)}}
function hide(){stage=0;it=0;for(const h of halves){h.g.position.x=10+h.q*3.7;h.g.rotation.z=0}shade.material.opacity=0}

/* ---- 30の所作：[名前, 目標ポーズ, 揺れ, 効果] ---- */
const Z={y:0,s:1,bx:0,by:0,bz:0,hx:0,hy:0,hz:0,ls:.35,lf:0,le:.25,rs:.35,rf:0,re:.25,mo:.25,ey:1,or:3.2};
const both=(s,f,e)=>({ls:s,rs:s,lf:f,rf:f,le:e,re:e}),sn=(u,n)=>Math.sin(u*PI*2*n);
const hand=a=>{a.ha.updateWorldMatrix(true,false);return new T.Vector3().setFromMatrixPosition(a.ha.matrixWorld)};
const boom=(x,y,z,c=0x8a62d8,r=5)=>{ring(x,y,z,c,r);burst(x,y,z,[c,0x1a1238,0xffffff],26,6,.3,5,.9)};
const FX={
 drip:()=>{burst(10,11.6,-8.6,[0x1a1238,0x2a2046],5,1.2,.3,9,1.1)},
 paper:()=>{burst(10+(Math.random()-.5)*8,13+Math.random()*3,-9,[0xf4ead0,0xd84335,0xf0a6c0],7,2.5,.28,1.6,2)},
 roof:()=>boom(10,6.2,-8.4),
 street:()=>{boom(10+(Math.random()-.5)*4,.25,-3,0xffa040,3)},
 clapHit:()=>boom(10,9.6,-7.4,0xffd24a,3.5),
 sweep:()=>{slash(10,8.6,-8.4,0,.18,'#ffb04a',2.6,1);boom(10,7,-8,0xd84335,4)},
 spark:()=>burst(10+(Math.random()-.5)*5,16,-9.5,[0xfff0b8,0xffffff],8,2,.18,2,1),
 soot:()=>burst(10+(Math.random()-.5)*5,6.3,-9,[0x2a2046,0x6a5a90],10,2.5,.42,-1.5,1.2)};
const A=[
 ['のぞき込む',{bx:.55,hx:.3,y:-.4,...both(.5,.9,.5),ey:1.5}],
 ['首かしげ',{hz:.6,hy:-.3,ey:1.2}],
 ['大あくび',{hx:-.45,mo:2.4,ey:.15,rs:1.2,rf:1.6,re:2},null,'soot'],
 ['背伸び',{...both(2.9,.1,.1),s:1.07,hx:-.3,mo:1}],
 ['手を振る',{rs:2.4,re:.7,hz:-.2},(P,u)=>{P.rs+=sn(u,4)*.35}],
 ['手招き',{rs:1.1,rf:1.35,re:1,hy:.2},(P,u)=>{P.re+=Math.abs(sn(u,3))*1.1}],
 ['指さし',{rs:.5,rf:1.75,re:0,bx:.25,hx:.25,ey:1.8}],
 ['屋根をたたく',{bx:.35,rs:.5,rf:1,re:.6},(P,u)=>{P.rf+=sn(u,3)*.6},'roof',3],
 ['両手打ちつけ',{...both(2.4,.6,.4),bx:-.15,mo:1.4},(P,u)=>{if(u>.5){P.ls=P.rs=.3;P.lf=P.rf=1.2;P.bx=.55}},'roof',1,.52],
 ['地だんだ',{...both(1,.3,1.2),mo:1.1},(P,u)=>{P.y+=Math.abs(sn(u,3))*.6;P.bz+=sn(u,3)*.08},'street',5],
 ['ふくれ上がる',{s:1.22,...both(1.5,.2,.6),mo:.8,ey:1.6,or:4.4},null,'soot',3],
 ['身を縮める',{s:.72,y:-.8,bx:.4,hx:.35,...both(.25,1.1,1.8),ey:.6}],
 ['ゆらゆら',{...both(.9,.2,.5)},(P,u)=>{P.bz+=sn(u,2)*.28;P.hz-=sn(u,2)*.2}],
 ['ぐるり一回り',{...both(1.6,0,.2)},(P,u)=>{P.by=u*PI*2},'paper',3],
 ['面くるり',{...both(.6,.5,1.4)},(P,u)=>{P.hz=u*PI*4}],
 ['墨しぶき',{bx:.3,hx:.15,mo:2.8,ey:1.4},null,'drip',14],
 ['紙吹雪',{...both(2.3,.5,.3),hx:-.25,mo:1},(P,u)=>{P.ls+=sn(u,5)*.2;P.rs+=sn(u,5)*.2},'paper',9],
 ['雄たけび',{bx:-.25,hx:-.4,mo:3,ey:1.8,...both(1.7,-.4,.4)},(P,u)=>{P.hz+=sn(u,11)*.06},'clapHit',2],
 ['にらみ',{bx:.3,hx:.18,ey:2.6,mo:.05,...both(.6,.3,1.5),s:1.04}],
 ['薙ぎ払い',{rs:1.7,rf:.4,re:.15,by:.7},(P,u)=>{if(u>.45){P.by=-.8;P.rf=1.6;P.rs=1.2}},'sweep',1,.48],
 ['張り手',{lf:1.6,rf:.2,ls:.5,le:.1,re:1.8,bx:.2},(P,u)=>{const k=sn(u,3)>0;P.lf=k?1.7:.3;P.le=k?.05:1.8;P.rf=k?.3:1.7;P.re=k?1.8:.05},'clapHit',4],
 ['町をつまむ',{bx:.75,hx:.25,y:-.5,rs:.3,rf:1.2,re:.1},(P,u)=>{P.rf-=Math.max(0,sn(u,1))*.25},'street',1,.5],
 ['星をつかむ',{rs:3,re:.05,hx:-.55,hz:.2,s:1.05},null,'spark',6],
 ['拍手',{...both(.7,1.35,.9),mo:1.3},(P,u)=>{const k=Math.abs(sn(u,3));P.ls=P.rs=.15+k*.8},'clapHit',5],
 ['腕組みうなずき',{ls:.55,rs:.55,lf:.7,rf:.9,le:2,re:2,mo:.05},(P,u)=>{P.hx+=Math.max(0,sn(u,3))*.4}],
 ['いないいないばあ',{...both(.6,1.5,2),hx:.1,ey:.2,mo:.1},(P,u)=>{if(u>.55){Object.assign(P,both(1.9,.5,.6));P.mo=2;P.ey=2}}],
 ['墨に沈む',{y:-4.6,s:.9,...both(2.8,0,.3),hx:-.2},null,'soot',8],
 ['噴き上がる',{y:1.6,s:1.12,...both(2.7,.2,.2),mo:2,or:4.6},(P,u)=>{if(u<.25)P.y=-3},'soot',9],
 ['面の分身',{...both(1.4,.6,.8),or:6.2,ey:1.8},(P,u)=>{P.by=sn(u,1)*.3},'paper',4],
 ['大笑い',{bx:-.15,hx:-.25,mo:2.2,ey:.3,...both(.9,.7,1.9)},(P,u)=>{P.y+=Math.abs(sn(u,6))*.25;P.hz+=sn(u,3)*.15}]];
const DUR=2.8,P={...Z};let idx=0,t=0,done=0,clock=0;
const el=document.createElement('button');el.id='kaiiName';el.type='button';el.hidden=true;/* 動きの名前は画面に出さない */
const label=()=>{el.textContent=`大入道　${idx+1}/30　${A[idx][0]}　▶`};
const go=i=>{idx=(i+A.length)%A.length;t=0;done=0;label()};go(0);
el.addEventListener('pointerdown',e=>{e.stopPropagation();go(idx+1)});
function apply(dt){const a=A[idx];t+=dt;if(t>=DUR){go(idx+1);return}const u=t/DUR,e=clamp(Math.min(u*4,(1-u)*4),0,1),tg={...Z,...a[1]},Q={};for(const k in Z)Q[k]=Z[k]+(tg[k]-Z[k])*e;if(a[2])a[2](Q,u);
 const k=1-Math.pow(.8,dt*60);for(const n in Z)P[n]=(n==='by'&&idx===13)||(n==='hz'&&idx===14)?Q[n]:P[n]+(Q[n]-P[n])*k;
 if(a[3]){const n=a[4]||1,at=a[5]??.35,step=n>1?(.75-.2)/(n-1):1;while(done<n&&u>=(n>1?.2+done*step:at)){FX[a[3]]();done++}}}
function put3(){const br=Math.sin(clock*1.6)*.05;if(stage===2&&!over){root.position.set(10,5.95+P.y,-10.7);root.scale.setScalar(P.s)}body.rotation.set(P.bx,P.by,P.bz);body.scale.set(1+br*.3,1+br,1);head.rotation.set(P.hx,P.hy,P.hz);
 for(const[a,s,f,e]of[[AL,P.ls,P.lf,P.le],[AR,P.rs,P.rf,P.re]]){a.sh.rotation.set(-f,0,a.s*s);a.el.rotation.x=-e}
 mouth.scale.set(1+P.mo*.12,Math.max(.08,P.mo*.38),.35);eyes.forEach(q=>q.scale.set(1.25*Math.min(1.5,.4+P.ey*.6),.6*Math.max(.15,P.ey),.5));
 straws.forEach((s,i)=>{s.rotation.z=Math.sin(clock*2+i)*.12-P.bz*.6;s.rotation.x=-P.bx*.7+Math.sin(clock*1.7+i*2)*.08});
 orbs.forEach((o,i)=>{const a=clock*.7+i*PI/3;o.position.set(Math.cos(a)*P.or,5.2+Math.sin(clock*2+i)*.5+Math.sin(a*2)*.8,Math.sin(a)*P.or*.45+.6);o.rotation.y=Math.sin(a)*.5})}
let sight=false,over=null,overPos=null,overK=.2,dead=false,flash=0;
return{solid,movers,root,actions:A,go,geo,
 drive(q,pos,k){over=q;overPos=pos;overK=k||.2;if(!q){if(!dead){root.position.set(10,5.95,-10.7);root.scale.setScalar(1);skinM.emissive.set(0x0c0818)}}},
 summon(x){dead=false;stage=2;over={};overPos=[x,26,-8.2];root.position.set(x,26,-8.2);root.visible=true},people:()=>[...crowd.filter(c=>c.g.position.y<1).map(c=>c.g),...movers.map(m=>m.g)],
 flash(){flash=.12},defeat(){dead=true;over=null;stage=0;shade.material.opacity=0;el.hidden=true;skinM.emissive.set(0x0c0818)},revive(){dead=false;over=null;hide()},get dead(){return dead},get idx(){return idx},
 watch(v){sight=v;el.hidden=!v||stage!==2||!!over;if(v&&!stage&&!dead){stage=1;it=0;beat=0}},
 panic(s){scare=s},get scared(){return scare>0},movers,get bossX(){return over?overPos[0]:10},get stage(){return stage},takeShake(){const v=shake;shake=0;return v},
 update(dt,px,indoor){const near=!indoor&&(!!over||Math.abs(px-10)<34);if(stage&&!over&&(indoor||Math.abs(px-10)>24))hide();root.visible=near&&stage>0;shade.visible=near;for(const h of halves)h.g.visible=near&&Math.abs(px-10)<34;if(!indoor){for(const c of crowd){c.g.visible=Math.abs(c.x-px)<30&&!(over&&c.g.position.y<1);c.g.rotation.y=c.ry+Math.sin(clock*.8+c.ph)*.07}}
  scare=Math.max(0,scare-dt);const up=stage>0||!!over,bx=over?overPos[0]:10;for(const c of crowd){const on=up&&Math.abs(c.x-bx)<34;if(on){if(!c.w){c.w=figure(c.i,'wow',0);sc.add(c.w)}c.w.position.set(c.x+Math.sin(clock*34+c.ph)*.022,c.y+Math.max(0,Math.sin(clock*7+c.ph))*.09,c.z);c.w.rotation.y=Math.atan2(bx-c.x,-10-c.z);c.w.visible=c.g.visible;c.g.visible=false}else if(c.w)c.w.visible=false}for(const m of movers){const near10=Math.abs(m.x-bx)<30,gaze=up&&near10&&(scare>5.5||scare<=0),run=scare>0&&!gaze&&near10?3.6:1;m.g.visible=!indoor&&!over&&Math.abs(m.x-px)<28;m.t+=dt*m.sp*5.4*run;if(run>1)m.d=m.x<10?-1:1;if(!gaze)m.x+=m.d*m.sp*dt*run;if(run===1&&Math.abs(m.x-m.x0)>7){m.d=m.x>m.x0?-1:1}m.g.position.x=m.x;m.g.rotation.y=m.d*PI/2;const fr=((m.t/(PI/2))|0)%4;m.f.forEach((f,i)=>f.visible=i===fr);if(gaze){if(!m.w){m.w=figure(m.i,'wow',0);m.g.add(m.w)}m.w.visible=true;m.f.forEach(f=>f.visible=false);m.g.rotation.y=Math.atan2(bx-m.x,-10-m.z);m.g.position.y=Math.max(0,Math.sin(clock*7+m.t))*.09}else{if(m.w)m.w.visible=false;m.g.position.y=0}}
  clock+=dt;if(near&&stage&&over){if(dt>0){const k=1-Math.pow(1-overK,dt*60),tg={...Z,...over};for(const n in Z)P[n]+=(tg[n]-P[n])*k;const q=overPos;root.position.x+=(q[0]-root.position.x)*k;root.position.y+=(q[1]+P.y-root.position.y)*k;root.position.z+=(q[2]-root.position.z)*k;root.scale.setScalar(P.s);flash=Math.max(0,flash-dt);skinM.emissive.set(flash>0?0x9a7ad0:0x0c0818)}put3()}else if(near&&stage){if(stage===1){if(dt>0){intro(dt);el.hidden=!(sight&&stage===2)}}else if(sight)apply(dt);else{for(const n in Z)P[n]+=(Z[n]-P[n])*.05}put3()}}}};
