// 山道で声をかけてくるサブキャラ。次に戦う相手を「探している人」が、戦いの少し手前に立っている。
// キーは相手のid（main.js の FOES）。model は体の型、tint は服の色、props は持ち物
import * as THREE from 'three'; import {make} from './actor.js';
export const SUBS={
 knight:{n:'国を追われた国王',model:'Tenshu',tint:{Suit:'#6a48b0'},hide:['Band'],props:['crown','cape'],t:['そこの者！ わしの騎士を見なかったか。銀のよろいの、まじめな男じゃ。','国は追われたが……あやつの英語のつづりだけは、直してやらねば死ねん！']},
 sennin:{n:'先生を探す生徒',model:'Gakusei',tint:{Suit:'#8fb6d8'},props:['book'],t:['すみません！ 漢文の先生を見ませんでしたか？ 白いひげの、仙人みたいな人です。','「続きは山の上で」と言ったきり、三週間も授業が自習なんです……！']},
 oni:{n:'桃太郎',model:'Karate',tint:{Suit:'#ffb0a0'},props:['band','flag'],t:['やあやあ！ 鬼を見なかったか！ この桃太郎、ずっと探し回っておる！','……え？ 石を背負って、朝日を見せに行った？ そ、それは、退治しにくいな……。']},
 joshi:{n:'社会科部の女の子',model:'Hiker',tint:{Suit:'#c9e0ff'},props:['map'],t:['あの！ この山に「伝説の社会の先生」がいるって聞いて、探しに来たんです！','地図を見ただけで、その土地の晩ごはんが分かるそうですよ。……会いたいなあ。']},
 karate:{n:'道場の弟子',model:'Gakusei',tint:{Suit:'#e8e8e8'},props:['band'],t:['押忍！ 師範を見ませんでしたか！ 素数を数えながら登る人です！','月謝の計算が合わないので、早く帰ってきてほしいんです！']},
 shinobi:{n:'里の図書係',model:'Hiker',tint:{Suit:'#9a9ad0'},props:['book'],t:['影丸という忍びを見ませんでしたか。貸した本の返却期限が、三か月すぎていて。','続きが気になって返せないそうです。……結末を言うぞ、と伝えてください。']},
 suiken:{n:'しょうが農家のおじさん',model:'Tenshu',tint:{Suit:'#b0d080'},props:['ginger'],t:['千鳥足の先生を見んかったか？ 理科の実験だと言って、しょうがを三百本持っていった。','代金は「世界一のしょうが湯」で払うそうじゃ。……現金がいい。']},
 shorin:{n:'お寺の和尚',model:'Tenshu',tint:{Suit:'#e0a050'},props:['beads'],t:['円空という弟子を見なかったかの。夜明け団とやらに入って、帰ってこんのじゃ。','石頭じゃが、根はまじめな子でな。頭を冷やしてやってくれんか。']},
 himitsu:{n:'仮面を追う歴史学者',model:'Hiker',tint:{Suit:'#d8c090'},props:['map','book'],t:['仮面の男を追っています。「チンギス」と名乗っているそうですね。','本物なら八百歳をこえています。……サインと、当時の話がほしい！']},
 kaii:{n:'ちょうちん職人',model:'Tenshu',tint:{Suit:'#c06060'},props:['lantern'],t:['うちのちょうちんが、夜中に歩いて出ていった。見かけなかったかい？','怖がらないでやってくれ。あれは、さびしがりなだけなんだ。']},
 gakusei:{n:'学生の妹',model:'Hiker',tint:{Suit:'#ffd0e0'},props:['lantern'],t:['兄を見ませんでしたか？ 運をよくすると言って、出ていったきりで。','出かけに、おみくじで「大凶」を引いていました。……心配です。']} };
const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.6,...o}), V=(x,y,z)=>new THREE.Vector3(x,y,z);
const mesh=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{ const o=new THREE.Mesh(g,m); o.position.set(x,y,z); o.rotation.set(rx,ry,rz); o.castShadow=true; return o };
const plate=(w,h,draw)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d')); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}) };
// 持ち物：[つける骨, 骨からのずれ, 作り方]。体が正面（+z）を向いた状態で置いてから、骨につける
const PROPS={
 crown:['Head',V(0,.172,.012),g=>{ const m=M('#f0c040',{metalness:.6,roughness:.3,emissive:'#4a3400'}); g.add(mesh(new THREE.CylinderGeometry(.095,.09,.05,20,1,true),M('#f0c040',{metalness:.6,roughness:.3,emissive:'#4a3400',side:THREE.DoubleSide}))); for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; g.add(mesh(new THREE.ConeGeometry(.02,.07,6),m,Math.sin(a)*.092,.055,Math.cos(a)*.092)) } }],
 cape:['Spine2',V(0,-.28,-.17),g=>{ g.add(mesh(new THREE.CylinderGeometry(.2,.34,.85,16,1,true,Math.PI*.6,Math.PI*.8),M('#b01830',{side:THREE.DoubleSide}),0,0,.14)) }],
 band:['Head',V(0,.12,.012),g=>{ g.add(mesh(new THREE.TorusGeometry(.098,.014,8,28),M('#f4f4f4'),0,0,0,Math.PI/2)); g.add(mesh(new THREE.SphereGeometry(.022,10,8),M('#e0303a'),0,0,.11)) }],
 flag:['Spine2',V(.02,.2,-.2),g=>{ g.add(mesh(new THREE.CylinderGeometry(.012,.012,1,8),M('#6a4a2a'),0,.15,0)); g.add(mesh(new THREE.PlaneGeometry(.24,.6),plate(96,240,c=>{ c.fillStyle='#fff8ee'; c.fillRect(0,0,96,240); c.fillStyle='#ff8fa0'; c.beginPath(); c.arc(48,38,24,0,7); c.fill(); c.fillStyle='#1a1a1a'; c.font='900 50px sans-serif'; c.textAlign='center'; [...'日本一'].forEach((t,i)=>c.fillText(t,48,112+i*52)) }),.135,.34,0)) }],
 book:['LeftHand',V(0,-.05,.06),g=>{ g.add(mesh(new THREE.BoxGeometry(.14,.19,.04),M('#2a5ab0'))); g.add(mesh(new THREE.BoxGeometry(.13,.18,.046),M('#f4eedc'),.008,0,0)) }],
 map:['RightHand',V(.02,-.03,.08),g=>{ g.add(mesh(new THREE.PlaneGeometry(.26,.19),plate(128,96,c=>{ c.fillStyle='#efe2bc'; c.fillRect(0,0,128,96); c.strokeStyle='#8a6a3a'; c.lineWidth=2; for(let i=0;i<5;i++){ c.beginPath(); c.ellipse(70,50,10+i*11,7+i*8,.5,0,7); c.stroke() } c.fillStyle='#c02030'; c.fillRect(66,44,9,9) }))) }],
 ginger:['RightHand',V(0,-.06,.05),g=>{ const m=M('#d8b068'); for(const [x,y,r] of[[0,0,.055],[.05,.03,.035],[-.045,-.02,.032],[.02,.06,.025]])g.add(mesh(new THREE.SphereGeometry(r,10,8),m,x,y,0)) }],
 beads:['RightHand',V(0,-.09,.02),g=>{ const m=M('#5a2a18'); for(let i=0;i<14;i++){ const a=i/14*Math.PI*2; g.add(mesh(new THREE.SphereGeometry(.018,8,6),m,Math.sin(a)*.065,Math.cos(a)*.085,0)) } }],
 lantern:['RightHand',V(.02,-.2,.06),g=>{ g.add(mesh(new THREE.CylinderGeometry(.08,.08,.18,14),new THREE.MeshBasicMaterial({color:'#ffc870'}))); for(const y of[.1,-.1])g.add(mesh(new THREE.CylinderGeometry(.055,.055,.025,14),M('#22160e'),0,y,0)) }] };
// もとの服の色を一度ぬいてから染める（赤い服を青にもできる）
const dye=(src,hex)=>{ const m=src.clone(), c=new THREE.Color(hex); m.color.set('#ffffff'); m.onBeforeCompile=sh=>{ sh.uniforms.dye={value:c}; sh.fragmentShader='uniform vec3 dye;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=dye*clamp(.18+dot(diffuseColor.rgb,vec3(.3,.6,.1))*3.2,0.,1.);') }; m.customProgramCacheKey=()=>'sub-dye'; return m };
export async function makeSub(id){ const d=SUBS[id]; if(!d)return null; const a=await make(d.model);
  a.o.traverse(m=>{ if(!m.isMesh||Array.isArray(m.material))return; if(d.hide?.some(k=>m.material.name.endsWith(k)))m.visible=false; for(const k in d.tint)if(m.material.name.endsWith(k))m.material=dye(m.material,d.tint[k]) });
  a.play(a.has('idle')?'idle':'f_idle'); a.tick(.05); a.o.updateMatrixWorld(true);
  for(const k of d.props){ const [bone,off,build]=PROPS[k], B=a.bone(bone); if(!B)continue; const g=new THREE.Group(); build(g); g.position.copy(B.getWorldPosition(V())).add(off); a.o.add(g); a.o.updateMatrixWorld(true); B.attach(g) }
  return {a,name:d.n,lines:d.t} }
