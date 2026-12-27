// 画質。スマホは軽い描き方から始めて、実際のなめらかさを見ながら自動で細かさを変える
import * as THREE from 'three';
export const touch=matchMedia('(pointer:coarse)').matches||/[?&]pad/.test(location.search);
const K=(/github\.io$/.test(location.hostname)?'tg.378.':'tg.133.')+'gfx', q=/[?&]gfx=(\d)/.exec(location.search);
const get=()=>{ try{ return JSON.parse(localStorage.getItem(K))||{} }catch{ return {} } }, save=()=>{ try{ localStorage.setItem(K,JSON.stringify(st)) }catch{} };
const st=Object.assign({mode:'auto'},get());
// 2＝きれい（光のにじみ・影・山小屋の明かり全部）／1＝ふつう（スマホの最初）／0＝かるい（影は足もとだけ）
export const tier=q?+q[1]:st.mode==='auto'?(touch?(st.t??1):2):+st.mode, low=tier<2, auto=st.mode==='auto';
export const NAME={auto:'自動',2:'きれい',1:'ふつう',0:'かるい'}; export const mode=()=>st.mode;
export function setMode(m){ st.mode=m; delete st.pr; delete st.t; save() }
// 物の質感。軽い時は、計算の少ない材質にする
export const Mat=o=>{ if(!low)return new THREE.MeshStandardMaterial(o); const {roughness,metalness,envMapIntensity,...r}=o; return new THREE.MeshLambertMaterial(r) };
// 細かさ（1画面ドットあたり何点描くか）の自動調整
const dpr=devicePixelRatio||1, CAP=low?Math.min(dpr,tier?1.6:1.2):Math.min(dpr,1.75), MIN=Math.min(dpr,low?.8:.85);
export const pr={v:Math.max(MIN,Math.min(CAP,st.pr??(low?1.3:1.75)))};
let n=0,t=0,bad=0,good=0,fell=false,skip=20,low0=0;
// 1コマごとに本当の間隔を渡す。変えた時だけ true。返り値 'drop' は、細かさを下げきっても重いとき
export function watch(dt){ if(dt>.4||document.hidden){ n=t=0; skip=10; return false } if(skip>0){ skip--; return false } t+=dt; if(++n<40)return false; const f=n/t; n=t=0; pr.fps=f;
  if(f<(low?50:40)){ good=0; if(++bad<2)return false; bad=0; if(pr.v>MIN+.01){ low0||=f; pr.v=Math.max(MIN,pr.v*.84); fell=true; skip=12; st.pr=pr.v; save(); return true }
    // 下げても30コマから動かないのは、電池を守るしくみ（低電力モード）のせい。ぼやけるだけ損なので、少し戻して止める
    if(!pr.lock&&f>28&&f<31.5&&low0<33){ pr.lock=1; pr.v=Math.min(CAP,1.1); delete st.pr; save(); skip=1e9; return true }
    if(!pr.lock){ pr.lock=1; if(low&&tier&&auto&&f<40){ st.t=0; save(); return 'drop' } } return false }
  bad=0; if(f>57&&!fell&&pr.v<CAP&&++good>=5){ good=0; pr.v=Math.min(CAP,pr.v*1.1); st.pr=pr.v; save(); skip=12; return true } return false }
// 軽い時は、映りこみを金属（よろい・刀・仮面）だけに使う。使わないと真っ黒になる
export const env={t:null}; export const shiny=m=>{ if(low&&env.t&&m.metalness>.3&&!m.envMap){ m.envMap=env.t; m.envMapIntensity=(m.envMapIntensity??1)*.42; m.needsUpdate=true } return m };
