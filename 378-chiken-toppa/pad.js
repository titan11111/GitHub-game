// Switch系コントローラー（HORIPADなど）。ボタンをキー入力に置き換えるので、戦い・メニュー・会話送りが同じ操作で動く
const STD={0:['KeyX'],1:['KeyC','Enter'],2:['KeyZ'],3:['KeyV'],4:['KeyA'],5:['KeyD'],6:['KeyS'],7:['KeyF'],8:['KeyG'],9:['KeyP'],12:['ArrowUp'],13:['ArrowDown'],14:['ArrowLeft'],15:['ArrowRight']};
// ブラウザが「標準配置」と認識しないときの、Switch系の並び（0=Y 1=B 2=A 3=X）
const RAW={0:STD[2],1:STD[0],2:STD[1],3:STD[3],4:STD[4],5:STD[5],6:STD[6],7:STD[7],8:STD[8],9:STD[9]};
const HAT=[['ArrowUp'],['ArrowUp','ArrowRight'],['ArrowRight'],['ArrowRight','ArrowDown'],['ArrowDown'],['ArrowDown','ArrowLeft'],['ArrowLeft'],['ArrowLeft','ArrowUp']];
const pads=()=>{ try{ return [...(navigator.getGamepads?.()??[])].filter(Boolean) }catch{ return [] } }; let held=new Set; const test=/[?&]padtest/.test(location.search); let box;
const send=(type,code)=>dispatchEvent(new KeyboardEvent(type,{code,key:code.startsWith('Key')?code.slice(3).toLowerCase():code,bubbles:true,cancelable:true}));
function note(t){ const d=document.createElement('div'); d.textContent=t; d.style.cssText='position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:999;background:#000c;color:#fff;padding:6px 14px;border-radius:8px;font-size:13px;pointer-events:none'; document.body.append(d); setTimeout(()=>d.remove(),3500) }
function poll(){ requestAnimationFrame(poll); const now=new Set, P=pads();
  for(const p of P){ const map=p.mapping==='standard'?STD:RAW; p.buttons.forEach((b,i)=>{ if(b.pressed)for(const c of map[i]??[])now.add(c) });
    const [x=0,y=0]=p.axes; if(x<-.5)now.add('ArrowLeft'); if(x>.5)now.add('ArrowRight'); if(y<-.6)now.add('ArrowUp'); if(y>.6)now.add('ArrowDown');
    if(p.mapping!=='standard'&&p.axes.length>9){ const h=p.axes[9]; if(h>=-1.01&&h<=1.01)for(const c of HAT[Math.round((h+1)*3.5)]??[])now.add(c) } }
  for(const c of now)if(!held.has(c))send('keydown',c); for(const c of held)if(!now.has(c))send('keyup',c); held=now;
  if(test){ box??=document.body.appendChild(Object.assign(document.createElement('pre'),{style:'position:fixed;left:8px;bottom:8px;z-index:999;background:#000d;color:#7f7;padding:8px;font-size:12px;pointer-events:none'})); box.textContent=P.map(p=>`${p.id}\nmapping=${p.mapping||'(なし)'}\n押している番号: ${p.buttons.map((b,i)=>b.pressed?i:'').filter(String).join(' ')}\n軸: ${p.axes.map(v=>v.toFixed(2)).join(' ')}`).join('\n')||'コントローラーのボタンを1回押してね' } }
addEventListener('gamepadconnected',()=>note('コントローラー接続OK（音が出ないときは、画面を1回クリック）'));
poll();
