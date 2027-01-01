import {phoneScene} from './spatial.js?v=spatial1';
let field;
export function phoneView(world,ear,from,to,height){
  if(!ac||!ear)return;
  if(!field)field=phoneScene(ac,master,world,new URLSearchParams(location.search).get('phones')||'C');
  field.update(ear,from,to,height);
}
import {AT} from './voice.js';
// すべてその場で合成する音。BGMはオリジナルのノワール調ループ
let ac,master,bgm,mode='',step=0,nextT=0,muted=false,noiseBuf;
const hz=n=>440*2**((n-69)/12);
export function startAudio(){ if(ac){ac.resume();return} const AC=window.AudioContext||window.webkitAudioContext; if(!AC)return; ac=new AC(); master=ac.createGain(); master.gain.value=muted?0:.7;
  const cp=ac.createDynamicsCompressor(); master.connect(cp).connect(ac.destination); bgm=ac.createGain(); bgm.gain.value=.5; bgm.connect(master);
  noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate); const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // 空調
  const r=ac.createBufferSource(); r.buffer=noiseBuf; r.loop=true; const f=ac.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1400; f.Q.value=.4; const g=ac.createGain(); g.gain.value=.012; r.connect(f).connect(g).connect(master); r.start();
  const h=ac.createOscillator(); h.frequency.value=100; const hg=ac.createGain(); hg.gain.value=.012; h.connect(hg).connect(master); h.start(); nextT=ac.currentTime+.1; setInterval(sched,60) }
// 声：1セリフ1ファイル。先に読んでおき、話している間はBGMを下げる。音の大きさを口の動きに使う
let cur=null,all=null; const pack=()=>all??=fetch('voice.bin').then(r=>{ if(!r.ok)throw Error(r.status); return r.arrayBuffer() }).catch(()=>{ all=null; return null });
const vload=async id=>{ const b=await pack(),q=AT[id]; return b&&q?b.slice(q[0],q[0]+q[1]):null };
export const preload=()=>{ pack() };
export function hush(){ if(!cur)return; const c=cur; cur=null; c.stop=1; try{c.g.gain.setTargetAtTime(0,ac.currentTime,.03);c.s.stop(ac.currentTime+.15)}catch{} if(bgm)bgm.gain.setTargetAtTime(.5,ac.currentTime,.25) }
export function voice(id){ hush(); const v={ready:false,fail:!ac,wait:0,dur:0,t:()=>0,level:()=>0}; if(!ac)return v; cur=v; (async()=>{ try{ const b=await vload(id); if(!b)throw 0; const a=await ac.decodeAudioData(b); if(v.stop)return; const s=ac.createBufferSource(),g=ac.createGain(),n=ac.createAnalyser(); s.buffer=a; let pk=.05; const ch=a.getChannelData(0); for(let i=0;i<ch.length;i+=5)pk=Math.max(pk,Math.abs(ch[i])); g.gain.value=Math.min(5,.62/pk); n.fftSize=512; s.connect(g).connect(master); g.connect(n); const d=new Uint8Array(512),t0=ac.currentTime; s.start(); bgm.gain.setTargetAtTime(.2,t0,.08); v.s=s;v.g=g;v.dur=a.duration;v.ready=true; v.t=()=>ac.currentTime-t0; v.level=()=>{ if(v.stop||v.t()>v.dur)return 0; n.getByteTimeDomainData(d); let e=0; for(const x of d)e+=(x-128)**2; return Math.sqrt(e/512)/128 }; s.onended=()=>{ if(cur===v){cur=null;bgm.gain.setTargetAtTime(.5,ac.currentTime,.3)} } }catch{ v.fail=true } })(); return v }
export function hold(on){ if(!ac)return; on?ac.suspend():ac.resume() }
export function mute(){ muted=!muted; if(master)master.gain.value=muted?0:.7; return muted }
export function music(m){ if(mode!==m){mode=m;step=0} }
function tone(t,f,d,v,type='sine',out=bgm,slide=0){ const o=ac.createOscillator(),g=ac.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+d); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.008); g.gain.exponentialRampToValueAtTime(.0008,t+d); o.connect(g).connect(out); o.start(t); o.stop(t+d+.05);return o }
function hit(t,d,v,fr,type='highpass',out=bgm){ const s=ac.createBufferSource(); s.buffer=noiseBuf; const f=ac.createBiquadFilter(); f.type=type; f.frequency.value=fr; const g=ac.createGain(); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0008,t+d); s.connect(f).connect(g).connect(out); s.start(t,Math.random()); s.stop(t+d) }
const bassA=[33,0,36,0,38,0,39,40, 33,0,31,0,28,0,31,32, 29,0,33,0,36,0,35,34, 28,0,32,0,35,0,34,32];
const chA=[[57,60,64,67],[57,60,64,67],[53,57,60,64],[52,56,62,65]];
const bassB=[33,33,0,33,0,33,36,0, 33,33,0,33,0,32,31,0, 29,29,0,29,0,29,33,0, 28,28,0,28,0,40,39,38];
function sched(){ if(!ac||ac.state!=='running')return; if(nextT<ac.currentTime-1)nextT=ac.currentTime+.05;
  const sp=mode==='boss'?.158:.27; while(nextT<ac.currentTime+.2){ const s=step%32,t=nextT; if(mode==='walk'){ const b=bassA[s]; if(b){tone(t,hz(b),.5,.34,'triangle');tone(t,hz(b+12),.18,.05,'sine')}
      if(s%2===0)hit(t,.05,.035,7000); if(s%4===2)hit(t,.16,.05,4200); if(s%8===3||s%16===14)chA[s>>3].forEach(n=>{tone(t,hz(n),.9,.035,'sine');tone(t,hz(n)*2.003,.35,.008,'sine')}) }
    else if(mode==='boss'){ const b=bassB[s]; if(b){tone(t,hz(b),.2,.2,'sawtooth');tone(t,hz(b+12),.14,.09,'square')} if(s%4===0){tone(t,120,.16,.5,'sine',bgm,.35)} if(s%8===4){hit(t,.16,.16,1800)} if(s%2)hit(t,.03,.04,8000);
      if(s%8===0)chA[s>>3].forEach(n=>tone(t,hz(n+(s===24?1:0)),.7,.028,'sawtooth')) ; hit(t,.012,.05,3000,'bandpass') }
    else if(mode==='end'&&s%8===0){ [[60,64,67,71],[57,60,64,67],[65,69,72,76],[67,71,74,77]][s>>3].forEach((n,i)=>tone(t+i*.09,hz(n),2,.06,'triangle')) }
    nextT+=sp*(mode==='walk'?(s%2?.82:1.18):1); step++ } }
export const sfx={ tock(){if(!ac)return;hit(ac.currentTime,.05,.5,1900,'bandpass',master);tone(ac.currentTime,190,.09,.28,'sine',master,.6)}, crack(){if(!ac)return;const t=ac.currentTime;for(let i=0;i<7;i++)hit(t+Math.random()*.14,.035,.4,2600+Math.random()*3800,'bandpass',master);hit(t,.12,.45,900,'bandpass',master)},
  shatter(){if(!ac)return;const t=ac.currentTime;hit(t,.9,.8,300,'lowpass',master);hit(t,.5,.5,3800,'highpass',master);for(let i=0;i<34;i++){const q=t+.03+Math.random()**2*1.5;tone(q,2200+Math.random()*4200,.18+Math.random()*.3,.07*(1-(q-t)/1.8),'triangle',master)}for(let i=0;i<8;i++)tone(t+.5+i*.13,330*[1,1.25,1.5,2,2.5,3,4,5][i],2.2,.05,'sine',master)}, step(v=1){ac&&hit(ac.currentTime,.06,.07*v,500,'lowpass',master)}, tick(){ac&&hit(ac.currentTime,.02,.12,3200,'bandpass',master)},
  text(p=1){ac&&tone(ac.currentTime,300*p,.03,.03,'square',master)}, ok(){if(!ac)return;[69,72,76,81].forEach((n,i)=>tone(ac.currentTime+i*.06,hz(n),.5,.12,'triangle',master))},
  ng(){if(!ac)return;tone(ac.currentTime,130,.6,.3,'sawtooth',master,.4);hit(ac.currentTime,.4,.3,700,'lowpass',master)}, join(){if(!ac)return;[57,64,69,73,76].forEach((n,i)=>tone(ac.currentTime+i*.08,hz(n),.8,.12,'triangle',master))},
  swap(){if(!ac)return;tone(ac.currentTime,520,.12,.14,'triangle',master,1.7)}, slam(){if(!ac)return;hit(ac.currentTime,.7,.7,260,'lowpass',master);tone(ac.currentTime,70,.9,.6,'sine',master,.4)},
  bell(){if(!ac)return;[0,.9,1.8].forEach(d=>{tone(ac.currentTime+d,523,2,.2,'sine',master);tone(ac.currentTime+d,1318,1.2,.07,'sine',master)})}, glitch(){if(!ac)return;for(let i=0;i<6;i++)hit(ac.currentTime+i*.05,.03,.16,900+i*700,'bandpass',master)} };

// ---- 第二話の音
let ringT=null;
const pending=new Set();
function ringTone(...args){
  const o=tone(...args);
  pending.add(o);o.onended=()=>pending.delete(o);
}
const ringOnce=(v=.1,f=1,at=0,id=null)=>{
  if(!ac)return;
  const out=id==null?master:(field?.output(id,at+.52)??master);
  const t=ac.currentTime+at; for(let i=0;i<9;i++){ ringTone(t+i*.05,1180*f,.06,v,'triangle',out); ringTone(t+i*.05,1480*f,.05,v*.6,'triangle',out) } };
Object.assign(sfx,{ ring(v=.1,f=1,id=null){ringOnce(v,f,0,id)}, pick(){if(!ac)return;hit(ac.currentTime,.05,.3,1300,'bandpass',master);hit(ac.currentTime+.06,.04,.2,900,'bandpass',master)},
  ringAll(on){ clearInterval(ringT); ringT=null;
    for(const o of pending){try{o.stop()}catch{}}
    pending.clear();field?.clear();
    if(on){ let offset=0; const f=()=>{ if(!ac||ac.state!=='running')return; for(let i=0;i<5;i++)ringOnce(.035,.82+Math.random()*.4,Math.random()*.5,offset+i); offset+=5 }; f(); ringT=setInterval(f,900) } },
  grind(){if(!ac)return;const t=ac.currentTime;hit(t,.22,.3,240,'lowpass',master);tone(t,86+Math.random()*30,.2,.09,'sawtooth',master,.8);if(Math.random()<.4)hit(t,.05,.16,2400,'bandpass',master)},
  paper(){if(!ac)return;hit(ac.currentTime,.13,.24,4200,'bandpass',master);hit(ac.currentTime+.05,.1,.16,2600,'bandpass',master)}, item(){if(!ac)return;[76,81,88].forEach((n,i)=>tone(ac.currentTime+i*.07,hz(n),.5,.1,'triangle',master))},
  slide(){if(!ac)return;hit(ac.currentTime,.7,.25,700,'bandpass',master)}, clunk(){if(!ac)return;hit(ac.currentTime,.12,.6,420,'lowpass',master);tone(ac.currentTime,150,.12,.3,'square',master,.5)}, chime(){if(!ac)return;[76,72,74,67,67,74,76,72].forEach((n,i)=>tone(ac.currentTime+i*.55+(i>3?.5:0),hz(n),1.6,.13,'sine',master))} });
