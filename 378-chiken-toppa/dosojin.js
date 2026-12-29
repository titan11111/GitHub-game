// 双体道祖神：丸い自然石に、寄りそって手をつなぐ男女を浮き彫り。読み込む素材なしで組み立てる
import * as THREE from 'three';
export function dosojin(){
  const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.95,flatShading:true,...o}), stone=M(0x4c4a44), relief=M(0x7a766a,{flatShading:false}), dark=M(0x26241f), moss=M(0x3d4a1e), rope=M(0x9a8448);
  const g=new THREE.Group(), add=(geo,m,x,y,z,sx=1,sy=1,sz=1,rz=0)=>{ const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.scale.set(sx,sy,sz); o.rotation.z=rz; o.userData.keep=true; o.castShadow=true; g.add(o); return o };
  const rough=(r,d,k)=>{ const geo=new THREE.IcosahedronGeometry(r,d), p=geo.attributes.position, v=new THREE.Vector3(); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const n=Math.sin(v.x*7+v.y*11)*Math.sin(v.z*9+v.x*5); v.multiplyScalar(1+n*k); p.setXYZ(i,v.x,v.y,v.z) } geo.computeVertexNormals(); return geo };
  add(rough(1,3,.07),stone,0,1.05,-.1,1,1.12,.5); // 本体の石
  const head=new THREE.SphereGeometry(.17,16,12), body=new THREE.CylinderGeometry(.14,.3,.78,12), ball=new THREE.SphereGeometry(1,12,8), arm=new THREE.CapsuleGeometry(.055,.3,4,8), line=new THREE.BoxGeometry(.09,.018,.02);
  for(const s of[-1,1]){ const x=s*.27, lean=s*.09;
    add(body,relief,x,.83,.38,1,1,.55,lean); add(head,relief,x-s*.05,1.39,.43,1,1.08,.9,lean*1.6);
    for(const e of[-1,1])add(line,dark,x-s*.05+e*.065,1.41,.585); add(line,dark,x-s*.05,1.33,.583,.8,.8,1); // とじた目と口
    if(s<0){ add(ball,relief,x-s*.05,1.55,.4,.12,.09,.1); add(ball,relief,x-s*.05,1.65,.4,.05,.07,.05) } else { add(ball,relief,x-s*.05,1.52,.38,.21,.13,.15); add(ball,relief,x+.1,1.58,.38,.08,.08,.08) } // 烏帽子まげと丸まげ
    add(arm,relief,s*.16,.9,.53,1,1,1,s*1.05) }
  add(ball,relief,0,.8,.57,.1,.075,.07); // つないだ手
  for(const [x,y,z,r] of[[-.75,1.55,.12,.2],[.6,1.9,.05,.17],[.82,.5,.14,.22],[-.62,.3,.25,.2],[.05,2.12,0,.2]])add(rough(r,1,.2),moss,x,y,z,1,.6,.5);
  const rp=add(new THREE.TorusGeometry(.72,.045,8,40,Math.PI),rope,0,1.62,.34,1,.42,1,0);
  for(const x of[-.45,0,.45]){ add(new THREE.PlaneGeometry(.1,.22),M(0xb8b8b8,{side:THREE.DoubleSide}),x,1.78-Math.abs(x)*.25,.55) }
  add(rough(.55,1,.12),dark,0,.12,0,1.9,.35,1.1); // 台石
  return g }
