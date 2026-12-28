// 敵の性格。1人ずつ、得意な間合い・守り方・すきができる瞬間がちがう。攻略法を変えないと勝ちにくい
// ai＝動き（true を返すと、共通の動きをしない）　def＝打たれた時の受け方 {block 防ぐ, miss よける, armor ひるまない, mul 倍率}
// b.m＝いまの特別な動き、b.t＝その動きの何コマ目か
import * as THREE from 'three'; import {PAL} from './vfx.js'; import {sfx} from './audio.js';
const R=Math.random, BL=['#ffffff','#bfe6ff','#4aa0ff','#0a2a6a'], RE=['#ffffff','#ffc06a','#ff3a1c','#5a0a00'], ME=['#ffffff','#d8ffc4','#5fd06a','#0c4a1a'];
const go=(F,q,m,clip,o={})=>{ const b=q.b; b.m=m; b.t=0; q.guard=false; q.gt=0; q.mv=null; q.dir=F.A.x>q.x?1:-1; F.set(q,'act',clip,o) };
const fin=(F,q)=>{ clean(F,q); F.idle(q) }, word=(F,q,s,pal=PAL.boss,k=.8,l=.5)=>F.vfx.word(s,q.pos(2.15),pal,k,l), aura=(F,q,pal,k=.6)=>{ if(q.b.t%4===0)F.vfx.aura(q.pos(.3+R()*1.3,(R()-.5)*.7),pal,k) };
export function clean(F,q){ const b=q.b; if(!b)return; b.m=null; b.t=0; if(q.a.wp)q.a.wp.drink=0; if(b.tg){ b.tg.removeFromParent(); b.tg=null } if(!q.a.o.visible&&q.st!=='cast'){ q.a.show(true) } }
// すき：つかれた・ふらついた姿で止まる。ここが攻めどき
const open=(F,q,n,w='')=>{ go(F,q,'open','tired',{loop:true,speed:1.2}); q.b.n=n; if(w)word(F,q,w,ME,.62,.8); F.note('チャンス！',F.A) };
const OPEN={mul:1.5}, near=(q,p)=>Math.abs(q.x-p.x);
const lim=(F,x)=>Math.max(F.cx-3.7,Math.min(F.cx+3.7,x));
const PUN=(b,k='heavy')=>{ b.pun=k };
// ---- ひとりずつ
export const BRAIN={
 // とびこんで打ち、すぐ逃げる
 Joshi:{f:'はやい！ とびこんで打って、すぐ逃げる',w:'追いかけず、とびこんでくる所を打ち落とそう！',
  ai(F,q,p,d,b){ if(!q.free)return b.m!==null; b.cd=(b.cd??50)-1; if(b.aft){ b.aft=0; go(F,q,'out','backdash',{speed:.9}); sfx('whoosh'); return true } if(d<1.45&&b.cd<40&&R()<.05&&F.room(q)>1){ go(F,q,'out','backdash',{speed:.9}); return true } if(b.cd<=0&&d<3.6){ go(F,q,'in',q.a.has('dash')?'dash':'fwd',{speed:1.3}); word(F,q,'！',BL,.8,.35); return true } if(d<1.9&&F.room(q)>1)F.walk(q,-q.dir); else if(d>2.7)F.walk(q,q.dir); else if(q.st!=='idle')F.idle(q); return !(d<1.3&&F.room(q)<=1) },
  tick(F,q,p,d,b){ if(b.m==='in'){ q.vx=b.t<14?0:q.dir*.085; if(b.t>14&&d<1.12){ b.m=null; b.aft=1; b.cd=60+R()*60; F.attack(q,R()<.6?'kick':'heavy',1.05) } else if(b.t>64)fin(F,q),b.cd=40 } else if(b.m==='out'){ q.vx=-q.dir*.075; if(b.t>17)fin(F,q) } },
  def(F,q,by,h,b){ if(b.m==='in'&&by.st==='atk')return {mul:1.7,down:1,note:'打ち落とした！'} } },
 // 構えている間は、打つと返される
 Karate:{f:'青い構えの間に打つと、返り討ちにあう',w:'構えがとけて、息をついた時が攻めどき！ 投げなら構えもくずせる',
  ai(F,q,p,d,b){ if(!q.free)return false; b.cd=(b.cd??45)-1; if(b.cd<=0&&d<2.2){ b.cd=170+R()*90; go(F,q,'stance','guard',{loop:true}); word(F,q,'構え',BL,.62,.7); sfx('charge',.5); return true } },
  tick(F,q,p,d,b){ if(b.m==='stance'){ aura(F,q,BL); q.vx=d>1.3?q.dir*.008:0; if(b.t>88)open(F,q,62,'ふぅ…') } },
  def(F,q,by,h,b){ if(b.m==='stance'&&by.st==='atk'&&!h.br){ b.m=null; PUN(b); return {block:1,note:'返し！',fail:1} } if(b.m==='stance'&&h.br)return {mul:1.4} } },
 // けむりで消えて、うしろから
 Shinobi:{f:'けむりとともに消えて、うしろから斬る',w:'消えたら、すぐガード！ 斬ったあとは、すきだらけ',
  ai(F,q,p,d,b){ if(!q.free)return false; b.cd=(b.cd??50)-1; if(b.aft){ b.aft=0; open(F,q,54); return true } if(b.cd<=0&&d<3.4&&p.st!=='down'&&p.st!=='getup'){ b.cd=190+R()*110; go(F,q,'van','crouch'); q.inv=70; F.vfx.dust(q.pos(.7),16); sfx('el_wind',.8); return true } },
  tick(F,q,p,d,b){ if(b.m!=='van')return; if(b.t===10){ F.vfx.dust(q.pos(.9),18); q.a.show(false) } if(b.t===40){ const s=p.dir>0?-1:1; let x=p.x+s*1.02; if(Math.abs(x-F.cx)>3.7)x=p.x-s*1.02; q.x=lim(F,x); q.dir=p.x>q.x?1:-1; q.a.yaw=q.dir>0?Math.PI:0; } if(b.t>40&&b.t%3===0)F.vfx.dust(q.pos(.5),4); if(b.t===50){ q.a.show(true); q.inv=0; b.m=null; b.aft=1; F.attack(q,R()<.6?'heavy':'high',.8); sfx('steel',.7) } } },
 // 正面は鉄。足もとと投げに弱い
 Knight:{f:'正面のよろいは鉄。パンチもキックもはじかれる',w:'投げ・足ばらい（↓＋キック）・とびげり・必殺技なら効く！',
  ai(F,q,p,d,b){ if(!q.free)return false; b.cd=(b.cd??50)-1; if(b.cd<=0&&d>1.5&&d<2.9){ b.cd=150+R()*80; go(F,q,'aim','guard',{loop:true}); word(F,q,'！',RE,.8,.4); return true } },
  tick(F,q,p,d,b){ if(b.m==='aim'){ aura(F,q,RE,.5); if(b.t>30){ b.m=null; F.attack(q,'heavy',.95); q.vx=q.dir*.11 } } },
  def(F,q,by,h,b){ const m=by.mv; if(by.st!=='atk'&&by.st!=='air'||h.br)return h.br?{mul:1.35}:null; if(m?.cr||m?.air||by.st==='air')return {mul:1.3}; if(q.st==='atk'&&q.f*(q.spd??1)>q.mv.off)return {mul:1.2}; if(['stun','gstun2','open'].includes(q.st)||b.m==='open')return null; return {block:1,chip:.12,snd:'steel',note:'カキン！',fail:1} } },
 // ひるまない。特大の一撃のあとが、すき
 Oni:{f:'何を当てても、ひるまない。赤く光ると、特大の一撃！',w:'赤く光ったら、ジャンプか後ろへ！ 空ぶりしたら打ちこもう',
  ai(F,q,p,d,b){ if(!q.free)return false; b.cd=(b.cd??60)-1; if(b.cd<=0&&d<2.6){ b.cd=130+R()*80; go(F,q,'slam','taunt',{speed:.9}); word(F,q,'！！',RE,1.1,.7); sfx('charge'); return true } },
  tick(F,q,p,d,b){ if(b.m!=='slam')return; aura(F,q,RE,1); if(b.t===40)q.a.play('axe',{loop:false,force:true,fade:.08,speed:1.05}); if(b.t===58){ F.shake=.24; sfx('boom'); F.vfx.boom.fire(...q.pos(.2,.8).toArray(),{size:1.5,pal:RE}); F.vfx.dust(q.pos(.05,.9),20); if(d<2.35&&p.y<.22&&p.inv<=0){ q.ln='大地わり'; F.hurt(p,q,{d:125,st:30,up:.085,down:1,br:1,hs:12,z:1,pal:RE,el:1.8}); fin(F,q) } else open(F,q,100,'ぬ、ぬけねえ！') } },
  def(F,q,by,h,b){ if(by.st==='atk'&&b.m!=='open'&&q.st!=='stun')return {armor:1,mul:1,note:F.t%5===0?'ひるまない！':''} } },
 // ふらふらよける。飲むと元気になる
 Suiken:{f:'ふらふら動いて、パンチもキックもよけてしまう',w:'足もと（↓＋キック）と投げは、よけられない！ 飲みはじめたら止めよう',
  ai(F,q,p,d,b){ if(!q.free)return false; b.cd=(b.cd??110)-1; if(b.cd<=0){ if(d<1.5&&F.room(q)>.6){ F.walk(q,-q.dir); return true } b.cd=300+R()*120; go(F,q,'drink','f_idle',{loop:true,speed:1}); word(F,q,'ごく…ごく…',ME,.6,1); return true } if(F.think<=0&&R()<.3)F.think=8+R()*30 },
  tick(F,q,p,d,b){ if(q.a.wp)q.a.wp.drink=b.m==='drink'?Math.max(1,b.t):0; if(b.m==='drink'){ aura(F,q,ME,.8); if(b.t>96){ q.hp=Math.min(q.max,q.hp+q.max*.07); F.note('元気になった！',q); sfx('unlock'); b.up=F.t+360; fin(F,q) } } },
  def(F,q,by,h,b){ if(b.m==='drink')return {mul:1.6,down:1,note:'飲むのを止めた！'}; if(by.st==='atk'&&!by.mv?.cr&&q.free&&R()<.62)return {miss:1,note:'ふらり',fail:1}; if(by.mv?.cr&&by.st==='atk'||h.br)return {mul:1.25} } },
 // 遠くから撃つ。ときどき寝る
 Sennin:{f:'遠くから霧の玉を撃ち、近づくと雲で逃げる',w:'玉はジャンプかガードでこえて近づこう。寝てしまったら大チャンス！',
  ai(F,q,p,d,b){ if(!q.free)return false; b.cd=(b.cd??50)-1; b.esc=(b.esc??120)-1; b.zz=(b.zz??260)-1; if(b.zz<=0&&p.st!=='down'){ b.zz=420+R()*200; open(F,q,120,'すう……'); return true } if(d<1.35&&b.esc<=0){ b.esc=390; go(F,q,'cloud','jump',{speed:1.2}); q.inv=50; F.vfx.dust(q.pos(.3),20); sfx('el_wind',.8); return true } if(b.cd<=0&&d>1.5){ b.cd=135+R()*60; F.special(q,'kiri'); return true } if(d<2.3&&F.room(q)>.7){ F.walk(q,-q.dir); return true } if(d>=1.5){ if(q.st!=='idle')F.idle(q); return true } },
  tick(F,q,p,d,b){ if(b.m!=='cloud')return; if(b.t===12)q.a.show(false); if(b.t%3===0)F.vfx.dust(q.pos(.6),4); if(b.t===30){ const l=p.x-(F.cx-3.7),r=F.cx+3.7-p.x; q.x=l>r?F.cx-3.5:F.cx+3.5; q.dir=p.x>q.x?1:-1; q.a.yaw=q.dir>0?Math.PI:0 } if(b.t===40){ q.a.show(true); q.inv=0; F.vfx.dust(q.pos(.4),14); fin(F,q); b.cd=34 } } },
 // まねっこ
 Gakusei:{f:'あなたの技を、そのまま、まねしてくる',w:'同じ技を続けると防がれる。ちがう技をまぜよう！',
  ai(F,q,p,d,b){ if(!q.free)return false; b.cd=(b.cd??60)-1; const k=F.seen.at(-1); if(b.cd<=0&&d<1.35&&k){ b.cd=70+R()*50; F.note('まねっこ！',q); F.attack(q,k,1); return true } },
  def(F,q,by,h,b){ if(by.st!=='atk')return; const s=b.h??=[]; const same=s.length>1&&s.slice(-2).every(k=>k===by.k); s.push(by.k); if(s.length>6)s.shift(); if(same&&q.st!=='stun'){ PUN(b,by.k); return {block:1,note:'それ、おぼえた！',fail:1} } if(s.length>2&&!s.slice(-3,-1).includes(by.k))return {mul:1.2} } },
 // 石頭。パンチは手がいたい
 Shorin:{f:'石頭！ 上へのパンチは、こっちの手がしびれる',w:'キックか、下の攻撃（↓＋パンチ・キック）で。3連打はガードしてから反撃！',
  ai(F,q,p,d,b){ if(b.q?.length&&(q.free||q.st==='atk'&&q.f*(q.spd??1)>q.mv.off+2)){ if(d<1.9){ const k=b.q.shift(); q.vx=q.dir*.05; F.attack(q,k,1.12); if(!b.q.length)b.aft=1; return true } b.q=null } if(!q.free)return false; if(b.aft){ b.aft=0; open(F,q,40); return true } b.cd=(b.cd??80)-1; if(b.cd<=0&&d<1.35){ b.cd=150+R()*80; b.q=['elbow','kick','heavy']; word(F,q,'！',RE,.8,.35); return true } },
  def(F,q,by,h,b){ if(by.st==='atk'&&['jab','heavy','elbow','upper'].includes(by.k)&&b.m!=='open'&&q.st!=='stun')return {block:1,chip:.05,recoil:26,snd:'steel',note:'石頭！',fail:1}; if(by.st==='atk')return {mul:1.12} } },
 // よく使うボタンを封じる
 Himitsu:{f:'よく使うボタンを、「機密」として封じてくる',w:'封じる構えに入ったら、攻撃か投げで止めよう！',
  ai(F,q,p,d,b){ if(!q.free)return false; b.cd=(b.cd??100)-1; if(b.cd<=0&&!F.seal&&p.st!=='down'){ b.cd=330+R()*120; go(F,q,'seal','taunt',{speed:.8}); word(F,q,'機密指定…',PAL.boss,.6,.9); sfx('charge',.7); return true } },
  tick(F,q,p,d,b){ if(b.m==='seal'){ aura(F,q,PAL.boss,.9); if(b.t>62){ const c=F.btn,k=(c.k??0)>(c.p??0)?'k':'p'; F.btn={}; F.seal={k,t:330}; F.ui.seal?.(k); F.note(`${k==='k'?'キック':'パンチ'}を封じられた！`,p); sfx('gong'); fin(F,q) } } },
  def(F,q,by,h,b){ if(b.m==='seal')return {mul:1.5,down:1,note:'封印を止めた！'} } },
 // 長い舌。しゃがむと、からぶる
 Kaii:{f:'長〜い舌でつかんでくる。ガードしてもむだ！',w:'舌が光ったら、しゃがもう（↓）！ のびた舌が戻るまでがチャンス',
  ai(F,q,p,d,b){ if(!q.free)return false; b.cd=(b.cd??55)-1; if(b.cd<=0&&d<3.3&&p.st!=='down'&&p.st!=='getup'){ b.cd=170+R()*100; go(F,q,'lick','taunt',{speed:.8}); word(F,q,'べぇ〜〜',RE,.7,.8); sfx('charge',.6); return true } },
  tick(F,q,p,d,b){ if(b.m!=='lick')return; aura(F,q,RE,.8); const T0=46; if(b.t<T0)return; if(!b.tg){ b.tg=new THREE.Mesh(new THREE.CylinderGeometry(.06,.085,1,12).rotateX(Math.PI/2),new THREE.MeshLambertMaterial({color:'#ff2f58',emissive:'#a00830',emissiveIntensity:.6})); b.tg.castShadow=true; b.tg.frustumCulled=false; F.scene.add(b.tg); b.L=0; b.hit=0; sfx('whoosh'); q.a.play('heavy',{loop:false,force:true,fade:.08,speed:.7}) } const n=b.t-T0, duck=p.st==='crouch'||p.mv?.cr||p.y>1; if(!b.hit)b.L=Math.min(3.1,n*.24); if(!b.hit&&b.L>=d-.3&&n<15){ if(!duck&&p.inv<=0&&p.st!=='down'){ b.hit=1; q.ln='長い舌'; F.set(p,'held','hit',{speed:.6}); p.guard=false; p.vx=0; q.st='throw'; q.st='act'; F.note('つかまった！',p); sfx('heavy') } } if(b.hit){ p.st='held'; p.f=0; const s=q.x+q.dir*.85; p.x+=(s-p.x)*.16; b.L=Math.max(.5,Math.abs(p.x-q.x)-.2); if(n>30){ p.st='idle'; F.hurt(p,q,{d:135,st:28,up:.08,down:1,br:1,hs:10,z:1.2,pal:RE,el:1.2}); fin(F,q); return } } b.tg.scale.set(1,1,Math.max(.1,b.L)); b.tg.position.copy(q.pos(1.52-.05*b.L,.22+b.L/2)); if(!b.hit&&n>34){ b.tg.removeFromParent(); b.tg=null; open(F,q,72,'もどらないぃ〜') } } },
};
// 団長：体力がへるたびに、これまでの敵の戦い方を使う
const PH=[['Shorin','石頭'],['Knight','鉄の守り'],['Oni','鬼の力'],['Shinobi','影の術']];
BRAIN.Maniac={f:'これまでの敵の戦い方を、次々に使ってくる',w:'「石頭→鉄の守り→鬼の力→影の術」と変わる。今までの攻略を思い出そう！',
 ph(F,q,b){ const n=Math.min(3,Math.floor((1-q.hp/q.max)*4)); if(b.p!==n&&q.free){ clean(F,q); const k={p:n}; q.b=b=k; word(F,q,PH[n][1]+'！',PAL.boss,.8,1.2); F.note(PH[n][1]+'！',q); sfx('gong'); F.vfx.boom.fire(...q.pos(1).toArray(),{size:1,pal:PAL.boss}); q.inv=30 } return BRAIN[PH[q.b.p??0][0]] },
 ai(F,q,p,d,b){ const B=this.ph(F,q,b); return B.ai?.(F,q,p,d,q.b) }, tick(F,q,p,d,b){ BRAIN[PH[b.p??0][0]].tick?.(F,q,p,d,b) }, def(F,q,by,h,b){ return BRAIN[PH[b.p??0][0]].def?.(F,q,by,h,b) } };
// 毎コマ：特別な動きを進める。打たれて止まったら片づける
export function run(F,q,p,d){ const B=F.brain,b=q.b; if(b.m&&q.st!=='act')clean(F,q); if(['stun','down','held'].includes(q.st)){ b.aft=0; b.q=null } if(q.st==='getup')b.wk=1; else if(b.wk&&q.free){ b.wk=0; b.cd=Math.min(b.cd??0,4) } /* 起き上がりには、必ず得意の動きを出す */ if(b.m){ b.t++; if(b.m==='open'){ if(b.t>b.n)fin(F,q) } else B.tick?.(F,q,p,d,b); return true }
 if(b.pun&&q.free){ const k=b.pun; b.pun=0; if(d<1.9){ q.dir=p.x>q.x?1:-1; F.attack(q,k,1.15); return true } } return B.ai?.(F,q,p,d,b) }
// 連打：同じボタンだけを続けると読まれる
export function guardOf(F,q,by,h){ const z=judge(F,q,by,h); if(z?.block&&(F.def.k??9)<2&&q.b.pun&&F.brain!==BRAIN.Karate){ if(R()<.6)q.b.pun=0; return {...z,chip:Math.max(.25,z.chip??0)} } return z } // はじめの2人は、反撃をひかえめに
function judge(F,q,by,h){ const b=q.b,B=F.brain, n=F.def.k??9; if(b.m==='open'){ by.pl=0; return OPEN } let z=B.def?.(F,q,by,h,b); if(z&&h.br&&(z.block||z.miss||z.armor))z=null; if(z?.block||z?.miss)return z; if(by.st==='atk'&&!h.br&&(by.same>(n<2?7:n<5?5:4)||by.pl>(n<2?16:n<5?10:8))&&!b.m){ if(!(F.rdT>F.t)){ F.rdT=F.t+240; F.note('連打は読まれている！',q); if(!F.tp1){ F.tp1=1; F.ui.tip?.('投げ・下の攻撃・必殺技・ガードをまぜると、読まれない') } } PUN(b,'heavy'); return {block:1,fail:1,brk:1} } return z }
