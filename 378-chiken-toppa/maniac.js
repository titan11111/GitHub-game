// ラスボス格闘マニア専用の技。連続拳（右→左→踏みこみアッパー）、回転三連脚、羅漢水神撃、煉獄龍撃、分身、叩きつけ
import {grand} from './grand.js'; import * as THREE from 'three'; import {P} from './world.js'; import {sfx} from './audio.js'; import {make} from './actor.js';
const R=Math.random, lim=(F,x)=>Math.max(F.cx-3.7,Math.min(F.cx+3.7,x));
const face=(q,e)=>{ q.dir=e.x>q.x?1:-1; q.a.yaw=q.dir>0?Math.PI:0 };
const play=(q,c,speed=1,loop=false)=>q.a.play(q.a.has(c)?c:'f_idle',{loop,force:true,fade:.05,speed});
const up=e=>e.st!=='down'&&e.st!=='getup'&&e.inv<=0;
const near=(q,e,r)=>{ const d=(e.x-q.x)*q.dir; return d>-.3&&d<r&&e.y<1.3&&up(e) };
const step=(F,q,e,v)=>{ q.x=lim(F,q.x+q.dir*Math.min(v,Math.max(0,(e.x-q.x)*q.dir-.72))) };

// ---- 水しぶき・龍（毎コマ自分で動いて、終わったら消える）
const fx=F=>F.mnFx??=[];
function splash(F,n,at,make_v,size=.045,color='#8fd8ff',life=50){
  const m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,5),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.62,depthWrite:false}),n); m.frustumCulled=false;
  const L=[], o=new THREE.Object3D(); for(let i=0;i<n;i++){ const v=make_v(i); L.push({p:at.clone().add(v.o??new THREE.Vector3()),v:v.v,s:size*(.5+R()),g:v.g??9}) } F.scene.add(m); let t=0;
  const update=()=>{ t++; for(let i=0;i<n;i++){ const q=L[i]; q.v.y-=q.g/60; q.p.addScaledVector(q.v,1/60); const k=Math.max(0,1-t/life); o.position.copy(q.p); o.scale.set(q.s*k*.7,q.s*k*(1+Math.min(5,q.v.length()*.7)),q.s*k*.7); o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),q.v.clone().normalize()); o.updateMatrix(); m.setMatrixAt(i,o.matrix) } m.instanceMatrix.needsUpdate=true; return t<life };
  update(); fx(F).push({update,end:()=>{ m.removeFromParent(); m.geometry.dispose(); m.material.dispose() }});
}
function ring(F,at,r1,color,life=30){
  const m=new THREE.Mesh(new THREE.TorusGeometry(1,.055,8,64),new THREE.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); m.rotation.x=Math.PI/2; m.position.copy(at); F.scene.add(m); let t=0;
  fx(F).push({update:()=>{ t++; const k=t/life; m.scale.setScalar(.2+r1*Math.sqrt(k)); m.material.opacity=1-k; return t<life },end:()=>{ m.removeFromParent(); m.geometry.dispose(); m.material.dispose() }});
}
// 龍：通った道をなぞる火の胴と、角のある頭
function dragon(F,q){
  const g=new THREE.Group(), mats=[], mk=(geo,c,op,solid)=>{ const m=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,depthWrite:!!solid,blending:solid?THREE.NormalBlending:THREE.AdditiveBlending}); mats.push(m); const x=new THREE.Mesh(geo,m); x.frustumCulled=false; return x };
  const head=new THREE.Group(), ball=new THREE.SphereGeometry(1,14,10), cone=(r,h)=>new THREE.ConeGeometry(r,h,8);
  const part=(geo,c,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{ const o=mk(geo,c,1,1); o.position.set(x,y,z); o.scale.set(sx,sy,sz); o.rotation.set(rx,ry,rz); head.add(o); return o };
  part(ball,'#d42a04',0,0,0,.17,.16,.22); part(ball,'#e8480a',0,.02,.28,.11,.085,.24); part(ball,'#ff7a10',0,-.16,.22,.09,.045,.22,.45); part(ball,'#ffd040',0,-.07,.14,.08,.05,.14); // 頭・上あご・下あご・口の中の火
  for(const x of[-1,1]){ part(ball,'#ffd040',x*.11,.11,.14,.06,.035,.09); part(ball,'#ffffff',x*.13,.08,.2,.035,.035,.035); part(cone(.045,.55),'#ffe27a',x*.12,.24,-.22,1,1,1,-1.05,0,-x*.3); part(cone(.03,.2),'#ffe27a',x*.17,.3,-.3,1,1,1,-.3,0,-x*.8);
    part(cone(.022,.13),'#fff6d0',x*.07,-.06,.42,1,1,1,Math.PI); part(cone(.018,.6),'#ffb030',x*.24,-.04,.3,1,1,1,-1.2,0,-x*.75); // 牙とひげ
    for(let k=0;k<3;k++)part(cone(.07,.34),k%2?'#ff9a10':'#ff5a08',x*(.15-k*.03),.04+k*.08,-.2-k*.05,1,1,1,-1.35,0,-x*(.7-k*.22)) } // たてがみ
  g.add(head); F.scene.add(g);
  const body=[]; for(let i=0;i<34;i++){ const b=mk(ball,i%3?'#ff3a08':'#ffb030',.5-i*.012); b.scale.set(.27-i*.0062,.27-i*.0062,.36-i*.007); g.add(b); body.push(b) } head.scale.setScalar(1.35); g.add(head); F.scene.add(g);
  const trail=[]; let dead=0;
  const d={fade(){ dead=1 }, update(){ if(!dead){ trail.unshift(q.a.o.position.clone().add(new THREE.Vector3(0,.8,0))) } else trail.unshift(trail[0].clone()); if(trail.length>90)trail.pop(); if(dead){ dead++; for(const m of mats)m.opacity*=.9 }
      const h=trail[0], prev=trail[3]??trail.at(-1), dv=h.clone().sub(prev); if(dv.lengthSq()>1e-4){ dv.normalize(); this.dv=dv } const fw=this.dv??new THREE.Vector3(0,1,0); head.position.copy(h).addScaledVector(fw,.75); head.lookAt(head.position.clone().add(fw));
      let j=0,acc=0; body.forEach((b,i)=>{ const want=.05+i*.13; while(j<trail.length-1&&acc+trail[j].distanceTo(trail[j+1])<want){ acc+=trail[j].distanceTo(trail[j+1]); j++ } const a=trail[j], c=trail[Math.min(trail.length-1,j+1)], l=a.distanceTo(c); b.visible=l>1e-4; if(!b.visible)return; b.position.lerpVectors(a,c,Math.min(1,(want-acc)/l)); b.lookAt(c); const w=Math.sin(i*.55-trail.length*.45)*.14*Math.min(1,i/6); b.position.x+=w; b.position.y+=w*.6 }); return dead<30 },
    end(){ g.removeFromParent(); for(const m of mats)m.dispose() }};
  fx(F).push(d); return d;
}

// ---- 分身（黄の鉢巻と青の鉢巻）
export function maniacLoad(F){
  if(F.def.model!=='Maniac')return;
  Promise.all([make('Maniac'),make('Maniac')]).then(L=>{ if(F.gone){ L.forEach(a=>a.remove()); return }
    F.mnClones=L.map((a,i)=>{ const col=i?'#1f6fff':'#ffd21a'; a.m.traverse(n=>{ if(!n.isMesh)return; const one=m=>{ if(!/_Band/.test(m.name))return m; const x=m.clone(); x.color.set(col); x.map=null; if(x.emissive){ x.emissive.set(col); x.emissiveIntensity=.25 } return x }; n.material=Array.isArray(n.material)?n.material.map(one):one(n.material) }); a.add(F.scene); a.show(false); return a }) });
}
const puff=(F,x,lat)=>{ F.vfx.dust(P(x,lat,.3),16); F.vfx.dust(P(x,lat,1.1),10) };
function endClones(F,why){ const b=F.bun; if(!b)return; F.bun=null; F.bunT=F.t; for(const c of b.c){ puff(F,c.x,c.lat); c.a.show(false) } if(why){ F.note(why,F.B); sfx('unlock') } }
function spawn(F,q,e){
  if(!F.mnClones||F.bun)return; const side=q.x>e.x?1:-1;
  F.bun={n:0,t:0,c:F.mnClones.map((a,i)=>{ const c={a,x:lim(F,e.x+(i?side*1.5:-side*1.2)),lat:i?-.75:.6,dir:1,cd:60+i*55,atk:0,off:i?side*1.35:-side*1.1}; a.show(true); a.play('f_idle',{force:true,fade:0}); puff(F,c.x,c.lat); return c })};
  puff(F,q.x,0); sfx('gong'); F.note('分身！ 本物は赤の鉢巻。3発当てろ！',q);
}
function cloneTick(F){
  const b=F.bun, e=F.A; if(!b)return; b.t++; if(F.over||b.t>1500){ endClones(F,F.over?null:'分身が消えた'); return }
  for(const c of b.c){ const a=c.a; c.dir=e.x>c.x?1:-1; a.yaw=c.dir>0?Math.PI:0;
    if(c.atk){ c.atk++; if(c.atk===c.pk&&Math.abs(e.x-c.x)<1.3&&e.y<1.2&&up(e)&&e.st!=='mnheld'){ const by=Object.assign(Object.create(F.B),{x:c.x,dir:c.dir,st:'cast',mul:F.B.mul*.55,ln:'分身',lh:[]}); F.hurt(e,by,{d:34,z:1.2,st:14,push:.12,hs:3,chip:.1}) } if(c.atk>44){ c.atk=0; a.play('f_idle',{fade:.15}) } }
    else { const goal=lim(F,e.x+c.off), dx=goal-c.x; if(Math.abs(dx)>.08){ c.x+=Math.sign(dx)*Math.min(.03,Math.abs(dx)); a.play('fwd',{speed:1.4,fade:.15}) } else a.play('f_idle',{fade:.2}); if(--c.cd<=0&&Math.abs(e.x-c.x)<1.45&&up(e)){ const k=R()<.5; c.atk=1; c.pk=k?9:12; c.cd=130+R()*90; a.play(k?'jab':'kick',{loop:false,force:true,fade:.05}) } }
    // こちらの打撃が分身に届くと、すり抜ける
    if(e.st==='atk'&&e.mv&&Math.abs(e.f*(e.spd??1)-e.mv.on)<.7){ const d=(c.x-e.x)*e.dir; if(d>0&&d<e.mv.r+.35&&d<(F.B.x-e.x)*e.dir-.25){ puff(F,c.x,c.lat); c.x=lim(F,c.x+e.dir*.6); F.note('それは分身だ！',e) } }
    a.o.position.copy(P(c.x,c.lat,0)); a.tick(1/60,a.o.position.y) }
}
export function maniacHit(F,q,by){ const b=F.bun; if(!b||q!==F.B||by!==F.A)return; b.n++; if(b.n>=3)endClones(F,'見破った！ 分身が消えた'); else F.note(`本物！ あと${3-b.n}発`,F.A) }

export function maniacTick(F){
  if(F.mnFx)F.mnFx=F.mnFx.filter(x=>x.update()||(x.end(),false));
  cloneTick(F);
  const A=F.A; if(A.st==='mnheld'&&!(F.B.st==='cast'&&F.B.sp?.id==='mn_slam')){ A.tip=0; A.roll=0; A.y=0; F.idle(A) }
}
export function maniacEnd(F,all){ endClones(F,null); if(F.A.st==='mnheld'){ F.A.tip=0; F.A.roll=0; F.A.y=0; F.idle(F.A) } for(const x of F.mnFx??[])x.end(); F.mnFx=[]; if(all){ F.gone=true; for(const a of F.mnClones??[])a.remove(); F.mnClones=null } }

// ---- どの技を出すか
export function maniacAI(F,q,p,d){
  q.mnT=(q.mnT??100)-1; if(q.mnT>0||p.st==='down'||p.st==='getup'||p.st==='held'||p.st==='mnheld'||p.y>.3)return false;
  const hp=q.hp/q.max, r=R(); let id;
  if(hp<.65&&!F.bun&&F.mnClones&&F.t-(F.bunT??-9999)>1500)id='mn_bun';
  else if(hp<.8&&d<3.2&&F.t-(F.slamT??-9999)>900&&r<.45){ id='mn_slam'; F.slamT=F.t }
  else if(d<1.6)id=r<.4?'mn_punch':r<.8?'mn_kick':'mn_mizu';
  else if(d<2.4)id=r<.35?'mn_kick':r<.65?'mn_mizu':'mn_ryu';
  else if(r<.6)id='mn_ryu'; else return false;
  face(q,p); F.special(q,id); q.mnT=110+R()*90; return true;
}

// ---- 技の中身（q.st==='cast' の間、毎コマ）
const K={
 mn_punch(F,q,e,s,f,hit){
  if(f===1){ face(q,e); play(q,'heavy',1.6) } if(f<9)step(F,q,e,.06); if(f===9&&near(q,e,1.3))hit({d:44,z:1.38,st:22,push:.12,hs:5,chip:.15});
  if(f===17){ face(q,e); play(q,'jab',1.2) } if(f>17&&f<23)step(F,q,e,.05); if(f===23&&near(q,e,1.3))hit({d:34,z:1.42,st:26,push:.1,hs:5,chip:.15});
  if(f===32){ face(q,e); play(q,'upper',1.1) } if(f>32&&f<44)step(F,q,e,.09); if(f===43&&near(q,e,1.3)){ hit({d:96,z:1.45,up:.09,down:1,hs:13,chip:.2}); F.shake=Math.max(F.shake,.14) }
  if(f>=74)F.idle(q) },
 mn_kick(F,q,e,s,f,hit){
  const i=Math.floor((f-1)/26), n=(f-1)%26+1;
  if(i<3){ if(n===1){ face(q,e); sfx('whoosh') } if(n===3)play(q,['kick','sidekick','highkick'][i],1.5);
    const u=Math.min(1,n/12); q.spin=n<12?-2*Math.PI*u*u*(3-2*u)*q.dir:0; if(n<13){ step(F,q,e,.055); F.vfx.trail(q.pos(.9,.55),s.pal,.9) }
    if(n===13&&near(q,e,1.4)){ hit(i<2?{d:40+i*6,z:1.05+i*.15,st:30,push:.2,hs:6,chip:.15}:{d:92,z:1.2,up:.08,down:1,hs:13,chip:.2}); F.shake=Math.max(F.shake,.1) } }
  else q.spin=0; if(f>=96){ q.spin=0; F.idle(q) } },
 // 羅漢水神撃：水を巻き上げて、まわりに激しい水しぶき（ジャンプでよけられる）
 mn_mizu(F,q,e,s,f,hit){
  const c=P(q.x,0,.05);
  if(f===1){ face(q,e); play(q,'win',1.2) }
  if(f<34&&f%3===0){ splash(F,26,c,i=>{ const a=i/26*6.283+f*.25, r=1.5-f*.028; return {o:new THREE.Vector3(Math.cos(a)*r,R()*.3,Math.sin(a)*r), v:new THREE.Vector3(-Math.sin(a)*2.4,1.2+f*.05,Math.cos(a)*2.4), g:1} },.035,'#4fc0ff',26); if(f%9===0)sfx('whoosh') }
  if(f===24)play(q,'axe',1);
  if(f===40||f===56||f===72){ const big=f===72; sfx('boom',big?1:.7); F.shake=Math.max(F.shake,big?.22:.12); ring(F,c,big?2.6:2.0,'#9fe0ff'); ring(F,c.clone().add(new THREE.Vector3(0,.5,0)),big?1.9:1.4,'#4aa8ff',24);
    splash(F,big?380:220,c,()=>{ const a=R()*6.283, r=.4+R()*1.3, up=(big?5.5:4)+R()*4; return {o:new THREE.Vector3(Math.cos(a)*r,0,Math.sin(a)*r), v:new THREE.Vector3(Math.cos(a)*(1+R()*2),up*(.4+R()*.6),Math.sin(a)*(1+R()*2)), g:14} },big?.06:.048,big?'#7fd4ff':'#1f8fff',52);
    if(Math.abs(e.x-q.x)<(big?2.3:2.0)&&e.y<.7&&up(e))hit(big?{d:90,z:1,up:.1,down:1,hs:13,chip:.25}:{d:38,z:1,st:22,push:.15,hs:5,chip:.25}) }
  if(f>=108)F.idle(q) },
 // 煉獄龍撃：跳び上がって、斜めに竜のように急降下する
 mn_ryu(F,q,e,s,f,hit){
  const T0=14, T1=44, T2=58, T3=76, H=2.1; q.vy=0;
  if(f===1){ face(q,e); play(q,'crouch',1.4) }
  if(f===T0){ s.x0=q.x; s.xa=lim(F,e.x-q.dir*2.6); play(q,'jump'); sfx('jump'); F.vfx.dust(q.pos(.05),14); s.d=dragon(F,q) }
  if(f>T0&&f<=T1){ const u=(f-T0)/(T1-T0), o=1-(1-u)*(1-u); q.y=H*o; q.x=s.x0+(s.xa-s.x0)*o; q.spin=Math.PI*4*o*q.dir }
  if(f>T1&&f<T2){ q.spin=0; q.y=H+Math.sin((f-T1)*.4)*.04; if(f<T2-6){ face(q,e); s.tx=e.x } if(f===T1+2){ sfx('charge'); F.vfx.word('！',q.pos(1.9),s.pal,.9,.4) } }
  if(f===T2){ play(q,'airkick',.8); s.xs=q.x; s.tx=lim(F,s.tx+q.dir*.25); sfx('el_wind',.8) }
  if(f>=T2&&f<=T3){ const u=(f-T2)/(T3-T2); q.x=s.xs+(s.tx-s.xs)*u; q.y=Math.max(0,H*(1-u)); F.vfx.trail(q.pos(.6),s.pal,1.6); if(!s.h&&Math.abs(e.x-q.x)<.8&&e.y<q.y+1.2&&q.y<1.3&&up(e)){ s.h=1; hit({d:165,z:1.2,up:.1,down:1,hs:16,chip:.25}) } }
  if(f===T3){ q.y=0; s.d?.fade(); const p=q.pos(.3); F.vfx.boom.fire(p.x,p.y,p.z,{size:2,pal:s.pal}); ring(F,q.pos(.06),2.2,'#ff7a20'); F.vfx.dust(q.pos(.05),22); sfx('boom'); F.shake=Math.max(F.shake,.3); if(!s.h&&Math.abs(e.x-q.x)<1.1&&up(e)){ s.h=1; hit({d:120,z:1,up:.09,down:1,hs:12,chip:.25}) } play(q,'crouch') }
  if(f>=T3+34){ q.y=0; F.idle(q) } },
 mn_bun(F,q,e,s,f){ if(f===1){ face(q,e); play(q,'taunt',1.3) } if(f===18)spawn(F,q,e); if(f>=42)F.idle(q) },
 // 最強技：タックルでガードを外し、持ち上げて地面に叩きつける（タックルはジャンプでかわせる）
 mn_slam(F,q,e,s,f,hit){
  if(f===1){ face(q,e); play(q,'crouch',1); F.vfx.word('！！',q.pos(2.15),s.pal,1,.5); sfx('charge') }
  if(s.t0===undefined){
    if(f===26){ face(q,e); play(q,'dash',1.3,true); sfx('whoosh') }
    if(f>26&&f<=52&&!s.miss){ q.x=lim(F,q.x+q.dir*.14); F.vfx.dust(q.pos(.05),2); const d=(e.x-q.x)*q.dir; if(d<.85&&d>-.5&&e.y<.6&&up(e)&&e.st!=='held'){ s.t0=f; e.st='mnheld'; e.f=0; e.mv=null; e.vx=0; e.vy=0; e.guard=false; q.x=lim(F,e.x-q.dir*.62); e.a.play('guardbreak',{loop:false,force:true,fade:.04}); play(q,'low',1.2); F.vfx.guard(e.pos(1.1)); sfx('steel'); sfx('heavy'); F.hs=10; F.shake=.18; F.note('ガードが崩された！',q) } }
    if(f===53){ s.miss=1; play(q,'tired') } if(f>=100)F.idle(q); return }
  const n=f-s.t0, D=q.dir; q.inv=2;
  if(n===10){ play(q,'throw',.5); e.a.play('hit',{loop:false,force:true,fade:.1,speed:.35}) }
  if(n===34)play(q,'win',.7);
  if(n===58)play(q,'axe',1.6);
  if(n<=72){ const KF=[[0,.62,.92,0,0],[14,.45,.94,10,0],[34,.14,1.66,90,.5],[58,.12,1.72,90,.5],[72,1.0,.2,90,.5]]; let i=1; while(i<KF.length-1&&n>KF[i][0])i++; const a=KF[i-1], b=KF[i]; let u=Math.max(0,Math.min(1,(n-a[0])/(b[0]-a[0]))); if(i===4)u*=u; const L=j=>a[j]+(b[j]-a[j])*u, th=L(3)*Math.PI/180; e.x=q.x+D*(L(1)+.95*Math.sin(th)); e.y=Math.max(0,L(2)-.95*Math.cos(th)); e.vy=0; e.tip=D*th; e.roll=L(4) }
  if(n===36)sfx('charge');
  if(n===72){ e.st='idle'; e.inv=0; e.guard=false; e.y=0; e.tip=0; F.hurt(e,q,{d:Math.round(e.max*.22/(q.mul||1)),pal:s.pal,z:.4,up:.05,down:1,br:1,hs:18,chip:1});
    if(e.st==='down'){ e.x=lim(F,q.x+D*1.67); e.tip=0; e.roll=1; e.a.play('down',{loop:false,force:true,fade:0,from:e.a.len('down')*.74}) } else { e.roll=0 }
    const p=P(lim(F,q.x+D*1.2),0,.15); F.vfx.boom.fire(p.x,p.y,p.z,{size:2.3,pal:s.pal}); ring(F,p,2.4,'#ffd060'); F.vfx.dust(p,30); sfx('boom'); sfx('land'); F.shake=.42 }
  if(n>=112)F.idle(q) }
};
export function maniacStep(F,q){ const s=q.sp, e=s.foe, f=q.f; if(f===1)q.inv=0;
  const hit=h=>{ const ok=F.hurt(e,q,{pal:s.pal,hs:6,...h,d:h.d*s.mul}); if(ok&&!s.big){ s.big=1; const el={mn_mizu:'water',mn_ryu:'fire',mn_slam:'earth'}[s.id]; if(el)grand(F.vfx,el,e.x,q.dir,1) } return ok }; K[s.id](F,q,e,s,f,hit) }
