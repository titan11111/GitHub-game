/* 大入道との決戦。叩きつけ・薙ぎ払い・連打・墨の雨・衝撃波・面の弾、3段階。 */
window.makeBoss=(V,KT,C)=>{
const T=THREE,{sc,burst,ring,slash}=V,PI=Math.PI,hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
const ARENA=[-8,-5.8,28,6.8],MAX=1100;
const B={on:false,x:10,arena:ARENA,hp:MAX,phase:1,t:0,log:{atk:0,hit:0,down:0,parry:0}};
/* ---- 見た目：伸びる墨の腕、赤い予兆、面の弾、墨の塊、体力バー ---- */
const gm=new T.DataTexture(new Uint8Array([110,185,255]),3,1,T.RedFormat);gm.minFilter=gm.magFilter=T.NearestFilter;gm.needsUpdate=true;
const inkM=new T.MeshToonMaterial({color:0x2e2150,gradientMap:gm,emissive:0x140c28}),hitM=new T.MeshToonMaterial({vertexColors:true,gradientMap:gm,emissive:0x140c28}),paper=new T.MeshToonMaterial({color:0xe9ddc4,gradientMap:gm}),red=new T.MeshBasicMaterial({color:0xd84335}),rimM=new T.MeshBasicMaterial({color:0xb070ff,side:T.BackSide});
const handG=KT.geo.hand,tube=new T.CylinderGeometry(1,1,1,9,6),UP=new T.Vector3(0,1,0),va=new T.Vector3(),vb=new T.Vector3(),vm=new T.Vector3();
const arm=()=>{const hand=new T.Mesh(handG,hitM);const o=new T.Mesh(handG,rimM);o.scale.setScalar(1.06);hand.add(o);hand.scale.setScalar(1.7);const s1=new T.Mesh(tube,inkM),s2=new T.Mesh(tube,inkM);for(const m of[hand,s1,s2]){m.visible=false;m.castShadow=true;sc.add(m)}return{hand,s1,s2,busy:false}};
const arms=[arm(),arm()];
const seg=(m,a,b,r)=>{vm.subVectors(b,a);const l=vm.length();m.position.copy(a).addScaledVector(vm,.5);m.quaternion.setFromUnitVectors(UP,vm.normalize());m.scale.set(r,l,r)};
function setArm(k,x,y,z,flat){const A=arms[k],s=k?1:-1;for(const m of[A.hand,A.s1,A.s2])m.visible=true;A.hand.position.set(x,y,z);A.hand.rotation.set(flat?-1.45:0,0,flat?0:s*.5);
 va.set(KT.root.position.x+s*2.2,KT.root.position.y+5*KT.root.scale.y,KT.root.position.z+.4);vb.set((va.x+x)/2+s*1.6,Math.max(va.y,y)+1.6,(va.z+z)/2);seg(A.s1,va,vb,.55);va.set(x,y+(flat?.35:.9),z-(flat?.7:0));seg(A.s2,vb,va,.42)}
const dropArm=k=>{const A=arms[k];A.hand.visible=A.s1.visible=A.s2.visible=false};
const flat=(g,col,o)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:col,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}));m.rotation.x=-PI/2;m.visible=false;m.renderOrder=4;sc.add(m);return m};
const marks=Array.from({length:12},()=>({o:flat(new T.RingGeometry(.9,1,40),0xff3a24,1),f:flat(new T.CircleGeometry(1,40),0xff3a24,.35),t:0,T:1}));
function mark(x,z,r,dur){const m=marks.find(q=>!q.o.visible)||marks[0];m.t=0;m.T=dur;for(const q of[m.o,m.f]){q.visible=true;q.position.set(x,.06,z);q.scale.setScalar(r)}m.f.scale.setScalar(.01);m.r=r;return m}
const band=flat(new T.PlaneGeometry(1,1),0xff3a24,.35),wave=flat(new T.RingGeometry(.93,1.07,80),0xffb04a,.95);
const blobs=Array.from({length:10},()=>{const m=new T.Mesh(new T.SphereGeometry(.45,10,8),inkM);m.scale.y=1.7;m.visible=false;sc.add(m);return m});
const shots=Array.from({length:6},()=>{const g=new T.Group(),m=new T.Mesh(new T.CylinderGeometry(.46,.4,.12,7),paper);m.rotation.x=PI/2;g.add(m);for(const s of[-1,1]){const e=new T.Mesh(new T.BoxGeometry(.2,.07,.04),red);e.position.set(s*.15,.08,.09);g.add(e)}const halo=new T.Mesh(new T.TorusGeometry(.62,.035,6,24),red);g.add(halo);g.visible=false;sc.add(g);return{g,on:false}});
const ui=document.createElement('div');ui.id='nbar';ui.hidden=true;ui.innerHTML='<b>大入道</b><span><i></i></span>';document.getElementById('toast').parentNode.append(ui);const fill=ui.querySelector('i');

/* ---- 体の動き ---- */
const IDLE={ls:.8,rs:.8,le:.5,re:.5,bx:.18,hx:.15,mo:.5,ey:1.6};
let body=IDLE,jobs=[],cool=0,down=0,downMeter=0,intro=0,end=0,last='',aid=100000,targets=[];
const E=(x,z)=>({k:'boss',x,z,aid:++aid,st:'act',t:0});
const dmgP=(d,x,z,parry,e)=>{e=e||E(x,z);C.hurt(d,e,{parry});return e};
const inR=(x,z,r)=>hyp(C.p.x-x,C.p.z-z)<r+.25;
const clampX=x=>clamp(x,ARENA[0]+1,ARENA[2]-1),clampZ=z=>clamp(z,ARENA[1]+.8,ARENA[3]-.4);

/* ---- 技。各 job は毎フレーム dt を受け取り、終わったら true ---- */
function slam(k,delay=0,warn=.85,stay=1.5){let t=-delay,x,z,m,e,hit=false,dead=false,tg=null;return dt=>{t+=dt;if(t<0)return false;
 if(!m){x=clampX(C.p.x);z=clampZ(C.p.z);m=mark(x,z,1.9,warn);e=E(x,z);B.log.atk++;C.se('tell')}
 const s=k?1:-1;
 if(t<warn){const u=ease(t/warn);body={...IDLE,[k?'rs':'ls']:2.6,bx:-.1,hy:s*.2,mo:1.2,ey:2.4};setArm(k,x+s*3*(1-u),8-u*1.5+Math.sin(t*30)*.08*u,-6+(z+6)*u,false);return false}
 if(t<warn+.14){const u=(t-warn)/.14;setArm(k,x,6.5*(1-u*u)+.5,z,true);return false}
 if(!hit){hit=true;setArm(k,x,.45,z,true);ring(x,.15,z,0xffb04a,4);burst(x,.3,z,[0x8a8098,0xff8a3a,0x2a2046],34,8,.28,14,.8);V.shake(.45);C.se('big');if(inR(x,z,1.6)){dmgP(16,x,z,true,e);if(e.st==='stun')dead=true}
   tg={x,y:.9,z,r:1.35,mul:1,arm:k};targets.push(tg)}
 const dur=dead?2.4:stay,q=t-warn-.14;body={...IDLE,bx:.5,hx:.35,ey:dead?.3:1.6,mo:dead?2:.5};
 if(q<dur){setArm(k,x+(dead?Math.sin(q*22)*.07:0),.45,z,true);return false}
 const u=(q-dur)/.3;targets=targets.filter(a=>a!==tg);if(u<1){setArm(k,x,.45+u*6,z-u*3,false);return false}dropArm(k);return true}}
function sweep(){let t=0,z,cx,dir,e,tip=false;const warn=.95,go=.7,W=11;return dt=>{t+=dt;if(!e){z=clampZ(C.p.z);dir=Math.random()<.5?1:-1;cx=C.p.x;e=E(cx,z);band.visible=true;band.position.set(cx,.05,z);B.log.atk++;C.se('tell')}
 const k=dir>0?0:1,x0=cx-dir*W,x1=cx+dir*W;
 if(t<warn){band.scale.set(W*2,2.3*ease(t/warn*1.4),1);body={...IDLE,[k?'rs':'ls']:2,by:-dir*.5,mo:1.4,ey:2.4};setArm(k,x0,2.4-ease(t/warn)*1.5,z,false);return false}
 const u=(t-warn)/go;if(u<1){const x=x0+(x1-x0)*ease(u);body={...IDLE,by:-dir*.5+dir*ease(u),bx:.45};setArm(k,x,.9,z,true);if(Math.random()<.8)burst(x,.4,z,[0xff8a3a,0x2a2046],6,5,.22,8,.5);if(!tip){tip=true;V.shake(.3);C.se('slash',2)}
   e.x=x-dir*1.2;if(Math.abs(C.p.x-x)<1.2&&Math.abs(C.p.z-z)<1.3)dmgP(18,e.x,z,false,e);return false}
 band.visible=false;dropArm(k);return true}}
function rain(n){let t=0;const drops=[];return dt=>{t+=dt;while(drops.length<n&&t>drops.length*.17){const i=drops.length,x=clampX(i%3===0?C.p.x:C.p.x+(Math.random()-.5)*10),z=clampZ(i%3===0?C.p.z:C.p.z+(Math.random()-.5)*9);const b=blobs[i%10];b.visible=true;drops.push({x,z,b,t:0,e:E(x,z),done:false});mark(x,z,1.15,1);if(!i){B.log.atk++;C.se('tell')}}
 body={...IDLE,hx:-.5,mo:3,ls:1.8,rs:1.8,bx:-.2,ey:2};let left=drops.length<n;for(const d of drops){if(d.done)continue;left=true;d.t+=dt;const u=d.t/1;d.b.position.set(d.x,12*(1-u*u)+.3,d.z);if(u>=1){d.done=true;d.b.visible=false;burst(d.x,.3,d.z,[0x2a1a4a,0x8a62d8,0x0e0a1c],18,5,.26,12,.7);ring(d.x,.1,d.z,0x8a62d8,2.2);V.shake(.14);if(inR(d.x,d.z,.95))dmgP(12,d.x,d.z,false,d.e)}}return !left}}
function shock(){let t=0,e,R=0;const warn=1.1,cx=B.x,cz=-6;return dt=>{t+=dt;if(!e){e=E(cx,cz);B.log.atk++;C.se('tell')}
 if(t<warn){const u=ease(t/warn);body={...IDLE,ls:2.9,rs:2.9,bx:-.3,hx:-.3,mo:2,ey:2.6,y:u*1.4};wave.visible=true;wave.position.set(cx,.1,cz);wave.scale.setScalar(1.2+Math.sin(t*18)*.25);return false}
 if(!R){V.shake(.8);C.se('big');boom(cx,.4,cz+1.5);R=1.2}
 R+=dt*10.5;body={...IDLE,ls:.3,rs:.3,lf:1.3,rf:1.3,bx:.75,hx:.4,mo:1.6,y:-.6};wave.scale.setScalar(R);wave.material.opacity=clamp(1.4-R/24,0,1);
 if(Math.random()<.9){const a=Math.random()*PI;burst(cx+Math.cos(a)*R,.2,cz+Math.sin(a)*R,[0xffb04a,0x8a62d8],5,3,.2,6,.4)}
 if(Math.abs(hyp(C.p.x-cx,C.p.z-cz)-R)<.55)dmgP(15,cx,cz,false,e);
 if(R<30)return false;wave.visible=false;return true}}
function masks(n){let t=0,made=0;return dt=>{t+=dt;while(made<n&&t>.35+made*.38){const s=shots[made%6];const x=B.x+Math.cos(made/n*PI*2)*4.5,y=7+Math.sin(made/n*PI*2)*2,z=-6;Object.assign(s,{on:true,x,y,z,t:0,vx:0,vy:0,vz:0,back:false,e:E(x,z)});s.g.visible=true;made++;C.se('tell');if(made===1)B.log.atk++}
 body={...IDLE,ls:1.4,rs:1.4,lf:.8,rf:.8,le:1.4,re:1.4,ey:2.2,mo:1};return made>=n&&t>.35+n*.38+.5}}
function stepShots(dt){const p=C.p;for(const s of shots){if(!s.on)continue;s.t+=dt;
  if(s.back){const dx=B.x-s.x,dy=9-s.y,dz=-7-s.z,d=hyp(dx,dy,dz);if(d<1.2){s.on=false;s.g.visible=false;hurtBoss(28,s.x,s.y,s.z,'返し');continue}s.x+=dx/d*22*dt;s.y+=dy/d*22*dt;s.z+=dz/d*22*dt}
  else{if(s.t>.55){const dx=p.x-s.x,dy=1.1-s.y,dz=p.z-s.z,d=hyp(dx,dy,dz)||1,v=9+B.phase,k=Math.min(1,dt*(s.t<1.6?5:.6));s.vx+=(dx/d*v-s.vx)*k;s.vy+=(dy/d*v-s.vy)*k;s.vz+=(dz/d*v-s.vz)*k;s.x+=s.vx*dt;s.y=Math.max(.5,s.y+s.vy*dt);s.z+=s.vz*dt}
   const near=hyp(s.x-p.x,s.z-p.z);
   if(p.st==='atk'&&near<2.3&&s.y<2.6){s.back=true;C.se('parry');ring(s.x,s.y,s.z,0xffe9a8,2);burst(s.x,s.y,s.z,[0xffffff,0xffc65c],16,6,.14,4,.4)}
   else if(near<.65&&s.y<2){s.e.x=s.x-s.vx*.2;s.e.z=s.z-s.vz*.2;dmgP(11,s.e.x,s.e.z,true,s.e);if(s.e.st==='stun')s.back=true;else{s.on=false;s.g.visible=false;burst(s.x,s.y,s.z,0xe9ddc4,14,4,.16,8,.5)}}
   else if(s.t>5){s.on=false;s.g.visible=false}}
  s.g.position.set(s.x,s.y,s.z);s.g.rotation.z+=dt*9;burst(s.x,s.y,s.z,0x8a62d8,1,.4,.14,0,.25)}}
const boom=(x,y,z)=>{ring(x,y,z,0x8a62d8,7);burst(x,y,z,[0x8a62d8,0xff8a3a,0xffffff],40,9,.3,8,.9)};

/* ---- ダメージ ---- */
let react=0,rbig=false,ouchCd=0,diveCd=0;
function drive(q,pos,k){if(react<=0)return KT.drive(q,pos,k);const j=Math.sin(react*60)*react*.5;
 KT.drive(rbig?{...q,ey:2.9,mo:3.4,hx:-.75,bx:-.5,hz:j*.6,by:j*.3,ls:2.3,rs:2.3}:{...q,ey:.1,mo:1.7,hx:.15,hz:j,bx:(q.bx||0)-.2},[pos[0]+j,pos[1],pos[2]-react*(rbig?1.8:.7)],rbig?.45:.35)}
function hurtBoss(d,x,y,z,label){if(!B.on||end||intro>0)return;d=Math.round(d);B.hp=Math.max(0,B.hp-d);C.pop(x,y+1,z,label?label+' '+d:d,'weak');KT.flash();B.log.hit++;
 const big=d>=35;react=big?.75:Math.max(react,.32);rbig=big;if(ouchCd<=0){ouchCd=big?.7:1.1;C.se(big?'roar':'ouch');C.pop(B.x+(Math.random()-.5)*3,7.6,-5,big?'ぐわああっ！':['うぐっ','ぬうっ','おのれ…'][Math.random()*3|0],'hurt')}if(big)V.shake(.35);
 if(!down){downMeter+=d;if(downMeter>=230&&B.hp>0)startDown()}
 const ph=B.hp>MAX*.66?1:B.hp>MAX*.33?2:3;if(ph>B.phase&&B.hp>0){B.phase=ph;C.p.hp=Math.min(C.max,C.p.hp+35);C.toast(ph===2?'大入道が荒ぶる！（星の加護 +35）':'大入道、怒髪天！（星の加護 +35）',2);C.se('big');V.shake(.7);boom(B.x,8,-7)}
 if(B.hp<=0){end=.001;clear();down=0;C.se('big');C.toast('大入道を祓った！',3)}}
function clear(){jobs=[];targets=[];band.visible=wave.visible=false;for(const m of marks)m.o.visible=m.f.visible=false;for(const b of blobs)b.visible=false;for(const s of shots){s.on=false;s.g.visible=false}dropArm(0);dropArm(1)}
function startDown(){clear();down=4.6;downMeter=0;B.log.down++;C.toast('ダウン！ 頭を斬れ！',2);C.se('big');V.shake(.7);boom(B.x,.5,-4.3);targets=[{x:B.x,y:1.5,z:-4.4,r:2.1,mul:1.6,head:true}]}
function strike(){const p=C.p,at=C.atk();if(!at)return;for(const t of targets){if(p.hit.has(t))continue;const dx=t.x-p.x,dz=t.z-p.z,d=hyp(dx,dz);if(d-t.r<1.9&&(d<t.r+.4||Math.abs(Math.atan2(Math.sin(Math.atan2(dx,dz)-p.a),Math.cos(Math.atan2(dx,dz)-p.a)))<1.25)){p.hit.add(t);C.stop(p.n===2?5:3);C.se('weak');V.shake(.12);const x=p.x+dx*.6,z=p.z+dz*.6;burst(x,1.2,z,[C.color(),0xffffff,0x1a1238],18,7,.16,6,.45);hurtBoss(at.dmg*t.mul,x,1.4,z)}}
 /* 手や頭でなくても、胴を斬れば少し効く */
 if(!p.hit.size&&Math.abs(p.x-B.x)<4&&p.z<-2){p.hit.add('body');C.stop(2);C.se('weak');burst(p.x,1.6,p.z-1.4,[C.color(),0xffffff],14,6,.14,6,.4);hurtBoss(at.dmg*.5,p.x,1.6,p.z-1.4)}}
let ramCd=0;
B.ram=(c,v,dt,bounce)=>{ramCd-=dt;if(!B.on||end||intro>0||ramCd>0||Math.abs(v)<3.5)return;
 const t=targets.find(q=>hyp(c.x-q.x,c.z-q.z)<q.r+1.5),body=Math.abs(c.x-B.x)<4&&c.z<-3.4;if(!t&&!body)return;ramCd=1;
 const x=t?t.x:c.x,z=t?t.z:c.z-1.5;burst(x,1.4,z,[0xffe9a8,0xffffff,0x8a62d8],36,9,.22,10,.6);ring(x,.2,z,0xffe9a8,4);C.se('big');C.stop(5);hurtBoss(Math.round(45*(t?t.mul:1)),x,1.4,z,'体当たり');bounce(-.6)};
/* 星筆：星片3つで大技 */
let art=null;
B.star=()=>{const p=C.p;if(C.G.trCd>0||p.star<3||end||intro>0){if(p.star<3)C.toast('星片が足りない（受け流しで集まる）',1.4);return}p.star=0;art={t:0,i:0};p.inv=1.5;C.toast('星綴り・七連',1.4);C.se('big')};
function stepArt(dt){if(!art)return;art.t+=dt;while(art.i<7&&art.t>art.i*.11){const i=art.i++,y=2+i*1.1;slash(B.x+(i%2?-1.2:1.2),y,-5.3,PI,[.6,-.6,1.2,-1.2,.2,-.2,1.5][i],i%2?'#ffe9a8':'#bfd0ff',2.4,i%2?-1:1);burst(B.x,y,-5.8,[0xffe9a8,0xffffff],14,7,.2,3,.6);V.shake(.2);C.se('slash',2);hurtBoss(i===6?44:16,B.x+(i%3-1),y,-5.8)}if(art.i>=7&&art.t>1)art=null}

/* ---- 進行 ---- */
B.start=()=>{if(B.on)return;const cx=clamp(C.p.x,-170,170);ARENA[0]=cx-18;ARENA[2]=cx+18;KT.summon(cx);C.car();B.on=true;B.x=cx;B.hp=MAX;B.log={atk:0,hit:0,down:0,parry:0};B.phase=1;B.t=0;down=0;downMeter=0;end=0;cool=1;intro=1.5;last='';art=null;clear();body=IDLE;ui.hidden=false;C.A.bgm('boss');C.toast('大入道が通りへ飛び降りた！',2);C.se('big');C.p.hp=C.max;C.p.x=clampX(C.p.x);C.p.z=clampZ(Math.max(C.p.z,0))};
B.stop=()=>{B.on=false;art=null;clear();ui.hidden=true;KT.drive(null);C.raidReset()};
B.plate=d=>hurtBoss(d,B.x,5,-6,'お皿');B.lose=()=>{B.stop();KT.revive();C.p.hp=C.max;C.p.inv=2;C.setSt('idle');C.A.bgm('walk');C.toast('敗れた…　Yでもう一度挑める',3.5)};
const PICK={1:['slam','slam','sweep','masks'],2:['slam','triple','sweep','rain','masks'],3:['triple','shock','sweep','rain','masks','double']};
function next(){const a=PICK[B.phase].filter(n=>n!==last),n=B.force||a[Math.random()*a.length|0];last=n;const f=B.phase===3?.72:B.phase===2?.85:1,k=Math.random()<.5?0:1;
 if(n==='slam')jobs=[slam(k,0,.9*f,1.7)];else if(n==='double')jobs=[slam(0,0,.8*f,1.4),slam(1,.45,.8*f,1.6)];else if(n==='triple')jobs=[slam(k,0,.7*f,.15),slam(1-k,.55,.6*f,.15),slam(k,1.45,.6*f,1.8)];
 else if(n==='sweep')jobs=[sweep()];else if(n==='rain')jobs=[rain(B.phase===3?10:8)];else if(n==='shock')jobs=[shock()];else jobs=[masks(B.phase+2)]}
B.step=dt=>{if(!B.on)return;B.t+=dt;react=Math.max(0,react-dt);ouchCd-=dt;diveCd-=dt;
 /* 飛び込み：胴の近くで B（よける）を使うと体当たりになる */
 {const p=C.p;if(p.st==='dodge'&&diveCd<=0&&!end&&intro<=0&&Math.abs(p.x-B.x)<4.5&&p.z<-1.6){diveCd=1;burst(p.x,1.4,p.z-1.5,[0xffe9a8,0xffffff,0x8a62d8],36,9,.22,10,.6);ring(p.x,.2,p.z-1,0xffe9a8,4);C.se('big');C.stop(5);hurtBoss(38,p.x,1.6,p.z-1.5,'飛び込み');p.z=clampZ(p.z+2.2)}}
 for(const m of marks)if(m.o.visible){m.t+=dt;const u=m.t/m.T;m.f.scale.setScalar(m.r*Math.min(1,u));m.o.material.opacity=.6+.4*Math.sin(m.t*22);if(u>=1.05)m.o.visible=m.f.visible=false}
  if(end){end+=dt;const u=ease(end/3);KT.drive({ls:2.8,rs:2.8,le:.2,re:.2,hx:-.5,mo:3,ey:2-u*2,s:1-u*.85,y:-u*3},[B.x,-.6-u*2,-8.2],.15);if(Math.random()<.7)burst(B.x+(Math.random()-.5)*6,2+Math.random()*8,-7,[0x1a1238,0xf3e9d6,0xffe9a8],12,5,.3,-1,1.4);if(end>3){B.stop();KT.defeat();C.A.bgm('walk');for(let i=0;i<6;i++)boom(B.x-4+i*1.6,1+i%3*2,-5);C.toast('星世界座に静けさが戻った',3.5)}return}
 if(intro>0){intro-=dt;const u=1-intro/1.5;KT.drive({ls:2.4,rs:2.4,mo:2.6,ey:2.4,bx:-.2},[B.x,22+(-.6-22)*u*u,-8.2],.5);if(intro<=0){V.shake(.9);C.se('big');boom(B.x,.4,-6);boom(B.x-3,.3,-5);boom(B.x+3,.3,-5)}return}
 if(down>0){down-=dt;drive({bx:.75,hx:-1,ls:1.4,rs:1.4,lf:1,rf:1,le:.9,re:.9,mo:2.2,ey:.15,y:0},[B.x+Math.sin(down*9)*.05,-3.9,-7.7],.18);if(down<=0){targets=[];cool=.8;C.toast('起き上がる…',1);boom(B.x,.4,-5);V.shake(.4);if(hyp(C.p.x-B.x,C.p.z+4.4)<3)dmgP(8,B.x,-6,false)}}
 else{B.x+=(clamp(C.p.x,ARENA[0]+5,ARENA[2]-5)-B.x)*Math.min(1,dt*1.1);drive(body,[B.x+Math.sin(B.t*.9)*.6,-.6,-8.2],B.phase===3?.24:.17);if(jobs.length){jobs=jobs.filter(j=>!j(dt));if(!B.on){clear();return}if(!jobs.length){cool=B.phase===3?.35:B.phase===2?.6:.9;body=IDLE}}else if((cool-=dt)<=0)next()}
 stepShots(dt);if(!B.on){clear();return}strike();stepArt(dt);
 if(B.phase===3&&Math.random()<.35)burst(ARENA[0]+Math.random()*17,.1,ARENA[1]+Math.random()*13,[0xff3a24,0xff8a3a],1,.6,.14,-2,1.2)};
B.hud=()=>{if(!B.on)return;fill.style.transform=`scaleX(${B.hp/MAX})`;ui.dataset.ph=B.phase};
Object.defineProperties(B,{targets:{get:()=>targets},down:{get:()=>down},shots:{get:()=>shots},marks:{get:()=>marks},jobs:{get:()=>jobs}});
return B};
