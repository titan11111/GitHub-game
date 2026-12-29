// 体型の調整：読み込んだ3Dモデルの胸と腰まわりを、なめらかにふくらませる（服・帯も同じ式で動くので突き抜けない）
import * as THREE from 'three';
export function shape(root,{bust=1,hip=1,waist=1}={}){
  root.traverse(m=>{ if(!m.isSkinnedMesh||m.geometry.userData.shaped||/Brows|Eyes|Lashes|Teeth|Hair|Shoes/.test(m.name))return;
    const sk=m.skeleton, inv=m.bindMatrix.clone().invert();
    const at=n=>{ const i=sk.bones.findIndex(b=>b.name.replace(/^mixamorig:?/,'')===n); return i<0?null:new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[i].clone().invert()).applyMatrix4(inv) };
    const hips=at('Hips'),s1=at('Spine1'),s2=at('Spine2'),neck=at('Neck'),la=at('LeftArm'),ra=at('RightArm'),toe=at('LeftToeBase'),foot=at('LeftFoot');
    if(!hips||!s1||!s2||!neck||!la||!ra||!toe||!foot)return;
    const up=neck.clone().sub(hips), H=up.length(); up.normalize();
    const side=la.clone().sub(ra); side.addScaledVector(up,-side.dot(up)).normalize();
    const fw=toe.clone().sub(foot); fw.addScaledVector(up,-fw.dot(up)).addScaledVector(side,-fw.dot(side)).normalize();
    const si=m.geometry.attributes.skinIndex, sw=m.geometry.attributes.skinWeight, arm=sk.bones.map(b=>/Arm|Hand/.test(b.name));
    const old=m.geometry.attributes.position, pos=new Float32Array(old.count*3), v=new THREE.Vector3(), g=(x,s)=>Math.exp(-x*x/(s*s));
    const cy=s2.clone().sub(hips).dot(up)/H, wy=s1.clone().sub(hips).dot(up)/H, armX=Math.abs(la.clone().sub(hips).dot(side));
    for(let i=0;i<old.count;i++){ v.fromBufferAttribute(old,i); const d=v.clone().sub(hips), y=d.dot(up)/H, x=d.dot(side), z=d.dot(fw);
      let aw=0; for(let k=0;k<4;k++)if(arm[si.getComponent(i,k)])aw+=sw.getComponent(i,k); // 腕と手は動かさない
      const torso=(1-THREE.MathUtils.smoothstep(Math.abs(x),armX*.85,armX*1.15))*Math.max(0,1-aw*1.6);
      if(torso>0){
        // 胸：左右2つの山を前へ
        const front=THREE.MathUtils.smoothstep(z,-H*.02,H*.1), by=g(y-(cy+.07),y>cy+.07?.12:.13), bx=Math.max(g(x-armX*.42,armX*.42),g(x+armX*.42,armX*.42));
        const k=/Body/.test(m.name)?.6:1, b=k*bust*H*.14*front*by*bx*torso; v.addScaledVector(fw,b).addScaledVector(up,-b*.18).addScaledVector(side,k*x*.12*bust*by*front*torso);
        // 腰とおしり
        const hy=g(y+.1,.27), h=hip*hy*torso; v.addScaledVector(side,x*.25*h).addScaledVector(fw,z<0?z*.6*h:0);
        const w=waist*g(y-wy,.13)*torso; v.addScaledVector(side,-x*.07*w).addScaledVector(fw,-z*.04*w*(z<0?1:0));
      }
      pos.set([v.x,v.y,v.z],i*3) }
    m.geometry.setAttribute('position',new THREE.BufferAttribute(pos,3)); m.geometry.userData.shaped=1; m.geometry.computeBoundingSphere() }) }
