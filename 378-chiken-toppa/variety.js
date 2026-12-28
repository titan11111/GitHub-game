// 戦うたびに、構え・利き足・技の形・勝ちポーズが変わる。技の強さと当たるタイミングは変えない（見た目だけ）
// D＝[外,上,前] の向き。先の手（左）と、後ろの手（右）の上腕と前腕
export const STANCE=[
 {n:'基本の構え'},
 {n:'虎の構え',L:[[.25,-.5,.7],[-.05,.32,.95]],R:[[.35,-.6,.5],[-.1,.5,.8]],lean:.16,sp:.9},
 {n:'鶴の構え',L:[[.92,.12,.3],[.15,.95,.25]],R:[[.92,.18,.05],[.2,.95,.1]],lean:-.06,sp:.75},
 {n:'龍の構え',L:[[.2,-.62,.72],[-.12,-.02,1]],R:[[.75,.25,-.25],[-.35,.8,.5]],lean:.05,sp:.85},
 {n:'鉄壁の構え',L:[[.12,-.66,.7],[-.18,.95,.1]],R:[[.12,-.66,.7],[-.18,.95,.1]],lean:.2,sp:1.25},
 {n:'流水の構え',L:[[.4,-.28,.85],[-.35,.2,.92]],R:[[.35,-.88,.05],[-.6,.12,.75]],lean:0,sp:.65},
 {n:'疾風の構え',L:[[.25,-.95,.12],[-.1,-.45,.88]],R:[[.15,-.75,.6],[-.25,.92,.25]],lean:.1,sp:1.6}];
// 同じ役目の技に使える、ちがう動き。pk＝当たる瞬間のコマ、tw＝体を回す角度（当たる時, 終わり）
const S={c:'sidekick',pk:15,tw:[-68,0]}, W={c:'spin',pk:15,tw:[140,360]};
const B={c:'backkick',pk:15,tw:[180,360],q:.62,fx:1};
const ALT={ jab:[{c:'triple',pk:7}], heavy:[{c:'upper',pk:12},{c:'triple',pk:13}], elbow:[{c:'upper',pk:12},{c:'knee',pk:14},{c:'heavy',pk:13}], upper:[{c:'elbow',pk:17}], kick:[S,{c:'knee',pk:14}], high:[W,B,{c:'axe',pk:14}], axe:[B,W,{c:'airkick',pk:23},{c:'highkick',pk:15}], knee:[{c:'kick',pk:11}] };
const HAND=new Set(['jab','heavy','elbow','upper']), WINS=['win','taunt','special','crane'], last={}, WN={Knight:'騎士の剣',Shinobi:'正宗の構え',Oni:'金棒の構え',Sennin:'杖の構え',Suiken:'酔いどれの構え',Joshi:'カバンの構え',Himitsu:'槍の構え'};
const roll=(key,n,not)=>{ let i,k=0; do i=Math.random()*n|0; while((i===last[key]||i===not)&&++k<20); last[key]=i; return i };
export function vary(a,who,not){ const free=!a.wp, si=roll(who+'s',STANCE.length,not), o={si,name:a.wp?WN[a.name]:STANCE[si].n,map:{}}; a.flip=free&&(last[who+'f']=!last[who+'f']); a.stance=free?STANCE[si]:{...STANCE[si],L:null,R:null}; a.sw=0;
  for(const k in ALT){ if(!free&&HAND.has(k))continue; const L=[null,...ALT[k].filter(x=>a.has(x.c)&&(!a.kin||a.kin[x.c]))]; o.map[k]=L[roll(who+k,L.length)] } const w=WINS.filter(n=>a.has(n)); o.win=w[roll(who+'w',w.length)]; if(a.has('backkick')&&!Object.values(o.map).includes(B)&&Math.random()<.5)o.map[Math.random()<.5?'high':'axe']=B; const H=['crane','bow','taunt'].filter(n=>a.has(n)); o.hi=H[roll(who+'h',H.length)]; return o }
export const plain=a=>{ a.flip=false; a.stance=null; a.sw=0; a.tw=null; a.m.rotation.y=0 };
