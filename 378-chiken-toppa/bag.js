// 女子高生のカバン：こぶしの中の握り・ひも・体にめり込まない当たり判定（weapon.js の Weapon に足す）
import * as THREE from 'three'; import {shiny} from './gfx.js';
const M=(c,r=.5)=>shiny(new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:0})), add=(g,geo,mat,x=0,y=0,z=0)=>{ const o=new THREE.Mesh(geo,mat); o.position.set(x,y,z); o.castShadow=true; o.frustumCulled=false; o.userData.keep=true; g.add(o); return o };
const ball=(...a)=>new THREE.SphereGeometry(1,24,16).scale(...a), cyl=(a,b,h,n=16)=>new THREE.CylinderGeometry(a,b,h,n);
const BOXC=new THREE.Vector3(0,-.17,0), BOXH=new THREE.Vector3(.21,.14,.085);
export const bagFix={
  // 体のメッシュの頂点を間引いて使う（右手と右ひじ先は、カバンを持つ側なので除く）
  body(){ const a=this.a; if(!this.pts){ this.pts=[]; a.o.traverse(m=>{ if(!m.isSkinnedMesh)return; const bn=m.skeleton.bones.map(b=>b.name), G=m.geometry.attributes, ids=[]; for(let i=0;i<G.position.count;i++){ let best=0,bw=-1; for(let k=0;k<4;k++){ const x=G.skinWeight.getComponent(i,k); if(x>bw){ bw=x; best=G.skinIndex.getComponent(i,k) } } if(!/Right(Hand|ForeArm)/.test(bn[best]))ids.push(i) } this.pts.push([m,ids]) }); const n=this.pts.reduce((t,x)=>t+x[1].length,0), step=Math.max(1,Math.round(n/3000)); for(const e of this.pts)e[1]=e[1].filter((_,i)=>i%step===0); this.buf=new Float32Array(this.pts.reduce((t,x)=>t+x[1].length,0)*3) }
    a.o.updateMatrixWorld(true); const v=new THREE.Vector3(); let k=0; for(const [m,ids] of this.pts)for(const i of ids){ v.fromBufferAttribute(m.geometry.attributes.position,i); m.applyBoneTransform(i,v).applyMatrix4(m.matrixWorld); this.buf[k++]=v.x; this.buf[k++]=v.y; this.buf[k++]=v.z } const hc=this.gp.getWorldPosition(new THREE.Vector3()), B2=this.buf2??=new Float32Array(this.buf.length+81); B2.set(this.buf); for(const x of[-1,0,1])for(const y of[-1,0,1])for(const z of[-1,0,1]){ B2[k++]=hc.x+x*.045; B2[k++]=hc.y+y*.045; B2[k++]=hc.z+z*.045 } return B2 }, // こぶしも、カバンが隠さないようにする
  // カバンが体にめり込まないように：体の外側の向き（背骨→カバン、少し前寄り）へ、抜けるまで出す
  collide(h,L,dt){ const g=this.g, P=this.body(), a=this.a, inv=new THREE.Quaternion(), l=new THREE.Vector3(), d=new THREE.Vector3(), c=new THREE.Vector3(), u=new THREE.Vector3(), v=new THREE.Vector3(), sp=a.bone('Spine1').getWorldPosition(new THREE.Vector3()), fw=new THREE.Vector3(Math.sin(a.yaw),0,Math.cos(a.yaw));
    const need=dir=>{ inv.copy(g.quaternion).invert(); d.copy(dir).applyQuaternion(inv); let t=0; for(let i=0;i<P.length;i+=3){ l.set(P[i],P[i+1],P[i+2]).sub(g.position).applyQuaternion(inv).sub(BOXC); if(Math.abs(l.x)>=BOXH.x||Math.abs(l.y)>=BOXH.y||Math.abs(l.z)>=BOXH.z)continue; let e=9; for(const k of['x','y','z']){ const s=-d[k]; if(Math.abs(s)>1e-5)e=Math.min(e,((s>0?BOXH[k]:-BOXH[k])-l[k])/s) } if(e<9&&e>t)t=e } return t };
    const out=()=>{ c.copy(BOXC).applyQuaternion(g.quaternion).add(g.position); const o=c.clone().sub(sp).setY(0); if(o.lengthSq()<1e-6)o.copy(fw); return o.normalize().addScaledVector(fw,.25).normalize() };
    const fit=(dir)=>{ g.quaternion.setFromUnitVectors(c.set(0,-1,0),dir); g.position.copy(h).addScaledVector(dir,.075) };
    if(this.out){ fit(a.bone('RightArm').getWorldPosition(new THREE.Vector3()).sub(h).negate().normalize()); this.q0=g.quaternion.clone(); this.gap=0; this.p.copy(h).addScaledVector(c.set(0,-1,0).applyQuaternion(g.quaternion),L*.55); return }
    if(/^(down|getup|hit|hitbody|guardbreak|lose)$/.test(a.cur)){ const floor=.01;
      const chest=a.bone('Spine1').getWorldPosition(new THREE.Vector3()), away=h.clone().sub(chest); away.y=0; away.normalize(); away.y=-.6; away.normalize();
      const q=new THREE.Quaternion().setFromUnitVectors(c.set(0,-1,0),away); if(this.q0)q.copy(this.q0.clone().slerp(q,Math.min(1,dt*14))); g.quaternion.copy(q); g.position.copy(h).add(c.set(0,-.075,0).applyQuaternion(q));
      for(let it=0;it<6;it++){ const dir=h.clone().sub(chest); dir.y=0; dir.normalize(); dir.y=.2; dir.normalize(); const t=need(dir); if(t<.002)break; g.position.addScaledVector(dir,t+.01) }
      let low=1e9; for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])low=Math.min(low,u.set(x*BOXH.x,y*BOXH.y,z*BOXH.z).add(BOXC).applyQuaternion(g.quaternion).add(g.position).y); if(low<floor)g.position.y+=floor-low;
      this.q0=g.quaternion.clone(); this.gap=Math.max(0,g.position.distanceTo(h)-.075); this.p.copy(h).addScaledVector(away,L*.55); return }
    const base=g.quaternion.clone(), prev=this.q0??base.clone(), at=q=>{ g.quaternion.copy(q); g.position.copy(h).add(c.set(0,-.075,0).applyQuaternion(q)) };
    const hit=()=>{ inv.copy(g.quaternion).invert(); for(let i=0;i<P.length;i+=3){ l.set(P[i],P[i+1],P[i+2]).sub(g.position).applyQuaternion(inv).sub(BOXC); if(Math.abs(l.x)<BOXH.x&&Math.abs(l.y)<BOXH.y&&Math.abs(l.z)<BOXH.z)return true } return false };
    const up0=new THREE.Vector3(0,1,0).applyQuaternion(base), rest=new THREE.Quaternion().setFromUnitVectors(up0,new THREE.Vector3(0,1,0)).multiply(base), heavy=a.cur==='f_idle'||a.sinceHit>.3; // 打ち終わりは、重さで真下へ
    if(heavy)base.slerp(rest,Math.min(1,dt*9));
    if(hit()||prev.angleTo(base)>.25){ // 持ち手は手に付けたまま、体に当たらない向きを探す。今の揺れと前のコマに近い順
      const C2=[[base.angleTo(prev)*.45+.8*base.angleTo(rest),base]]; for(let t=0;t<7;t++){ const T=[.25,.55,.85,1.2,1.6,2.1,2.7][t]; for(let z=0;z<10;z++){ const ax=new THREE.Vector3(Math.cos(z*.628),0,Math.sin(z*.628)), q0=new THREE.Quaternion().setFromAxisAngle(ax,T).multiply(base); for(const w of[0,.8,-.8,1.57]){ const q=w?q0.clone().multiply(new THREE.Quaternion().setFromAxisAngle(u.set(0,1,0),w)):q0; C2.push([q.angleTo(base)+.45*q.angleTo(prev)+.8*q.angleTo(rest),q]) } } }
      for(const t of[.25,.5,.75]){ const q=prev.clone().slerp(base,t); C2.push([q.angleTo(base)+.45*q.angleTo(prev)+.8*q.angleTo(rest),q]) } C2.push([base.angleTo(prev),prev.clone()]);
      C2.sort((x,y)=>x[0]-y[0]); let ok=false; for(const [,q] of C2){ at(q); if(!hit()){ ok=true; break } } this.fail=!ok; if(!ok){ let m=1e9; for(const [,q] of C2){ at(q); const t=need(out()); if(t<m){ m=t; this.bq=q } } at(this.bq); this.dbgT=m } }
    else at(base);
    this.q0=g.quaternion.clone();
    for(let it=0;it<4;it++){ const dir=out(), t=need(dir); if(t<.002)break; g.position.addScaledVector(dir,t+.006) } // どの向きでも当たる時だけ、手元からずらす（ひもが伸びてつながる）
    const up=new THREE.Vector3(0,1,0).applyQuaternion(g.quaternion); this.gap=Math.max(0,c.copy(g.position).addScaledVector(up,.075).distanceTo(h)); this.p.copy(h).addScaledVector(up,-L*.55) },
  // 持ち手：こぶしの中を通る握り革を手に固定し、そこからカバンまで4本のひもを毎コマ張る
  grip(L,sc){ const a=this.a; this.R=this.palm(L,'Right',sc*1); const G=this.gp=new THREE.Group(); G.position.copy(this.R.c); G.quaternion.copy(this.R.q); G.scale.setScalar(sc); this.hand.add(G)
    const m=M('#0b1024',.7), bar=add(G,cyl(.0125,.0125,.105,14),m,0,0,0); const ends=[-1,1].map(s=>{ const e=new THREE.Object3D(); e.position.set(0,s*.050,0); G.add(e); add(G,ball(.0135,.0135,.0135),m,0,s*.050,0); return e })
    for(const c of [...this.g.children])if(c.geometry?.type==='TorusGeometry'&&c.geometry.parameters.radius===.075)this.g.remove(c) // 手を通らない元の持ち手は外す
    this.st=[]; const one=new THREE.CylinderGeometry(1,1,1,8); for(const [i,x] of [[0,-.085],[1,.085]])for(const z of[-1,1]){ const t=new THREE.Mesh(one,m); t.castShadow=true; t.frustumCulled=false; this.st.push({t,e:ends[i],x,z:z*.055}) } },
  straps(){ const p=new THREE.Vector3(), q=new THREE.Vector3(), d=new THREE.Vector3(); this.gp.updateWorldMatrix(true,true); this.g.updateWorldMatrix(true,false)
    const ends=[...new Set(this.st.map(o=>o.e))].map(e=>e.getWorldPosition(new THREE.Vector3())), ax=new THREE.Vector3(1,0,0).applyQuaternion(this.g.quaternion), flip=ends[1].clone().sub(ends[0]).dot(ax)<0; this.far=0
    this.st.forEach((o,i)=>{ if(!o.t.parent)this.g.add(o.t); const E=this.g.worldToLocal(ends[((i>>1)^(flip?1:0))].clone()); q.set(o.x,-.040,o.z); d.copy(q).sub(E); const n=d.length(); this.far=Math.max(this.far,n); o.t.position.copy(E).addScaledVector(d,.5); o.t.scale.set(.0062,n,.0062); o.t.quaternion.setFromUnitVectors(p.set(0,1,0),d.normalize()) }) }
};
