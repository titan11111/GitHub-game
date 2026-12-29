// ナイトの仕上げ：面甲と光る目、たなびく紫の房、指つきの籠手、光る長剣の火花
import * as THREE from 'three'; import {shiny} from './gfx.js';
const M=(c,r=.3,m=1,o={})=>shiny(new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMapIntensity:2,...o}));
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function knightUp(a){
  a.o.updateMatrixWorld(true); const head=a.bone('Head'), hp=head.getWorldPosition(V()), box=new THREE.Box3(), eye=new THREE.Box3(), old=[];
  a.o.traverse(m=>{ if(!m.isSkinnedMesh||!/Knight_Breast/.test(m.name))return; const k=m.material.name, P=m.geometry.attributes.position, p=V(); for(let i=0;i<P.count;i++){ p.fromBufferAttribute(P,i); m.applyBoneTransform(i,p); p.applyMatrix4(m.matrixWorld); if(k==='EyeGlow')eye.expandByPoint(p); else if(k==='Steel'&&p.y>hp.y+.02)box.expandByPoint(p) }
    if(k==='Plume'){ m.material=m.material.clone(); m.material.color.set('#6a3fc0'); m.material.roughness=.55 }
    if(k==='EyeGlow')old.push(m) });
  if(box.isEmpty()||eye.isEmpty())return null;
  a.o.traverse(m=>{ if(!m.isSkinnedMesh||!/Knight_(Breast|Suit|Body)/.test(m.name+(m.parent?.name??'')))return; const g=m.geometry.clone(), J=g.attributes.skinIndex, W=g.attributes.skinWeight, hand=i=>{ let s=0; for(let k=0;k<4;k++){ const b=m.skeleton.bones[J.getComponent(i,k)]; if(b&&/Hand/.test(b.name))s+=W.getComponent(i,k) } return s>.5 }, ix=g.index?Array.from(g.index.array):[...Array(g.attributes.position.count).keys()], out=[]; for(let i=0;i<ix.length;i+=3)if(!(hand(ix[i])&&hand(ix[i+1])&&hand(ix[i+2])))out.push(ix[i],ix[i+1],ix[i+2]); if(out.length<ix.length){ g.setIndex(out); g.clearGroups(); m.geometry=g } }); old.forEach(m=>m.visible=false);
  const steel=M('#cfd6e2',.22), gold=M('#e2b552',.24), dark=M('#0b0c12',.6,.3), c=box.getCenter(V()), rx=(box.max.x-box.min.x)/2, ez=eye.max.z, ey=(eye.min.y+eye.max.y)/2, top=box.max.y;
  const add=(g,geo,mat,x,y,z,rx2=0,ry=0,rz=0)=>{ const o=new THREE.Mesh(geo,mat); o.position.set(x,y,z); o.rotation.set(rx2,ry,rz); o.castShadow=true; o.frustumCulled=false; o.userData.keep=true; g.add(o); return o };
  const pts=[]; a.o.traverse(m=>{ if(!m.isSkinnedMesh||!/Knight_Breast/.test(m.name)||m.material.name!=='Steel')return; const P=m.geometry.attributes.position, p=V(); for(let i=0;i<P.count;i++){ p.fromBufferAttribute(P,i); m.applyBoneTransform(i,p); p.applyMatrix4(m.matrixWorld); if(p.y>hp.y)pts.push(p.clone()) } });
  const front=y=>{ let z=-1e9; for(const p of pts)if(Math.abs(p.x-c.x)<.045&&Math.abs(p.y-y)<.04)z=Math.max(z,p.z); return z>-1e8?z:ez };
  const H=new THREE.Group();
  // 目：形は見せず、面甲の細いのぞき穴の奥からぼんやり光らせる
  const faceZ=(x,y)=>{ let z=-1e9; for(const p of pts)if(Math.abs(p.x-x)<.022&&Math.abs(p.y-y)<.035)z=Math.max(z,p.z); return z>-1e8?z:ez-.01 };
  const tex=(()=>{ const v=document.createElement('canvas'); v.width=v.height=64; const g=v.getContext('2d'), q=g.createRadialGradient(32,32,0,32,32,32); q.addColorStop(0,'rgba(255,255,255,1)'); q.addColorStop(.25,'rgba(255,255,255,.55)'); q.addColorStop(.6,'rgba(255,255,255,.14)'); q.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=q; g.fillRect(0,0,64,64); const t=new THREE.CanvasTexture(v); t.colorSpace=THREE.SRGBColorSpace; return t })();
  const lamp=(color,opacity)=>{ const m=new THREE.MeshBasicMaterial({map:tex,color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}); m.userData.o=opacity; lamps.push(m); return m }, lamps=[];
  const core=lamp('#8fe9ff',.95), aura=lamp('#1f9dff',.52);
  // のぞき穴：面の丸みに沿った黒い帯
  for(let i=-4;i<=4;i++){ const x=c.x+i*.0175; add(H,new THREE.BoxGeometry(.019,.024-Math.abs(i)*.0016,.006),dark,x,ey+Math.abs(i)*.0009,faceZ(x,ey)+.002,0,i*.11,0) }
  for(const s of[-1,1]){ const x=c.x+s*.034, z=faceZ(x,ey)+.0065;
    add(H,new THREE.PlaneGeometry(.042,.017),core,x,ey,z,0,s*.22,s*.14).castShadow=false;
    add(H,new THREE.PlaneGeometry(.11,.062),aura,x,ey-.006,z+.004,0,s*.22,s*.08).castShadow=false;
    add(H,new THREE.SphereGeometry(.014,14,10),gold,c.x+s*(rx+.002),ey,c.z+.01); add(H,new THREE.TorusGeometry(.022,.004,8,20),gold,c.x+s*(rx+.001),ey,c.z+.01,0,Math.PI/2,0) }
  // 口もとの縦の空気穴と、鼻すじ・頭の稜線
  for(let i=-2;i<=2;i++)add(H,new THREE.BoxGeometry(.0065,.052-Math.abs(i)*.007,.006),dark,c.x+i*.017,ey-.064,front(ey-.064)+.003-Math.abs(i)*.005);
  add(H,new THREE.BoxGeometry(.008,.075,.010),steel,c.x,ey-.028,front(ey-.028)+.008);
  add(H,new THREE.TorusGeometry(1,.006,8,32,Math.PI*.8).rotateY(Math.PI/2).scale(1,(top-ey)*1.02,(box.max.z-c.z)*1.02),gold,c.x,ey,c.z,.25,0,0);
  add(H,new THREE.CylinderGeometry(.022,.028,.04,16),gold,c.x,top+.008,c.z-.012);
  H.updateMatrixWorld(true); a.o.add(H); a.o.updateMatrixWorld(true); head.attach(H);
  // 房：てっぺんから後ろへ流れる紫の毛束。頭の動きに遅れてなびく
  const P=new THREE.Group(), root=V(c.x,top+.025,c.z-.012), cols=['#7b45d6','#5b2aa8','#9a62f0','#45207f'].map(x=>new THREE.MeshStandardMaterial({color:x,roughness:.5,emissive:x,emissiveIntensity:.18}));
  let sd=7; const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<30;i++){ const dx=(R()-.5)*.13+.11, l=.8+R()*.45, up=.07+R()*.07, cur=new THREE.CatmullRomCurve3([V(0,0,0),V(dx*.25,up,-.04*l),V(dx*.9,up*.85,-.13*l),V(dx*1.8,-.01-R()*.05,-.20*l),V(dx*2.4,-.11-R()*.08,-.25*l)]);
    const g=new THREE.TubeGeometry(cur,16,.014,5), q=g.attributes.position; for(let s=0;s<=16;s++){ const t=s/16, m=cur.getPointAt(t), k=(1-t*.92)*(.75+Math.sin(t*Math.PI)*.7); for(let j=0;j<=5;j++){ const n=s*6+j; q.setXYZ(n,m.x+(q.getX(n)-m.x)*k,m.y+(q.getY(n)-m.y)*k,m.z+(q.getZ(n)-m.z)*k) } } g.computeVertexNormals(); add(P,g,cols[i%4],0,0,0) }
  P.position.copy(root); a.o.add(P); a.o.updateMatrixWorld(true); head.attach(P); const q0=P.quaternion.clone();
  // 籠手：指の1節ずつに鉄の筒、付け根に金のびょう
  for(const S of['Left','Right'])for(const f of['Thumb','Index','Middle','Ring','Pinky']){ for(let i=1;i<=3;i++){ const b=a.bone(S+'Hand'+f+i), n=a.bone(S+'Hand'+f+(i+1)), prev=a.bone(S+'Hand'+f+(i-1)); if(!b)continue; a.o.updateMatrixWorld(true); const p0=b.getWorldPosition(V()), p1=n?n.getWorldPosition(V()):p0.clone().add(p0.clone().sub(prev.getWorldPosition(V())).multiplyScalar(.85)), d=p1.clone().sub(p0), r=(f==='Thumb'?.0135:.0115)-(i-1)*.0012;
      const G=new THREE.Group(); add(G,new THREE.CapsuleGeometry(r,d.length()*.75,3,10),steel,0,0,0); G.position.copy(a.o.worldToLocal(p0.clone().addScaledVector(d,.5))); G.quaternion.setFromUnitVectors(V(0,1,0),d.normalize()); G.updateMatrixWorld(true); a.o.add(G); a.o.updateMatrixWorld(true); b.attach(G);
      if(i===1&&f!=='Thumb'){ const K=new THREE.Group(); add(K,new THREE.SphereGeometry(.0128,12,8),gold,0,0,0); K.position.copy(a.o.worldToLocal(p0.clone())); a.o.add(K); a.o.updateMatrixWorld(true); b.attach(K) } } }
  for(const S of['Left','Right']){ const h=a.bone(S+'Hand'), m1=a.bone(S+'HandMiddle1'); if(!h||!m1)continue; a.o.updateMatrixWorld(true); const p0=h.getWorldPosition(V()), p1=m1.getWorldPosition(V()), d=p1.clone().sub(p0), G=new THREE.Group(); add(G,new THREE.CapsuleGeometry(.026,d.length()*.55,4,12).scale(1.25,1,.72),steel,0,0,0); add(G,new THREE.TorusGeometry(.031,.006,8,20).rotateX(Math.PI/2),gold,0,-d.length()*.45,0); G.position.copy(a.o.worldToLocal(p0.clone().addScaledVector(d,.5))); G.quaternion.setFromUnitVectors(V(0,1,0),d.normalize()); a.o.add(G); a.o.updateMatrixWorld(true); h.attach(G) }
  let last=null; const v=V(0,0,0); let t=0;
  return { tick(dt){ if(dt<=0)return; t+=dt; const breath=.82+Math.sin(t*2.1)*.13+Math.sin(t*7.3)*.05; for(const m of lamps)m.opacity=m.userData.o*breath; head.updateWorldMatrix(true,false); const p=head.getWorldPosition(V()); if(last&&p.distanceTo(last)<1){ v.lerp(p.clone().sub(last).divideScalar(dt),Math.min(1,dt*6)) } last=p; const f=V(Math.sin(a.yaw),0,Math.cos(a.yaw)), along=v.dot(f), side=v.x*f.z-v.z*f.x;
      P.quaternion.copy(q0).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(THREE.MathUtils.clamp(along*.22-v.y*.2,-.35,.8)+Math.sin(t*3.1)*.05,Math.sin(t*2.3)*.09+THREE.MathUtils.clamp(side*.2,-.5,.5),0))) } } }
