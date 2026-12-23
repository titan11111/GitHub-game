// リアル人物の再生部品（Three.js）。glbを読み、動き・表情・まばたき・口パク・視線をまとめて動かす
// 使い方: const h=await loadHuman('models/Kakaricho.glb'); scene.add(h.o); 毎フレーム h.tick(dt)
//   h.play('walk') / h.play('talk',true) は1回だけ再生 / h.mood='smile'|'tired'|'surprise'|'angry'|'' / h.say(秒) で口パク / h.walkSpeed(m毎秒)
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const ld=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export async function loadHuman(url,opt={}){ return new Human(await ld.loadAsync(url),opt) }
// 歩く動きを再生して、床についた足が後ろへ流れる速さ(m/秒)を測る。この速さで動かすと足がすべらない
export function footSpeed(m,clip){ const mx=new THREE.AnimationMixer(m); mx.clipAction(clip).play(); const b=['Left','Right'].map(s=>m.getObjectByName(s+'ToeBase')),q=new THREE.Vector3(),P=[[],[]],n=48,T=clip.duration; for(let i=0;i<=n;i++){ mx.setTime(T*i/n*.9999); m.updateMatrixWorld(true); b.forEach((o,k)=>{ o.getWorldPosition(q); P[k].push([q.y,q.z]) }) } const v=[]; for(const p of P){ const lo=Math.min(...p.map(e=>e[0])); for(let i=0;i<n;i++)if(p[i][0]<lo+.012&&p[i+1][0]<lo+.012)v.push((p[i][1]-p[i+1][1])*n/T) } mx.stopAllAction(); mx.uncacheRoot(m); v.sort((x,y)=>x-y); return v[v.length>>1]||1.2 }
export class Human{
  constructor(gltf,{stride=0,baseMood='',baseAmount=.35}={}){ this.o=new THREE.Group(); const m=gltf.scene; this.o.add(m); this.mix=new THREE.AnimationMixer(m); this.act={};  this.base=[baseMood,baseAmount]; this.mood=''; this.fw={}; this.morphs=[]; this.eyes=[]; this.blinkT=1+Math.random()*3; this.gaze=[0,0]; this.gazeT=0; this.lip=0; this.t=0; this.home='idle';
    m.traverse(n=>{ if(n.isMesh){ const q=n.material,k=q.name; n.frustumCulled=false; n.receiveShadow=true; n.castShadow=!/Brows|Lashes|Eyes|Glasses/.test(n.name);
        // glbでは透明ありの素材が「奥行きを記録しない」設定で来る。服と髪は必ずオンに戻す（忘れると奥の面が手前に出る）
        const solid=(a,side)=>{q.transparent=false;q.depthWrite=true;q.alphaTest=a;q.side=side};
        if(/Hair/.test(k)){solid(.38,THREE.DoubleSide);q.roughness=.5} else if(/Suit/.test(k)){solid(.4,THREE.DoubleSide);q.shadowSide=THREE.BackSide} else if(/Teeth/.test(k))solid(.4,THREE.FrontSide);
        else if(/Brows|Lashes/.test(k)){q.transparent=true;q.depthWrite=false;q.alphaTest=.04;q.side=THREE.DoubleSide} else if(/Eyes/.test(k)){q.transparent=true;q.depthWrite=false;q.alphaTest=.02;q.roughness=.12;q.envMapIntensity=4}
        if(n.morphTargetDictionary)this.morphs.push(n) }
      if(/^(Left|Right)Eye$/.test(n.name))this.eyes.push([n,n.quaternion.clone(),[0,0]]); if(n.name==='Head')this.head=n });
    for(const a of gltf.animations){ a.tracks=a.tracks.filter(t=>!/^(Jaw|LeftEye|RightEye)\./.test(t.name)); this.act[a.name.split('|').pop()]=this.mix.clipAction(a) } const w=gltf.animations.find(a=>/walk$/.test(a.name)); this.stride=stride||(w?footSpeed(m,w):1.2); if(!this.act.idle&&this.act.sit)this.home='sit'; this.play(this.home) }
  play(n,once=false,fade=.22){ const a=this.act[n]; if(!a||(this.cur===n&&!once))return; const p=this.act[this.cur]; a.reset(); a.timeScale=1; a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat); a.clampWhenFinished=once; a.play(); if(p&&p!==a)a.crossFadeFrom(p,fade,false); this.cur=n; this.left=once?a.getClip().duration:0 }
  // 移動の速さ(m/秒)を渡すと、足がすべらない速さで歩く。基準の速さは読み込み時に自動で測る
  walkSpeed(v){ if(v>.2){ this.play('walk'); this.act.walk.timeScale=v/this.stride } else if(this.cur==='walk')this.play(this.home) }
  say(sec){ this.lip=Math.max(this.lip,sec) }
  tick(dt){ this.t+=dt; if(this.left>0&&(this.left-=dt)<=.12){this.left=0;this.play(this.home)} this.mix.update(dt); if(!this.morphs.length)return; this.lip=Math.max(0,this.lip-dt);
    const w={smile:0,tired:0,surprise:0,angry:0,talk:0}; if(this.mood)w[this.mood]=1; else if(this.base[0])w[this.base[0]]=this.base[1]; if(this.lip>0)w.talk=.25+.75*Math.abs(Math.sin(this.t*12.5)*Math.sin(this.t*4.7+1));
    this.blinkT-=dt; if(this.blinkT<-.16)this.blinkT=(Math.random()<.15?.12:2)+Math.random()*3.2; const f=this.fw; for(const k in w)f[k]=(f[k]??0)+(w[k]-(f[k]??0))*Math.min(1,dt*(k==='talk'?22:6));
    f.blink=(this.blinkT<0?Math.sin(Math.PI*Math.min(1,-this.blinkT/.16)):0)*Math.max(0,1-f.tired*.35-f.smile*.12-f.angry*.2);
    for(const m of this.morphs)for(const k in f){ const i=m.morphTargetDictionary[k]; if(i!==undefined)m.morphTargetInfluences[i]=k==='talk'?f.talk*(1-f.surprise*.6):f[k] }
    if((this.gazeT-=dt)<0){ this.gazeT=.5+Math.random()*2.2; this.gaze=Math.random()<.55?[0,0]:[(Math.random()-.5)*.24,(Math.random()-.5)*.1] } for(const [e,q,u] of this.eyes){ for(const i of[0,1])u[i]+=(this.gaze[i]-u[i])*Math.min(1,dt*25); e.quaternion.copy(q); e.rotateZ(u[0]); e.rotateX(u[1]) } }
}
