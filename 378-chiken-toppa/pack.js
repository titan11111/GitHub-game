// 主人公の登山リュック（参考画像：赤×黒、ロープ、カラビナ、トレッキングポール、水筒、青いマット）
import * as THREE from 'three'; import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export function climbPack(a){
  const o=a.o; o.updateMatrixWorld(true); const old=a.pack; if(old)old.traverse(m=>{ if(m.isMesh)m.visible=false });
  // 体の表面を測る（背中と胸の位置、肩の高さ）
  const pts=[], v=new THREE.Vector3(); o.traverse(m=>{ if(!m.isSkinnedMesh||/_Pack/.test(m.name)||/_Pack/.test(m.parent?.name)||/Hair/i.test(m.name))return; m.skeleton.update(); const P=m.geometry.attributes.position; for(let i=0;i<P.count;i+=2){ v.fromBufferAttribute(P,i); m.applyBoneTransform(i,v); v.applyMatrix4(m.matrixWorld); o.worldToLocal(v); pts.push(v.x,v.y,v.z) } });
  const at=n=>o.worldToLocal(a.bone(n).getWorldPosition(new THREE.Vector3())), neck=at('Neck').y, hips=at('Hips').y, H=neck-hips;
  const probe=(x,y,dx=.045,dy=.035)=>{ let lo=1e9,hi=-1e9; for(let i=0;i<pts.length;i+=3)if(Math.abs(pts[i]-x)<dx&&Math.abs(pts[i+1]-y)<dy){ lo=Math.min(lo,pts[i+2]); hi=Math.max(hi,pts[i+2]) } return lo>hi?[-.11,.11]:[lo,hi] };
  const top=x=>{ let y=-1e9; const z=at('Neck').z; for(let i=0;i<pts.length;i+=3)if(Math.abs(pts[i]-x)<.02&&Math.abs(pts[i+2]-z)<.04&&pts[i+1]<neck+.02)y=Math.max(y,pts[i+1]); return y<0?neck-.04:y };
  let back=1e9; for(let k=0;k<=6;k++)back=Math.min(back,probe(0,hips+H*(.2+.65*k/6),.1)[0]);
  const g=new THREE.Group(), M=(c,r=.75,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const red=M('#9a2b2b',.7), dred=M('#7c2123',.75), blk=M('#2b2b2e',.8), web=M('#3a3a3e',.85), metal=M('#c9cdd4',.3,.95), rope=M('#c2a878',.9), mat=M('#5d7d96',.85), bottle=M('#4f5d3c',.45,.3), cork=M('#b88a55',.7);
  const add=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{ const q=new THREE.Mesh(geo,m); q.position.set(x,y,z); q.rotation.set(rx,ry,rz); q.castShadow=true; g.add(q); return q };
  const box=(w,h,d,r,m,x,y,z,...e)=>add(new RoundedBoxGeometry(w,h,d,4,r),m,x,y,z,...e), cyl=(r1,r2,h,m,x,y,z,...e)=>add(new THREE.CylinderGeometry(r1,r2,h,20),m,x,y,z,...e);
  const tube=(L,r,m)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(...p))),40,r,8),m,0,0,0);
  // 背中に沿う平たいベルト
  const band=(L,w,m)=>{ const c=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(...p))), V=[], I=[], n=48; for(let i=0;i<=n;i++){ const p=c.getPoint(i/n); V.push(p.x-w/2,p.y,p.z,p.x+w/2,p.y,p.z); if(i<n){ const k=i*2; I.push(k,k+1,k+2,k+1,k+3,k+2) } } const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(V,3)); q.setIndex(I); q.computeVertexNormals(); const x=m.clone(); x.side=THREE.DoubleSide; add(q,x,0,0,0) };
  const h=H*.90, y0=hips+H*.10, D=.15, z=back-D/2+.008, f=z-D/2; // f＝後ろから見える面
  // 本体・上ぶた・下の収納
  box(.30,h*.80,D,.055,red,0,y0+h*.46,z); box(.27,h*.22,D*1.02,.05,blk,0,y0+h*.90,z); box(.205,h*.17,.03,.014,red,0,y0+h*.90,f); box(.29,h*.22,D*1.04,.05,blk,0,y0+h*.12,z);
  box(.19,h*.50,.045,.02,dred,0,y0+h*.48,f-.005); for(const s of[-1,1]){ box(.035,h*.34,.02,.008,blk,s*.085,y0+h*.44,f-.028); add(new THREE.TorusGeometry(.022,.0045,8,20),metal,s*.085,y0+h*.46,f-.046,0,0,s*.3) }
  // ファスナーと持ち手
  const zip=(w,y,zz)=>{ box(w,.008,.006,.002,blk,0,y,zz); box(.011,.035,.007,.003,web,-w/2+.02,y-.018,zz-.003) }; zip(.15,y0+h*.93,f-.018); zip(.13,y0+h*.17,f-.008); zip(.11,y0+h*.70,f-.03);
  add(new THREE.TorusGeometry(.04,.008,8,20,Math.PI),web,0,y0+h*1.00,z-.01);
  // しめひもとバックル
  for(const s of[-1,1]){ box(.022,h*.62,.008,.003,web,s*.113,y0+h*.36,f-.012); box(.034,.045,.018,.006,blk,s*.113,y0+h*.62,f-.016); box(.034,.04,.018,.006,blk,s*.113,y0+h*.14,f-.016) }
  box(.024,h*.22,.008,.003,web,0,y0+h*.74,f-.028); box(.036,.042,.018,.006,blk,0,y0+h*.79,f-.032);
  // 左：束ねたロープ（後ろから見て左＝+X）
  for(let i=0;i<4;i++){ const k=add(new THREE.TorusGeometry(.036,.0085,8,28),rope,.166+i*.004,y0+h*.57,z-.045-i*.012,0,.35,0); k.scale.y=2.35 } for(let i=0;i<4;i++)add(new THREE.TorusGeometry(.028,.007,6,20),rope,.172,y0+h*.56+i*.012,z-.063,Math.PI/2,0,0);
  for(const u of[.44,.70])box(.07,.018,.02,.006,web,.165,y0+h*u,z-.075);
  // 左下：メッシュポケット
  box(.04,h*.26,D*.8,.015,blk,.158,y0+h*.22,z);
  // 右：トレッキングポール・水筒・カラビナ
  cyl(.011,.011,h*.78,metal,-.172,y0+h*.44,z-.05); cyl(.016,.014,.085,cork,-.172,y0+h*.86,z-.05); cyl(.014,.014,.11,blk,-.172,y0+h*.74,z-.05); cyl(.012,.012,.07,red,-.172,y0+h*.50,z-.05); cyl(.022,.022,.012,blk,-.172,y0+h*.07,z-.05); add(new THREE.TorusGeometry(.028,.005,6,20),blk,-.184,y0+h*.86,z-.05,0,.4,0);
  box(.05,h*.24,.085,.02,blk,-.168,y0+h*.22,z+.02); cyl(.033,.033,h*.30,bottle,-.176,y0+h*.33,z+.02); cyl(.015,.018,.03,blk,-.176,y0+h*.50,z+.02);
  add(new THREE.TorusGeometry(.02,.0045,8,20),metal,-.135,y0+h*.26,f-.02,0,0,-.35);
  // 下：巻いたマット
  const my=y0-.045, mz=z-.02; cyl(.056,.056,.40,mat,0,my,mz,0,0,Math.PI/2); for(const s of[-1,1]){ for(const r of[.018,.036])add(new THREE.TorusGeometry(r,.0035,6,24),blk,s*.202,my,mz,0,Math.PI/2,0); add(new THREE.TorusGeometry(.059,.008,8,28),web,s*.113,my,mz,0,Math.PI/2,0) }
  // 肩ベルト：上から肩を越えて胸の前へ、わきの下から下へ戻る
  for(const s of[-1,1]){ const x=s*.112, sy=top(x)+.02, chest=y=>probe(x,y,.025,.02)[1]+.002, zs=at('Neck').z;
    band([[x*.8,y0+h*.90,back-.012],[x,sy-.012,probe(x,sy-.05)[0]-.016],[x,sy,zs],[x*1.05,sy-.045,chest(sy-.05)],[x*1.2,hips+H*.62,chest(hips+H*.62)],[x*1.35,hips+H*.40,chest(hips+H*.40)],[s*.150,hips+H*.32,probe(s*.14,hips+H*.32)[0]+.05],[s*.125,y0+h*.18,back-.01]],.052,web);
    box(.05,.022,.012,.005,blk,x*1.18,hips+H*.62,chest(hips+H*.62)+.006) }
  // 腰ベルト
  for(const s of[-1,1])box(.075,.085,.06,.025,blk,s*.145,y0+h*.13,back-.012);
  o.add(g); g.updateMatrixWorld(true); a.bone('Spine1').attach(g); return g }
