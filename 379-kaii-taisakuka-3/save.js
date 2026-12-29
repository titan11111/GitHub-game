// 怪異対策課 共通のセーブ部品（375・376・379 で同じファイル。直すときは3つとも同じ中身にする）
// 保存先はこのブラウザの中だけ。キーは tg.<番号>.save（途中の記録）と tg.<番号>.clear（クリア済み）
export const EPS=[['375','第一話','../375-kaii-taisakuka/','終わらない会議'],['376','第二話','../376-kaii-taisakuka-2/','それ、私がやります'],['379','第三話','../379-kaii-taisakuka-3/','消えたハンコ']];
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
// 題名画面 → 話を選ぶ画面（3話）→ 始める
const CSS=`#eps{display:none}
#sel{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;justify-content:safe center;align-items:center;gap:12px;overflow:auto;padding:max(12px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));background:#0b0c10f2;color:var(--ink)}
#sel.hide{display:none}
#sel h2{margin:0;font-size:20px;font-weight:900}
#sel .list{display:flex;gap:10px;width:min(100%,780px)}
#sel .card{flex:1;display:flex;flex-direction:column;gap:8px;padding:12px;background:#171a21;border-bottom:3px solid #5a5f69}
#sel .card.now{border-color:var(--red)}
#sel .card b{font-size:13px;font-weight:900;opacity:.8}
#sel .card strong{font-size:17px;font-weight:900;line-height:1.35;flex:1}
#sel .card small{font-size:12px;min-height:1.4em}
#sel button,#sel a{display:block;width:100%;min-height:44px;padding:10px 8px;border:0;font:900 15px/1.6 inherit;font-family:inherit;text-align:center;text-decoration:none;cursor:pointer;color:#14100a;background:var(--lamp)}
#sel .sub,#sel .back{color:var(--ink);background:transparent;border:1px solid #5a5f69}
#sel .back{width:auto;min-width:160px}
#sel :focus-visible{outline:3px solid var(--ink);outline-offset:2px}
@media(orientation:portrait){#sel .list{flex-direction:column;max-width:420px}#sel .card strong{flex:none}}`;
const el=(tag,cls,text)=>{ const e=document.createElement(tag); if(cls)e.className=cls; if(text)e.textContent=text; return e };
export function title(ep,label,d,go){ const S=$('#start'); $('#fresh').classList.add('hide'); let done=0;
  if(!$('#selcss')){ const c=el('style','',CSS); c.id='selcss'; document.head.append(c) }
  const sel=el('div','hide'); sel.id='sel'; sel.setAttribute('role','dialog'); sel.setAttribute('aria-label','話を選ぶ'); document.body.append(sel);
  const run=x=>{ if(done)return; done=1; S.onclick=null; sel.remove(); go(x) };
  const open=()=>{ const list=el('div','list'); for(const [n,no,u,name] of EPS){ const c=el('div',n===ep?'card now':'card'), st=state(n); c.dataset.ep=n; c.append(el('b','',no),el('strong','',name),el('small','',st==='途中'?'途中の記録あり':st?'クリア済み':''));
      const main=st==='途中'?'つづきから':'始める';
      if(n!==ep){ const a=el('a','',main); a.href=u+'?go=1'; c.append(a) }
      else { const b=el('button','',main); b.onclick=()=>run(d); c.append(b);
        if(d){ const f=el('button','sub','はじめから'); f.onclick=()=>{ if(!f.dataset.ask){ f.dataset.ask=1; f.textContent='記録を消して始める'; setTimeout(()=>{ delete f.dataset.ask; f.textContent='はじめから' },4000); return } del(`tg.${ep}.save`); run(null) }; c.append(f) } }
      list.append(c) }
    const back=el('button','back','題名に戻る'); back.onclick=()=>sel.classList.add('hide'); sel.replaceChildren(el('h2','','どの話を調べる？'),list,back); sel.classList.remove('hide') };
  // 話を選ぶ画面から来たときは、もう一度選ばせず、この話をそのまま始められる
  const picked=new URLSearchParams(location.search).has('go'), [,no,,name]=EPS.find(e=>e[0]===ep);
  S.disabled=false; S.querySelector('span').textContent=picked?(d?`つづきから　${d.label}`:`${no}を始める`):label; S.onclick=picked?()=>run(d):open;
  const F=$('#fresh'); F.textContent='話を選ぶ'; F.classList.toggle('hide',!picked); F.onclick=open }
