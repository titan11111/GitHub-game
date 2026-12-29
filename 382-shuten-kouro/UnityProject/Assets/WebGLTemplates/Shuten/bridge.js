/* WebGL bridge: preserved 380 FC controller component; Unity owns actual simulation. */
let unity=null,prev={},ac=null,ready=false;
const $=id=>document.getElementById(id);
let muted=false,volume=.55,reduce=false;
try{muted=localStorage.getItem('tg.382.muted')==='1';volume=Number(localStorage.getItem('tg.382.volume')??.55);reduce=localStorage.getItem('tg.382.reduce')==='1'}catch{}
function send(method,value){if(unity)unity.SendMessage("ShutenGame",method,String(value??""))}
function unlock(){try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();if(!muted&&ac.state==='running'){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=660;g.gain.setValueAtTime(.015*volume,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.05);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.06)}}catch{}}
function applySettings(){ $('mute').textContent=muted?'♪ 消音':'♪ 音';$('mute').setAttribute('aria-pressed',String(muted));$('volume').value=volume;$('reduce').checked=reduce;try{localStorage.setItem('tg.382.muted',muted?'1':'0');localStorage.setItem('tg.382.volume',String(volume));localStorage.setItem('tg.382.reduce',reduce?'1':'0')}catch{}send("Settings",JSON.stringify({volume:muted?0:volume,reduce})); }
const controller=initFcIosController({buttons:{"fc-btn-a":"TouchBomb","fc-btn-b":"TouchSlow","fc-btn-start":"TouchPause","fc-btn-select":[]},onChange:keys=>{
 const x=Number(!!(keys.ArrowRight||keys.KeyD))-Number(!!(keys.ArrowLeft||keys.KeyA)), y=Number(!!(keys.ArrowUp||keys.KeyW))-Number(!!(keys.ArrowDown||keys.KeyS));
 send("SetInput",JSON.stringify({x,y,slow:!!(keys.TouchSlow||keys.ShiftLeft||keys.ShiftRight)}));
 for(const [codes,method] of [[['Space','TouchBomb'],'Bomb'],[['Escape','TouchPause'],'TogglePause']]){if(codes.some(k=>keys[k]&&!prev[k])){unlock();send(method,"")}}
 prev=keys;
}});
installFcIosTouchGuard();
function clearInput(){for(const k of Object.keys(controller.K))controller.K[k]=false;prev={};$('fc-dpad').classList.remove('pressed');for(const k of ['up','down','left','right'])$('fc-dpad').dataset[k]='0';for(const id of ['fc-btn-a','fc-btn-b','fc-btn-start'])$(id).classList.remove('pressed');send("SetInput",'{"x":0,"y":0,"slow":false}');send("FocusLost","")}
window.addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput()});
document.addEventListener('keydown',e=>{if(/^(Arrow|Space|Escape)/.test(e.code)&&e.target.tagName!=='INPUT')e.preventDefault()});
$('begin').addEventListener('click',()=>{if(!ready)return;unlock();send("Begin","");});
$('mute').addEventListener('click',()=>{muted=!muted;applySettings();unlock()});$('volume').addEventListener('input',()=>{volume=Number($('volume').value);applySettings()});$('reduce').addEventListener('change',()=>{reduce=$('reduce').checked;applySettings()});
window.ShutenConnect=u=>{unity=u;ready=true;$('begin').disabled=false;$('begin').textContent='出航する';$('progress').hidden=true;applySettings()};
window.ShutenLoadError=e=>{$('headline').textContent='起動できません';$('detail').textContent=e;$('begin').disabled=true};
window.ShutenHUD=s=>{const d=JSON.parse(s);$('hp').textContent='耐久 '+'◆'.repeat(Math.max(0,d.hp))+'◇'.repeat(Math.max(0,5-d.hp));$('clock').textContent=Math.floor(d.left/60)+':'+String(d.left%60).padStart(2,'0');$('phase').textContent=d.zone;$('bombs').textContent='霊符 '+d.bombs;$('score').textContent=String(d.score).padStart(6,'0');$('bossmeter').hidden=!(d.bossHp>0);$('bossbar').value=Math.max(0,d.bossHp||0);$('overlay').hidden=d.state==='Playing';if(d.state!=='Playing'){const labels={Title:['朱天航路','月夜の川を越え、神域の鬼面を鎮めよ。','出航する'],Paused:['一時停止','深呼吸して、航路へ戻ろう。','続ける'],Victory:['鬼面鎮魂','見事、神域を守った！ スコア '+d.score,'もう一度'],Defeat:['航路途絶','次は霊符と低速を活かそう。','再挑戦'],Timeout:['刻限','鬼面を倒す前に夜が明けた。','再挑戦']};const a=labels[d.state]||labels.Title;$('headline').textContent=a[0];$('detail').textContent=a[1];$('begin').textContent=a[2]}};
applySettings();
