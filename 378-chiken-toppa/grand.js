// 大技の演出：光の玉ではなく、属性ごとの「形」で見せる。画像は使わず、すべてコードで描く
// grand(V, 属性, 場所s, 向き(±1), 強さ) … V は Vfx。k=1 が超必殺、0.55 が必殺
import * as THREE from 'three'; import {P} from './world.js'; import {sfx} from './audio.js'; import {burst,bolt} from './elem.js';
const R=Math.random, r2=k=>(R()-.5)*k, sm=(a,b,x)=>{ x=Math.min(1,Math.max(0,(x-a)/(b-a))); return x*x*(3-2*x) };
const NZ='float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.55+n(p*2.1)*.3+n(p*4.3)*.15;}';
const mat=(frag,u={},add=false)=>new THREE.ShaderMaterial({uniforms:{t:{value:0},a:{value:1},...u},transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,
  vertexShader:'varying vec2 u;uniform float t;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 u;uniform float t,a;uniform vec3 c0,c1,c2;'+NZ+'void main(){'+frag+'\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
const col=(...c)=>Object.fromEntries(c.map((v,i)=>['c'+i,{value:new THREE.Color(v)}]));
const mesh=(g,m,order=16)=>{ const o=new THREE.Mesh(g,m); o.renderOrder=order; o.frustumCulled=false; return o };
const ground=s=>P(s,0,.04);
const run=(V,o,life,f)=>{ let el=0; V.add(o,life,(q,t,dt)=>{ el+=dt; o.traverse(m=>{ if(m.material?.uniforms?.t)m.material.uniforms.t.value=el }); f(t,dt,el) }) };
const alpha=(o,v)=>o.traverse(m=>{ const u=m.material?.uniforms; if(u)u.a.value=v; else if(m.material)m.material.opacity=v });
const spray=(V,p,c,s,vx,vy,vz,life,g=7)=>{ const o=V.sprite(V.glow,c,false); o.position.copy(p); o.scale.setScalar(s); o.renderOrder=19; V.add(o,life,(q,t,dt)=>{ vy-=g*dt; q.position.x+=vx*dt; q.position.y+=vy*dt; q.position.z+=vz*dt; q.material.opacity=1-t*t }) };

// ── 大洪水：足元の水が引き、背より高い波が巻いて押し寄せ、白い泡で飲み込む ──
// 波の形は(進む向き, 高さ)の外形線と内側の線の間を帯にする。横から見て波に見える
function waveGeo(dir,lat){ const O=[[-4.6,.05],[-3.2,.55],[-1.9,1.7],[-.8,3.0],[.35,3.55],[1.25,3.25],[1.65,2.55],[1.45,1.95],[1.0,1.9]], I=[[-4.4,0],[-3,0],[-1.6,0],[-.5,.1],[.15,.9],[.25,1.75],[.55,2.3],[.95,2.3],[1.0,1.9]];
  const curve=L=>new THREE.CatmullRomCurve3(L.map(([x,y])=>new THREE.Vector3(x,y,0))), a=curve(O), b=curve(I), N=48, M=8, pos=[], uv=[], id=[];
  for(let i=0;i<=N;i++){ const p=a.getPoint(i/N), q=b.getPoint(i/N); for(let j=0;j<=M;j++){ const v=j/M, x=q.x+(p.x-q.x)*v, y=q.y+(p.y-q.y)*v; pos.push(lat+Math.sin(i*.5+j)*.06+Math.sin(v*3.14)*.45, y, -x*dir); uv.push(i/N,v) } }
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){ const p=i*(M+1)+j; id.push(p,p+M+1,p+1,p+1,p+M+1,p+M+2) }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(id); return g }
const WATER='float w=fb(vec2(u.x*9.-t*3.,u.y*4.));float l=sin((u.y*9.+w*2.4-t*1.6)*3.1416);vec3 c=mix(c0,c1,smoothstep(.15,.85,u.y+(w-.5)*.6));c=mix(c,c2,smoothstep(.72,.98,l)*.55);float foam=smoothstep(.80,.93,u.y+(fb(vec2(u.x*34.-t*7.,u.y*13.+t*2.))-.5)*.55);foam=max(foam,smoothstep(.72,.95,u.x)*smoothstep(.45,.62,fb(u*vec2(30.,11.)-t*4.)));c=mix(c,vec3(.95,.99,1.),foam);gl_FragColor=vec4(c,a*mix(.86,1.,foam)*smoothstep(0.,.08,u.x));';
function flood(V,s,dir,k){ const g=new THREE.Group(), big=.55+.55*k;
  const layers=[[-1.9,.82,['#041338','#0d3f8c','#2a8ad8']],[.35,1,['#06235c','#1270c0','#8fe0ff']]].map(([lat,h,c])=>{ const m=mesh(waveGeo(dir,lat),mat(WATER,col(...c))); m.userData.h=h; g.add(m); return m });
  const sea=mesh(new THREE.PlaneGeometry(6,12).rotateX(-Math.PI/2),mat('float w=fb(vec2(u.x*7.+t,u.y*16.-t*4.));float e=smoothstep(0.,.2,u.x)*smoothstep(1.,.8,u.x)*smoothstep(0.,.25,u.y)*smoothstep(1.,.75,u.y);vec3 c=mix(c0,c1,w);c=mix(c,vec3(.9,.97,1.),smoothstep(.66,.8,w));gl_FragColor=vec4(c,a*e*.8);',col('#062a66','#2a90d8')),13); sea.position.copy(ground(s)); g.add(sea);
  const z0=-(s-dir*3.3), span=dir*5.0; let n=0; sfx('el_water',1); sfx('rumble',.8);
  run(V,g,1.5+.5*k,(t,dt)=>{ const move=sm(0,.62,t)*.8+t*.2, rise=sm(0,.28,t), fall=sm(.68,1,t), z=z0-span*move;
    for(const m of layers){ m.position.set(P(s,0).x,ground(s-dir*3.3+span*move).y-.05,z+(m.userData.h<1?dir*.7:0)); m.scale.set(1,big*m.userData.h*(.2+.8*rise)*(1-fall*.82),big*(1+fall*.9)); alpha(m,1-sm(.82,1,t)) }
    alpha(sea,sm(0,.2,t)*(1-sm(.75,1,t)));
    const front=-z+dir*1.4*big; n+=dt*90*k*(t<.8?1:0); for(;n>1;n--){ const top=R()<.55, p=new THREE.Vector3(P(s,0).x+r2(2.4)+.3, ground(front).y+(top?3.1*big*rise+r2(.6):R()*.5), -front+r2(.6)); spray(V,p,R()<.5?'#ffffff':'#bfeaff',.08+R()*R()*.34,r2(2),R()*(top?2.6:4.5),-dir*(1.5+R()*3.5),.35+R()*.4) } });
  if(k>=1)for(let i=0;i<2;i++)burst(V,'water',P(s,r2(.6),.8),1.2) }

// ── 炎・溶岩：地面から噴き上がる火柱。ふちがちぎれて、火の粉が舞う ──
const FLAME='float w=fb(vec2(u.x*14.,u.y*3.2-t*4.2));w+=.35*n(vec2(u.x*40.,u.y*9.-t*9.));float k=w-u.y*.85+.18;vec3 c=mix(c0,c1,smoothstep(.3,.55,k));c=mix(c,c2,smoothstep(.62,.85,k));gl_FragColor=vec4(c,a*.82*smoothstep(.2,.42,k)*smoothstep(0.,.05,u.y));';
function pillar(V,s,k,cols){ const g=new THREE.Group(), h=2.2+2.6*k; g.position.copy(ground(s));
  for(const [r0,r1,hh,add] of[[.95,.45,1,false],[.55,.2,.8,true],[1.5,1.15,.38,false]]){ const geo=new THREE.CylinderGeometry(r1,r0,h*hh,28,8,true); geo.translate(0,h*hh/2,0); g.add(mesh(geo,mat(FLAME,col(...cols),add))) }
  const ring=mesh(new THREE.PlaneGeometry(4.4,4.4).rotateX(-Math.PI/2),mat('vec2 q=u-.5;float r=length(q)*2.,an=atan(q.y,q.x);float w=fb(vec2(an*5.,r*6.-t*5.));gl_FragColor=vec4(mix(c1,c2,w),a*smoothstep(1.,.6,r)*smoothstep(.2,.5,r)*smoothstep(.35,.7,w));',col(cols[0],cols[0],cols[1]),true),13); g.add(ring);
  run(V,g,.9+.5*k,t=>{ const e=sm(0,.14,t), f=sm(.62,1,t); g.scale.set((.3+.7*e)*(1-f*.6)*(.6+.4*k),(.15+.85*e)*(1-f*.35),(.3+.7*e)*(1-f*.6)*(.6+.4*k)); g.rotation.y=t*3; alpha(g,1-f) }) }

// ── 雷：空から何本も落ちて、柱になる ──
function storm(V,s,k){ const g=new THREE.Group(); g.position.copy(ground(s)); const geo=new THREE.CylinderGeometry(1.0,.55,9,24,1,true); geo.translate(0,4.5,0);
  g.add(mesh(geo,mat('float w=fb(vec2(u.x*26.,u.y*11.-t*30.));float z=smoothstep(.16,.0,abs(fract(u.x*4.+fb(vec2(u.y*9.,floor(t*22.)))*1.4)-.5));gl_FragColor=vec4(mix(c0,c1,z),a*(z+.16+smoothstep(.5,.85,w)*.45)*smoothstep(1.,.45,u.y));',col('#6a4ac8','#fff6b0'),true)));
  g.add(mesh(new THREE.PlaneGeometry(4.8,4.8).rotateX(-Math.PI/2),mat('vec2 q=u-.5;float r=length(q)*2.,an=atan(q.y,q.x);float z=smoothstep(.08,.0,abs(fract(an*1.9+fb(vec2(r*7.,floor(t*18.)))*1.2)-.5));gl_FragColor=vec4(mix(c0,c1,z),a*smoothstep(1.,.3,r)*(z+.35));',col('#5a3ac0','#fffbd0'),true),13));
  let n=0; run(V,g,.55+.35*k,(t,dt,el)=>{ alpha(g,(1-t)*(Math.sin(el*60)>-.3?1:.3)); if(el>n*.07&&n<3+Math.round(5*k)){ n++; const c=P(s+r2(2.4),r2(1.6),.05); bolt(V,c.clone().add(new THREE.Vector3(r2(2),7,r2(2))),c,n%2?'#fff27a':'#e6d4ff',.24,.11*(.5+k*.5)); V.sparks(c,['#fff','#ffe95a','#b890ff'],10,6,8); sfx('el_thunder',.6) } }) }

// ── 土：地面を割って岩の牙が次々に突き出す ──
function spikes(V,s,dir,k){ const g=new THREE.Group(), n=Math.round(5+9*k), m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true,transparent:true,emissive:'#3a2414'}), L=[], c0=new THREE.Color('#4a3424'), c1=new THREE.Color('#e8c690'), cc=new THREE.Color();
  for(let i=0;i<n;i++){ const u=i/(n-1), h=(.5+u*1.9)*(.55+.45*k)*(.8+R()*.4), base=new THREE.ConeGeometry(.16+h*.13,h,6,4), bp=base.attributes.position; for(let j=0;j<bp.count;j++){ const x=bp.getX(j),y=bp.getY(j),z=bp.getZ(j),q=Math.sin(x*91+y*37+z*53+i)*.5; if(y<h/2-.01)bp.setXYZ(j,x*(1+q*.55),y+q*.12,z*(1+q*.55)) }
    const geo=base.toNonIndexed(), gp=geo.attributes.position, cs=[]; for(let j=0;j<gp.count;j+=3){ const up=(gp.getY(j)+gp.getY(j+1)+gp.getY(j+2))/(3*h)+.5; cc.copy(c0).lerp(c1,Math.min(1,Math.max(0,up*.8+R()*.45-.15))); for(let v=0;v<3;v++)cs.push(cc.r,cc.g,cc.b) } geo.setAttribute('color',new THREE.Float32BufferAttribute(cs,3)); geo.computeVertexNormals(); geo.translate(0,h/2,0); const o=mesh(geo,m,2); const at=s-dir*(1.9-u*2.6)+r2(.35); o.position.copy(P(at,r2(1.6),0)); o.rotation.set(dir*.28*u+r2(.2),R()*6,r2(.35)); o.scale.y=.001; g.add(o); L.push({o,d:u*.22}) }
  let done=0; sfx('rumble',.8); run(V,g,1.35,(t,dt,el)=>{ for(const q of L){ const e=sm(q.d,q.d+.09,el); q.o.scale.y=Math.max(.001,e*(1.15-.15*sm(q.d+.09,q.d+.2,el))) } m.opacity=1-sm(.78,1,t); if(done<n&&el>L[done].d){ V.dust(L[done].o.position.clone(),6); if(done%3===0)sfx('rock'); done++ } }) }

// ── 風：竜巻。 影・闇：黒い渦と爪。 霧・気・怪：立ちのぼる龍のような帯 ──
function tornado(V,s,k){ const g=new THREE.Group(), h=2.6+2*k; g.position.copy(ground(s));
  for(let i=0;i<3;i++){ const geo=new THREE.CylinderGeometry(.9+i*.35,.15+i*.1,h-i*.3,30,6,true); geo.translate(0,(h-i*.3)/2,0); g.add(mesh(geo,mat('float w=fb(vec2(u.x*10.+u.y*7.-t*9.,u.y*16.));gl_FragColor=vec4(mix(c0,c1,smoothstep(.6,.85,w)),a*smoothstep(.48,.78,w)*smoothstep(1.,.8,u.y));',col('#1f9a6a','#eafff4')))) }
  run(V,g,.9+.4*k,t=>{ g.scale.setScalar((.3+.7*sm(0,.18,t))*(.65+.35*k)); g.rotation.y=-t*9; alpha(g,1-sm(.65,1,t)) }) }
function ribbon(V,s,k,c0,c1,thick){ const g=new THREE.Group(); g.position.copy(ground(s)); const L=[];
  for(let j=0;j<3;j++){ const pts=[]; for(let i=0;i<=40;i++){ const u=i/40, an=u*9+j*2.1, r=1.25-u*.75; pts.push(new THREE.Vector3(Math.cos(an)*r,u*(2.4+1.8*k),Math.sin(an)*r)) }
    const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),90,thick*(.6+.4*k),7); const m=mesh(geo,mat('if(u.x>t*2.6-a*0.)discard;float w=fb(vec2(u.x*26.-t*6.,u.y*5.));vec3 c=mix(c0,c1,smoothstep(.35,.75,w));gl_FragColor=vec4(c,a*(.35+.65*w)*smoothstep(1.,.7,u.x)*smoothstep(0.,.1,u.x));',col(c0,c1))); g.add(m); L.push(m) }
  run(V,g,1+.4*k,t=>{ g.rotation.y=t*5; alpha(g,1-sm(.65,1,t)) }) }
function claws(V,s,k){ const g=new THREE.Group(); g.position.copy(ground(s));
  g.add(mesh(new THREE.PlaneGeometry(4.6,4.6).rotateX(-Math.PI/2),mat('vec2 q=u-.5;float r=length(q)*2.,an=atan(q.y,q.x);float w=fb(vec2(an*3.+r*7.-t*6.,r*5.));vec3 c=mix(c0,c1,smoothstep(.55,.8,w));gl_FragColor=vec4(c,a*smoothstep(1.,.55,r)*.92);',col('#05010c','#7a2ad0')),13));
  const m=new THREE.MeshBasicMaterial({color:'#1a0630',transparent:true,fog:false}), L=[];
  for(let i=0;i<Math.round(4+4*k);i++){ const an=i/8*6.28+r2(.5), r=1+R()*.5, h=1.3+R()*1.6*k, c=new THREE.QuadraticBezierCurve3(new THREE.Vector3(Math.cos(an)*r,0,Math.sin(an)*r),new THREE.Vector3(Math.cos(an)*r*1.35,h,Math.sin(an)*r*1.35),new THREE.Vector3(Math.cos(an)*.15,h*.75,Math.sin(an)*.15));
    const geo=new THREE.TubeGeometry(c,24,.11,6), p=geo.attributes.position; for(let a=0;a<=24;a++){ const ce=c.getPointAt(a/24), f=1-a/24*.93; for(let b=0;b<=6;b++){ const j=a*7+b; p.setXYZ(j,ce.x+(p.getX(j)-ce.x)*f,ce.y+(p.getY(j)-ce.y)*f,ce.z+(p.getZ(j)-ce.z)*f) } } const o=mesh(geo,m,17); g.add(o); L.push(o) }
  run(V,g,1.1+.3*k,t=>{ for(const o of L)o.scale.setScalar(Math.max(.001,sm(0,.2,t))); alpha(g,1-sm(.7,1,t)); m.opacity=1-sm(.7,1,t) }) }

const F={
  water:(V,s,d,k)=>flood(V,s,d,k),
  fire:(V,s,d,k)=>pillar(V,s,k,['#8a0c02','#ff6a10','#fff2b0']),
  lava:(V,s,d,k)=>{ pillar(V,s,k,['#3a0400','#e0300a','#ffc040']); spikes(V,s,d,k*.6) },
  thunder:(V,s,d,k)=>storm(V,s,k),
  earth:(V,s,d,k)=>spikes(V,s,d,k),
  wind:(V,s,d,k)=>tornado(V,s,k),
  shadow:(V,s,d,k)=>claws(V,s,k), void:(V,s,d,k)=>claws(V,s,k),
  mist:(V,s,d,k)=>ribbon(V,s,k,'#4a8ab0','#f4fdff',.2), ki:(V,s,d,k)=>ribbon(V,s,k,'#c06a00','#fff6b0',.11), ghost:(V,s,d,k)=>ribbon(V,s,k,'#0a6a6a','#8affd8',.16) };
const K4=['fire','water','thunder','earth']; let turn=0;
export function grand(V,el,s,dir,k=1){ if(el==='all')el=K4[turn++%4]; if(!F[el])return; V.grandAt=performance.now(); F[el](V,s,dir,k) }
