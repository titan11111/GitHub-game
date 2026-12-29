/* 操作。反応の速さを最優先にした作り（第3版）
   - 触れた瞬間に自機だけ先に動かして描く（次の描画を待たない）
   - 方向盤は中心が指について来るので、逆へ入れる動きが約15pxで済む
   - A/Bは「近いほう」が反応。指をすべらせて切り替えられる
   - 画面や余白をなぞると、指の動きの分だけ自機がそのまま動く */
const pad=initFcIosController({buttons:{'fc-btn-a':[],'fc-btn-b':[],'fc-btn-select':['ShiftLeft'],'fc-btn-start':['Enter']}}),K=pad.K;installFcIosTouchGuard();
const prev={},hot={},TCH={dir:[0,0],a:0,b:0,dx:0,dy:0,mode:''};let tapQ=null;
const $=i=>document.getElementById(i),padEl=$('pad'),face=$('fc-dpad'),bA=$('fc-btn-a'),bB=$('fc-btn-b'),shell=$('shell');
const rel=()=>{for(const k in K)K[k]=false;ptr.clear();dirSet(0,0);btnSet()};
const ptr=new Map(),TRAIL=11,DEAD=5;
function dirSet(x,y){if(TCH.dir[0]===x&&TCH.dir[1]===y)return false;TCH.dir=[x,y];face.dataset.left=x<0?1:0;face.dataset.right=x>0?1:0;face.dataset.up=y<0?1:0;face.dataset.down=y>0?1:0;return true}
function btnSet(){let a=0,b=0;ptr.forEach(p=>{if(p.k==='a')a=1;if(p.k==='b')b=1});const ch=a!==TCH.a||b!==TCH.b;if(a&&!TCH.a)hot.KeyZ=1;if(b&&!TCH.b)hot.KeyX=1;TCH.a=a;TCH.b=b;if(ch){bA.classList.toggle('pressed',!!a);bB.classList.toggle('pressed',!!b)}return ch}
/* 8方向。斜めは22.5度から */
function dirOf(dx,dy){const m=Math.hypot(dx,dy);if(m<DEAD)return null;const x=dx/m,y=dy/m;return[Math.abs(x)>.383?Math.sign(x):0,Math.abs(y)>.383?Math.sign(y):0]}
function padMove(p,x,y){let dx=x-p.ax,dy=y-p.ay;const m=Math.hypot(dx,dy);if(m>TRAIL){p.ax=x-dx/m*TRAIL;p.ay=y-dy/m*TRAIL;dx=x-p.ax;dy=y-p.ay}const d=dirOf(dx,dy);return d?dirSet(d[0],d[1]):false}
const ctr=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width]};
/* 位置は画面の大きさが変わった時だけ測る */
let GEO=null;const geo=()=>GEO||(GEO={p:ctr(padEl),a:ctr(bA),b:ctr(bB),lcd:$('lcd').getBoundingClientRect(),land:innerWidth>innerHeight});
const nearBtn=(x,y)=>{const g=geo(),da=Math.hypot(x-g.a[0],y-g.a[1]),db=Math.hypot(x-g.b[0],y-g.b[1]);return Math.min(da,db)<g.a[2]*1.15?(da<=db?'a':'b'):null};
shell.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;if(e.target.closest('.fc-sysbtn'))return kick();e.preventDefault();const g=geo(),x=e.clientX,y=e.clientY;try{shell.setPointerCapture(e.pointerId)}catch(_){}
 const pd=Math.hypot(x-g.p[0],y-g.p[1]);let ch=false;
 if(pd<g.p[2]*.62){const m=Math.max(pd,1),c=Math.min(TRAIL,pd);const p={t:'pad',ax:x-(x-g.p[0])/m*c,ay:y-(y-g.p[1])/m*c};ptr.set(e.pointerId,p);const d=dirOf(x-g.p[0],y-g.p[1]);ch=d?dirSet(d[0],d[1]):false}
 else{const k=nearBtn(x,y);if(k){ptr.set(e.pointerId,{t:'btn',k});ch=btnSet()}else{const L=g.lcd,inL=x>L.left&&x<L.right&&y>L.top&&y<L.bottom;if(inL&&(G.st!=='play'||G.pause)){tapQ={x:(x-L.left)/L.width*W,y:(y-L.top)/L.height*H};ch=true}else ptr.set(e.pointerId,{t:'drag',x,y})}}
 if(ch){if(navigator.vibrate&&TCH.a)try{navigator.vibrate(8)}catch(_){}kick()}},{passive:false});
shell.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const x=e.clientX,y=e.clientY;
 if(p.t==='pad'){let ch=false;const q=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const c of q)ch=padMove(p,c.clientX,c.clientY)||ch;ch=padMove(p,x,y)||ch;if(ch)kick()}
 else if(p.t==='btn'){const k=nearBtn(x,y);if(k&&k!==p.k){p.k=k;if(btnSet())kick()}}
 else{const s=W/geo().lcd.width*1.35;TCH.dx+=(x-p.x)*s;TCH.dy+=(y-p.y)*s;p.x=x;p.y=y}},{passive:false});
const up_=e=>{const p=ptr.get(e.pointerId);if(!p)return;ptr.delete(e.pointerId);if(p.t==='pad'){let n=0;ptr.forEach(q=>{if(q.t==='pad')n=1});if(!n)dirSet(0,0)}else if(p.t==='btn')btnSet();else{TCH.dx=TCH.dy=0}};
for(const t of['pointerup','pointercancel','lostpointercapture'])shell.addEventListener(t,up_);
['fc-btn-select','fc-btn-start'].forEach((i,n)=>$(i).addEventListener('pointerdown',()=>{hot[n?'Enter':'ShiftLeft']=1}));
document.addEventListener('keydown',e=>{if(/^(Arrow|Space|Enter)/.test(e.code))e.preventDefault();if(e.repeat)return;hot[e.code]=1;Snd.unlock();kick()});
function input(){let gx=0,gy=0,ga=0,gb=0,gs=0;if(input.gp)try{const g=[...navigator.getGamepads()].find(Boolean);if(g){gx=Math.abs(g.axes[0])>.35?Math.sign(g.axes[0]):0;gy=Math.abs(g.axes[1])>.35?Math.sign(g.axes[1]):0;const b=i=>g.buttons[i]&&g.buttons[i].pressed;if(b(14))gx=-1;if(b(15))gx=1;if(b(12))gy=-1;if(b(13))gy=1;ga=b(0);gb=b(1)||b(2);gs=b(9)}}catch(_){}
 const h=c=>!!(K[c]||hot[c]);const r={x:clamp((h('ArrowRight')||h('KeyD')?1:0)-(h('ArrowLeft')||h('KeyA')?1:0)+gx+TCH.dir[0],-1,1),y:clamp((h('ArrowDown')||h('KeyS')?1:0)-(h('ArrowUp')||h('KeyW')?1:0)+gy+TCH.dir[1],-1,1),a:h('KeyZ')||h('Space')||h('KeyJ')||!!ga||!!TCH.a,b:h('KeyX')||h('KeyK')||!!gb||!!TCH.b,s:h('Enter')||h('KeyP')||!!gs,e:h('ShiftLeft')||h('KeyM')};
 for(const c in hot)delete hot[c];r.ap=r.a&&!prev.a;r.bp=r.b&&!prev.b;r.sp=r.s&&!prev.s;r.ep=r.e&&!prev.e;r.xp=r.x!==prev.x?r.x:0;r.yp=r.y!==prev.y?r.y:0;Object.assign(prev,r);
 /* なぞり：1コマに動ける上限をこえた分は次のコマへ残す */
 r.dx=clamp(TCH.dx,-DRAG,DRAG);r.dy=clamp(TCH.dy,-DRAG,DRAG);TCH.dx=(TCH.dx-r.dx)*.8;TCH.dy=(TCH.dy-r.dy)*.8;
 if(tapQ){const{y}=tapQ;tapQ=null;if(G.st==='title'&&G.t>=70){const i=Math.floor((y-71)/11);if(i>=0&&i<5){G.menu=i;r.ap=true}}else if(G.pause){G.menu=y>70?1:0;r.ap=true}else if(G.st==='over'){G.menu=y>90?1:0;r.ap=true}else if(G.st!=='play')r.ap=true}return r}
addEventListener('gamepadconnected',()=>{input.gp=1});
/* 1コマ＝1/60秒。60Hzの画面では必ず1描画1コマにそろえ、0コマや2コマのばらつきをなくす */
const STEP=1000/60;let last=0,acc=0;
function loop(n){requestAnimationFrame(loop);if(window.__hold)return;const d=Math.min(100,n-last);last=n;acc+=d>12&&d<22?STEP:d;let c=0;while(acc>=STEP-1.2&&c<4){update(input());acc-=STEP;c++}if(c>=4||Math.abs(acc)<1.3)acc=0;if(c)draw()}
/* 押した瞬間：自機の動きと反転だけを先に反映して描き直す。敵や弾は進めないので、流れは乱れない */
let kt=0;function kick(){if(window.__hold)return;const n=performance.now();if(n-kt<6)return;kt=n;const I=input();
 if(G.st==='play'&&!G.pause&&!I.sp&&!I.ep){moveP(I);if(I.ap){if(G.stop>0)G.bufA=16;else{pressA();if(P.rev>0)doReverse()}}if(I.bp){hot.KeyX=1;prev.b=false}}else update(I);draw()}
