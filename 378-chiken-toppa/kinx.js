// 全身を使う打撃・蹴り、スカート、髪の揺れを人物に取り付ける（今は女子高生だけ）
import * as THREE from 'three'; import * as SK from 'three/addons/utils/SkeletonUtils.js';
import {Skirt} from './skirt.js'; import {buildKin,HairSway,CAST} from './kin.js';
const KC={};
export function attach(a,g){ const name=a.name, m=a.m; if(!CAST[name])return;
  const C=KC[name]??=(()=>{ const t=SK.clone(g.scene), fist={}, f=g.animations.find(c=>c.name.endsWith('f_idle')); for(const tr of f?.tracks??[]){ const [n,k]=tr.name.split('.'); if(k==='quaternion'&&/Hand(Index|Middle|Ring|Pinky|Thumb)\d/.test(n))fist[n]=new THREE.Quaternion().fromArray(tr.values) } return buildKin(t,fist,CAST[name]) })();
  a.kin=C; for(const k in C)a.act[k]=a.mix.clipAction(C[k]); if(name!=='Joshi')return;
  a.act.axe=a.act.highkick; a.act.lowkick=a.act.kick;
  a.sk=new Skirt(m); const hs=a.hs=new HairSway(m); m.updateMatrixWorld(true); hs.headRest=hs.head.getWorldQuaternion(new THREE.Quaternion()).invert(); hs.init(m) }
