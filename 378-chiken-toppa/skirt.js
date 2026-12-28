// プリーツスカート：腰に固定して、太ももが当たる向きの布だけを「ウエストを支点に」持ち上げる（脚が突き抜けない）
import * as THREE from 'three';
const N=48, R=.099, vc=new THREE.Vector3(), v=new THREE.Vector3(), nv=new THREE.Vector3(), m4=new THREE.Matrix4(), TAU=Math.PI*2;
export class Skirt{
  constructor(model){ this.o=model; let mesh=null; model.traverse(m=>{ if(m.isSkinnedMesh&&m.name==='Joshi_Plate_3')mesh=m }); if(!mesh)return; this.mesh=mesh; model.updateMatrixWorld(true);
    this.hips=model.getObjectByName('Hips'); this.legs=['Left','Right'].map(s=>[model.getObjectByName(s+'UpLeg'),model.getObjectByName(s+'Leg')]);
    const hi=mesh.skeleton.bones.indexOf(this.hips), g=mesh.geometry.clone(); mesh.geometry=g; const P=g.attributes.position, Nr=g.attributes.normal, n=P.count;
    this.inv=model.matrixWorld.clone().invert(); const T=this.inv.clone().multiply(mesh.matrixWorld).multiply(mesh.bindMatrixInverse).multiply(this.hips.matrixWorld).multiply(mesh.skeleton.boneInverses[hi]).multiply(mesh.bindMatrix);
    this.Ti=T.clone().invert(); const Tn=new THREE.Matrix3().setFromMatrix4(T); this.Tni=Tn.clone().invert();
    this.U=new Float32Array(n*3); this.UN=new Float32Array(n*3); for(let i=0;i<n;i++){ v.fromBufferAttribute(P,i); mesh.applyBoneTransform(i,v); v.applyMatrix4(mesh.matrixWorld).applyMatrix4(this.inv).toArray(this.U,i*3); nv.fromBufferAttribute(Nr,i).applyMatrix3(Tn).normalize().toArray(this.UN,i*3) }
    const si=new Uint16Array(n*4), sw=new Float32Array(n*4); for(let i=0;i<n;i++){ si[i*4]=hi; sw[i*4]=1 } g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4)); g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3)); g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3)); mesh.frustumCulled=false;
    let top=-9,bot=9,cx=0,cz=0; for(let i=0;i<n;i++){ const y=this.U[i*3+1]; top=Math.max(top,y); bot=Math.min(bot,y) } let k=0; for(let i=0;i<n;i++)if(this.U[i*3+1]<bot+.04){ cx+=this.U[i*3]; cz+=this.U[i*3+2]; k++ }
    cx/=k; cz/=k; this.top=top; this.c=[cx,cz]; this.len=top-bot;
    const wr=new Float32Array(N), hr=new Float32Array(N); this.bin=new Float32Array(n); for(let i=0;i<n;i++){ const x=this.U[i*3]-cx,y=this.U[i*3+1],z=this.U[i*3+2]-cz, a=(Math.atan2(x,z)+TAU)%TAU, b=Math.round(a/TAU*N)%N, r=Math.hypot(x,z); this.bin[i]=a/TAU*N; if(y>top-.05)wr[b]=Math.max(wr[b],r); if(y<bot+.05)hr[b]=Math.max(hr[b],r) }
    const fill=A=>{ const m=A.reduce((t,x)=>t+x,0)/A.filter(x=>x>0).length; for(let i=0;i<N;i++)if(!A[i])A[i]=m }; fill(wr); fill(hr);
    this.wr=wr; this.rest=wr.map((r,i)=>Math.atan2(hr[i]-r,this.len)); this.phi=new Float32Array(N); this.lc=new Float32Array(N).fill(this.len); this.pose0=this.hips.matrixWorld.clone().premultiply(this.inv); this.tick(0) }
  tick(dt){ if(!this.mesh)return; this.o.updateMatrixWorld(true); this.inv.copy(this.o.matrixWorld).invert();
    // 太ももを、腰を休めの位置に戻した座標で見る
    m4.copy(this.pose0).multiply(this.hips.matrixWorld.clone().invert()); const S=[]; for(const [a,b] of this.legs){ const p=a.getWorldPosition(new THREE.Vector3()).applyMatrix4(m4), q=b.getWorldPosition(new THREE.Vector3()).applyMatrix4(m4); for(let i=1;i<=10;i++)S.push(p.clone().lerp(q,i/10)) }
    const low=this.hips.getWorldPosition(vc).y-this.o.getWorldPosition(nv).y<.66, R=low?.118:.099, cap=low?1.95:1.2; // しゃがむ・倒れる・ひざをつく時は、ももが大きく曲がるので布を多めに逃がす
    const need=new Float32Array(N), reachL=new Float32Array(N).fill(9), [cx,cz]=this.c;
    for(let b=0;b<N;b++){ const a=b/N*TAU, sx=Math.sin(a), sz=Math.cos(a), r0=this.wr[b]; for(const p of S){ const x=p.x-cx,z=p.z-cz, rho=x*sx+z*sz, side=Math.abs(x*sz-z*sx); if(rho<=0||side>R*1.2)continue; const out=rho+Math.sqrt(Math.max(0,R*R-side*side*.7))-r0, h=this.top-p.y; if(out<=0||Math.hypot(out,h)>this.len+R)continue; const f=Math.atan2(out,h)-this.rest[b]; if(f>need[b]){ need[b]=Math.min(cap,f); reachL[b]=Math.hypot(out,h)+.03 } } }
    // となりの布へなだらかに広げる（裂けないように）
    const sp=new Float32Array(N), sl=new Float32Array(N); for(let b=0;b<N;b++){ let m=0, l=this.len; for(let d=-4;d<=4;d++){ const j=(b+d+N)%N, x=need[j]*(Math.abs(d)<=1?1:1-(d*d)/25); if(x>m){ m=x; l=Math.min(this.len,reachL[j]) } } sp[b]=m; sl[b]=l }
    for(let b=0;b<N;b++){ const t=sp[b], c=this.phi[b]; this.phi[b]=!dt||t>c?t:c+(t-c)*Math.min(1,dt*10); this.lc[b]=sp[b]>0?sl[b]:this.lc[b] }
    const g=this.mesh.geometry, P=g.attributes.position.array, Nr=g.attributes.normal.array, U=this.U, UN=this.UN, ax=new THREE.Vector3(), q=new THREE.Quaternion(), w=new THREE.Vector3();
    const me=this.o.matrixWorld.elements, floor=(.012-me[13])/me[5];
    const caps=[]; if(low)for(const [a,b] of this.legs){ const f=b.children.find(c=>/Foot/.test(c.name)), at=o=>o.getWorldPosition(new THREE.Vector3()).applyMatrix4(m4), p=at(a), q=at(b); caps.push([p,q,.108]); if(f)caps.push([q,at(f),.074]) }
    for(let i=0,n=this.bin.length;i<n;i++){ const k=i*3, f=this.bin[i], b0=Math.floor(f)%N, b1=(b0+1)%N, t=f-Math.floor(f), phi=this.phi[b0]*(1-t)+this.phi[b1]*t; v.fromArray(U,k); nv.fromArray(UN,k);
      if(phi>1e-3){ const a=f/N*TAU, sx=Math.sin(a), sz=Math.cos(a), r0=this.wr[b0]*(1-t)+this.wr[b1]*t; w.set(cx+sx*r0,this.top,cz+sz*r0); ax.set(-sz,0,sx); const s=Math.min(1,(this.top-v.y)/.09); const lc=this.lc[b0]*(1-t)+this.lc[b1]*t, l=Math.max(1e-4,this.top-v.y), c=Math.min(1,lc/l); vc.copy(v).sub(w).multiplyScalar(c); v.sub(w).sub(vc); q.setFromAxisAngle(ax,phi*s); vc.applyQuaternion(q); nv.applyQuaternion(q); q.setFromAxisAngle(ax,phi*.3*s); v.applyQuaternion(q).add(vc).add(w) }
      if(low){ w.copy(v).applyMatrix4(this.o.matrixWorld); if(w.y<.012){ w.y=.012; v.copy(w).applyMatrix4(this.inv) } }
      if(low)for(const [a,b,r] of caps){ // 脚（太もも・すね）の内側に入った布は、外へ押し出す
        ax.copy(b).sub(a); const u=Math.max(0,Math.min(1,w.copy(v).sub(a).dot(ax)/ax.lengthSq())); w.copy(a).addScaledVector(ax,u); vc.copy(v).sub(w); const d=vc.length(); if(d<r&&d>1e-5){ if(vc.x*(w.x-cx)+vc.z*(w.z-cz)<0&&vc.y<0)vc.negate(); v.copy(w).addScaledVector(vc,r/d) } }
      v.applyMatrix4(this.Ti).toArray(P,k); nv.applyMatrix3(this.Tni).normalize().toArray(Nr,k) }
    g.attributes.position.needsUpdate=true; g.attributes.normal.needsUpdate=true }
}
