// 保存は2つに分ける：learn＝学習の記録（消えない）／adv＝今回の登山（負けると消える）
import D from './questions.js'; import PD from './pen_data.js';
Object.assign(D.courses,PD.courses); Object.assign(D.units,PD.units);
const NS=/github\.io$/.test(location.hostname)?'tg.378.':'tg.133.'; const K1=NS+'learn',K2=NS+'adv',mem={};
const get=k=>{ try{ return JSON.parse(localStorage.getItem(k)??mem[k]??'null') }catch{ return JSON.parse(mem[k]??'null') } }, put=(k,v)=>{ const s=JSON.stringify(v); mem[k]=s; try{ localStorage.setItem(k,s) }catch{} }, del=k=>{ delete mem[k]; try{ localStorage.removeItem(k) }catch{} };
export const Q=Object.fromEntries(D.q.map(q=>[q[0],{id:q[0],course:q[1],unit:q[2],text:q[3],choices:q[4],why:q[5]}]).concat(PD.q.map(q=>[q[0],{id:q[0],course:q[1],unit:q[2],text:q[3],choices:q[4],why:q[5],pen:q[1]==='kakikan'?'k':'e'}]))), ALL=Object.values(Q);
export const COURSE=D.courses, UNIT=D.units, MOVES=D.moves;
export const learn=Object.assign({v:1,q:{},wins:{},clears:0,date:''},get(K1)||{});
export const saveLearn=()=>put(K1,learn);
// 問題を2倍にした時の引きつぎ：前の問題を全部正解ずみだった教科は、達成のままにする
if(!learn.un){ learn.un={}; const no=id=>+id.slice(-2); if(Object.keys(learn.q).length&&!Object.keys(learn.q).some(id=>Q[id]&&!Q[id].pen&&no(id)>8))for(const c in D.courses){ const L=ALL.filter(q=>q.course===c&&!q.pen&&no(q.id)<=8); if(L.length&&L.every(q=>learn.q[q.id]?.[0]))learn.un[c]=1 } }
// q[id]=[1回でも正解, 1回でも誤答, 回答回数]
export function answer(id,ok){ const r=learn.q[id]??=[0,0,0]; r[ok?0:1]=1; r[2]++; saveLearn() }
export const everWrong=()=>ALL.filter(q=>learn.q[q.id]?.[1]).map(q=>q.id);
export function stats(course){ const L=ALL.filter(q=>!course||q.course===course), tried=L.filter(q=>learn.q[q.id]), ok=tried.filter(q=>learn.q[q.id][0]); return {all:L.length,tried:tried.length,ok:ok.length,rate:tried.length?Math.round(ok.length/tried.length*100):null} }
export const courseDone=c=>{ const s=stats(c); return !!learn.un?.[c]||s.all>0&&s.ok===s.all };          // 0問の教科は決して達成にしない
export const unlocked=e=>!!learn.open?.[e.id]||!!learn.wins[e.id]&&!!e.course&&courseDone(e.course);
// 登山の記録。小屋に泊まった時だけ書く。体力ゼロで消す（古い小屋から復活できない）
export const loadAdv=()=>get(K2); export const saveAdv=a=>put(K2,a); export const clearAdv=()=>del(K2);
// 出題：未挑戦 → まだ正解していない → 正解ずみ の順。同じ登山では重ねない
export function pick(f,used=new Set()){ const rank=q=>{ const r=learn.q[q.id]; return !r?0:!r[0]?1:2 }; let L=ALL.filter(q=>f(q)&&!used.has(q.id)); if(!L.length)L=ALL.filter(f); const m=Math.min(...L.map(rank)); L=L.filter(q=>rank(q)===m); const q=L[Math.random()*L.length|0]; used.add(q.id); return q }
export function shuffled(q){ const a=[0,1,2,3]; for(let i=3;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]] } return a.map(i=>({t:q.choices[i],ok:i===0})) }
export function shareText(){ const L=['📚『知拳突破』これまでの学習記録'], f=(n,s)=>`${n}：${s.ok}問正解／${s.tried}問に挑戦　${s.rate}％`, t=stats(); if(!t.tried)return '📚『知拳突破』これから登り始めます！'; L.push(f('全体',t)); for(const c in COURSE){ const s=stats(c); if(s.tried)L.push(f(COURSE[c].label,s)) } return L.join('\n') }
export function wipe(){ del(K1); del(K2); location.reload() }
