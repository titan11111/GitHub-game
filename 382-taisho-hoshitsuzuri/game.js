{
const $=i=>document.getElementById(i),DT=1/60,PI=Math.PI,P=DATA.player,V=W3,KT=window.makeTown(V),hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;
let watching=false;
const BT=window.makeBoss(V,KT,{get p(){return p},get G(){return G},hurt:(d,e,m)=>hurt(G.ride?Math.ceil(d/2):d,e,m),car:()=>{if(G.ride&&G.ride!=='car')leave();if(!G.ride){const c=V.car;c.position.set(cl(p.x-5,-180,180),0,3.6);c.rotation.y=0;c.visible=true}},pop:(...a)=>pop(...a),se:(...a)=>se(...a),toast:(a,b)=>toast(a,b),setSt:s=>setSt(s),get A(){return A},get max(){return P.hp},raidReset:()=>{if(G)G.left=DATA.time},
 atk:()=>{if(p.st!=='atk')return null;const a=P.atk[p.n],f=Math.round(p.t*60);return f>=a.su&&f<a.su+a.ac?a:null},stop:n=>{G.hs=n},color:()=>DATA.colors[p.col].hex});
const wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
const KEY='tg.382.save';let save={light:1,bgm:2,se:2,muted:false,shake:true,story:false,assist:false,tut:false,easy:true,auto:false,lite:false,walkMode:false,cols:[0,1,2],found:[],best:0,rank:''};
try{Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(_){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(_){}};
const QN=['NotStarted','Accepted','EvidenceCollected','ColorResolved','StreetCleared','BossActive','Completed'];

/* ---------------- 音（楽譜から合成。素材ファイルなし） ---------------- */
const A=(()=>{let c=null,bm,sm,nz,amp,next=0,st=0,song='';
 const vol=()=>{if(!c)return;bm.gain.setTargetAtTime(save.muted?0:[0,.35,.7][save.bgm],c.currentTime,.05);sm.gain.setTargetAtTime(save.muted?0:[0,.45,.9][save.se],c.currentTime,.02)};
 const unlock=()=>{try{if(!c){c=new(window.AudioContext||window.webkitAudioContext)();const l=c.createDynamicsCompressor();l.connect(c.destination);bm=c.createGain();sm=c.createGain();bm.connect(l);sm.connect(l);const d=c.createDelay(1),g=c.createGain();d.delayTime.value=.31;g.gain.value=.28;bm.connect(d);d.connect(g);g.connect(d);g.connect(l);nz=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=nz.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;amp=c.createGain();const ws=c.createWaveShaper(),cv=new Float32Array(1024),lp=c.createBiquadFilter(),out=c.createGain();for(let i=0;i<1024;i++)cv[i]=Math.tanh((i/511.5-1)*9);amp.gain.value=1.4;ws.curve=cv;lp.type='lowpass';lp.frequency.value=3400;out.gain.value=.17;amp.connect(ws);ws.connect(lp);lp.connect(out);out.connect(bm);vol()}if(c.state==='suspended')c.resume()}catch(_){c=null}};
 const f=n=>440*2**((n-69)/12);
 function tone(o,ty,fr,t,d,g,to,a=.004){const s=c.createOscillator(),v=c.createGain();s.type=ty;s.frequency.setValueAtTime(fr,t);if(to)s.frequency.exponentialRampToValueAtTime(to,t+d);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(v);v.connect(o);s.start(t);s.stop(t+d+.02)}
 function noise(o,t,d,g,fr,q=1,to){const s=c.createBufferSource(),b=c.createBiquadFilter(),v=c.createGain();s.buffer=nz;s.loop=true;b.type='bandpass';b.frequency.setValueAtTime(fr,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(b);b.connect(v);v.connect(o);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
 const koto=(n,t,g=.2,d=1.3)=>{tone(bm,'triangle',f(n),t,d,g);tone(bm,'sawtooth',f(n)*2.003,t,d*.3,g*.16)},shaku=(n,t,d,g=.09)=>{const s=c.createOscillator(),v=c.createGain(),l=c.createOscillator(),lg=c.createGain();s.frequency.setValueAtTime(f(n)*.96,t);s.frequency.linearRampToValueAtTime(f(n),t+.12);l.frequency.value=5;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f(n)*.011,t+d*.6);l.connect(lg);lg.connect(s.frequency);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.12);v.gain.setValueAtTime(g,t+d*.7);v.gain.linearRampToValueAtTime(0,t+d);s.connect(v);v.connect(bm);s.start(t);l.start(t);s.stop(t+d);l.stop(t+d);noise(bm,t,.18,g*.35,f(n)*2,3)},
 taiko=(t,g=.6)=>{tone(bm,'sine',120,t,.42,g,46);noise(bm,t,.05,g*.35,900)},kan=(t,g=.12)=>noise(bm,t,.05,g,2300,5);
 // 都節（D Eb G A Bb）。1区切り＝8分音符、0は休み
 const S={walk:{bpm:80,k:[62,0,69,70,74,0,70,69, 67,0,70,69,62,0,63,62, 58,0,62,67,69,0,70,74, 75,74,70,69,67,63,62,0],s:[[0,81,3],[4,79,1.6],[8,74,3],[16,82,2],[19,81,1.2],[24,79,1.4],[28,74,2]],b:[38,43,34,38]},
 fight:{bpm:138,k:[62,69,74,69,70,69,67,69, 62,69,75,74,70,69,67,63, 58,65,70,69,67,70,74,70, 75,74,70,69,70,67,63,62],s:[[0,86,1.4],[4,82,.8],[6,81,.8],[8,87,1.4],[13,86,.9],[16,82,1.4],[22,86,.7],[24,87,.8],[27,82,.6],[29,81,1]],b:[38,38,34,43],d:1},
 boss:{bpm:162,k:[50,57,62,63,62,57,50,57, 50,58,63,62,58,57,55,57, 55,62,67,69,67,62,63,62, 57,63,69,70,69,67,63,62],s:[[0,74,1.6],[4,75,.8],[6,74,.8],[8,70,1.8],[14,69,.8],[16,79,1.6],[20,81,.8],[22,79,.8],[24,82,2.2],[30,81,.8]],b:[26,27,31,33],d:1},
 rage:{m:1,bpm:178,k:[38,50,39,38,45,38,46,45, 38,50,51,50,46,45,43,39, 43,55,56,55,51,50,39,38, 45,57,58,57,55,51,50,39],s:[[0,74,.8],[2,75,.6],[3,74,.6],[6,81,.9],[8,82,1.2],[11,81,.6],[14,75,.8],[16,86,1.4],[19,87,.6],[20,86,.6],[22,82,.8],[24,81,.8],[26,75,.8],[28,87,1.6]],b:[26,27,26,33],d:2},
 cafe:{bpm:92,k:[62,66,69,74,71,69,66,69, 67,71,74,79,78,74,71,69, 64,67,71,74,73,71,67,64, 69,66,69,74,78,74,69,66],s:[[0,78,2],[6,81,.7],[8,83,2.4],[16,79,2],[22,76,.8],[24,78,3]],b:[38,43,40,38]}};
 /* 大正デスメタル：歪んだ刻み＋ツーバス＋三味線と尺八（都節） */
 const chug=(n,t,d,g=.5)=>{for(const[m,det]of[[n,0],[n,11],[n+7,-7],[n+12,5]]){const o=c.createOscillator(),v=c.createGain();o.type='sawtooth';o.frequency.value=f(m);o.detune.value=det;v.gain.setValueAtTime(g,t);v.gain.setValueAtTime(g,t+d*.6);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v);v.connect(amp);o.start(t);o.stop(t+d+.02)}};
 const growl=(t,d)=>{const o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),b=c.createBiquadFilter(),v=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(78,t);o.frequency.linearRampToValueAtTime(52,t+d);l.frequency.value=31;lg.gain.value=34;l.connect(lg);lg.connect(o.frequency);b.type='bandpass';b.frequency.setValueAtTime(520,t);b.frequency.linearRampToValueAtTime(290,t+d);b.Q.value=3;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.85,t+.09);v.gain.linearRampToValueAtTime(0,t+d);o.connect(b);b.connect(v);v.connect(bm);o.start(t);l.start(t);o.stop(t+d);l.stop(t+d);noise(bm,t,d*.8,.14,700,2,380)};
 function metal(s,i,t,e){const n=s.k[i],brk=i>=28&&st%64>=32;
  chug(n,t,e*.46,.4);chug(i%4===3?n+1:n,t+e/2,e*.42,.3);
  for(const q of[0,e/2]){tone(bm,'sine',155,t+q,.11,.72,44);noise(bm,t+q,.025,.22,2600)}
  if(i%2===1||brk){noise(bm,t,.14,.42,1900,.7);tone(bm,'triangle',196,t,.09,.3,120)}
  noise(bm,t,i%16===0?.9:.07,i%16===0?.26:.09,i%16===0?6500:9000,i%16===0?.4:2);
  if(brk)noise(bm,t+e/2,.1,.36,1500,.8);
  if(i%4===0||i%8===3){const h=f(n+36);tone(bm,'sawtooth',h,t,.16,.11,h*.985);noise(bm,t,.02,.14,3200,3)}
  for(const x of s.s)if(x[0]===i&&st%64<32)shaku(x[1],t,x[2]*e*2,.13);
  if(i===8||i===24)growl(t,e*(i===24?7:5))}
 function tick(){if(!c||!song)return;const s=S[song],e=30/s.bpm;if(next<c.currentTime-.3)next=c.currentTime+.06;while(next<c.currentTime+.22){const i=st%32,t=next;if(s.m){metal(s,i,t,e);st++;next+=e;continue}if(s.k[i])koto(s.k[i],t,s.d?.11:.17,s.d?.6:1.5);for(const x of s.s)if(x[0]===i)shaku(x[1]-(st%64<32&&!s.d?12:0),t,x[2]*e*2);if(i%8===0||(s.d&&i%8===4))tone(bm,'triangle',f(s.b[i>>3]),t,s.d?.45:2,.2);if(s.d===2){if(i%2===0)taiko(t,i%4===0?.75:.4);if(i%4===2)kan(t,.22);if(i%8===0)tone(bm,'sawtooth',f(s.b[i>>3]),t,.5,.22,f(s.b[i>>3])*.94)}if(s.d){if([0,3,6,8,11,14].includes(i%16))taiko(t,i%8===0?.62:.36);if(i%2)kan(t,.07);if(i>=28)taiko(t,.4)}st++;next+=e}}
 setInterval(tick,60);
 const E={waltz:t=>{[[76,0,2],[79,2,1],[83,3,2],[81,5,1],[79,6,2],[76,8,1],[74,9,3],[76,12,1],[78,13,1],[79,14,1],[81,15,3]].forEach(([n,b,l])=>tone(sm,'triangle',f(n),t+b*.34,l*.34+.35,.16,0,.02));for(let i=0;i<6;i++){tone(sm,'sine',f([52,57,50,55,52,57][i]),t+i*1.02,.9,.16,0,.02);for(const k of[1,2])tone(sm,'sine',f([64,69,62,67,64,69][i]),t+i*1.02+k*.34,.25,.05,0,.01)}},slash:(t,n=1)=>{noise(sm,t,.13,.32,1500+n*500,1.2,5200)},hit:t=>{noise(sm,t,.09,.6,1800,.8,500);tone(sm,'square',220,t,.08,.2,70)},weak:t=>{noise(sm,t,.12,.6,2600,.8,600);tone(sm,'triangle',880,t,.25,.22,1320)},dull:t=>noise(sm,t,.06,.3,500),parry:t=>{for(const x of[1568,2349,3520])tone(sm,'sine',x,t,.7,.2);noise(sm,t,.05,.5,5000,2)},guard:t=>{tone(sm,'square',330,t,.09,.14,180);noise(sm,t,.06,.25,2500,3)},dodge:t=>noise(sm,t,.2,.24,700,1,2600),hurt:t=>{tone(sm,'sawtooth',180,t,.25,.32,60);noise(sm,t,.12,.4,500)},ouch:t=>{tone(sm,'sawtooth',150,t,.35,.3,80,.03);noise(sm,t,.25,.25,500,1.5,200)},squeak:t=>{tone(sm,'sine',2400,t,.09,.12,3200);tone(sm,'sine',2700,t+.12,.1,.1,3400)},roar:t=>{tone(sm,'sawtooth',92,t,1.5,.34,38,.18);tone(sm,'square',61,t+.05,1.4,.2,33,.2);noise(sm,t,1.4,.3,260,1.1,90)},scream:t=>{for(const[d,a]of[[0,1250],[.12,1500],[.27,1120]])tone(sm,'triangle',a,t+d,.34,.1,a*1.35,.03)},meow:t=>{tone(sm,'triangle',620,t,.16,.16,980);tone(sm,'triangle',940,t+.16,.3,.15,520)},hiss:t=>{noise(sm,t,.55,.22,5200,1.2,3000)},star:t=>[81,86,90].forEach((n,i)=>tone(sm,'sine',f(n),t+i*.06,.6,.16)),link:(t,n)=>tone(sm,'sine',f([74,75,79,81,82,86,87][n]),t,.9,.24),tell:t=>tone(sm,'sine',f(87),t,.12,.13),tellp:t=>{tone(sm,'sine',f(93),t,.16,.18)},talk:t=>koto2(t),ring:t=>{for(const d of[0,.2])for(const[x,g]of[[2637,.16],[3951,.09],[5274,.04]])for(const k of[0,.04,.08])tone(sm,'sine',x,t+d+k,k<.08?.07:.4,g)},tram:t=>{for(const d of[0,.24])for(const[x,g]of[[1175,.22],[1760,.12],[2794,.05]])tone(sm,'sine',x,t+d,.55,g)},horn:t=>{tone(sm,'square',392,t,.3,.1);tone(sm,'square',330,t,.3,.1)},gong:t=>{for(const[x,g,d]of[[98,.6,3.6],[147,.3,3],[233,.14,2.2],[392,.06,1.4]])tone(sm,'sine',x,t,d,g)},bell:t=>{for(const x of[2093,2637])for(const d of[0,.16])tone(sm,'sine',x,t+d,.5,.05)},step:t=>noise(sm,t,.04,.05,420,1.5),big:t=>{tone(sm,'sine',110,t,.9,.8,38);noise(sm,t,.4,.5,700,.6,200)},ok:t=>[74,79,86].forEach((n,i)=>tone(sm,'triangle',f(n),t+i*.09,.7,.2)),ng:t=>tone(sm,'triangle',196,t,.35,.25,130)};
 const koto2=t=>tone(sm,'triangle',f(81),t,.25,.12);
 return{unlock,vol,se(n,a){if(c)try{E[n](c.currentTime,a)}catch(_){}},bgm(n){if(song!==n){song=n;st=0;next=0}}}})();
const se=A.se;

/* ---------------- 入力 ---------------- */
const hold={},edge={},stick={x:0,y:0},KM={KeyX:'x',KeyJ:'x',KeyZ:'a',KeyK:'a',Space:'b',KeyE:'y',KeyQ:'c',KeyR:'r',Escape:'p',KeyP:'p',Enter:'ok'},keys={};
const press=k=>{edge[k]=1;hold[k]=1},clearIn=()=>{for(const k in hold)hold[k]=0;for(const k in edge)delete edge[k];for(const k in keys)keys[k]=0;stick.x=stick.y=0;ptr.clear();face();knob()};
const ptr=new Map(),TR=40;
/* 右の4ボタンは共通部品 fc-ios-controller.js（Pointer Events＋setPointerCapture）を使う */
let fcK={};function face(){for(const k of'xaby'){const e=$('fc-'+k);if(e){e.classList.remove('on','pressed')}}fcK={}}
initFcIosController({buttons:{'fc-x':['x'],'fc-a':['a'],'fc-b':['b'],'fc-y':['y']},onChange:K=>{for(const k of'xaby'){if(K[k]&&!fcK[k]){press(k);fcK[k]=1}else if(!K[k]&&fcK[k]){hold[k]=0;fcK[k]=0}}}});
for(const k of'xaby')$('fc-'+k).addEventListener('pointerdown',()=>A.unlock());
function knob(){const i=document.querySelector('.dpad i');i.style.transform=`translate(${stick.x*36}px,${stick.y*36}px)`}
const stk=$('stick'),dp=document.querySelector('.dpad');
const home=()=>{dp.style.left=innerWidth>innerHeight?'92px':'50%';dp.style.top=innerWidth>innerHeight?'calc(100% - 84px)':'50%'};home();addEventListener('resize',()=>{home();clearIn()});
stk.addEventListener('pointerdown',e=>{e.preventDefault();A.unlock();try{stk.setPointerCapture(e.pointerId)}catch(_){}const r=stk.getBoundingClientRect();if(innerWidth>innerHeight){dp.style.left=e.clientX-r.left+'px';dp.style.top=e.clientY-r.top+'px';ptr.set(e.pointerId,{s:1,x:e.clientX,y:e.clientY})}else{const q=dp.getBoundingClientRect(),cx=q.left+56,cy=q.top+56,dx=e.clientX-cx,dy=e.clientY-cy,m=hyp(dx,dy)||1,k=Math.min(m,TR);ptr.set(e.pointerId,{s:1,x:e.clientX-dx/m*k,y:e.clientY-dy/m*k});mv(e)}});
/* 中心が指について来るので、切り返しが短い（380の学び） */
function mv(e){const p=ptr.get(e.pointerId);if(!p||!p.s)return;let dx=e.clientX-p.x,dy=e.clientY-p.y;const m=hyp(dx,dy);if(m>TR){p.x=e.clientX-dx/m*TR;p.y=e.clientY-dy/m*TR;dx=dx/m*TR;dy=dy/m*TR}if(m<7){stick.x=stick.y=0}else{const s=Math.min(1,m/26)/Math.max(hyp(dx,dy),.01);stick.x=dx*s;stick.y=dy*s}knob()}
stk.addEventListener('pointermove',mv);
const upS=e=>{if(ptr.delete(e.pointerId)){stick.x=stick.y=0;knob();home()}};
for(const t of['pointerup','pointercancel','lostpointercapture'])stk.addEventListener(t,upS)
$('colBtn').addEventListener('pointerdown',e=>{e.preventDefault();edge.c=1});$('starBtn').addEventListener('pointerdown',e=>{e.preventDefault();edge.r=1});
$('pauseBtn').addEventListener('click',()=>pause(true));$('dlg').addEventListener('click',()=>{edge.y=1});
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
let touch=!matchMedia('(hover:hover) and (pointer:fine)').matches;const setTouch=v=>{touch=v;document.body.classList.toggle('touch',v)};setTouch(touch);
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touch)setTouch(true)},true);
addEventListener('keydown',e=>{if(/^(Arrow|Space)/.test(e.code))e.preventDefault();if(e.repeat)return;A.unlock();keys[e.code]=1;if(e.code.startsWith('Arrow')||/^Key[WASD]$/.test(e.code)){edge['d'+({ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'})[e.code]]=1}
 const k=KM[e.code];if(!k)return;if(gs!=='play'||paused){if(k==='p'&&paused)pause(false);return}if(k==='p')return pause(true);if(e.target.tagName==='BUTTON')e.target.blur();press(k)});
addEventListener('keyup',e=>{keys[e.code]=0;const k=KM[e.code];if(k)hold[k]=0});
addEventListener('blur',()=>{clearIn()});document.addEventListener('visibilitychange',()=>{if(document.hidden){clearIn();if(gs==='play')pause(true)}});
function moveIn(){let x=stick.x+((keys.ArrowRight||keys.KeyD)?1:0)-((keys.ArrowLeft||keys.KeyA)?1:0),z=stick.y+((keys.ArrowDown||keys.KeyS)?1:0)-((keys.ArrowUp||keys.KeyW)?1:0);const m=hyp(x,z);return m>1?[x/m,z/m]:[x,z]}

/* ---------------- 状態 ---------------- */
let gs='title',paused=false,G,p,T=0,menuFrom='';
function reset(){if(KIDS)KIDS.reset();if(PO)PO.reset();if(TW)TW.reset();lastStage=0;homeBikes();if(typeof BT!=='undefined'){BT.stop();KT.revive()}if(G&&G.cf){$('order').hidden=true;V.CF.items.forEach(m=>m.visible=false)}if(G)G.en.forEach(e=>e.v.kill());if(GK)GK.reset();if(CT)CT.c.caught=0;tk=0;askBox.hidden=true;p={x:-22.5,z:1.6,a:PI/2,hp:P.hp,st:'idle',t:0,star:0,col:0,shCd:0,combo:0,wk:0,inv:0,buf:0,bk:'',gd:-9,vx:0,vz:0,hits:0,par:0,wt:0};
 G={left:DATA.time,el:0,q:0,ev:[false,false,false],en:[],dlg:[],dt:0,hs:0,ch:null,tr:null,trCd:0,grace:0,wrong:0,cine:0,end:0,shake:0,lampK:.55,sky:gs==='title'?1:0,hint:{},wave:0,fl:0};
 pops.forEach(q=>{q.t=0;q.e.style.opacity=0});document.body.classList.remove('dl','end');clearIn();for(const i of['choose','trace','res','menu','pal'])$(i).hidden=true;$('dlg').hidden=true;$('toast').classList.remove('on');$('boss').hidden=true;hudCol();V.tsumugi.root.position.set(9.4,0,-1.6);V.tram.position.set(4,0,-5.5);V.tram.visible=true;V.car.position.set(-13,0,-2.2);V.car.rotation.y=0;V.car.visible=true;EX&&EX.reset()}
const inR=(k,x,z)=>{const r=DATA.rects[k];return x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3]};
const OBS=[[-24.5,-3.6,.25],[-15.5,-3.6,.25],[-6.5,-3.6,.25],[2.2,-3.6,.25],[12.5,-3.6,.25],[-42,-3.6,.25],[-33,-3.6,.25],[22,-3.6,.25],[31,-3.6,.25],[40,-3.6,.25],[-31.1,-3.9,.25],[-26.9,-3.9,.25],[24.9,-3.9,.25],[29.1,-3.9,.25],[4.9,-3.9,.25],[9.1,-3.9,.25],[-10,-3.35,.55],[-9,-3.35,.55],[-23.5,-3.9,.75],[-24.5,-3.9,.4],[-22.5,-3.9,.4],[-15.8,-7.2,.4],[6.4,-7.4,.5],[-35,-7.4,.4],[37.5,-7.4,.4]];
let EX=null;const LAND=window.makeLand(V);OBS.push(...LAND.circles);const CAROBS=OBS.slice();OBS.push(...KT.solid);const inBox=(x,z,r=0)=>LAND.boxes.some(([a,b,c,d])=>x>a-r&&x<c+r&&z>b-r&&z<d+r);V.near(false);for(const t of V.trees)if(t.z>0&&t.z<7.4){const o=[t.x,t.z,.35];OBS.push(o);CAROBS.push(o)}for(const b of V.bikeObjs){b.obs=[-.55,0,.55].map(()=>[0,0,.3]);OBS.push(...b.obs);CAROBS.push(...b.obs)}
LAND.boxes.push([49.3,-8.6,54.7,-6.2]);/* 警察署の壁 */
const parkBike=b=>{const{x,z}=b.g.position,h=b.g.rotation.y;[-.55,0,.55].forEach((d,i)=>{const o=b.obs[i];o[0]=x+Math.cos(h)*d;o[1]=z-Math.sin(h)*d;o[2]=.3})},homeBikes=()=>V.bikeObjs.forEach(b=>{b.g.position.set(b.home[0],0,b.home[1]);b.g.rotation.y=b.home[2];parkBike(b)});homeBikes();let myBike=null;
function ride(b){myBike=b;V.bike=b.g;for(const o of b.obs)o[2]=0;board('bike')}
const blocked=(x,z,o)=>OBS.some(([a,b,r])=>{const d=hyp(x-a,z-b);return d<r&&d<hyp(o.x-a,o.z-b)-1e-6});
const CAFE=[-3,58.9,3.4,63.4];
const roomBox=()=>EX.room?[EX.room.x-3.2,59.7,EX.room.x+3.2,63.4]:CAFE;
function ok(x,z,e){if(BT.on&&!e){const a=BT.arena;return x>=a[0]&&x<=a[2]&&z>=a[1]&&z<=a[3]}if(!e&&G.in){const r=roomBox();if(EX.room&&EX.room.id==='mill')return x>=EX.room.x+1.45&&x<=r[2]&&z>=60.3&&z<=r[3];if(PO&&PO.S.mode==='jail')return x>=r[0]+.2&&x<=r[2]-.2&&z>=r[1]&&z<=61;return x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3]&&(!!EX.room||hyp(x,z-58.3)>.8)}if(!e&&(blocked(x,z,p)||inBox(x,z,.22)))return false;if(e&&e.k==='boss'||G.q===5)return inR('plaza',x,z)&&x>4.8&&z>8.4;for(const k in DATA.rects){if(k==='plaza'&&G.q<4)continue;if(k==='link'&&G.q<4){if(x<2&&inR(k,x,z))return true;continue}if(k==='way2'&&G.q<4&&z>6.6)continue;if(inR(k,x,z))return true}return false}
function go(o,dx,dz,e){const n=Math.max(1,Math.ceil(hyp(dx,dz)/.3));dx/=n;dz/=n;for(let i=0;i<n;i++){if(ok(o.x+dx,o.z+dz,e)){o.x+=dx;o.z+=dz}else if(ok(o.x+dx,o.z,e))o.x+=dx;else if(ok(o.x,o.z+dz,e))o.z+=dz}}
/* 表示の小物 */
const pops=Array.from({length:14},()=>{const e=document.createElement('div');e.className='pop';$('hud').append(e);return{e,t:0}});let pI=0;
function pop(x,y,z,s,c=''){const q=pops[pI++%14];q.e.textContent=s;q.e.className='pop '+c;Object.assign(q,{x,y,z,t:.8})}
let toT=0;function toast(s,t=1.8){$('toast').innerHTML=KIDS?KIDS.ruby(s):s;$('toast').classList.add('on');toT=t}
const hintOnce=(k,s,t=3)=>{if(!G.hint[k]){G.hint[k]=1;toast(s,t)}};
function hudCol(){const c=DATA.colors[p.col];$('colBtn').innerHTML=`<big>${c.crest}</big>${c.name}`;$('colBtn').style.setProperty('--cc',c.hex);$('colh').textContent=`色 ${c.crest} ${c.name}（${c.eff}）　Qでパレット`;V.saku.J.blade.color.set(c.hex)}
const kn=(t,k)=>touch?t:k;
function say(who,arr,then){if(who!=='朔')G.talkObj=talkTarget();G.dlg=arr.map(s=>[who,s]);G.then=then;G.dt=0;showDlg()}
function showDlg(){const d=G.dlg[0];$('dlg').hidden=!d;document.body.classList.toggle('dl',!!d);if(d){$('dlg').children[0].innerHTML=KIDS.ruby(d[0]);$('dlg').children[1].innerHTML=KIDS.ruby(d[1]);se('talk')}}
function pause(v){if(v&&gs!=='play')return;paused=v;menuFrom='pause';$('menu').hidden=!v;$('mT').textContent='ポーズ';$('mR').textContent='再開';$('mQ').hidden=false;clearIn();if(v)drawSet()}

/* ---------------- 主人公 ---------------- */
const alive=()=>G.en.filter(e=>e.st!=='dead');
function nearest(r=99){let b=null,d=r;for(const e of alive()){const q=hyp(e.x-p.x,e.z-p.z);if(q<d){d=q;b=e}}return b}
const faceTo=o=>{p.a=Math.atan2(o.x-p.x,o.z-p.z)};
function setSt(s){p.st=s;p.t=0}
function startAtk(){const n=p.st==='atk'?(p.n+1)%3:0;if(n===0)p.wk=0;p.n=n;setSt('atk');p.hit=new Set();p.slashed=false;const e=nearest(4.2);if(e)faceTo(e);else{const[x,z]=moveIn();if(hyp(x,z)>.3)p.a=Math.atan2(x,z)}}
function star(n=1){if(p.star<3){p.star=Math.min(3,p.star+n);se('star');pop(p.x,2.3,p.z,'星片','star');if(p.star===3)hintOnce('s3',`星片が3つ。${kn('「星筆」','R')}で星綴り`,3)}}
/* 色の効果（時間で働くもの） */
function status(){const id=DATA.colors[p.col].id,F=DATA.fx;p.shCd=Math.max(0,p.shCd-DT);
 if(id==='moegi'&&p.hp<P.hp)p.hp=Math.min(P.hp,p.hp+F.regen*DT);
 for(const e of alive()){if(!e.burn||e.st==='merge')continue;e.bt+=DT;if(e.bt>=F.burn.every){e.bt=0;e.burn--;e.hp-=F.burn.dmg;pop(e.x,2.4,e.z,F.burn.dmg,'weak');V.burst(e.x,1.2,e.z,[0xff7a2a,0xffc24a],6,1.5,.14,-3,.5);if(e.hp<=0)killE(e)}}}
function colorHit(e,d){const id=DATA.colors[p.col].id,F=DATA.fx,first=p.fxN!==p.hit;p.fxN=p.hit;
 if(id==='sakura'&&first&&p.hp<P.hp){p.hp=Math.min(P.hp,p.hp+F.heal);pop(p.x,2.3,p.z,'+'+F.heal,'star');V.burst(p.x,1.4,p.z,0xf2b8c9,8,1.5,.12,-2,.6)}
 else if(id==='yamabuki'){for(const o of alive())if(o!==e&&!o.bar&&o.st!=='merge'&&hyp(o.x-e.x,o.z-e.z)<4.5){const c=Math.max(1,Math.round(d*F.chain));o.hp-=c;o.fl=.12;pop(o.x,2.3,o.z,c,'weak');for(let i=1;i<6;i++)V.burst(e.x+(o.x-e.x)*i/6,1.3,e.z+(o.z-e.z)*i/6,0xF5AD16,2,1,.12,0,.25);if(o.hp<=0)killE(o)}}
 else if(id==='fuji'){if(e.st==='move')e.cd+=F.fujiDelay;else if(e.st==='rec')e.t-=F.seal*.5;V.burst(e.x,1.8,e.z,0xB39AD0,8,1.2,.15,-1,.6)}
 else if(id==='rindou'){if((e.st==='rec'||e.st==='stun')&&e.sealed!==e.aid){e.sealed=e.aid;e.t-=F.seal;pop(e.x,2.8,e.z,'封印','star');V.ring(e.x,.4,e.z,0x8A74B8,2.4)}}
 else if(id==='kaki'){e.burn=F.burn.n;e.bt=e.bt||0}}
function player(){const[ix,iz]=moveIn(),im=hyp(ix,iz);p.t+=DT;p.inv=Math.max(0,p.inv-DT);G.grace=Math.max(0,G.grace-DT);G.trCd=Math.max(0,G.trCd-DT);
 for(const k of['x','a','b'])if(edge[k]){p.bk=k;p.buf=P.buf+DT}p.buf-=DT;if(p.buf<=0)p.bk='';
 if(edge.c){openPal();return}
 status();
 if(edge.r){if(BT.on)BT.star();else openTrace()}
 const at=p.st==='atk'&&P.atk[p.n],f=Math.round(p.t*60);
 const can=p.st==='idle'||p.st==='guard'||(at&&f>=at.su+at.ac+3);
 if(p.bk==='b'&&(can||(at&&(f<at.su||f>=at.su+at.ac))||p.st==='parry')){p.bk='';if(im>.25)p.a=Math.atan2(ix,iz);else p.back=true;p.da=im>.25?p.a:p.a+PI;setSt('dodge');se('dodge');V.burst(p.x,.3,p.z,0xbfd0ff,7,2,.12,0,.35)}
 else if(p.bk==='a'&&(can||(at&&(f<at.su||f>=at.su+at.ac)))){p.bk='';const e=nearest(9);if(e)faceTo(e);setSt('guard');p.gd=0;}
 else if(p.bk==='x'&&can){p.bk='';startAtk()}
 let sp=0;
 if(p.st==='idle'){sp=im*P.speed;if(im>.15)p.a+=wrap(Math.atan2(ix,iz)-p.a)*.32}
 else if(p.st==='guard'){p.gd+=DT;sp=im*1.6;if(!hold.a&&p.gd>.2)setSt('idle')}
 else if(p.st==='dodge'){const q=p.t/P.dodge;go(p,Math.sin(p.da)*P.dodgeSpd*(1.25-q*.8)*DT,Math.cos(p.da)*P.dodgeSpd*(1.25-q*.8)*DT);if(p.t>=P.dodge)setSt('idle')}
 else if(p.st==='atk'){const e=nearest(4.2),d=e?hyp(e.x-p.x,e.z-p.z)-e.d.r:9;if(f<=at.su+at.ac&&d>.75)go(p,Math.sin(p.a)*(e?6.5:3)*DT,Math.cos(p.a)*(e?6.5:3)*DT);
  if(f>=at.su&&!p.slashed){p.slashed=true;se('slash',p.n);const c=DATA.colors[p.col].hex;V.slash(p.x,1.15,p.z,p.a,[.25,-.3,1.35][p.n],c,[1,1.05,1.2][p.n],p.n===1?-1:1)}
  if(f>=at.su&&f<at.su+at.ac)for(const e of alive())if(!p.hit.has(e)){const dx=e.x-p.x,dz=e.z-p.z,d=hyp(dx,dz);if(d-e.d.r<P.reach-.4+(DATA.colors[p.col].id==='wakatake'?DATA.fx.wind.reach:0)&&Math.abs(wrap(Math.atan2(dx,dz)-p.a))<P.arc){p.hit.add(e);hitE(e,at.dmg)}}
  if(f>=at.su+at.ac+at.re)setSt('idle')}
 else if(p.st==='hurt'){go(p,p.vx*DT,p.vz*DT);p.vx*=.88;p.vz*=.88;if(p.t>.35)setSt('idle')}
 else if(p.st==='parry'){if(p.t>.22||p.bk==='x'){if(p.bk==='x'){p.bk='';setSt('idle');startAtk()}else setSt('idle')}}
 if(sp>.1){const a=Math.atan2(ix,iz);go(p,Math.sin(a)*sp*DT,Math.cos(a)*sp*DT);const o=p.wt;p.wt+=sp*DT*2.0;if(Math.floor(o/PI)!==Math.floor(p.wt/PI))se('step')}p.sp=sp;
 for(const e of alive()){const dx=p.x-e.x,dz=p.z-e.z,d=hyp(dx,dz),m=e.d.r+.35;if(d<m&&d>.01&&p.st!=='dodge'&&!(e.mv&&e.mv.k==='dash'&&e.st==='act'))go(p,dx/d*(m-d),dz/d*(m-d))}}
function hurt(dmg,e,mv){if(G.grace>0||G.cine||p.st==='dead')return;
 if(p.st==='dodge'&&p.t>=P.iA&&p.t<=P.iB+.03){if(p.t0!==e.aid){p.t0=e.aid;pop(p.x,2.2,p.z,'見切り','weak');V.burst(p.x,1,p.z,0xbfd0ff,8,3,.1,0,.3)}return}
 if(p.inv>0)return;
 if(DATA.colors[p.col].id==='ai'&&p.shCd<=0&&p.st!=='guard'){p.shCd=DATA.fx.barrierCd;p.inv=.7;se('guard');pop(p.x,2.3,p.z,'結界','star');V.ring(p.x,1,p.z,0x7fb0ff,3);return}
 if(p.st==='guard'){faceTo(e);if(mv.parry&&p.gd<=(save.easy?.4:P.parry)+DT){G.slow=.45;flash('#fff4c0',.5);p.par++;star();se('parry');G.hs=6;G.shake=.12;setSt('parry');e.st='stun';e.t=0;e.stun=e.k==='boss'?1.7:1.5;e.wasP=true;pop(e.x,2.6,e.z,'受け流し','star');V.burst((p.x+e.x)/2,1.3,(p.z+e.z)/2,[0xffffff,0xffe9a8,0xffc65c],26,7,.13,5,.5);V.ring((p.x+e.x)/2,1.2,(p.z+e.z)/2,0xffe9a8,3);return}
  if(mv.parry)pop(p.x,2.7,p.z,'おすのが早かった','dull');dmg=Math.round(dmg*(DATA.colors[p.col].id==='kuchiba'?DATA.fx.earthGuard:P.guardCut));se('guard');p.inv=.35;V.burst(p.x,1.2,p.z,0xc9d4ff,8,3,.1)}
 else{se('hurt');if(mv.parry)pop(p.x,2.7,p.z,'Aを押してなかった','dull');p.hits++;p.inv=.8;setSt('hurt');const a=Math.atan2(p.x-e.x,p.z-e.z),kv=DATA.colors[p.col].id==='kuchiba'?0:7;p.vx=Math.sin(a)*kv;p.vz=Math.cos(a)*kv;G.hs=4;G.shake=.3;V.burst(p.x,1.2,p.z,[0xff6a5a,0x2a2045],14,5,.15);if(mv.parry)hintOnce('hp','「受」が光ったら '+kn('A','Z')+' で受け流す',2.4);else hintOnce('hd','赤い床は '+kn('B','スペース')+' で避ける',2.4)}
 if(practice)dmg=Math.max(1,Math.round(dmg*.25));p.hp=Math.max(practice?1:0,p.hp-dmg);pop(p.x,2,p.z,'-'+dmg,'hurt');if(p.hp<=0&&BT.on){BT.lose();return}if(p.hp<=0){setSt('dead');finish('defeat')}}

/* ---------------- 怪異 ---------------- */
let aid=0;
function spawn(k,x,z){let d=DATA.enemies[k];if(save.easy){const m=d.moves.map(q=>({...q,tell:q.tell*1.3,rec:q.rec*1.3}));d={...d,moves:m,...(k==='boss'?{hp:300,half:150}:{})}}if(!G.hint.first){G.hint.first=1;if(p.star<3){p.star=3;hc=''}setTimeout(()=>{if(gs==='play')toast(`必殺技が使える！ ${kn('「星筆」','R')}を押そう`,3)},2400)}
 const e={k,d,x,z,a:PI,hp:d.hp,st:'spawn',t:0,cd:1,v:V.mkEnemy(k),fl:0,kx:0,kz:0,bar:d.barrier||0,mi:0};G.en.push(e);V.burst(x,1,z,[0x1a1238,0xD84335],24,4,.2,0,.8);return e}
const open=e=>e.st==='rec'||e.st==='stun';
function hitE(e,b){if(e.st==='merge'){pop(e.x,3.2,e.z,'届かない','dull');return}const c=p.col,x=e.x,z=e.z;let d,w=false,cls='';G.shake=Math.max(G.shake,.08);
 if(e.bar>0){G.hs=3;if(c===0){e.bar--;se('weak');pop(x,3.2,z,e.bar?'ひび':'結界 解除','weak');V.burst(x,1.8,z,[0xEDE1CB,0xffffff],20,5,.16);if(!e.bar){e.st='stun';e.t=0;e.stun=1.8;se('big');G.shake=.35;V.ring(x,1.5,z,0xEDE1CB,5);toast('結界がほどけた。今だ、斬れ！',2)}}else{se('dull');pop(x,3.2,z,'弾かれた','dull');hintOnce('bar','白い結界。手紙の「布そのままの色」で斬れ',3)}return}
 w=c===e.d.weak;d=b*(w?DATA.weak:DATA.colors[c].id==='shu'?DATA.fx.shu:1);const o=open(e);if(!o){d*=e.k==='boss'?DATA.dullBoss:DATA.dull;cls='dull'}else if(w||e.k==='boss')cls='weak';d=Math.max(1,Math.round(d));
 if(w){p.wk++;if(p.wk===3){star();p.wk=0}}
 e.hp-=d;e.fl=.12;G.hs=p.n===2?5:3;se(o||w?(w?'weak':'hit'):'dull');const a=Math.atan2(x-p.x,z-p.z),kb=(e.k==='boss'?.8:o?2.2:3.4)*(DATA.colors[c].id==='wakatake'?DATA.fx.wind.kb:1);e.kx=Math.sin(a)*kb;e.kz=Math.cos(a)*kb;
 pop(x+(Math.random()-.5)*.6,e.k==='boss'?3:2.1,z,d,cls);V.burst(x,e.k==='boss'?1.8:1.1,z,o?[DATA.colors[c].hex,0xffffff,0x1a1238]:[0x1a1238,0x4b3f78],o?16:7,o?6:3.5,.15);
 if(!o&&!w&&e.k!=='boss')hintOnce('wk',`敵の頭の紋と同じ色に。${kn('色ボタン','Q')}で切替`,3);
 colorHit(e,d);if(e.hp<=0&&e.st!=='dead')killE(e)}
function killE(e){e.st='dead';e.t=0;e.hp=0;for(const k in e.v.tele)e.v.tele[k].visible=false;se('big');G.hs=8;G.shake=.3;V.burst(e.x,1.3,e.z,[0x1a1238,0xf3e9d6,0xffe9a8],40,6,.2,2,1);V.ring(e.x,.3,e.z,0xffe9a8,5);
 if(!G.hint.kill){G.hint.kill=1;KIDS.unlock('はじめての勝利')}if(e.k==='boss')bossDown();else if(!alive().length&&G.q===3){G.q=4;toast('幕が消えた。東の広場へ',3);se('ok')}}
function inHit(e,m){const g=e.big?DATA.boss2.reach:1,dx=(p.x-e.x)/g,dz=(p.z-e.z)/g,d=hyp(dx,dz),r=Math.abs(wrap(Math.atan2(dx,dz)-e.a));if(m.k==='fan')return d<m.len+.2&&r<m.half+.08;if(m.k==='ring')return d<m.len+.2;if(m.k==='spit'){const f=dx*Math.sin(e.a)+dz*Math.cos(e.a),s=Math.abs(dx*Math.cos(e.a)-dz*Math.sin(e.a));return f>0&&f<Math.min(m.len,m.len*e.t/m.act*1.8)+.2&&s<m.wid/2+.25}if(m.k==='line'){const f=dx*Math.sin(e.a)+dz*Math.cos(e.a),s=Math.abs(dx*Math.cos(e.a)-dz*Math.sin(e.a));return f>-.3&&f<m.len+.2&&s<m.wid/2+.25}return d<(e.d.r+.75)/g}
function enemies(){const busy=G.en.some(e=>e.st==='tell'||e.st==='act');
 for(const e of G.en){e.t+=DT;e.fl=Math.max(0,e.fl-DT);go(e,e.kx*DT,e.kz*DT,e);e.kx*=.86;e.kz*=.86;const dx=p.x-e.x,dz=p.z-e.z,d=hyp(dx,dz),ta=Math.atan2(dx,dz),m=e.mv;
  if(e.k==='boss'&&!e.big&&!e.bar&&e.hp>0&&e.hp<=e.d.half&&(e.st==='move'||e.st==='rec'||e.st==='stun')){e.st='merge';e.t=0;e.big=true;e.kx=e.kz=0;toast('紙と墨が、ひとつに集まる……',2.2);se('big');G.shake=.3;continue}
  if(e.st==='merge'){e.a=ta;if(Math.random()<.5){const a=Math.random()*6.28;V.burst(e.x+Math.sin(a)*3,1+Math.random()*2,e.z+Math.cos(a)*3,[0x1a1238,0xf3e9d6],2,1,.22,-1,.6)}
   if(e.t>=DATA.boss2.merge){e.st='move';e.t=0;e.cd=.8;e.d={...e.d,r:DATA.boss2.r};e.mi=0;toast('宵面が巨大化した！',2);se('big');se('slash',2);G.shake=.5;V.ring(e.x,.3,e.z,0xD84335,6);V.ring(e.x,1.8,e.z,0xEDE1CB,4);V.burst(e.x,2,e.z,[0x1a1238,0xf3e9d6,0xD84335],60,8,.24,3,.9)}continue}
  if(e.st==='spawn'){e.a=ta;if(e.t>.7){e.st='move';e.t=0;e.cd=.35+G.en.indexOf(e)*.9}}
  else if(e.st==='move'){e.a+=wrap(ta-e.a)*.12;e.cd-=DT;const mvs=e.d.moves.filter(q=>!q.phase2||e.hp<=e.d.half);const nx=mvs[e.mi%mvs.length],want=nx.range*.72;const s=e.d.spd*(d>9||south(p.x,p.z)!==south(e.x,e.z)?0:d>want?1:d<want*.55?-.7:0),o=Math.sin(T*.9+e.x)*.7;go(e,(Math.sin(ta)*s+Math.cos(ta)*o)*DT,(Math.cos(ta)*s-Math.sin(ta)*o)*DT,e);
   if(e.cd<=0&&d<nx.range&&south(p.x,p.z)===south(e.x,e.z)&&!G.en.some(q=>q.st==='tell'||q.st==='act')&&G.grace<=0){e.mv=nx;e.mi++;e.st='tell';e.t=0;e.a=ta;e.aid=++aid;se(nx.parry?'tellp':'tell');if(nx.parry)hintOnce('tp',`「受」が縮んだ瞬間に ${kn('A','Z')}`,2.4);else hintOnce('td',`赤い床から ${kn('B','スペース')} で外へ`,2.4)}}
  else if(e.st==='tell'){if(m.parry&&e.t<m.tell-.12)e.a+=wrap(ta-e.a)*.3;if(e.t>=m.tell){e.st='act';e.t=0;e.done=false;se(m.k==='dash'?'dodge':'slash',2);if(m.k!=='dash')G.shake=Math.max(G.shake,.18);
    const s=Math.sin(e.a),c=Math.cos(e.a);if(m.k==='line')for(let i=0;i<12;i++)V.burst(e.x+s*i*.42,.5,e.z+c*i*.42,[0xff6a2a,0xffc24a],3,1.6,.24,-3,.45);if(m.k==='fan')for(let i=-4;i<5;i++){const a=e.a+i*.22;for(const r of[1.6,3,4.4])V.burst(e.x+Math.sin(a)*r,.4,e.z+Math.cos(a)*r,[0x1a1238,0x4a3b86],2,2,.24,1,.4)}if(m.k==='ring')V.ring(e.x,.3,e.z,0xff5a48,m.len*(e.big?DATA.boss2.reach:1))}}
  else if(e.st==='act'){if(m.k==='dash'&&!e.done)go(e,Math.sin(e.a)*m.dist/m.act*DT,Math.cos(e.a)*m.dist/m.act*DT,e);if(!e.done&&inHit(e,m)){const h=p.hp,s=p.par,g=p.inv;hurt(m.dmg,e,m);if(p.hp<h||p.par>s)e.done=true}if(e.st==='act'&&e.t>=m.act){e.st='rec';e.t=0}}
  else if(e.st==='rec'){if(e.t>=m.rec){e.st='move';e.t=0;const c=e.d.cd;e.cd=c[0]+Math.random()*(c[1]-c[0])}}
  else if(e.st==='stun'){if(e.t>=e.stun){e.st='move';e.t=0;e.cd=.5}}}
 G.en=G.en.filter(e=>{if(e.st==='dead'&&e.t>.9){e.v.kill();return false}return true})}

/* ---------------- 進行 ---------------- */
function target(){if(G.q===0)return[-19.5,0];if(G.q===1){let b,d=1e9;DATA.clues.forEach((c,i)=>{if(!G.ev[i]){const w=route(c.x,c.z),q=w[2];if(q<d){d=q;b=c}}});return b?[b.x,b.z+.9]:null}if(G.q===3){const e=nearest();return e?[e.x,e.z]:null}if(G.q===4)return[11.5,12];return null}
const south=(x,z)=>z>3.4;
function route(x,z){const s0=south(p.x,p.z),s1=south(x,z),dist=hyp(x-p.x,z-p.z);if(s0===s1){if(s1&&p.x<4&&x>4.5&&p.z<9.5)return[-10.5,11.5,dist];if(s1&&p.x<5&&x>5)return[6,11.6,dist];if(s1&&p.x<-7.5&&p.z<9.2&&x>-7.5)return[-10.5,11.4,dist];return[x,z,dist]}
 const L=-10.5,R=10,dl=hyp(p.x-L,p.z-(s0?9.5:3))+hyp(x-L,z-(s0?3:9.5)),dr=G.q>=4?hyp(p.x-R,p.z-(s0?8:3))+hyp(x-R,z-(s0?3:8)):1e9;const g=dl<=dr?L:R,b=Math.min(dl,dr);if(!s0)return Math.abs(p.x-g)>1.6?[g,2,b]:[g,g===L?10.5:9,b];if(g===L&&p.x>-8.4)return[g,11.4,b];return[g,1.5,b]}
const DOOR={x:-21,z:-6.8};
const calm=()=>!alive().length&&G.q!==3&&G.q!==5;
function board(k){const v=V[k];G.ride=k;G.v=0;G.h=v.rotation.y;clearIn();se('ok');toast(k==='tram'?'左右で運転。Yで降りる':k==='bike'?'Xでチリンチリン、Yで降りる':'スティックで運転。Yで降りる',2.5)}
function leave(){const v=V[G.ride];if(G.ride==='tram'){p.x=v.position.x;p.z=-3.2;if(blocked(p.x,p.z,{x:p.x,z:0}))p.x+=1.2}else{p.x=v.position.x;const z=v.position.z+1.4;p.z=z<=6.8?z:v.position.z-1.4;if(inBox(p.x,p.z,.22))p.z=v.position.z}if(G.ride==='bike')parkBike(myBike);G.ride=null;G.v=0;p.sp=0;se('ok');clearIn()}
function enter(){KIDS.discover('cafe','喫茶「星待ち」');G.in=true;G.back={x:p.x,z:p.z};p.x=0;p.z=62.6;p.a=PI;V.cp.set(0,2.6,68);V.lk.set(0,1.2,59.5);se('ok');G.cf={st:'wait',t:0,item:-1,sit:false,sel:0};V.CF.maid.root.position.set(-2.4,0,-.75)}
function visit(d){G.in=true;G.cf=null;G.back={x:p.x,z:p.z};EX.show(d.id);p.x=d.x+(d.id==='mill'?1.95:0);p.z=d.id==='mill'?61.6:62.4;p.a=PI;V.cp.set(d.x,2.8,68);V.lk.set(d.x,1.2,59.5);se('ok');toast(`${d.name}　下へ歩くと外に出る`,2.4);if(d.id!=='jail')KIDS.discover(d.id,d.name)}
function exit(){EX.show(null);endCafe();G.in=false;p.x=G.back.x;p.z=G.back.z;p.a=0;V.cp.set(p.x,4,p.z+7);V.lk.set(p.x,1.4,p.z);se('ok')}
let GK=null;
/* 歩くだけで出入りする（玄関は genkan.js） */
function genkan(){const[ix,iz]=moveIn();
 if(G.in){if(gs==='play'&&iz>.25&&p.z>=roomBox()[3]-.95&&!(PO&&PO.S.mode==='jail')&&!(G.cf&&G.cf.sit)&&!G.dlg.length&&!G.ch&&!G.ask)exit();return}
 GK.update(p.x,p.z,iz,ix,DT,gs==='play'&&calm()&&!G.ride&&!G.dlg.length&&!BT.on&&!(TW&&TW.S.swim)&&p.st!=='dead'&&!(PO&&PO.S.mode==='jail'))}
function drive(){const v=V[G.ride],[ix,iz]=moveIn(),im=Math.min(1,hyp(ix,iz));if(edge.y)return leave();if(edge.x){if(G.ride==='bike')EX.ring();else se(G.ride==='tram'?'tram':'horn')}
 if(G.ride==='tram'){G.v+=ix*5*DT;if(Math.abs(ix)<.2)G.v*=.97;G.v=cl(G.v,-9,9);const x=v.position.x+G.v*DT;const c=V.car.position,hit=Math.abs(c.z+5.5)<1.7&&Math.abs(x-c.x)<4.8&&Math.abs(x-c.x)<Math.abs(v.position.x-c.x);if(!hit)v.position.x=cl(x,-42,40);if(hit||x!==v.position.x)G.v=0}
 else{const bk=G.ride==='bike',turn=bk?3.8:2.8,half=bk?.65:1.25,rad=bk?.22:.35;let t=0;if(im>.2){const d=wrap(Math.atan2(-iz,ix)-G.h);G.h+=cl(d,-turn*DT,turn*DT);t=(bk?7.5:9)*im*Math.max(.25,Math.cos(d))}G.v+=(t-G.v)*Math.min(1,DT*2.5);
  const fx=Math.cos(G.h),fz=-Math.sin(G.h),free=(x,z)=>[-half,0,half].every(k=>{const a=x+fx*k,b=z+fz*k;return a>-188&&a<188&&b>(Math.abs(a)>49?-12:-6.7)&&b<6.7&&!inBox(a,b,rad)&&(!BT.on||a>BT.arena[0]&&a<BT.arena[2])&&(BT.on||!(Math.abs(a-V.tram.position.x)<3.8&&Math.abs(b+5.5)<1.6))&&!(BT.on?[]:CAROBS).some(([c,d,r])=>r>0&&hyp(a-c,b-d)<r+rad)});
  const x=v.position.x+fx*G.v*DT,z=v.position.z+fz*G.v*DT;if(free(x,z)){v.position.x=x;v.position.z=z}else if(free(x,v.position.z))v.position.x=x;else if(free(v.position.x,z))v.position.z=z;else G.v*=-.3;v.rotation.y=G.h}
 p.x=v.position.x;p.z=v.position.z;p.sp=0;if(p.st!=='idle')setSt('idle');let lab='降りる';
 if(G.ride==='tram'){const x=v.position.x,at=V.STOPS.find(s=>Math.abs(s[0]-x)<1.6);if(Math.abs(G.v)>.6)G.dir=Math.sign(G.v);const dir=G.dir||1,nx=(dir>0?V.STOPS.filter(s=>s[0]>x+1.6)[0]:V.STOPS.filter(s=>s[0]<x-1.6).pop());
  if(at&&Math.abs(G.v)<.5){lab=`${at[1]}　停車中／降りる`;if(G.at!==at[1]){G.at=at[1];se('bell');toast(`${at[1]}に停車`,2)}}else{if(!at)G.at='';lab=at?`まもなく ${at[1]}／降りる`:nx?`つぎは ${nx[1]}／降りる`:'終点側／降りる'}}
 G.act={n:lab,x:p.x,y:3.4,z:p.z};A.bgm(lastStage?'rage':'walk')}
/* ---------- 喫茶の注文 ---------- */
const MENU=[['深煎り珈琲','苦みのあとに、ほのかな甘み。','……夜更けに、ちょうどいい。'],['クリームソーダ','翠の泡に、白い月。','……冷たい。星が弾けるみたいだ。'],['カステラ','底のざらめが、自慢の品。','……甘い。少し、肩の力が抜けた。']];
const ob=$('order').querySelector('.cols');MENU.forEach((q,i)=>{const b=document.createElement('button');b.innerHTML=`${q[0]}<small>${q[1]}</small>`;b.onclick=()=>order(i);ob.append(b)});$('orderX').onclick=()=>order(-1);
const selO=()=>[...ob.children].forEach((b,i)=>b.classList.toggle('sel',i===G.cf.sel));
function openOrder(){G.cf.st='menu';G.cf.sel=0;$('order').hidden=false;document.body.classList.add('dl');selO();clearIn()}
function closeOrder(){$('order').hidden=true;document.body.classList.remove('dl')}
function ask(hello){const c=G.cf;c.st='talk';p.x=-2.4;p.z=60.3;p.a=-PI/2;say('マスター',hello?['いらっしゃいませ。喫茶「星待ち」へようこそ。','ご注文は、何にしますか？']:['ご注文は、何にしますか？'],openOrder)}
function order(i){const c=G.cf;if(!c||c.st!=='menu'||paused)return;closeOrder();se('ok');if(i<0){c.st='free';say('マスター',['ごゆっくり、どうぞ。']);return}c.item=i;c.sit=false;V.CF.items.forEach(m=>m.visible=false);say('マスター',[`${MENU[i][0]}ですね。かしこまりました。`,'お好きな席で、お待ちください。'],()=>{c.st='serve';c.t=0;c.sit=true;p.x=-.95;p.z=58.3;p.a=PI/2})}
function endCafe(){if(!G.cf)return;closeOrder();V.CF.items.forEach(m=>m.visible=false);G.cf=null}
function stand(){const c=G.cf;c.sit=false;c.st='free';c.item=-1;V.CF.items.forEach(m=>m.visible=false);p.x=-.9;p.z=60;p.a=0;se('ok');clearIn()}
function cafeStep(){const c=G.cf,m=V.CF.maid.root;c.t+=DT;
 if(c.st==='wait'){if(c.t>.7)ask(true);return true}
 if(c.st==='menu'){if(edge.dl){c.sel=(c.sel+2)%3;selO();se('talk')}if(edge.dr){c.sel=(c.sel+1)%3;selO();se('talk')}if(edge.b)order(-1);else if(edge.x||edge.ok||edge.y)order(c.sel);return true}
 if(c.st==='serve'){if(c.t>3.4){c.st='talk';const it=V.CF.items[c.item];it.visible=true;it.position.set(-.38,.83,-1.55);se('ok');say('女給',[`お待たせしました。${MENU[c.item][0]}です。`],()=>say('朔',['いただきます。',MENU[c.item][2]],()=>{p.hp=P.hp;toast('体力がすっかり戻った',2);say('マスター',['今夜は星がよく見えます。ごゆっくり。'],()=>{c.st='sip'})}))}return true}
 if(c.sit){if(edge.y)stand();return true}
 return false}
function near3(){if(PO&&PO.S.mode==='jail')return PO.near(p);if(canThrow())return{n:`お皿を投げる（${TW.S.plates}）`,f:throwNow,x:p.x,y:2.8,z:p.z};if(!G.in&&!G.en.length&&!G.ride&&KT.stage===2&&Math.abs(p.x-10)<7&&p.z<3&&G.q!==3&&G.q!==5)return{n:'挑む',f:()=>BT.start(),x:p.x,y:2.6,z:p.z};if(EX.room)return EX.inside(p.x,p.z);if(G.in){const c=G.cf;if(c.sit)return{n:'席を立つ',f:stand,x:p.x,z:p.z,y:2.4};if(p.x<-1.6&&p.z<61.6)return{n:'注文する',f:()=>ask(false),x:p.x,z:p.z,y:2.6};return{n:'店を出る',f:exit,x:p.x,z:p.z,y:2.6}}if(G.q===0&&hyp(p.x-V.chiyo.root.position.x,p.z-V.chiyo.root.position.z)<2.6)return{n:'話す',f:talk,x:V.chiyo.root.position.x,z:V.chiyo.root.position.z,y:2};if(G.q===1){for(let i=0;i<3;i++){const c=DATA.clues[i];if(!G.ev[i]&&hyp(p.x-c.x,p.z-c.z)<2.1)return{n:'調べる',f:()=>take(i),x:c.x,z:c.z,y:2}}}
 if(calm()){const po=police().near(p);if(po)return po;const tw=town().near(p);if(tw)return tw;const gp=V.guest.root.position;if(hyp(p.x-gp.x,p.z-gp.z)<2.6)return{n:'話しかける',f:teaTalk,x:gp.x,z:gp.z,y:2};if(CT&&!CT.c.caught&&!G.in&&!G.ride&&hyp(p.x-CT.c.x,p.z-CT.c.z)<2.2)return{n:'猫をつかまえる',f:()=>{CT.tag();toast('黒猫がなついた。しばらくついてくる',2.5)},x:CT.c.x,z:CT.c.z,y:1.4};const ex=EX.near(p.x,p.z);if(ex)return ex;const t=V.tram.position,c=V.car.position;for(const b of V.bikeObjs){const q=b.g.position;if(hyp(p.x-q.x,p.z-q.z)<1.9)return{n:'自転車に乗る',f:()=>ride(b),x:q.x,z:q.z,y:2}}if(Math.abs(p.x-t.x)<3.6&&Math.abs(p.z-t.z)<2.3)return{n:'市電に乗る',f:()=>board('tram'),x:p.x,z:t.z,y:3};if(hyp(p.x-c.x,p.z-c.z)<2.6)return{n:'車に乗る',f:()=>board('car'),x:c.x,z:c.z,y:2.4};}return null}
function teaTalk(){say('お客さん',['ああ、こんばんは。ここのお茶は、本当に美味しいんですよ。','よかったら、一杯いかがです？'],()=>say('朔',['いただきます。……ほっとする味だ。'],()=>{p.hp=P.hp;se('ok');toast('お茶で体力が戻った',2)}))}
function talk(){faceTo(V.chiyo.root.position);say('千代',['今夜、星が七つ消えて、町の想いが迷子になったの。','紬さんに届かなかった手紙を読めれば、きっと帰せる。','手掛かりは三つ。光の粒を追って、探してね。'],()=>{G.q=1;se('ok');toast('手掛かりを三つ集める',2)})}
function take(i){const c=DATA.clues[i];if(G.ev[i])return;G.ev[i]=true;se('star');KIDS.unlock('手掛かり発見');V.burst(c.x,1.4,c.z,0xffe9a8,18,3,.12,0,.7);say(c.name,c.txt,()=>{if(G.ev.every(Boolean)){G.q=2;openChoose()}})}
/* 十二色のパレット（開いている間は時間が止まる） */
const PLAIN={kinari:'きよめる',asagi:'水',yamabuki:'かみなり',sakura:'回復',moegi:'じわじわ回復',fuji:'まどわす',wakatake:'風',rindou:'ふうじる',kaki:'火',kuchiba:'まもり',ai:'バリア',shu:'つよい'};
const pg=document.querySelector('.pg'),PAL=[];DATA.seasons.forEach(([s,ids])=>{const t=document.createElement('b');t.textContent=s;pg.append(t);for(const i of ids){const c=DATA.colors[i],b=document.createElement('button');b.dataset.c=i;b.style.background=c.hex;if(c.id==='ai')b.style.color='#fff';b.innerHTML=`${c.crest} ${c.name}<small>${PLAIN[c.id]}</small>`;b.addEventListener('click',()=>setCol(i));pg.append(b);PAL.push(i)}});
function palSel(){for(const b of pg.querySelectorAll('button'))b.classList.toggle('sel',+b.dataset.c===G.palI)}
function openPal(){if(G.pal||p.st==='dead'||G.cine||G.tr)return;G.pal=true;G.palI=p.col;for(const b of pg.querySelectorAll('button'))b.classList.toggle('lock',!save.cols.includes(+b.dataset.c));$('pal').hidden=false;palSel();clearIn();se('talk')}
function closePal(){G.pal=false;$('pal').hidden=true;clearIn()}
function setCol(i){if(paused)return;if(!save.cols.includes(i)){se('ng');toast('まだ使えない色。手掛かり・かけら・発見で増えるよ',2.2);return}closePal();p.col=i;hudCol();se('link',i%7);V.burst(p.x,1.2,p.z,DATA.colors[i].hex,10,2.5,.11,0,.45)}
$('palX').addEventListener('click',closePal);
function palKeys(){let k=PAL.indexOf(G.palI);if(edge.dl)k+=11;if(edge.dr)k+=1;if(edge.du)k+=9;if(edge.dd)k+=3;G.palI=PAL[k%12];palSel();if(edge.ok||edge.x||edge.y)setCol(G.palI);else if(edge.c||edge.a||edge.b)closePal()}
const cb=document.querySelector('#choose .cols');[0,1,2].forEach(i=>{const o=[1,0,2][i],c=DATA.colors[o],b=document.createElement('button');b.style.background=c.hex;b.innerHTML=`<big>${c.crest}</big>${c.name}<br><span class="small">${c.eff}</span>`;b.dataset.c=o;b.onclick=()=>pick(o);cb.append(b)});
function openChoose(){G.ch={i:0};$('choose').hidden=false;$('clues').innerHTML=DATA.clues.map(c=>c.memo).join('<br>');selC();clearIn()}
const selC=()=>[...cb.children].forEach((b,i)=>b.classList.toggle('sel',i===G.ch.i));
function pick(o){if(!G.ch||paused)return;const c=DATA.colors[o];if(o!==0){G.wrong++;se('ng');$('clues').innerHTML=`<b>${DATA.wrong[c.id]}</b><br>手掛かりをもう一度。<br>${DATA.clues[2].memo}`;return}
 G.ch=null;$('choose').hidden=true;G.q=3;p.col=0;hudCol();se('ok');say('朔',['生成り。飾らない、そのままの想いの色だ。','……来る。縁喰いが嗅ぎつけた。'],()=>{const near=p.z>8.5;spawn('kami',near?cl(p.x+3.5,-12,-1):-7,11.4);spawn('hi',near?cl(p.x-3.5,-12,-1):-3,12);toast(near?'怪異を祓え':'路地に怪異。祓え',2.2)})}
/* 星綴り */
const svg=document.querySelector('#trace svg'),NS='http://www.w3.org/2000/svg';let sv=[];
{const mk=(t,a,q=svg)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);q.append(e);return e};const d=DATA.dipper;mk('polyline',{points:d.map(q=>q.join()).join(' '),fill:'none',stroke:'#7f95d8','stroke-width':.4,'stroke-dasharray':'1.4 1.4'});sv.line=mk('polyline',{points:'',fill:'none',stroke:'#ffe9a8','stroke-width':1.1,'stroke-linecap':'round','stroke-linejoin':'round'});sv.st=d.map(([x,y],i)=>{const h=mk('circle',{cx:x,cy:y,r:5,fill:'#ffe9a8',opacity:.12}),s=mk('path',{d:'M0-3.4L.9-.9 3.4 0 .9.9 0 3.4-.9.9-3.4 0-.9-.9Z',transform:`translate(${x} ${y})`,fill:'#8fa0d8'}),n=mk('text',{x,y:y-5.6,fill:'#EDE1CB','font-size':4.4,'text-anchor':'middle','font-weight':700});n.textContent=i+1;return{h,s,n}})}
function openTrace(){if(G.tr||G.trCd>0||G.cine||p.st==='dead')return;if(p.star<DATA.star.cost){toast('星片が足りない（受け流し・弱点3連で集まる）',1.6);return}if(!alive().length){toast('祓う相手がいない',1.2);return}
 const lim=save.assist||save.easy?DATA.star.limitAssist:touch?DATA.star.limit:DATA.star.limitKey;G.tr={n:0,t:0,lim,pt:null};$('trace').hidden=false;$('trH').textContent=touch?'①から⑦まで、指でなぞる':'マウスでなぞる／矢印キーで次の星の方向へ';clearIn();drawTr();se('star')}
function drawTr(){const t=G.tr;sv.st.forEach((s,i)=>{const on=i<t.n,nx=i===t.n;s.s.setAttribute('fill',on?'#fff3c4':nx?'#ffffff':'#8fa0d8');s.h.setAttribute('opacity',on?.45:nx?.6:.12);s.h.setAttribute('r',nx?7:5);s.n.style.display=save.assist||nx||i===0?'':'none'});const q=DATA.dipper.slice(0,t.n).map(a=>a.join());if(t.pt&&t.n&&t.n<7)q.push(t.pt.join());sv.line.setAttribute('points',q.join(' '))}
function link(){const t=G.tr;se('link',t.n);t.n++;if(t.n===7){G.tr=null;$('trace').hidden=true;starArt()}else drawTr()}
const TRE=$('trace');function trP(e){const r=svg.getBoundingClientRect();return[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*60]}
function trM(e,down){if(!G||!G.tr||paused)return;const ev=!down&&e.getCoalescedEvents?e.getCoalescedEvents():[];for(const c of[...ev,e]){const q=trP(c);let o=G.tr&&G.tr.pt||q;if(down)o=q;let a=0;while(G.tr&&a++<8){const s=DATA.dipper[G.tr.n],dx=q[0]-o[0],dy=q[1]-o[1],l=dx*dx+dy*dy,k=l?cl(((s[0]-o[0])*dx+(s[1]-o[1])*dy)/l,0,1):0,x=o[0]+dx*k,y=o[1]+dy*k;if(hyp(s[0]-x,s[1]-y)<(save.assist?DATA.star.radAssist:DATA.star.rad)){o=[x,y];link()}else break}if(!G.tr)return;G.tr.pt=q}drawTr()}
TRE.addEventListener('pointerdown',e=>{e.preventDefault();try{TRE.setPointerCapture(e.pointerId)}catch(_){}if(G.tr)G.tr.pt=null;trM(e,true)});TRE.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons)trM(e)});for(const t of['pointerup','pointercancel'])TRE.addEventListener(t,()=>{if(G&&G.tr){G.tr.pt=null;drawTr()}});
function trace(){const t=G.tr;t.t+=DT;$('tbar').firstChild.style.transform=`scaleX(${Math.max(0,1-t.t/t.lim)})`;const D={du:[0,-1],dd:[0,1],dl:[-1,0],dr:[1,0]};for(const k in D)if(edge[k]&&G.tr){if(t.n===0){link();break}const a=DATA.dipper[t.n-1],b=DATA.dipper[t.n],x=b[0]-a[0],y=b[1]-a[1];if((x*D[k][0]+y*D[k][1])/hyp(x,y)>.42)link();else se('dull');break}
 if(G.tr&&t.t>t.lim){G.tr=null;$('trace').hidden=true;G.trCd=DATA.star.retry;G.grace=DATA.star.grace;se('ng');toast('星が途切れた。星片は残っている',1.8);clearIn()}}
function starArt(){p.star=0;const e=nearest();if(!e)return;faceTo(e);const d=hyp(e.x-p.x,e.z-p.z);if(d>2.6)go(p,Math.sin(p.a)*(d-2.2),Math.cos(p.a)*(d-2.2));for(const q of alive())for(const k in q.v.tele)q.v.tele[k].visible=false;flash('#ffe9a8',.8);G.cine=1.65;G.art={e,i:0};setSt('star');se('big');toast('北斗　七連斬',1.4);clearIn()}
function cine(){G.cine-=DT;const a=G.art,t=1.65-G.cine;if(a.i<7&&t>.28+a.i*.13){const e=a.e,i=a.i++,ang=p.a+[.9,-.9,.5,-.5,1.3,-1.3,0][i];V.slash(e.x-Math.sin(ang)*1.2,e.k==='boss'?1.7:1.1,e.z-Math.cos(ang)*1.2,ang,[.5,-.6,1.1,-1.1,.2,-.2,1.5][i],0xfff0b8,1.35,i%2?-1:1);se('slash',i);se(i<6?'hit':'big');se('link',i);G.shake=i<6?.12:.45;V.burst(e.x,1.4,e.z,[0xfff0b8,0x9fb4ff,0xffffff],i<6?12:44,i<6?5:9,.16);if(i===6)V.ring(e.x,1,e.z,0xfff0b8,7);
  if(e.bar>0)e.bar=0;const dm=e.st==='merge'?0:DATA.star.dmg[i]*(e.k==='boss'?DATA.star.boss:1);if(e.st!=='dead'){e.hp-=dm;e.fl=.12;pop(e.x+(i%3-1)*.7,2.2+i*.12,e.z,dm,'star');if(e.hp<=0&&i===6)killE(e);else if(e.hp<=0&&i<6)e.hp=.1}}
 if(G.cine<=0){G.cine=0;setSt('idle');G.grace=DATA.star.grace;if(a.e.st!=='dead'){if(a.e.hp<1)killE(a.e);else{a.e.st='stun';a.e.t=0;a.e.stun=1.2}}}}
function bossDown(){G.q=6;gs='ending';G.end=0;$('toast').classList.remove('on');document.body.classList.add('end');A.bgm('');G.cine=0;clearIn();$('boss').hidden=true}
function ending(){const t=G.end+=DT;const ts=V.tsumugi.root;if(t<.1){ts.position.set(p.x+(p.x>12?-6:6),0,p.z-.4)}
 if(t>1.2&&!G.e1){G.e1=1;A.bgm('cafe');say('紬',['この字……。待っていて、よかった。'])}if(t>4.4&&!G.e2){G.e2=1;say('朔',['縁は、切れていなかった。'])}
 if(t>1&&t<4)G.sky=0;if(t>4.6)G.sky=Math.min(1,G.sky+DT/2.6);G.lampK+=((t>1?1.35:.55)-G.lampK)*.02;const k=Math.floor((t-5)/.32);if(k>=0&&k<7&&k!==G.lk){G.lk=k;se('link',k)}
 if(t>9||(t>2.5&&(edge.x||edge.ok)))finish('clear')}
function finish(r){gs='result';if(r!=='clear')G.fin=0;clearIn();$('dlg').hidden=true;G.dlg=[];A.bgm(r==='clear'?'cafe':'');if(r!=='clear')se('ng');
 const t=G.el,sc=(t<130?3:t<150?2:t<170?1:0)+(p.hits===0?2:p.hits<3?1:0)+(p.par>=3?2:p.par?1:0)+(G.wrong?0:1),rk=sc>=7?'特':sc>=5?'優':sc>=3?'良':'可',ft=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}.${Math.floor(s%1*10)}`;let nb=false;
 if(r==='clear'&&!save.story&&!practice&&(!save.best||t<save.best)){save.best=t;save.rank=rk;nb=true}save.tut=true;store();G.res=r;
 const show=()=>{const R=$('res');R.hidden=false;R.children[0].textContent={clear:'手紙は、届いた',defeat:'朔は力尽きた',timeout:'夜が明けてしまった'}[r];$('rank').textContent=r==='clear'?rk:'';$('rmsg').textContent=r==='clear'?(practice?'練習モード（記録なし）':save.story?'物語モード（記録なし）':nb?'最短記録、更新':`最短 ${ft(save.best)}`):r==='defeat'?'光る「受」はA、赤い床はB。色を合わせると一気に崩せる。'.replace('A',kn('A','Z')).replace('B',kn('B','スペース')):'道しるべの矢印に沿うと早い。星綴りは一気に60減らせる。';
  R.querySelector('tbody').innerHTML=[['時間',ft(t)],['受け流し',p.par+'回'],['被弾',p.hits+'回']].map(a=>`<tr><td>${a[0]}</td><td>${a[1]}</td></tr>`).join('');document.body.classList.remove('play')};
 $('retry').hidden=!(r==='defeat'&&G.q===5);if(r==='clear')show();else setTimeout(()=>{if(gs==='result'&&G.res===r)show()},900)}
function quest(){const n=near3();G.act=n;if(edge.y&&n)n.f();if(G.q===4&&inR('plaza',p.x,p.z)&&p.x>6&&p.z>9){G.q=5;spawn('boss',cl(p.x+6,12,16),13);toast('宵面',2);se('big');G.shake=.4;p.x=Math.max(p.x,5);p.z=Math.max(p.z,8.6)}
 A.bgm(G.q===3||G.q===5?'fight':'walk')}

/* 人と重ならないように押し戻す */
function push(){if(BT.on||G.ride||gs!=='play'||G.in&&G.cf&&G.cf.sit)return;const L=[];
 if(EX.room){L.push([EX.room.x+(EX.room.nx||0),59.15,.75])}else if(G.in)L.push([V.CF.maid.root.position.x,V.CF.maid.root.position.z+60,.7]);else{for(const h of[V.chiyo,V.tsumugi,V.guest])L.push([h.root.position.x,h.root.position.z,.75]);for(const h of V.folk)if(h.root.visible)L.push([h.root.position.x,h.root.position.z,.75]);for(const m of KT.movers)L.push([m.x,m.z,.65]);for(const w of V.waiters)if(w.st!=='gone')L.push([w.h.root.position.x,w.h.root.position.z,.7]);}
 for(const[x,z,r]of L){let dx=p.x-x,dz=p.z-z,d=hyp(dx,dz);if(d>=r)continue;if(d<.01){dx=0;dz=1;d=1}const nx=x+dx/d*r,nz=z+dz/d*r;if(ok(nx,nz)){p.x=nx;p.z=nz}else if(ok(p.x,z+(dz<0?-r:r)))p.z=z+(dz<0?-r:r)}}
function step(){T+=DT;if(toT>0&&!paused&&(toT-=DT)<=0)$('toast').classList.remove('on');if(paused)return;
 if(gs==='play'){const free=G.ride||G.in||BT.on||TW&&TW.S.swim;if(!free)G.el+=DT;if(!BT.on&&!save.walkMode){const was=G.left;G.left=Math.max(0,G.left-DT);for(const t of[30,10])if(was>t&&G.left<=t)toast(`大入道の襲来まで ${t}秒`,2.5);
   if(G.left<=0&&!G.en.length&&!G.dlg.length&&!G.ch&&!G.tr&&!G.cine&&!G.pal&&!G.in&&!(TW&&TW.S.swim)&&G.q!==3&&G.q!==5)BT.start()}
  if(G.pal){G.el-=DT;G.left=Math.min(DATA.time,G.left+DT);palKeys()}
  else if(G.ask){askStep();p.sp=0;if(p.st!=='idle'&&p.st!=='dead')setSt('idle');G.act=null}
  else if(G.dlg.length){G.dt+=DT;if(((edge.y||edge.x||edge.ok)&&G.dt>.12)||save.auto&&G.dt>5){G.dlg.shift();G.dt=0;showDlg();if(!G.dlg.length){const f=G.then;G.then=null;for(const k in edge)delete edge[k];f&&f()}}p.sp=0;if(p.st!=='idle'&&p.st!=='dead')setSt('idle')}
  else if(G.ch){if(edge.dl){G.ch.i=(G.ch.i+2)%3;selC();se('talk')}if(edge.dr){G.ch.i=(G.ch.i+1)%3;selC();se('talk')}if(edge.x||edge.ok||edge.y)pick(+cb.children[G.ch.i].dataset.c)}
  else if(G.tr)trace();
  else if(G.cine)cine();
  else if(G.hs>0){G.hs--;for(const k of['x','a','b'])if(edge[k]){p.bk=k;p.buf=P.buf+.05}}
  else if(G.ride){p.inv=Math.max(0,p.inv-DT);drive();if(BT.on){BT.step(DT);if(BT.on&&G.ride==='car')BT.ram(V.car.position,G.v,DT,v=>{G.v*=v;G.shake=.5})}}
  else if(TW&&TW.swimStep(DT,edge.y||edge.ok,edge.x||edge.a||edge.y||edge.ok)){const l=TW.swimLabel();G.act=l?{n:l,x:p.x,y:3,z:p.z}:null}
  else if(G.in&&G.cf&&cafeStep()){p.sp=0;if(p.st!=='idle')setSt('idle');G.act=G.cf&&G.cf.sit&&G.cf.st==='sip'?{n:'席を立つ',x:p.x,y:2.4,z:p.z}:null}
  else{player();push();genkan();KIDS.step(p.x,p.z,!G.in);if(gs==='play'){if(BT.on){BT.step(DT);const c=V.car.position;const nc=hyp(p.x-c.x,p.z-c.z)<2.6,th=!nc&&canThrow();G.act=nc?{n:'車に乗る',x:c.x,y:2.4,z:c.z}:th?{n:`お皿を投げる（${TW.S.plates}）`,x:p.x,y:2.8,z:p.z}:null;if(G.act&&edge.y)nc?board('car'):throwNow()}else{enemies();if(gs==='play')quest()}}}
 }else if(gs==='ending'){if(G.dlg.length){G.dt+=DT;if(G.dt>2.8){G.dlg=[];showDlg()}}for(const e of G.en){e.t+=DT}G.en=G.en.filter(e=>{if(e.t>.9){e.v.kill();return false}return true});p.sp=0;p.t+=DT;if(p.st!=='idle')setSt('idle');ending()}
 for(const k in edge)delete edge[k]}

/* ---------------- 描画 ---------------- */
const L=(a,b,k)=>a+(b-a)*k;
function posePlayer(dt){const h=V.saku,g=h.root,s=p.st,f=p.t*60;g.position.set(p.x,0,p.z);g.rotation.y+=wrap(p.a-g.rotation.y)*(s==='idle'?.4:.75);const fight=G.en.length>0||BT.on||s!=='idle';let q={},k=.3;
 const armed=fight||gs==='ending'&&G.end<1;h.J.sw.visible=armed;h.J.hl.visible=!armed;
 if(s==='idle'||s==='guard'){const m=cl((p.sp||0)/P.speed,0,1);q=m>.05?V.walk(p.wt,m):{y:Math.sin(T*2)*.008-.01,bx:Math.sin(T*2)*.015,by:.08,sp:.07,hy:-.08};if(fight&&s==='idle')Object.assign(q,{grip:1,rx:-.62+(m>.05?q.rx*.15:0),ry:.52,re:-.95,lx:-.85,ly:-.55,le:-.8,by:-.25+(q.by||0),y:(q.y||0)-.07,ak:(q.ak||0)+.22,ck:(q.ck||0)+.22,ax:(q.ax||0)-.28,cx:(q.cx||0)+.12});if(s==='guard'){Object.assign(q,{grip:1,rx:-1.2,ry:.72,re:-1.05,rh:-.5,lx:-1.25,ly:-.5,le:-1,bx:-.06,y:-.12,ax:-.4,ak:.5,cx:.25,ck:.35});k=.6}}
 if(s==='parry'){q={grip:1,rx:-2.1,ry:.15,re:-.75,rh:-.4,lx:-.6,lz:.7,le:-.4,by:-.5,bx:-.12,y:-.05,ax:-.35,ak:.3,cx:.35,ck:.2};k=.7}
 if(s==='atk'){const a=P.atk[p.n],w=f<a.su,r=f>a.su+a.ac;const W=[{by:-1.05,rx:-1.35,ry:-.15,re:-.9,bx:.02},{by:1.05,rx:-1.4,ry:.95,re:-.95,bx:.02},{by:-.15,rx:-2.75,ry:.3,re:-.9,bx:-.2}][p.n],H=[{by:1.0,rx:-1.35,ry:.75,re:-.35,bx:.16},{by:-1.0,rx:-1.45,ry:-.1,re:-.35,bx:.16},{by:.2,rx:-.7,ry:.45,re:-.3,bx:.5}][p.n];q=w?{grip:1,...W,y:-.1,ax:-.15,ak:.35,cx:.2,ck:.4,lx:-.9,le:-.9}:{grip:1,...H,y:-.17,ax:-.75,ak:.6,cx:.6,ck:.25,lx:-.5,lz:.6,le:-.5};k=w?.5:r?.28:.72;if(p.n===1){[q.ax,q.cx]=[q.cx,q.ax];[q.ak,q.ck]=[q.ck,q.ak]}if(f>a.su+a.ac+9)q.y=-.08;q.hy=-(q.by||0)*.6}
 if(s==='dodge'){q={y:-.34,bx:.65,ax:-1.1,ak:1.5,cx:.5,ck:1.2,rx:.7,lx:.5,re:-.5,le:-.6,fx:p.da!==p.a?-.35:.2};k=.55}
 if(s==='hurt'){q={y:-.1,bx:-.4,hx:-.3,rx:-.5,rz:-.8,lx:-.5,lz:.8,ax:-.4,cx:.2,ak:.4};k=.6}
 if(s==='dead'){q=p.t<.45||(p.t+=dt)<.5?{y:-.42,bx:.5,ax:-.2,ak:1.75,cx:-.1,ck:1.75}:{y:-.46,bx:.95,hx:.5,ax:-.2,ak:1.95,cx:-.1,ck:1.95,rx:-.5,lx:-.5};k=.14}
 if(s==='star'){const i=G.art?G.art.i:0;q=i===0?{by:-.7,rx:-1.2,ry:-1,re:-1.2,y:-.22,ax:-.6,ak:.8,cx:.5,ck:.6,lx:-.8,le:-1}:{by:i%2?.95:-.95,rx:i%3?-1.5:-2.4,ry:i%2?1.2:-1.1,re:-.2,y:-.18,ax:i%2?-.8:.5,ak:.5,cx:i%2?.5:-.8,ck:.5,bx:.25,lz:.7};k=.6}
 if(gs==='ending'&&G.end>1.4){const u=Math.min(1,(G.end-4.8));q={rx:-.2,lx:-.2,hx:u>0?-.45*u:0,bx:u>0?-.08*u:.0}}
 if(gs==='title')q={by:.25,hx:-.28,hy:-.1,rx:.05,lx:-.15,le:-.5,y:Math.sin(T*1.6)*.008,sp:.08};
 if(G.ride==='bike'){const b=V.bike,h=b.rotation.y;for(const w of myBike.wheels)w.rotation.z-=(G.v||0)*dt/.43;const ph=(G.ph=(G.ph||0)+(G.v||0)*dt*2.2),a=Math.sin(ph)*.38,c=Math.cos(ph)*.38;q={y:-.08,bx:.3,hx:-.2,ax:-.95+a,ak:1.15+c,cx:-.95-a,ck:1.15-c,rx:-.95,ry:.12,re:-.35,lx:-.95,ly:-.12,le:-.35};g.position.set(b.position.x-Math.cos(h)*.28,.2,b.position.z+Math.sin(h)*.28);g.rotation.y=h+PI/2;k=.5}if(G.in&&G.cf&&G.cf.sit){const sip=G.cf.st==='sip'?Math.max(0,Math.sin(T*1.1)):0;q={y:-.36,ax:-PI/2,cx:-PI/2,ak:PI/2,ck:PI/2,rx:-.75-sip*.7,ry:.35,re:-1.2-sip*.7,lx:-.5,le:-.9,hx:-sip*.08,hy:Math.sin(T*.3)*.2};g.rotation.y=PI/2;k=.15}h.pose(q,1-Math.pow(1-k,dt*60));h.wind(T,s==='dodge'?1:s==='atk'?.7:cl((p.sp||0)/6,0,1));h.root.visible=!(p.inv>0&&s!=='guard'&&Math.floor(T*14)%2&&save.shake)}
const fk=[{x:-14,d:1,z:5.2,s:1.25,w:0},{x:4,d:-1,z:-2.7,s:1.05,w:0},{x:-3,d:1,z:-.4,s:2,w:0}];let tT=0;
/* 千代の稽古：店先を歩く→抜いて型を振る */
const KATA=[
 {q:{rx:-.75,ry:.35,re:-.75,lx:-.85,ly:-.55,le:-.8,by:-.25,y:-.07,ak:.35,ck:.3,ax:-.35,cx:.2},t:.7},
 {q:{rx:-2.95,ry:-.1,re:-.7,lx:-2.7,le:-.8,bx:-.2,y:-.02,ax:-.3,cx:.25},t:.55},
 {q:{rx:-.65,ry:.2,re:-.05,lx:-.5,le:-.5,bx:.45,y:-.18,ax:-.7,ak:.6,cx:.55},t:.45,cut:1.35},
 {q:{by:-.95,rx:-1.35,ry:-1.1,re:-.7,y:-.1,ax:-.2,ak:.35,cx:.25,ck:.35,lx:-.9,le:-.9},t:.45},
 {q:{by:.9,rx:-1.35,ry:1.2,re:-.1,y:-.17,ax:-.7,ak:.6,cx:.6,lx:-.5,lz:.6},t:.45,cut:.1},
 {q:{by:-.5,rx:-1.55,ry:.5,re:-.05,y:-.2,bx:.2,ax:-.85,ak:.7,cx:.7,lx:.4,lz:.5},t:.6},
 {q:{rx:-.35,ry:.1,re:-.15,bx:.12,y:-.2,ax:-.4,ak:.55,cx:.35,ck:.4},t:.6},
 {q:{by:-.3,rx:-2.0,ry:1.2,re:-.9,lx:-1.2,le:-1,y:-.12,ax:-.3,cx:.3},t:.5,cut:-.6}];
let kt=0,ki=0;
function drill(dt){const c=V.chiyo,cr=c.root;kt+=dt;const cyc=(T%14);
 if(cyc<5){const x=-19.5+Math.sin(cyc/5*PI*2)*1.6,d=Math.cos(cyc/5*PI*2);cr.position.set(x,0,-1.8);cr.rotation.y+=wrap((d>0?PI/2:-PI/2)-cr.rotation.y)*.12;c.J.sw.visible=false;c.J.hl.visible=true;c.pose(V.walk(T*5,.45),.3);ki=0;kt=0;return}
 cr.rotation.y+=wrap(.5-cr.rotation.y)*.1;c.J.sw.visible=true;c.J.hl.visible=false;
 const k=KATA[ki];c.pose(k.q,k.cut!==undefined?.45:.14);
 if(kt>k.t){kt=0;ki=(ki+1)%KATA.length;const n=KATA[ki];if(n.cut!==undefined&&gs==='play'&&Math.abs(p.x-cr.position.x)<14)V.slash(cr.position.x,1.1,cr.position.z,cr.rotation.y,n.cut,0xffb8c4,.7,n.cut<0?-1:1)}}
/* ---------- 問いと選択肢 ---------- */
const askBox=document.createElement('div');askBox.id='ask';askBox.hidden=true;$('order').parentNode.append(askBox);
const selA=()=>[...askBox.querySelectorAll('button')].forEach((b,i)=>b.classList.toggle('sel',i===G.ask.sel));
function choose(title,opts,cb){G.ask={sel:0,t:0,cb,n:opts.length,py:0};askBox.textContent='';const h=document.createElement('b');h.textContent=title;askBox.append(h);opts.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o;b.onclick=()=>answer(i);askBox.append(b)});askBox.hidden=false;document.body.classList.add('dl');selA();clearIn()}
function answer(i){const a=G.ask;if(!a||paused||a.t<.35)return;G.ask=null;askBox.hidden=true;document.body.classList.remove('dl');clearIn();a.cb(i)}
function askStep(){const a=G.ask;a.t+=DT;const y=stick.y>.5?1:stick.y<-.5?-1:0;if(edge.dl||edge.du||y<0&&a.py>=0){a.sel=(a.sel+a.n-1)%a.n;selA();se('talk')}else if(edge.dr||edge.dd||y>0&&a.py<=0){a.sel=(a.sel+1)%a.n;selA();se('talk')}a.py=y;if(edge.x||edge.ok||edge.y)answer(a.sel)}
let PO=null;
const police=()=>PO||(PO=window.__po=window.makePolice(V,KT,{pop,se:n=>se(n),say,toast,p:()=>p,speed:P.speed,busy:()=>!!(TW&&TW.S.swim)||BT.on||G.en.length>0||gs!=='play',indoor:()=>!!G.in,room:()=>G.in&&EX.room?EX.room.id:'',door:id=>EX.doors.find(d=>d.id===id),asking:()=>!!G.ask||G.dlg.length>0,choose,enterRoom:id=>{if(G.ride)leave();if(G.in){endCafe();EX.show(null);G.in=false;p.x=74;p.z=-3.4}visit(EX.doors.find(d=>d.id===id))},leaveRoom:(x,z)=>{exit();p.x=x;p.z=z;V.cp.set(x,4,z+7);V.lk.set(x,1.4,z)},
 jailIn:()=>{leave&&G.ride&&leave();clearIn();const d=EX.doors.find(d=>d.id==='jail');visit(d);G.back={x:52,z:-3.8}},jailOut:(x,z)=>{EX.show(null);G.in=false;p.x=x;p.z=z;p.a=0;V.cp.set(x,4,z+7);V.lk.set(x,1.4,z)}}));
/* ---------- 会話中は、話す人と主人公にカメラを寄せる ---------- */
const wp=new window.THREE.Vector3(),tc=new window.THREE.Vector3(),tl=new window.THREE.Vector3(),tm=new window.THREE.Vector3();let tk=0;
const shown=o=>{for(let q=o;q;q=q.parent)if(!q.visible)return false;return true};
function talkTarget(){if(!G||!p)return null;const L=[V.chiyo,V.tsumugi,V.guest,V.CF.maid,...V.folk,...V.waiters.map(w=>w.h),...EX.doors.map(d=>d.h)].map(h=>h.root);L.push(...KT.movers.map(m=>m.g));if(PO)for(const c of PO.cops)if(c.on)L.push(c.h.root);
 let best=null,bd=5.5;for(const o of L){if(!shown(o))continue;o.getWorldPosition(wp);const d=hyp(wp.x-p.x,wp.z-p.z);if(d<bd){bd=d;best=o}}return best}
function talkCam(dt){const o=G.talkObj,on=gs==='play'&&(G.dlg.length||G.ask)&&o&&shown(o)&&!G.en.length&&!BT.on&&KT.stage!==1&&!(V.cafe.visible&&!G.in);
 if(on){o.getWorldPosition(wp);const sep=hyp(wp.x-p.x,wp.z-p.z),tall=V.cam.aspect<1,mx=(wp.x+p.x)/2,mz=(wp.z+p.z)/2,dist=(tall?3.4:2.7)+sep*(tall?1.2:.5);
  tm.set(mx+(Math.abs(wp.x-p.x)<.6?1.3:0),2.1+sep*.15,mz+dist);tl.set(mx,G.ask?.15:.8,mz);if(tk<=0){tc.copy(tm)}else tc.lerp(tm,Math.min(1,dt*6))}
 tk=cl(tk+(on?dt*2.6:-dt*3.5),0,1);if(tk<=0)return;const e=tk*tk*(3-2*tk);V.cam.position.lerp(tc,e);V.cam.lookAt(wp.copy(V.lk).lerp(tl,e))}
let CT=null,TW=null,lastStage=0,roarT=4,shoutT=0;
const SHOUT=['キャー！','出たぁ！','大入道だ！','逃げろー！','現れた！'];
const town=()=>TW||(TW=window.__tw=window.makeTown2(V,{pop,se:n=>se(n),say,toast,p:()=>p,heal:()=>{p.hp=P.hp},speed:P.speed,bikeNear:()=>{const b=V.bikeObjs[0];if(b&&G.ride!=='bike'){b.g.position.set(179,0,-2.2);b.g.rotation.y=PI/2}},grab:(d,o)=>{if(p.hp>1)hurt(Math.min(d,p.hp-1),{x:o.x,z:o.z,aid:-500-(T|0)},{})},boss:()=>BT.on,bite:()=>BT.plate(12),tall:()=>innerHeight>innerWidth,choose,shake:v=>{G.shake=Math.max(G.shake||0,v)}}));
function drama(dt){if(!dt||gs!=='play')return;const st=BT.on?3:KT.stage;if(st&&!lastStage){KT.panic(9);se('roar');se('scream');shoutT=0;A.bgm('rage');toast('キャー！大入道が現れた！',2.6)}
 if(!st&&lastStage&&!G.en.length)A.bgm('walk');lastStage=st;if(!st)return;A.bgm('rage');
 if(!G.hint.nyudo&&!G.dlg.length&&!G.ch&&!G.tr){G.hint.nyudo=1;say('朔',['大入道……！ 体のまわりの白い面は、迷子になった想いだ。','放っておけば、町の想いも呑まれる。倒して、空へ帰してやる。'])}
 if((roarT-=dt)<=0){roarT=5+Math.random()*3;se('roar');V.shake(.18)}
 if(KT.scared&&(shoutT-=dt)<=0){shoutT=.34;const L=KT.movers.filter(m=>Math.abs(m.x-p.x)<12);const m=L[Math.random()*L.length|0];if(m){pop(m.x,2.3,m.z,SHOUT[Math.random()*5|0],'hurt');if(Math.random()<.35)se('scream')}}}
function lowCam(){if(!BT.on&&KT.stage===1&&gs==='play'&&!G.in){const tall=innerHeight>innerWidth;V.cp.lerp(V.c3(p.x*.4+6,1.1,p.z+(tall?9:7)),.06);V.lk.lerp(V.c3(10,tall?7:6,-10),.08);V.cam.position.copy(V.cp);V.cam.lookAt(V.lk)}}
function throwNow(){const from={x:p.x,z:p.z};if(BT.on)town().throwPlate(from,[BT.x,5,-6],()=>BT.plate(40));else town().throwPlate(from,[10+(Math.random()-.5)*3,8+Math.random()*2,-9.6],()=>{se('roar');V.shake(.3);KT.flash&&KT.flash()})}
const canThrow=()=>TW&&TW.S.plates>0&&(BT.on||!G.in&&!G.ride&&KT.stage===2&&Math.abs(p.x-10)<18)

/* 大入道が屋根にいる間のちょっかい：赤い輪が出て1.3秒後に拳の影が落ちる。Bか歩いてよける。これだけでは倒れない */
const OJ={wait:5,t:0,on:false,g:null,n:0};
function ojama(dt){if(!OJ.g){const T3=window.THREE,g=new T3.Group(),mk=(geo,c,o)=>new T3.Mesh(geo,new T3.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T3.DoubleSide,fog:false}));
  const ring=mk(new T3.RingGeometry(1.55,1.8,36),0xff4a3a,.9),disc=mk(new T3.CircleGeometry(1.55,36),0xff4a3a,.25),fist=mk(new T3.SphereGeometry(.85,14,10),0x3a1a78,.95);ring.rotation.x=disc.rotation.x=-Math.PI/2;ring.position.y=disc.position.y=.06;g.add(ring,disc,fist);g.visible=false;V.sc.add(g);OJ.g=g;OJ.disc=disc;OJ.fist=fist}
 const live=gs==='play'&&!(TW&&TW.S.swim)&&!BT.on&&KT.stage===2&&!G.in&&!G.ride&&!G.dlg.length&&!G.ch&&!G.tr&&!G.cine&&!G.pal&&!G.en.length&&Math.abs(p.x-10)<22;
 if(!live){OJ.on=false;OJ.g.visible=false;OJ.wait=Math.max(OJ.wait,3);return}
 if(!OJ.on){if((OJ.wait-=dt)<=0){OJ.on=true;OJ.t=0;OJ.g.position.set(p.x,0,p.z);OJ.g.visible=true;se('big');if(!OJ.n++)toast('大入道の拳が来る！赤い輪から出よう',2.4)}return}
 OJ.t+=dt;const k=Math.min(1,OJ.t/1.3);OJ.disc.scale.setScalar(.2+.8*k);OJ.fist.position.y=.6+(1-k*k*k)*11;
 if(k>=1){const o=OJ.g.position;OJ.on=false;OJ.g.visible=false;OJ.wait=6+Math.random()*3;V.ring(o.x,.2,o.z,0xb08aff,4);V.burst(o.x,.3,o.z,[0x8a62d8,0xffffff],22,6,.16,6,.5);V.shake(.25);se('gong');
  if(Math.hypot(p.x-o.x,p.z-o.z)<1.8){if(p.hp>1)hurt(Math.min(12,p.hp-1),{x:o.x,z:o.z-.01,aid:-9-OJ.n},{})}}}

function npc(dt){CT=CT||window.makeCat(V,{pop,se:n=>se(n),ok});window.__cat=CT;const c=V.chiyo,cr=c.root;const fig=G.q===3||G.q===5||gs==='ending';
 // 千代：店先を掃いて行き来し、近づくと向き直る
 const near=hyp(p.x+19.5,p.z+1.2)<4.5&&gs!=='title';if(!near)drill(dt);else{c.J.sw.visible=false;c.J.hl.visible=true;cr.rotation.y+=wrap(Math.atan2(p.x-cr.position.x,p.z-cr.position.z)-cr.rotation.y)*.1;const tk=G.dlg.length&&G.dlg[0][0]==='千代';c.pose({rx:-.55,ry:.55,re:-1,lx:-.55,ly:-.55,le:-1,hx:tk?Math.sin(T*5)*.06:0,bx:tk?.06+Math.sin(T*2)*.03:.02},.12)}c.wind(T,.1);
 const t=V.tsumugi,tr=t.root;if(gs==='ending'){const d=hyp(p.x-tr.position.x,p.z-tr.position.z);if(d>1.5){const a=Math.atan2(p.x-tr.position.x,p.z-tr.position.z);tr.position.x+=Math.sin(a)*dt*3.2;tr.position.z+=Math.cos(a)*dt*3.2;tr.rotation.y=a;t.pose(V.walk(T*8,.7),.2)}else t.pose(G.end>4.8?{hx:-.4,lx:-.9,ly:-.5,le:-1.3,rx:-.9,ry:.5,re:-1.3}:{hx:.25,lx:-.9,ly:-.5,le:-1.3,rx:-.9,ry:.5,re:-1.3,bx:.08},.1);p.a=Math.atan2(tr.position.x-p.x,tr.position.z-p.z)}else{const x=9.6+Math.sin(T*.4)*1.3,d=Math.cos(T*.4);tr.position.set(x,0,-1.7);tr.rotation.y+=wrap((Math.abs(d)<.35?0:d>0?PI/2:-PI/2)-tr.rotation.y)*.05;t.pose({...V.walk(T*4,Math.abs(d)*.35),lx:-.8,ly:-.5,le:-1.2,rx:-.8,ry:.5,re:-1.2,hy:Math.sin(T*.7)*.5},.15)}t.wind(T,.1);
 V.folk.forEach((h,i)=>{const f=fk[i];f.x+=f.d*f.s*dt*(fig?1.8:1);if(f.x>30)f.d=-1;if(f.x<-32)f.d=1;f.w+=f.s*dt*(fig?1.8:1)*2.4;{const dx=p.x-f.x,near=gs==='play'&&!G.ride&&!G.in&&Math.abs(dx)<2.2&&dx*f.d>-.8&&Math.abs(p.z-f.z)<1,to=near?(p.z<f.z?1:-1):0;f.off=(f.off||0)+(to-(f.off||0))*Math.min(1,dt*4)}h.root.position.set(f.x,0,f.z+f.off);h.root.visible=!(gs==='title'&&f.x>p.x-1);h.root.rotation.y+=wrap(f.d*PI/2-h.root.rotation.y)*.1;const wq=V.walk(f.w,i===2?1:.65);if(h.umb)Object.assign(wq,{rx:-.55,ry:.25,re:-1.7});h.pose(wq,.4);h.wind(T,.2)});
 CT.update(dt,p,gs==='play'&&!G.ride&&!G.in&&!G.dlg.length,G.in||!!(TW&&TW.S.swim));
 for(const w of V.waiters){const h=w.h,r=h.root,t=V.tram.position,here=gs==='play'&&Math.abs(t.x-w.sx)<1.6&&(G.ride==='tram'&&Math.abs(G.v)<.5);
  if(w.st==='wait'&&here)w.st='board';
  let mv=false;if(w.st==='board'){const tx=t.x+(w.i%2?1.2:-1.2),dx=tx-r.position.x,dz=-4.5-r.position.z,d=hyp(dx,dz);if(d<.12){w.st='gone';se('talk')}else{mv=true;const s=Math.min(d,dt*1.8);r.position.x+=dx/d*s;r.position.z+=dz/d*s;r.rotation.y=Math.atan2(dx,dz)}if(G.ride!=='tram')w.st='wait'}
  if(w.st==='gone'&&Math.abs(t.x-w.sx)>12)w.st='wait',r.position.set(w.x,0,w.z);
  if(w.st==='wait'){const dx=w.x-r.position.x,dz=w.z-r.position.z,d=hyp(dx,dz);if(d>.08){mv=true;const s=Math.min(d,dt*1.2);r.position.x+=dx/d*s;r.position.z+=dz/d*s;r.rotation.y=Math.atan2(dx,dz)}else{const look=Math.abs(t.x-w.sx)<12?Math.atan2(t.x-w.x,-2):(w.i%2?-.5:.5)+Math.sin(T*.35+w.i*2)*.6;r.rotation.y+=wrap(look-r.rotation.y)*.05}}
  r.visible=w.st!=='gone'&&Math.abs(r.position.x-p.x)<20&&!G.in&&gs!=='title';if(r.visible){h.pose(mv?V.walk(T*7+w.i,.55):{y:Math.sin(T*1.6+w.i)*.008,hy:Math.sin(T*.6+w.i*2.3)*.45,rx:w.i===2?-.7:0,re:w.i===2?-1.2:-.25,lx:w.i===5?-.7:0,le:w.i===5?-1.2:-.25,bx:Math.sin(T*.9+w.i)*.02},.18);h.wind(T,mv?.2:0)}}
 V.guest.pose({y:-.42,ax:-PI/2,cx:-PI/2,ak:PI/2,ck:PI/2,rx:-.75-Math.max(0,Math.sin(T*.6))*.45,re:-1.3-Math.max(0,Math.sin(T*.6))*.6,ry:.45,lx:-.6,le:-.9,ly:-.4,hy:Math.sin(T*.23)*.35,hx:-.03},.12);
 if(gs==='title'){V.tram.position.x=p.x-8.5}}
/* 宵面：待機・紙吐き・薙ぎ・合体・巨大化 */
function drawBoss(e,tl,dead){const v=e.v,st=e.st,k=e.mv&&e.mv.k,tell=st==='tell',act=st==='act',spit=k==='spit'&&(tell||act),mg=st==='merge'?e.t/DATA.boss2.merge:-1,big=e.big&&mg<0,n=big?10:6,D=v.D;
 const gather=mg>=0?(mg<.3?mg/.3:mg>.75?(1-mg)/.25:1):0;
 v.core.visible=mg<.12||mg>.82;v.core.position.y=2.1+Math.sin(T*1.8)*.12-(st==='stun'?.5:0);v.core.rotation.x=st==='stun'?.4:spit?(tell?-.35*tl:.12):tell?-.25*tl:act?.35:0;v.core.rotation.y=mg>.82?(1-mg)*30:0;
 v.mouth.scale.set(spit?1+(tell?tl:1)*.5:1,spit?1+(tell?tl*4:5):1,1);
 v.parts.forEach((r,i)=>{r.visible=mg<0||mg<.12||mg>.78;const a=r.userData[0]+Math.sin(T*.7)*.2+(k==='fan'&&act?e.t*14:k==='ring'&&act?e.t*20:0),out=spit?.8:tell?.6+tl*.7:act?1.8:1;r.children.forEach((c,j)=>{c.visible=j<n;const d=.35+j*(big?.3:.27)*out,wig=Math.sin(T*3+i+j*.7)*.13*(1+j*.2),y=big&&j>4?.2+(j-4)*(j-4)*.05+Math.abs(wig):1.75-j*.34+wig+(out-1)*j*.18,aa=a+(big?Math.sin(T*2+i*1.7-j*.5)*.05*j:0);c.position.set(Math.sin(aa)*d,y,Math.cos(aa)*d-.15);c.rotation.set(.3+j*.12+Math.sin(T*3+j+i)*.15,aa,0)})});
 v.pp.forEach((q,i)=>{const a=i*.63-T*(mg>=0?5:1.1),r=mg>=0?.5+(1-gather)*3+i*.08:1.7;q.position.set(Math.sin(a)*r,mg>=0?1.8+Math.sin(T*4+i)*.5:1.4+Math.sin(T*2+i*2)*.6,Math.cos(a)*r);q.rotation.set(T+i,a,Math.sin(T+i))});
 v.orbs.forEach((o,i)=>{o.visible=mg>=.08&&mg<.85;if(!o.visible)return;const a=i*PI/3+mg*16,r=mg<.6?2.6-mg*1.6:Math.max(0,1.64*(1-(mg-.6)/.25));o.position.set(Math.sin(a)*r,1.9+Math.sin(a*2+T*3)*.35,Math.cos(a)*r);o.scale.setScalar(.6+gather*.5+(mg>.7?(mg-.7)*5:0))});
 // 紙吐き：口から紙の渦
 v.spit.visible=spit&&act;if(v.spit.visible){const m=e.mv,len=Math.min(m.len,m.len*e.t/m.act*1.8)/(e.big?DATA.boss2.scale/DATA.boss2.reach:1);for(let i=0;i<70;i++){const u=(i/70+T*2.4)%1,a=i*2.4+T*11,r=.12+u*m.wid*.45;D.position.set(Math.sin(a)*r,1.55-u*.55+Math.cos(a)*r*.7,.5+u*len);D.rotation.set(a,i,a*.5);D.scale.setScalar(.6+u*.8);D.updateMatrix();v.spit.setMatrixAt(i,D.matrix)}v.spit.instanceMatrix.needsUpdate=true}
 v.coil.forEach((t,i)=>{t.visible=spit||mg>=0;if(!t.visible)return;if(mg>=0){t.position.set(0,1.9,0);t.rotation.set(PI/2+Math.sin(T*2+i)*.5,i*.8,T*6);t.scale.setScalar((3.2-i*.6)*(1-gather*.55))}else{const u=((i/4)+T*(act?2.2:.8))%1,q=tell?tl:1;t.position.set(0,1.55-(act?u*.4:0),.55+(act?u*2.6:i*.12));t.rotation.set(0,0,T*9+i);t.scale.setScalar((.18+(act?u*.75:i*.12))*q)}});
 v.sh.visible=v.ring.visible=e.bar>0&&!dead;v.sh.material.opacity=.1+e.bar*.05+Math.sin(T*4)*.02;v.ring.rotation.z=T;v.ring.scale.setScalar(1+Math.sin(T*3)*.04);v.weak.material.opacity=!e.bar&&open(e)?.75+Math.sin(T*12)*.2:0}
function drawEnemies(dt){for(const e of G.en){const v=e.v,g=v.g,dead=e.st==='dead',m=e.mv;const tl=e.st==='tell'?e.t/m.tell:0,big=e.st==='act'?1.12:1;let sy=1,sx=1;if(e.st==='tell'){sy=1-.22*tl;sx=1+.16*tl}if(e.st==='act'){sy=1.18;sx=.92}if(e.st==='stun'){sy=.86+Math.sin(T*16)*.04;sx=1.08}if(e.fl>0){sx*=1.12;sy*=.92}const s=(dead?Math.max(.01,1-e.t/.8):e.st==='spawn'?Math.min(1,e.t/.6):1)*(e.big&&e.st!=='merge'?DATA.boss2.scale:1);
  g.position.set(e.x,(e.st==='stun'?0:Math.sin(T*2.6+e.x)*.07)+(dead?e.t*1.5:0),e.z);g.rotation.y=e.a+(dead?e.t*6:0);g.scale.set(L(g.scale.x,sx*s,.4),L(g.scale.y,sy*s,.4),L(g.scale.z,sx*s,.4));g.rotation.z=e.st==='stun'?Math.sin(T*9)*.1:0;
  v.eyes.color.set(e.st==='stun'||e.st==='rec'?0x7f8cc0:e.st==='tell'?(m.parry?0xfff3c4:0xffffff):0xff5a48);
  if(e.k==='kami'){v.parts.forEach((q,i)=>{const[a,y,r]=q.userData,sharp=e.st==='tell'||e.st==='act';const A=a+T*(sharp?.4:2.2),front=Math.cos(A)>.35;q.position.set(Math.sin(A)*r,sharp?L(q.position.y,1+(i-7)*.09,.2):front?(y<1.1?.3+y*.15:1.8+(y-1.1)*.4):y+Math.sin(T*3+i)*.1,sharp?Math.min(Math.cos(A)*r*.7,-.05):Math.cos(A)*r);q.rotation.set(sharp?-1.25:Math.sin(T*2+i)*.5,sharp?0:A,sharp?a:Math.cos(T+i)*.5)})}
  if(e.k==='hi'){const q=e.st==='tell'?1+tl*.35:1;v.core.scale.setScalar(q);v.fl.scale.setScalar((2.2+Math.sin(T*13)*.25)*(e.st==='tell'?1+tl*1.3:e.st==='rec'?.6:1));v.lm.color.set(e.st==='tell'?0xffe08a:e.st==='rec'||e.st==='stun'?0x8a5038:0xff9a48);v.tongue.rotation.x=-.4+Math.sin(T*5)*.2;v.parts.forEach((q,i)=>{const a=q.userData[0]+T;q.position.set(Math.sin(a)*.2,.42,Math.cos(a)*.2);q.rotation.x=PI+Math.sin(T*4+i)*.3})}
  if(e.k==='boss')drawBoss(e,tl,dead);
  for(const k in v.tele){const h=v.tele[k],on=(e.st==='tell'||(e.st==='act'&&k!=='dash'))&&m.k===k;h.visible=on;if(on){const g2=e.big?DATA.boss2.reach:1;h.scale.set(g2,1,g2);h.position.x=e.x;h.position.z=e.z;h.rotation.y=e.a;h.fill.scale.setScalar(e.st==='act'?1:Math.max(.02,tl))}}
  mark(e,dead)}for(const m of mk)if(!G.en.includes(m.e)){m.e=null;m.a.style.opacity=m.b.style.opacity=0}}
const mk=[0,1,2].map(()=>{const a=document.createElement('div'),b=document.createElement('div');a.className='mark';b.className='wk';$('hud').append(a,b);return{a,b,e:null}});
function mark(e,dead){const m=mk.find(q=>q.e===e)||mk.find(q=>!q.e);if(!m)return;m.e=e;const y=e.k==='boss'?(e.big?5.2:3.9):2.35,[x,Y]=V.proj(e.x,y,e.z);const on=e.st==='tell'&&!dead,q=on?e.mv.parry:0;m.a.textContent=q?'受':'避';m.a.className='mark '+(q?'p':'d');m.a.style.opacity=on?1:0;if(on){const s=1.75-.75*Math.min(1,e.t/e.mv.tell);m.a.style.transform=`translate(${x}px,${Y}px) scale(${s})`}
 const w=DATA.colors[e.d.weak];m.b.style.opacity=!on&&!dead&&w?1:0;if(w){m.b.innerHTML=`<span style="background:${w.hex};color:#141a33;padding:1px 8px">${w.crest} ${Math.ceil(e.hp/e.d.hp*100)}%</span>`;m.b.style.transform=`translate(${x-18}px,${Y}px)`}}
let hc='';
function hud(dt){$('hud').hidden=!(gs==='play'||gs==='ending');if(gs!=='play'&&gs!=='ending')return;const c=Math.ceil(G.left),s=BT.on?'決戦':save.walkMode?'襲来 ていし中':`襲来 ${Math.floor(c/60)}:${String(c%60).padStart(2,'0')}`;const e=G.en.find(q=>q.k==='boss');
 const obj=['千代に話しかける',`手掛かりを集める ${G.ev.filter(Boolean).length}/3`,'手紙の色を選ぶ',`怪異を祓う 残り${alive().length}`,'東の広場へ向かう',e&&e.bar?'結界を解く':'宵面を祓う','手紙を、届ける'][G.q];const ob=BT.on?(BT.down>0?'今だ！頭を斬れ':'大入道を祓え（地面の手を斬る）'):obj;
 const key=[Math.ceil(p.hp),p.star,s,ob,e&&e.hp,e&&e.bar,G.act&&G.act.n].join();if(key!==hc){hc=key;$('hpf').style.transform=`scaleX(${p.hp/P.hp})`;$('hpf').classList.toggle('low',p.hp<=30);[...$('pcs').children].forEach((i,k)=>i.classList.toggle('on',k<p.star));$('starBtn').classList.toggle('on',p.star>=3);$('tm').textContent=s;$('tm').classList.toggle('low',BT.on||G.left<30);$('obj').textContent=ob;$('boss').hidden=!e||gs!=='play';if(e){$('boss').classList.toggle('bar',e.bar>0);$('boss').children[0].textContent=e.bar?`宵面　結界 ${'◇'.repeat(e.bar)}`:'宵面';$('boss').querySelector('i').style.transform=`scaleX(${Math.max(0,e.bar?e.bar/3:e.hp/e.d.hp)})`}}
 const a=G.act&&gs==='play'&&!G.dlg.length?G.act:null;$('act').style.opacity=a?1:0;if(a){$('act').textContent=`${kn('Y','E')}　${a.n}`;const[x,y]=V.proj(a.x,a.y+.5,a.z);$('act').style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`}
 for(const q of pops){if(q.t<=0){continue}q.t-=dt;const[x,y]=V.proj(q.x,q.y+(.8-q.t)*1.1,q.z);q.e.style.opacity=q.t<=0?0:Math.min(1,q.t*4);const k=1+Math.max(0,q.t-.66)*4;q.e.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) scale(${k})`}}
const V3=V.c3(0,0,0),V4=V.c3(0,0,0);
let cafeBack=null;
function camera(dt){const c=V.cam,tall=c.aspect<1;let k=1-Math.pow(.9,dt*60);
 const inCafe=gs==='play'&&G.dlg.length>0&&G.dlg[0][0]==='千代',cr=V.chiyo.root;V.cafe.visible=inCafe||!!G.in&&!EX.room;
 if(EX.room&&gs==='play'){const fx=EX.room.x+(p.x-EX.room.x)*.5;const ml=EX.room.id==='mill',yk=EX.room.id==='yokan';V.cp.lerp(V.c3(ml?EX.room.x:fx,tall?3.6:3,tall?(ml?67.4:yk?68.2:69.6):(ml?65.4:yk?65.8:66.8)),k*.6);V.lk.lerp(V.c3(ml?EX.room.x:fx,ml?.95:yk?1.35:1.1,59.6),k*.6);c.position.copy(V.cp);c.lookAt(V.lk);return}
 if(G.in&&gs==='play'){const o=G.cf,w=o&&G.dlg.length&&G.dlg[0][0]==='マスター'&&!o.sit||o&&o.st==='menu',fx=w?-2.9:o&&o.sit?0:p.x*.6;V.cp.lerp(V.c3(fx*.8,tall?3.4:2.9,tall?69.4:66.6),k*.6);V.lk.lerp(V.c3(fx,1.05,59.4),k*.6);c.position.copy(V.cp);c.lookAt(V.lk);return}
 if(G.ride&&gs==='play'){const v=V[G.ride].position,s=G.ride==='tram'?G.v:Math.cos(G.h)*G.v;const q=G.ride==='bike'&&EX.chase,mx=q?cl((q.x-v.x)*.55,-3,3):s*.3,far=q?3.5:0;V.cp.lerp(V.c3(v.x+(q?mx:0),(tall?5:4.2)+far*.3,v.z+(tall?13:10)+far),k);V.lk.lerp(V.c3(v.x+mx,1.5,v.z),k);c.position.copy(V.cp);c.lookAt(V.lk);return}
 if(inCafe){if(!cafeBack){cafeBack=cr.position.clone();V.cp.set(0,2.5,67);V.lk.set(0,1.3,59)}const u=V.saku.root;u.position.set(-1,0,60.3);u.rotation.y=1.0;cr.position.set(1,0,60.3);cr.rotation.y=-1.0;V.chiyo.J.sw.visible=false;V.chiyo.J.hl.visible=true;
  V.cp.lerp(V.c3(0,tall?2.3:2.1,tall?66.4:65),.04);V.lk.lerp(V.c3(0,1.35,59),.08);c.position.copy(V.cp);c.lookAt(V.lk);return}
 if(cafeBack){cr.position.copy(cafeBack);cafeBack=null;V.cp.set(p.x,4,p.z+7);V.lk.set(p.x,1.4,p.z)}
const wk=!BT.on&&gs==='play'&&!G.in&&!G.en.length&&!G.dlg.length&&!G.cine&&Math.abs(p.x-10)<(watching?7.5:6)&&p.z<2.5;watching=wk;KT.watch(wk);
if(gs==='title'){V3.set(p.x+(tall?6.4:5.4)+Math.sin(T*.2)*.25,tall?2.7:2.5,-.7);V4.set(p.x-14,tall?3.3:3.9,tall?-5.6:-5);k=1-Math.pow(.95,dt*60)}
 else{const b=G.en.find(e=>e.k==='boss'),e=b||nearest(7);let fx=p.x,fz=p.z;if(e){const w=b?.5:.45;fx=L(fx,e.x,w);fz=L(fz,e.z,w*.6)}const C=DATA.cam,D=(tall?C.tall:1)*(b&&b.big?1.12:1)*(b?C.boss:e?C.fight:1)*(G.cine?C.star:1);V3.set(fx,C.h*D+(e?C.fightUp:0),fz+C.back*D);V4.set(fx+(p.sp?Math.sin(p.a)*.7:0),C.look+(b?.35:0),fz-1);if(wk){V3.set(L(p.x,10,.5),tall?3.4:3,p.z+(tall?15.5:10));V4.set(L(p.x,10,.75),tall?6.6:7.4,-10)}if(BT.on){V3.set(L(p.x,BT.x,.25),tall?9.5:7.4,L(p.z,0,.25)+(tall?16.5:12));V4.set(L(p.x,BT.x,.45),tall?2.6:3,-5);k=1-Math.pow(.9,dt*60)}if(gs==='ending'){const u=G.sky*G.sky*(3-2*G.sky);V3.set(p.x,L(3.4,2,u),p.z+L(6.5,7.5,u));V4.set(p.x,L(1.2,6.6,u),p.z-L(1,5,u))}if(gs==='result'&&G.res==='clear'){V3.set(p.x,2,p.z+7.5);V4.set(p.x,6.6,p.z-5)}}
 V.cp.lerp(V3,k);V.lk.lerp(V4,k);c.position.copy(V.cp);if(G.shake>0&&!paused){G.shake=Math.max(0,G.shake-dt*1.6);if(save.shake){c.position.x+=(Math.random()-.5)*G.shake*.6;c.position.y+=(Math.random()-.5)*G.shake*.6}}c.lookAt(V.lk)}
function scene(dt){if(BT.on){for(const h of V.folk)h.root.visible=false;V.tsumugi.root.visible=false;V.cat.g.visible=false;for(const w of V.waiters)w.h.root.visible=false}V.tram.visible=!BT.on;KT.update(paused?0:dt,p.x,!!G.in);LAND.update(p.x,T,p.z);{const z=LAND.zone(p.x);if(z&&gs==='play'&&!G.in&&G.zone!==z[2]){if(G.zone&&!BT.on&&!G.dlg.length)toast(z[2],1.8);G.zone=z[2]}}EX.update(paused?0:dt,T,p.x,p.z,gs==='play'&&!paused&&!G.dlg.length);flee(paused?0:dt);{const q=Math.max(KT.takeShake(),V.takeShake());if(q)G.shake=Math.max(G.shake,q)}const x=V.cam.position.x,z=V.cam.position.z;V.sky.position.set(x,0,z);V.stars.position.set(x,0,z);const up=gs==='title'?1:G.sky,ti=gs==='title',tall=V.cam.aspect<1;V.dip.position.set(x+(ti?(tall?7:24):0),ti?(tall?42:33):gs==='play'?60:44,z-72);V.dip.scale.setScalar(tall?.62:.8);if(ti)V.mo.position.set(x-90,tall?44:27,z+(tall?-7:-6));else V.mo.position.set(x-(tall?20:38),52,z-90);V.mo.lookAt(V.cam.position);V.mog.position.copy(V.mo.position).sub(V.cam.position).multiplyScalar(1.06).add(V.cam.position);
 V.dips.forEach((s,i)=>{const on=ti?1:gs==='play'?0:cl(up*7-i,0,1);s.material.opacity=on*(.85+Math.sin(T*3+i)*.15);s.scale.setScalar(4+on*3)});V.dl.material.opacity=up*.45*(gs==='play'?0:1);V.starM.opacity=gs==='play'?.35:.8;
 V.lightM.color.setScalar(gs==='title'?.95:.4+G.lampK*.55);const lk=ti?1.1:G.lampK;V.lamps.forEach((l,i)=>{const f=lk*(1+Math.sin(T*9+i*3)*.03*(gs==='play'?2:1));const v=ti||(G.ride?!(l.z>p.z&&Math.abs(l.h.position.x-p.x)<11):l.z<p.z+.2||l.z<V.cam.position.z-9);l.g.visible=l.h.visible=l.pm.visible=v;l.h.material.opacity=.75*f;l.f.material.opacity=.5*f;l.g.material.color.setRGB(1,.72+.13*f,.4+.2*f)});const s=[...V.lamps].sort((a,b)=>hyp(a.x-p.x,a.z-p.z)-hyp(b.x-p.x,b.z-p.z));V.pls.forEach((q,i)=>{q.position.set(s[i].x,3.1,s[i].z+.5);q.intensity=34*lk+8});
 V.moon.position.set(p.x-9,16,p.z+9);V.moon.target.position.set(p.x,0,p.z);
 V.trees.forEach(t=>{const dz=t.z-p.z,hide=dz>.5&&dz<13&&Math.abs(t.x-p.x)<8&&gs!=='title',o=hide?0:1;t.m.forEach(m=>{m.opacity+=(o-m.opacity)*.12;m.depthWrite=m.opacity>.6});t.g.visible=t.m[0].opacity>.03&&!(BT.on&&t.z>3);t.f.rotation.z=Math.sin(T*.8+t.x)*.015});
 V.clueObj.forEach((g,i)=>{g.visible=G.q===1&&!G.ev[i];g.position.y=1.25+Math.sin(T*2+i)*.08;g.children[0].rotation.y=T});V.veils.forEach(m=>{const on=G.q>0&&(G.q<4||G.q===5);m.visible=on||m.material.opacity>.02;m.material.opacity+=((on?.82:0)-m.material.opacity)*.08;m.children[0].material.opacity=m.material.opacity;const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(T*3+a.getX(i)*2)*.12);a.needsUpdate=true});
 const tg=gs==='play'&&!G.en.length&&!G.dlg.length&&!G.in?target():null;V.guide.visible=!!tg;if(tg){const w=route(tg[0],tg[1]);V.guide.position.set(p.x,0,p.z);const a=Math.atan2(w[0]-p.x,w[1]-p.z);V.guide.rotation.y+=wrap(a-V.guide.rotation.y)*.2;V.guide.children[0].position.z=1.15+Math.sin(T*5)*.1}
 const D=V.D;V.pt.forEach((q,i)=>{if(q.l>0){q.l-=dt;q.vy-=q.g*dt;q.x+=q.vx*dt;q.y=Math.max(.04,q.y+q.vy*dt);q.z+=q.vz*dt;D.position.set(q.x,q.y,q.z);D.rotation.set(q.r+q.l*6,q.r,q.l*5);D.scale.setScalar(Math.max(0,q.s*Math.min(1,q.l/q.L*1.6)))}else D.scale.setScalar(0);D.updateMatrix();V.pm.setMatrixAt(i,D.matrix)});V.pm.instanceMatrix.needsUpdate=true;
 V.pet.forEach((q,i)=>{q[1]-=dt*(.6+i%5*.12);q[0]+=dt*(.7+Math.sin(T+q[3])*.5);if(q[1]<.03){q[1]=9;q[0]=Math.random()*30-17}const wx=((q[0]-p.x)%30+45)%30-15+p.x,wz=((q[2]-p.z)%30+45)%30-15+p.z;D.position.set(wx,q[1],wz);D.rotation.set(T*2+q[3],T+q[3],T*1.5);D.scale.setScalar(1);D.updateMatrix();V.pe.setMatrixAt(i,D.matrix)});V.pe.instanceMatrix.needsUpdate=true;
 V.inkStep(dt);V.arcs.forEach(a=>{if(a.t>0){a.t-=dt;a.m.material.opacity=.3*Math.max(0,a.t/a.T);if(a.t<=0)a.m.visible=false}});V.shock.forEach(a=>{if(a.t>0){a.t-=dt;const k=1-a.t/.35;a.m.scale.setScalar(.3+a.s*Math.sqrt(k));a.m.material.opacity=1-k;if(a.t<=0)a.m.visible=false}})}
function cafeLife(dt){if(!V.cafe.visible)return;const F=V.CF,c=G.cf,talk=w=>G.dlg.length&&G.dlg[0][0]===w;
 // マスター：グラスを拭く／話す
 const mt=talk('マスター')||c&&c.st==='menu';F.master.pose(mt?{rx:-.5,re:-1,lx:-.3,le:-.5,hy:c&&c.sit?.35:-.15,hx:Math.sin(T*6)*(c&&c.st==='menu'?0:.05),bx:.06}:{rx:-1,ry:.5+Math.sin(T*5)*.12,re:-1.1,lx:-1,ly:-.5,le:-1.1,hx:.16,hy:Math.sin(T*.4)*.3},.12);F.master.wind(T,0);
 // 女給：運んで歩く
 const m=F.maid.root;let tx=-2.3+Math.max(0,Math.sin(T*.35))*3.6,tz=-.75,face=null;if(c&&c.sit&&(c.st==='serve'||c.st==='talk')){const pick=c.st==='serve'&&c.t<1.4;tx=pick?-2.7:.65;tz=pick?.1:-1.2;face=pick?-PI/2:Math.atan2(-.95-m.position.x,-1.7-m.position.z)}
 const dx=tx-m.position.x,dz=tz-m.position.z,d=Math.hypot(dx,dz),mv=d>.06;if(mv){const s=Math.min(d,dt*(c&&c.sit?2.4:.7));m.position.x+=dx/d*s;m.position.z+=dz/d*s}const a=mv?Math.atan2(dx,dz):face??.2;m.rotation.y+=wrap(a-m.rotation.y)*.12;
 F.maid.pose({...V.walk(T*7,mv?.5:0),rx:-.6,ry:.45,re:-1.2,lx:-.6,ly:-.45,le:-1.2},.25);F.maid.wind(T,0);F.tray.visible=true;
 // お客さん：座って話す・飲む
 F.guests.forEach((h,i)=>{const u=Math.max(0,Math.sin(T*.7+i*2.1));h.pose({y:i===0?-.34:-.4,ax:-PI/2,cx:-PI/2,ak:PI/2,ck:PI/2,rx:-.6-u*.6,re:-1.1-u*.7,ry:.35,lx:-.55,le:-.9,hy:Math.sin(T*.5+i*1.7)*.35,hx:Math.sin(T*2.2+i*3)*(u<.2?.06:0),bx:.04},.1);h.wind(T,0)})}
let PPL=null;const people=()=>PPL||(PPL=[...V.folk.map(h=>h.root),...V.waiters.map(w=>w.h.root),V.tsumugi.root,V.chiyo.root,V.cat.g,...KT.people()]);
function fleeUndo(){for(const g of people()){const u=g.userData;if(u.fx||u.fz){g.position.x-=u.fx;g.position.z-=u.fz}}}
let cries=0;
function flee(dt){const c=gs==='play'&&G.ride==='bike'?V.bike.position:V.car.position,bk=gs==='play'&&G.ride==='bike',drv=bk||gs==='play'&&G.ride==='car',hx=Math.cos(G.h||0),hz=-Math.sin(G.h||0);cries=Math.max(0,cries-dt);
 for(const g of people()){const u=g.userData;u.fx=u.fx||0;u.fz=u.fz||0;const bx=g.position.x,bz=g.position.z;let tx=0,tz=0;
  if(drv&&g.visible){const dx=bx-c.x,dz=bz-c.z,f=dx*hx+dz*hz,d=hyp(dx,dz),r=bk?(f>0?3.6:1.4):(f>0?7:3.2);if(d<r){let side=-dx*hz+dz*hx;side=side>=0?1:-1;if(bz>5.5&&hx!==0)side=hx>0?-1:1;if(bz<-5.5)side=hx>0?1:-1;const m=bk?Math.min(1.5,(r-d)*.6+.3):Math.min(3.6,(r-d)*.9+.6);tx=-hz*side*m+dx/(d||1)*.6;tz=hx*side*m+dz/(d||1)*.6;tz=cl(bz+tz,-6.8,7)-bz}}
  const rate=Math.min(1,dt*(tx||tz?9:2)),mx=(tx-u.fx)*rate,mz=(tz-u.fz)*rate;u.fx+=mx;u.fz+=mz;if(Math.abs(u.fx)<.01&&!tx)u.fx=0;if(Math.abs(u.fz)<.01&&!tz)u.fz=0;
  g.position.x=bx+u.fx;g.position.z=bz+u.fz;
  const run=hyp(mx,mz)>dt*.8;if(run){g.rotation.y=Math.atan2(mx,mz);if(!u.cried&&tx+tz&&cries<=0){u.cried=1;cries=.35;pop(g.position.x,2.3,g.position.z,(bk?['おっと','はいはい','元気だねえ']:['わっ！','危ない！','ひゃっ'])[Math.random()*3|0],'dull')}}if(!tx&&!tz)u.cried=0;g.rotation.x=run?.2:0}}
function townDraw(dt){const t=town();t.update(dt,T);police().update(dt,T,p.st==='atk');lowCam();
 V.saku.root.position.y+=t.bridgeY(p.x,p.z);if(!t.S.swim)V.saku.root.rotation.set(0,V.saku.root.rotation.y,0);
 for(const b of V.bikeObjs)b.g.position.y=t.bridgeY(b.g.position.x,b.g.position.z);for(const m of KT.movers)m.g.position.y=t.bridgeY(m.x,m.z);
 if(KT.stage||BT.on){const bx=KT.bossX;for(const h of[V.chiyo,V.tsumugi,...V.folk,...V.waiters.map(w=>w.h)]){const r=h.root;if(!r.visible||Math.abs(r.position.x-bx)>30)continue;r.rotation.y=Math.atan2(bx-r.position.x,-10-r.position.z);h.pose({rx:-2.85,lx:-2.85,re:-.2,le:-.2,hx:-.5},1)}}
 t.viewStep(dt,p.sp>.3||!!t.S.swim);t.pose(T);talkCam(dt)}
function draw(dt){town();fleeUndo();drama(paused?0:Math.min(dt,.06));ojama(paused?0:Math.min(dt,.06));if(!BT.on){V.tsumugi.root.visible=true;V.cat.g.visible=true}BT.hud();const d=paused||G.tr||G.ch?0:dt;posePlayer(d);cafeLife(d);if(G.ride&&G.ride!=='bike')V.saku.root.visible=false;npc(d);drawEnemies(d);scene(d);camera(paused?0:dt);townDraw(paused?0:Math.min(dt,.06));hud(d);guideStep(d);V.re.render(V.sc,V.cam)}
let last=0,acc=0,slow=0,fr=0;
function loop(n){requestAnimationFrame(loop);if(window.__hold)return;const d=Math.min(.1,(n-last)/1000||0);last=n;acc+=(d>.012&&d<.022?DT:d)*(G&&G.slow>0?(G.slow-=d,.4):1);let c=0;while(acc>=DT-.001&&c<6){step();acc-=DT;c++}if(c>=6)acc=0;draw(d);if(gs==='play'&&++fr>90){slow+=d>.03?1:-1;slow=Math.max(0,slow);if(slow>80){V.low();slow=-1e9}}}

/* ---------------- 画面 ---------------- */
function drawSet(){const L3=['なし','小','大'],it=[['音',()=>save.muted?'消音中':'あり',()=>save.muted=!save.muted],['曲の音量',()=>L3[save.bgm],()=>save.bgm=(save.bgm+1)%3],['効果音',()=>L3[save.se],()=>save.se=(save.se+1)%3],['明るさ',()=>['ふつう','明るい','とても明るい'][save.light],()=>{save.light=(save.light+1)%3;V.light(save.light)}],['むずかしさ',()=>save.easy?'やさしい':'じょうず向け',()=>save.easy=!save.easy],['会話の自動送り',()=>save.auto?'あり':'なし',()=>save.auto=!save.auto],['軽いモード',()=>save.lite?'あり':'なし',()=>{save.lite=!save.lite;if(save.lite)V.low();else toast('再読み込みで元に戻ります',2)}],['画面の揺れ',()=>save.shake?'あり':'なし',()=>save.shake=!save.shake],['物語モード',()=>save.story?'記録なし':'記録あり',()=>{save.story=!save.story}],['星綴りの補助',()=>save.assist?'あり':'なし',()=>save.assist=!save.assist]];const s=document.querySelector('.set');s.innerHTML='';it.forEach((q,i)=>{const b=document.createElement('button');b.className='btn';b.textContent=`${q[0]}：${q[1]()}`;b.onclick=()=>{q[2]();b.textContent=`${q[0]}：${q[1]()}`;store();A.vol()};if(i===4&&gs!=='title')b.disabled=true,b.style.opacity=.5;s.append(b)});document.querySelector('.keys').textContent=touch?'X 斬る　A 受け流し／押し続けて防御　B 避ける　Y 調べる':'移動 WASD・矢印／X 斬る／Z 受け流し・長押し防御／スペース 避ける／E 調べる／Q 色／R 星綴り'}
EX=window.makeExtra({gift:()=>{town().S.onigiri++},V,se,say,toast,pop,star,heal:()=>{p.hp=P.hp},shake:v=>{G.shake=Math.max(G.shake||0,v)},enter:visit,exit:()=>exit(),ride:()=>G.ride,speed:()=>Math.abs(G.v||0),heading:()=>G.h||0,bikePos:()=>V.bike?V.bike.position:p,slow:k=>{G.v*=k},fighting:()=>BT.on||!calm()});
GK=window.makeGenkan({V,EX,se:n=>se(n),say,toast,heal:()=>{p.hp=P.hp},enter:visit,cafe:enter,stand:(x,z)=>{p.x=x;p.z=z},nudge:dx=>go(p,dx,0)});
V.light(save.light);
/* ---------- 小学生向けの表示：距離・手掛かり・弱点・迷子ヒント ---------- */
var KIDS=window.makeKids({V,save,store,colors:DATA.colors,se:n=>se(n),toast,star:()=>star(),p:()=>p});
if(save.lite)V.low();
const flash=(c,a)=>{const f=$('flash');f.style.transition='none';f.style.background=c;f.style.opacity=a;void f.offsetWidth;f.style.transition='opacity .45s';f.style.opacity=0};
let lost={d:1e9,t:0,k:''},infoKey='';
function guideStep(dt){const on=gs==='play'&&!G.in&&!G.en.length&&!BT.on&&!G.dlg.length&&!G.ride&&!save.walkMode,tg=gs==='play'&&!G.in&&!BT.on?target():null,w=tg&&route(tg[0],tg[1]);
 KIDS.draw(T,p.x,p.z,on&&w?[w[0],w[1]]:null);if(gs!=='play')return;
 const dist=w?Math.max(0,Math.round(w[2]*1.4)):0,weak=[...new Set(alive().filter(e=>e.d.weak>=0).map(e=>e.d.weak))].map(i=>`<b style="color:${DATA.colors[i].hex}">${DATA.colors[i].crest}${DATA.colors[i].name}</b>`).join(' ');
 const key=`${dist}|${G.q}|${G.ev.filter(Boolean).length}|${KIDS.count}|${save.cols.length}|${weak}`;
 if(key!==infoKey){infoKey=key;$('info').innerHTML=(w&&G.q<6?`<span>▶ 目的地まで ${dist}歩</span>`:'')+(G.q===1?`<span>手掛かり ${G.ev.map(v=>v?'●':'○').join('')}</span>`:'')+(weak?`<span>弱点 ${weak}</span>`:'')+`<span>✦${KIDS.count}　色${save.cols.length}/12</span>`}
 if(!on||!tg){lost.t=0;lost.d=1e9;return}const d=w[2],k=G.q+'|'+tg.join();if(k!==lost.k||d<lost.d-1.5){lost={d,t:0,k}}else if((lost.t+=dt)>10){lost.t=0;toast(`こまったら、光の粒を追いかけよう。あと${dist}歩`,3)}}
function title(){gs='title';paused=false;reset();p.x=3;p.z=-1.9;p.a=PI/2-.5;$('title').hidden=false;$('hud').hidden=true;document.body.classList.remove('play');A.bgm('walk');const b=save.best;$('bestL').textContent=b?`最短 ${Math.floor(b/60)}:${String(Math.floor(b%60)).padStart(2,'0')}　評価 ${save.rank}`:'試作版　届かなかった手紙'}
function start(){A.unlock();$('title').hidden=true;$('res').hidden=true;$('menu').hidden=true;gs='play';paused=false;reset();document.body.classList.add('play');hc='';V.saku.root.rotation.y=p.a;acc=0;if(document.activeElement)document.activeElement.blur();if(practice)toast('練習モード：受けるダメージ1/4・倒れない',3.5);else if(!save.tut)toast(kn('左で歩き、矢印の先へ','WASDで歩き、矢印の先へ'),3.5)}
$('retry').onclick=()=>{$('res').hidden=true;gs='play';paused=false;document.body.classList.add('play');for(const e of G.en)e.v.kill();G.en=[];G.q=4;G.left=Math.max(G.left,60);p.hp=P.hp;p.inv=1.5;setSt('idle');p.x=7;p.z=11;V.cp.set(p.x,4,p.z+7);V.lk.set(p.x,1.4,p.z);clearIn();hc=''};
$('walkBtn').onclick=()=>{save.walkMode=!save.walkMode;store();walkLab();toast(save.walkMode?'さんぽモード：大入道は来ない。町を自由に見よう':'ぼうけんモード：目的地へ！',2.6)};const walkLab=()=>$('walkBtn').textContent=save.walkMode?'さんぽ中':'ぼうけん中';walkLab();
let practice=false;const PRO=window.makePrologue(()=>start(),n=>se(n));$('startBtn').onclick=()=>{practice=false;A.unlock();A.bgm('cafe');$('title').hidden=true;PRO.open()};$('prBtn').onclick=()=>{practice=true;start()};$('again').onclick=start;$('toT').onclick=()=>{$('res').hidden=true;title()};$('setBtn').onclick=()=>{A.unlock();$('menu').hidden=false;$('mT').textContent='設定';$('mR').textContent='閉じる';$('mQ').hidden=true;drawSet()};
$('mR').onclick=()=>{if(gs==='play')pause(false);else $('menu').hidden=true};$('mQ').onclick=()=>{$('menu').hidden=true;title()};
addEventListener('pointerdown',()=>A.unlock(),{once:true});
title();V.cp.set(p.x-1.1,1.25,p.z+4.4);V.lk.set(p.x+1.3,4,-8);requestAnimationFrame(loop);
window.__bt=BT;window.__kt=KT;window.__ex=EX;window.__hoshi={get G(){return G},get p(){return p},get gs(){return gs},get paused(){return paused},save,start,title,step,draw,edge,hold,keys,stick,route,target,press,spawn,QN,sim(n){for(let i=0;i<n;i++)step()}};
}
