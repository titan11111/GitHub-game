/* 音：矩形波2＋波形1＋ノイズ1の4声だけ。効果音が鳴る間は同じ声のBGMが引っ込む（昔のゲーム機と同じ考え方） */
const Snd=(()=>{
let AC=null,master,chG=[],waves={},nb=[],muted=false,cur=null,timer=0,step=0,next=0,duck=[0,0,0,0],curName='';
const F=n=>440*2**((n-69)/12),NI={c:0,d:2,e:4,f:5,g:7,a:9,b:11};
const note=s=>{const m=/^([a-g])([#b]?)(\d)$/.exec(s);return NI[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12*(+m[3]+1)};
const chord=s=>{const m=/^([A-G])([#b]?)(m?)$/.exec(s),r=NI[m[1].toLowerCase()]+(m[2]==='#'?1:m[2]==='b'?-1:0);return[r,r+(m[3]?3:4),r+7]};
/* 1小節16歩（ワルツは12歩）。旋律は「音:長さ」 */
const SONGS={
title:{bpm:112,c:'Am F C G Am F E E',b:'half',p:'echo',d:'k---h---s---h---',v:.8,du:2,m:'e5:4 a5:4 b5:4 c6:4|a5:8 c5:8|g5:4 e5:4 c5:4 e5:4|d5:12 r:4|e5:4 a5:4 b5:4 c6:4|d6:4 c6:4 a5:4 f5:4|e5:8 g#5:4 b5:4|e5:12 r:4'},
s0:{bpm:152,c:'Am Am F G Am Am F E F G C Am F G E E',b:'oct',p:'arp',d:'k-h-s-h-k-k-s-hh',du:1,m:'a4:3 c5:3 e5:2 d5:3 c5:3 b4:2|a4:6 e4:2 a4:4 b4:4|c5:3 a4:3 c5:2 f5:4 e5:4|d5:6 b4:2 g4:4 b4:4|a4:3 c5:3 e5:2 a5:3 g5:3 e5:2|a5:8 r:2 e5:2 g5:2 a5:2|f5:3 e5:3 c5:2 a4:4 c5:4|b4:8 g#4:4 e4:4|f5:4 a5:2 g5:2 f5:4 c5:4|g5:4 b5:2 a5:2 g5:4 d5:4|e5:4 g5:2 c6:2 b5:4 g5:4|a5:6 e5:2 c5:4 a4:4|f5:3 g5:3 a5:2 c6:4 a5:4|g5:3 a5:3 b5:2 d6:4 b5:4|g#5:4 e5:4 b5:4 g#5:4|e5:2 g#5:2 b5:2 e6:2 d6:4 b5:4'},
s1:{bpm:108,c:'Dm Bb Dm A Dm Bb Gm A Bb C Dm Dm Gm Dm A A',b:'half',p:'drip',d:'k-----h---s---h-',du:2,m:'a4:6 d5:2 f5:8|e5:4 f5:2 d5:2 bb4:8|a4:6 d5:2 a5:4 g#5:4|a5:8 r:4 e5:2 c#5:2|d5:6 e5:2 f5:4 a5:4|bb5:8 a5:4 f5:4|g5:4 f5:2 e5:2 d5:4 bb4:4|c#5:8 a4:8|d5:4 f5:4 bb5:8|c6:4 bb5:2 a5:2 g5:8|a5:4 f5:4 d5:8|r:4 d5:4 e5:4 f5:4|g5:6 bb5:2 a5:4 g5:4|f5:8 d5:8|e5:4 c#5:4 a4:4 e5:4|c#5:12 r:4'},
s2:{bpm:128,c:'Cm Cm Ab Bb Cm Cm Fm G Ab Bb Cm Eb Fm G Cm G',b:'gal',p:'stab',d:'k--ks-k-k-k-s-ss',du:2,m:'c5:4 c5:2 eb5:2 g5:6 f5:2|eb5:4 d5:2 c5:2 g4:8|c5:4 c5:2 eb5:2 ab5:6 g5:2|f5:4 d5:4 bb4:8|c5:4 c5:2 eb5:2 g5:4 c6:4|bb5:4 g5:2 eb5:2 c5:8|f5:4 g5:2 ab5:2 c6:4 ab5:4|g5:8 b4:4 d5:4|eb5:6 f5:2 ab5:8|f5:6 g5:2 bb5:8|g5:6 ab5:2 c6:4 g5:4|bb5:8 g5:8|ab5:4 g5:4 f5:4 c5:4|g5:4 f5:4 d5:4 b4:4|c5:6 d5:2 eb5:4 g5:4|d5:4 b4:4 g4:8'},
s3:{bpm:170,n:12,c:'Em B Em B Am Em B Em C G C B Am Em B B',b:'wal',p:'wal',d:'k---h---h---',du:0,m:'e5:4 g5:2 f#5:2 e5:4|d#5:4 b4:4 b4:4|e5:4 g5:2 f#5:2 g5:4|b5:8 a#5:4|a5:4 c6:2 b5:2 a5:4|g5:4 e5:4 g5:4|f#5:4 d#5:4 b4:4|e5:8 r:4|c5:2 e5:2 g5:4 c6:4|b5:2 a5:2 g5:4 d5:4|e5:2 g5:2 c6:4 e6:4|d#6:8 b5:4|c6:4 a5:4 e5:4|b5:4 g5:4 e5:4|a5:4 f#5:4 d#5:4|b4:4 d#5:4 f#5:4'},
s4:{bpm:168,c:'Dm Dm Bb C Dm Dm Gm A Bb C F Dm Gm A Dm A',b:'oct',p:'arp',d:'k-hks-h-k-hks-hs',du:1,m:'d5:2 r:1 d5:1 f5:2 d5:2 a5:4 g5:4|f5:2 e5:2 d5:2 c5:2 d5:8|d5:2 r:1 d5:1 f5:2 d5:2 bb5:4 a5:4|g5:2 f5:2 e5:2 g5:2 c6:8|d6:4 c6:2 a5:2 f5:4 a5:4|d5:2 f5:2 a5:2 d6:2 f6:8|d6:4 bb5:4 g5:4 bb5:4|a5:8 c#6:4 e6:4|f6:6 d6:2 bb5:8|e6:6 c6:2 g5:8|c6:4 a5:4 f5:4 a5:4|d6:8 a5:8|bb5:3 a5:3 g5:2 d6:4 bb5:4|c#6:3 b5:3 a5:2 e6:4 c#6:4|d6:2 a5:2 f5:2 d5:2 a5:2 f5:2 d5:2 a4:2|e5:4 c#5:4 a4:8'},
su:{bpm:120,c:'Em Em C B Em G Am B',b:'gal',p:'drip',d:'k--hs-h-k-k-s-h-',du:1,m:'e5:3 g5:3 f#5:2 e5:4 b4:4|e5:3 g5:3 a5:2 b5:8|c6:4 b5:2 g5:2 e5:4 g5:4|f#5:6 d#5:2 b4:8|e5:3 g5:3 f#5:2 e5:4 g5:4|b5:4 d6:4 b5:4 g5:4|a5:4 c6:4 b5:4 a5:4|f#5:4 d#5:4 b4:4 d#5:4'},
si:{bpm:134,c:'Am G F G Am C F E',b:'half',p:'arp',d:'k-h-h-h-s-h-h-hh',du:0,m:'a5:2 e5:2 a5:2 b5:2 c6:4 b5:4|b5:2 g5:2 b5:2 c6:2 d6:8|c6:2 a5:2 c6:2 d6:2 e6:4 c6:4|d6:4 b5:4 g5:8|e6:6 d6:2 c6:4 a5:4|g5:4 c6:4 e6:4 d6:4|c6:4 a5:4 f5:4 a5:4|g#5:4 b5:4 e6:8'},
sv:{bpm:104,c:'Cm Ab Cm G Fm Cm Ab G',b:'half',p:'echo',d:'k---h-h-s---h---',du:2,m:'c5:4 eb5:4 g5:6 ab5:2|g5:4 eb5:4 c5:8|c5:4 d5:2 eb5:2 g5:4 c6:4|b5:8 g5:8|ab5:6 g5:2 f5:4 ab5:4|g5:6 eb5:2 c5:8|ab4:4 c5:4 eb5:4 ab5:4|g5:4 f5:4 d5:4 b4:4'},
sf:{bpm:168,c:'Dm Dm Bb A Dm F Gm A',b:'oct',p:'arp',d:'k-hks-h-k-kks-ss',du:2,m:'d5:2 f5:2 a5:4 g#5:4 a5:4|d5:2 f5:2 a5:2 d6:2 c6:4 a5:4|bb5:4 a5:2 g5:2 f5:4 d5:4|e5:4 a5:4 c#6:8|d6:4 a5:2 f5:2 d6:4 e6:4|f6:4 c6:4 a5:4 c6:4|bb5:3 a5:3 g5:2 bb5:4 d6:4|c#6:4 a5:4 e5:4 a5:4'},
sp:{bpm:138,c:'F G Am Am F G C E',b:'half',p:'arp8',d:'k-----h-s---h-k-',du:1,m:'c6:6 a5:2 f5:8|d6:6 b5:2 g5:8|e6:4 c6:4 a5:4 c6:4|e6:12 r:4|f6:4 e6:4 c6:4 a5:4|g5:4 b5:4 d6:4 g6:4|e6:6 d6:2 c6:4 g5:4|g#5:4 b5:4 e6:8'},
b0:{bpm:164,c:'Em Em C D Em Em C B',b:'oct',p:'arp',d:'k-hhs-h-k-khs-hs',du:2,m:'e5:2 e5:2 b5:2 e5:2 a5:2 g5:2 f#5:2 d5:2|e5:2 e5:2 b5:2 e5:2 d6:4 b5:4|c6:3 b5:3 g5:2 e5:4 g5:4|f#5:3 g5:3 a5:2 d6:8|e6:4 d6:2 b5:2 g5:4 b5:4|e5:2 g5:2 b5:2 e6:2 d6:4 b5:4|c6:4 b5:2 a5:2 g5:4 e5:4|d#5:4 f#5:4 b5:4 a5:4'},
b1:{bpm:150,c:'Gm Gm Eb D Gm Cm D D',b:'gal',p:'echo',d:'k-k-s---k-kks-ss',du:1,m:'g4:2 a4:2 bb4:2 c5:2 d5:4 c#5:4|d5:4 g5:4 f#5:4 g5:4|eb5:3 g5:3 bb5:2 a5:4 g5:4|f#5:8 d5:4 a4:4|bb5:4 a5:2 g5:2 d5:4 g5:4|c6:4 bb5:2 ab5:2 g5:4 eb5:4|f#5:2 a5:2 d6:2 c6:2 a5:4 f#5:4|d5:2 eb5:2 d5:2 c5:2 a4:4 f#4:4'},
b2:{bpm:174,c:'Cm Cm Ab G Cm Fm G G',b:'gal',p:'stab',d:'kkh-s-h-kkh-s-ss',du:2,m:'c5:1 r:1 c5:2 g5:4 f#5:4 g5:4|c5:1 r:1 c5:2 ab5:4 g5:4 eb5:4|ab5:4 c6:4 eb6:4 c6:4|b5:4 g5:4 d5:4 g5:4|c6:6 bb5:2 g5:4 eb5:4|f5:4 ab5:4 c6:4 ab5:4|g5:2 g5:2 b5:2 g5:2 d6:2 g5:2 b5:2 g5:2|f5:4 d5:4 b4:4 g4:4'},
b3:{bpm:204,n:12,c:'Am E Am E Dm Am E E',b:'wal',p:'wal',d:'k-h-s-h-s-hh',du:0,m:'a5:4 g#5:2 a5:2 e5:4|b5:4 g#5:4 e5:4|c6:4 b5:2 c6:2 a5:4|g#5:4 b5:4 e6:4|f6:4 d6:4 a5:4|e6:4 c6:4 a5:4|d6:2 c6:2 b5:2 a5:2 g#5:2 f5:2|e5:4 g#5:4 b5:4'},
b4:{bpm:180,c:'Em C Am B Em C D B C D Em Em C D B B',b:'oct',p:'arp',d:'k-hks-hkk-hks-ss',du:1,m:'b5:4 e6:4 d#6:4 e6:4|g6:6 e6:2 c6:8|a5:4 c6:4 e6:4 c6:4|b5:2 f#5:2 d#5:2 f#5:2 b5:8|e5:2 g5:2 b5:2 e6:2 g6:4 f#6:4|e6:4 c6:4 g5:4 c6:4|d6:4 a5:4 f#5:4 a5:4|b5:4 d#6:4 f#6:4 b5:4|c6:6 d6:2 e6:4 g6:4|f#6:6 e6:2 d6:4 a5:4|b5:4 e5:4 g5:4 b5:4|e6:8 r:4 b5:4|c6:4 e6:4 g6:4 e6:4|d6:4 f#6:4 a6:4 f#6:4|d#6:4 b5:4 f#5:4 b5:4|d#6:2 e6:2 f#6:2 d#6:2 b5:8'},
end:{bpm:104,c:'C G Am Em F C Dm G F G C Am F G C C',b:'half',p:'arp8',d:'k---h---s---h-h-',du:2,m:'e5:4 g5:4 c6:6 b5:2|b5:4 g5:4 d5:8|c5:4 e5:4 a5:6 g5:2|g5:4 e5:4 b4:8|a4:4 c5:4 f5:4 a5:4|g5:8 e5:8|f5:4 a5:4 d6:4 c6:4|b5:12 r:4|a5:4 c6:4 f6:6 e6:2|d6:4 b5:4 g5:8|e6:4 d6:4 c6:4 g5:4|a5:8 e5:8|f5:4 g5:4 a5:4 c6:4|b5:4 a5:4 b5:4 d6:4|c6:16|r:16'},
clear:{bpm:150,once:1,c:'C F G C',b:'half',p:'arp',d:'k-s-k-s-k-s-ssss',du:2,m:'g5:2 g5:2 g5:2 c6:6 e6:4|f6:4 e6:2 d6:2 c6:4 a5:4|b5:2 c6:2 d6:4 g6:8|c6:16'},
over:{bpm:96,once:1,c:'Am F E Am',b:'half',p:'none',d:'k-------s-------',du:1,m:'e5:4 d5:4 c5:4 b4:4|a4:4 c5:4 f4:8|e4:4 g#4:4 b4:8|a4:16'}
};
/* 楽譜を1歩ごとの指示へ展開 */
function compile(k){const s=SONGS[k];if(s.ev)return s;const N=s.n||16,cs=s.c.split(' ').map(chord),bars=s.m.split('|');s.bars=cs.length;s.N=N;s.len=N*cs.length;const ev=s.ev=Array.from({length:s.len},()=>[]);
 const mel=new Array(s.len).fill(null);bars.forEach((b,i)=>{let p=0;b.trim().split(/\s+/).forEach(t=>{const[n,l]=t.split(':');if(n!=='r'){ev[i*N+p].push([0,note(n),+l,.85]);mel[i*N+p]=[note(n),+l]}p+=+l});s.bad=s.bad||(p!==N?`${k} bar${i+1}=${p}`:0)});
 if(bars.length!==cs.length)s.bad=`${k} bars ${bars.length}/${cs.length}`;
 cs.forEach((c,i)=>{const o=i*N,R=36+c[0]-(c[0]>7?12:0),A=60+c[0]-(c[0]>5?12:0),a=[A,A+c[1]-c[0],A+7,A+12];
  if(s.b==='oct')for(let q=0;q<N;q+=2)ev[o+q].push([2,R+(q%4?12:0),1.6,1]);
  if(s.b==='gal')for(let q=0;q<N;q+=4){ev[o+q].push([2,R,1.6,1]);ev[o+q+2].push([2,R,.8,1]);ev[o+q+3].push([2,R+(q===12?7:12),.8,1])}
  if(s.b==='half'){ev[o].push([2,R,6,1]);ev[o+6].push([2,R+12,2,1]);ev[o+8].push([2,R+7,6,1]);ev[o+14].push([2,R+12,2,1])}
  if(s.b==='wal'){ev[o].push([2,R,3.4,1]);if(i%2)ev[o+8].push([2,R+7,3,1])}
  if(s.p==='arp')for(let q=0;q<N;q++)ev[o+q].push([1,a[[0,1,2,3,2,1,2,1][q%8]],.9,.34]);
  if(s.p==='arp8')for(let q=0;q<N;q+=2)ev[o+q].push([1,a[[0,2,1,2,3,2,1,2][q/2]],1.8,.36]);
  if(s.p==='drip')for(let q=0;q<N;q+=4)ev[o+q+(q%8?1:0)].push([1,a[[3,1,2,0][q/4]]+12,1.2,.3]);
  if(s.p==='stab')for(const q of[2,6,10,14])ev[o+q].push([1,a[q%8===2?1:2],1.1,.42]);
  if(s.p==='wal')for(const q of[4,8])ev[o+q].push([1,a[q===4?1:2],1.6,.4]);
  for(let q=0;q<N;q++){const d=s.d[q%s.d.length];if(d!=='-')ev[o+q].push([3,d,1,1])}});
 if(s.p==='echo')mel.forEach((m,i)=>{if(m)ev[(i+3)%s.len].push([1,m[0],Math.min(m[1],3),.34])});return s}
function init(){if(AC)return;try{const K=window.AudioContext||window.webkitAudioContext;AC=new K();
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){}
 master=AC.createGain();master.gain.value=muted?0:.29;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=9500;const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=45;const cp=AC.createDynamicsCompressor();cp.threshold.value=-10;cp.ratio.value=4;master.connect(lp).connect(hp).connect(cp).connect(AC.destination);
 for(let i=0;i<4;i++){const g=AC.createGain();g.gain.value=1;g.connect(master);chG.push(g)}
 [.125,.25,.5].forEach((d,i)=>{const n=40,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++){re[k]=Math.sin(2*Math.PI*k*d)/(k*Math.PI)*2;im[k]=(1-Math.cos(2*Math.PI*k*d))/(k*Math.PI)*2}waves[i]=AC.createPeriodicWave(re,im,{disableNormalization:true})});
 /* 波形メモリ：32段・4ビットのざらっとした低音 */
 {const tb=[];for(let i=0;i<32;i++)tb.push(Math.round((Math.sin(i/32*6.283)*.7+Math.sin(i/16*6.283)*.28+(i<16?.15:-.15))*7.5)/7.5);const n=24,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++){for(let i=0;i<32;i++){re[k]+=tb[i]*Math.cos(6.283185*k*i/32)/16;im[k]+=tb[i]*Math.sin(6.283185*k*i/32)/16}}waves.w=AC.createPeriodicWave(re,im,{disableNormalization:true})}
 for(const[len,tap]of[[32767,14],[127,6]]){const b=AC.createBuffer(1,len,44100),d=b.getChannelData(0);let r=0x7fff;for(let i=0;i<len;i++){const x=(r^(r>>1))&1;r=(r>>1)|(x<<14);if(tap===6)r=(r&~64)|(x<<6);d[i]=(r&1)?.8:-.8}nb.push(b)}
 }catch(e){AC=null}}
function env(g,t,v,dur,dec){const n=Math.max(1,Math.min(15,Math.ceil(dur/.03)));for(let i=0;i<n;i++)g.setValueAtTime(Math.round(v*15*Math.max(0,1-dec*i/n))/15,t+i*dur/n);g.setValueAtTime(0,t+dur)}
function tone(ch,t,f,dur,v,w,dec=.6,bend,dst){const o=AC.createOscillator(),g=AC.createGain();o.setPeriodicWave(waves[w]);o.frequency.setValueAtTime(f,t);if(bend)bend.forEach(([dt,ff])=>o.frequency.setValueAtTime(ff,t+dt));g.gain.setValueAtTime(0,t);env(g.gain,t,v,dur,dec);o.connect(g).connect(dst||chG[ch]);o.start(t);o.stop(t+dur+.02)}
function noise(t,rate,dur,v,k=0,dec=1,end,dst){const o=AC.createBufferSource(),g=AC.createGain();o.buffer=nb[k];o.loop=true;o.playbackRate.setValueAtTime(rate,t);if(end)for(let i=1;i<12;i++)o.playbackRate.setValueAtTime(rate+(end-rate)*i/12,t+dur*i/12);env(g.gain,t,v,dur,dec);o.connect(g).connect(dst||chG[3]);o.start(t);o.stop(t+dur+.02)}
function tick(){if(!AC||!cur||AC.state!=='running')return;const sp=60/cur.bpm/4;if(next<AC.currentTime-.3)next=AC.currentTime+.05;while(next<AC.currentTime+.14){if(step>=cur.len){if(cur.once){cur=null;return}step=0}
 for(const[ch,n,l,v]of cur.ev[step]){if(ch<2)tone(ch,next,F(n),l*sp*.94,v*(ch?.5:.42),ch?(cur.du?0:1):cur.du,ch?.75:.55,!ch&&l>=6?[[.25,F(n)*1.006],[.3,F(n)*.994],[.35,F(n)*1.006],[.4,F(n)*.994],[.45,F(n)*1.006],[.5,F(n)]]:null);
  else if(ch===2)tone(2,next,F(n),l*sp*.92,.62,'w',.25);
  else if(n==='k'){noise(next,.18,.07,.5,0,1,.05);tone(2,next,150,.05,.5,'w',.8,[[.015,90],[.03,55]])}
  else if(n==='s')noise(next,.62,.11,.4,0,1);else noise(next,1.6,.028,.2,0,1)}
 step++;next+=sp}}
function duckCh(ch,d){const t=AC.currentTime;if(t+d<duck[ch])return;duck[ch]=t+d;const g=chG[ch].gain;g.cancelScheduledValues(t);g.setValueAtTime(.12,t);g.setValueAtTime(1,t+d)}
const lad=(a,b,n,d)=>Array.from({length:n},(_,i)=>[d*i,a*(b/a)**(i/(n-1))]);
const FX={
 shot(t){tone(1,t,1400,.05,.16,1,.9,lad(1400,520,4,.011),master)},
 rev(t){duckCh(0,.2);tone(0,t,300,.2,.42,1,.5,lad(300,2400,12,.014),master)},
 just(t){duckCh(0,.34);duckCh(1,.3);tone(0,t,600,.32,.5,2,.6,lad(600,3600,16,.014),master);tone(1,t+.06,1568,.24,.36,1,.8,[[.06,2093],[.12,3136]],master);noise(t,2.2,.08,.3,1,1,0,master)},
 miss(t){tone(1,t,240,.07,.22,0,.8,[[.03,190]],master)},
 hit(t){noise(t,1.1,.035,.26,0,1,.5,master)},
 ping(t){tone(1,t,2600,.045,.16,0,.9,[[.015,3100]],master)},
 boom(t){duckCh(3,.25);noise(t,.7,.32,.6,0,1,.08,master)},
 bigboom(t){duckCh(3,.9);duckCh(2,.6);noise(t,.5,1,.8,0,1,.03,master);tone(2,t,120,.5,.6,'w',.8,lad(120,30,10,.05),master)},
 weak(t){tone(1,t,880,.16,.3,1,.4,[[.04,660],[.08,880],[.12,660]],master)},
 scan(t){tone(1,t,1200,.03,.16,0,.5,[[.015,1500]],master)},
 hack(t){duckCh(0,.42);[523,659,784,1047,1319].forEach((f,i)=>tone(0,t+i*.055,f,.13,.44,2,.6,0,master))},
 lose(t){[784,587,440].forEach((f,i)=>tone(1,t+i*.06,f,.07,.3,1,.6,0,master))},
 thr(t){duckCh(1,.2);tone(1,t,200,.2,.4,2,.4,lad(200,1500,9,.02),master)},
 hurt(t){duckCh(0,.3);duckCh(3,.3);tone(0,t,500,.32,.5,2,.7,lad(500,70,14,.02),master);noise(t,.4,.26,.5,0,1,.1,master)},
 heal(t){duckCh(0,.3);[784,988,1175,1568].forEach((f,i)=>tone(0,t+i*.045,f,.09,.4,2,.5,0,master))},
 star(t){tone(1,t,1319,.12,.3,1,.7,[[.04,1760]],master)},
 warn(t){duckCh(0,.5);tone(0,t,440,.42,.5,2,.1,[[.1,330],[.2,440],[.3,330]],master)},
 tele(t){tone(1,t,980,.1,.24,0,.3,[[.03,1240],[.06,980]],master)},
 form(t){duckCh(1,.5);tone(1,t,110,.5,.4,1,.2,lad(110,620,20,.024),master);noise(t,.2,.45,.3,1,.3,.9,master)},
 laser(t){duckCh(3,.6);noise(t,1.8,.6,.45,1,.6,.6,master)},
 cur(t){tone(1,t,1047,.045,.26,2,.6,0,master)},
 ok(t){tone(1,t,1047,.14,.32,2,.6,[[.05,1568]],master)},
 type(t){tone(1,t,720,.02,.16,1,.5,0,master)},
 start(t){[523,784,1047,1568].forEach((f,i)=>tone(0,t+i*.07,f,.15,.42,2,.6,0,master))}
};
return{SONGS,compile,
 unlock(){init();if(AC&&AC.state!=='running')AC.resume().catch(()=>{})},
 play(k){curName=k;cur=compile(k);step=0;next=AC?AC.currentTime+.06:0;if(!timer)timer=setInterval(tick,25)},
 stop(){cur=null;curName=''},
 fx(k){if(!AC||AC.state!=='running'||muted)return;try{FX[k](AC.currentTime+.002)}catch(_){}},
 get muted(){return muted},setMute(m){muted=m;if(master)master.gain.value=m?0:.29},
 hold(on){if(!AC)return;on?AC.suspend():AC.resume().catch(()=>{})},
 get name(){return curName},get ac(){return AC}}
})();
