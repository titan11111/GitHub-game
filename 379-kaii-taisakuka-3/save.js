// 怪異対策課 共通のセーブ部品（375・376・379 で同じファイル。直すときは3つとも同じ中身にする）
// 保存先はこのブラウザの中だけ。キーは tg.<番号>.save（途中の記録）と tg.<番号>.clear（クリア済み）
export const EPS=[['375','第一話','../375-kaii-taisakuka/'],['376','第二話','../376-kaii-taisakuka-2/'],['379','第三話','../379-kaii-taisakuka-3/']];
const mem={}, $=s=>document.querySelector(s);
const get=k=>{ try{ return localStorage.getItem(k)??mem[k]??null }catch{ return mem[k]??null } };
const set=(k,v)=>{ mem[k]=v; try{ localStorage.setItem(k,v); return true }catch{ return false } };
const del=k=>{ delete mem[k]; try{ localStorage.removeItem(k) }catch{} };
let tm; export function toast(t){ const e=$('#toast'); if(!e)return; e.textContent=t; e.classList.add('on'); clearTimeout(tm); tm=setTimeout(()=>e.classList.remove('on'),1600) }
export function saver(ep,ver=1){ const K=`tg.${ep}.save`; return {
  load(){ try{ const d=JSON.parse(get(K)); return d&&d.ver===ver?d:null }catch{ return null } },
  // say=1 のときだけ画面で知らせる
  put(d,say){ const ok=set(K,JSON.stringify({...d,ver})); if(say)toast(ok?'セーブしました':'このブラウザでは保存できません'); return ok },
  wipe(){ del(K) }, clear(){ set(`tg.${ep}.clear`,'1'); del(K) } } }
const state=ep=>get(`tg.${ep}.save`)?'途中':get(`tg.${ep}.clear`)==='1'?'クリア':'';
// 題名画面：つづきから／はじめから と、話の選択
export function title(ep,label,d,go){ const S=$('#start'),F=$('#fresh'),N=$('#eps'); S.querySelector('span').textContent=d?`つづきから　${d.label}`:label; S.disabled=false; let done=0; const run=x=>{ if(done)return; done=1; S.onclick=F.onclick=null; go(x) };
  S.onclick=()=>run(d); F.classList.toggle('hide',!d); F.textContent='はじめから'; F.onclick=()=>{ if(!F.dataset.ask){ F.dataset.ask=1; F.textContent='記録を消して始める'; setTimeout(()=>{ delete F.dataset.ask; F.textContent='はじめから' },4000); return } del(`tg.${ep}.save`); run(null) };
  N.replaceChildren(...EPS.map(([n,t,u])=>{ const a=document.createElement(n===ep?'span':'a'); a.textContent=t; if(n!==ep)a.href=u; else a.setAttribute('aria-current','page'); const s=state(n); if(s){ const m=document.createElement('small'); m.textContent=s; a.append(m) } return a })) }
