/* REVERSE INVADER 本体。1秒60コマの固定で進める */
const KEY='tg.380.',store={get(k,d){try{const v=localStorage.getItem(KEY+k);return v===null?d:JSON.parse(v)}catch(_){return d}},set(k,v){try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch(_){}}};
const set={pal:store.get('pal',0),easy:store.get('easy',0),mute:store.get('mute',0),reach:store.get('reach',0),best:store.get('best',0),tut:store.get('tut',0)};
const STG=[{n:'はいきかい こうじょう',e:'FACTORY'},{n:'しんそう かいろう',e:'ABYSS'},{n:'きかい ようさい',e:'FORTRESS'},{n:'くぐつの とう',e:'THEATER'},{n:'せいめい かいろ',e:'ZERO'}];
const G={st:'title',t:0,stage:0,score:0,mul:1,chain:0,shake:0,stop:0,white:0,sx:0,spd:1,pause:false,wt:0,wi:0,msg:null,menu:0,cap:0,revs:0,hits:0,time:0,drop:0,tut:0,slow:0};
const P={x:30,y:62,hp:5,max:5,inv:0,cd:0,rev:0,fire:0,link:null,scan:null,sp:0,hist:[],dead:0,vy:0};
const foes=[],eb=[],pb=[],items=[],fx=[];
const clearAll=()=>{foes.length=eb.length=pb.length=items.length=fx.length=0;B=null};
/* ---- 小物 ---- */
const lure=()=>P.link&&P.link.k==='angler'?P.link:null;
const aim=(x,y)=>{const l=lure();return Math.atan2((l?l.y:P.y)-y,(l?l.x:P.x)-x)};
const shoot=(x,y,a,s,k='n')=>{if(eb.length>140)return;s*=(set.easy?.78:1)*(1+G.stage*.035);eb.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,k,t:0,r:k==='big'?4:2})};
const add=o=>{if(fx.length<160)fx.push(o)};
const puff=(x,y)=>add({k:'puff',x,y,t:0,l:12,vx:-.3,vy:-.1});
const boom=(x,y)=>add({k:'boom',x,y,t:0,l:24});
const spark=(x,y,n,c=0)=>{for(let i=0;i<n;i++){const a=rand(0,TAU),s=rand(.6,2.2);add({k:'sp',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,l:rand(7,15)|0,c})}};
const pop=(x,y,s)=>add({k:'pop',x,y,s,t:0,l:34});
const say=(s,l=100)=>{G.msg={s,l,t:0}};
const stars=(x,y,t)=>{for(let i=0;i<3;i++){const a=t*.12+i*2.094;const X=x+Math.cos(a)*9,Y=y+Math.sin(a)*2.5;rect(X-1,Y,3,1,0);rect(X,Y-1,1,3,0);px(X,Y,3)}};
const gain=n=>{G.score+=n*G.mul|0};
const up=()=>{G.chain++;G.mul=Math.min(9,1+(G.chain/3|0))};
/* ---- 敵 ---- */
const LINKS={bit:{n:'ねらいうち',foe:'bit'},jelly:{n:'たまを すう',foe:'jelly'},hermit:{n:'たて',foe:'hermit'},centi:{n:'3ほうこう だん',foe:'bit'},angler:{n:'おとり',foe:'angler'},origami:{n:'かんつう だん',foe:'origami'},mirror:{n:'どうじ うち',foe:'mirror'},turret:{n:'3れん ほう',foe:'bit'},arm:{n:'うでの つめ',foe:'bit'},seg:{n:'おいかけ だん',foe:'bit'}};
const icon=k=>({bit:S.bit,jelly:S.jelly,hermit:S.hermit,centi:S.cseg,angler:S.angler,origami:S.spear,mirror:S.mirror,turret:S.turret,arm:S.claw,seg:S.dseg})[k];
const E={
bit:{hp:1.5,r:7,sc:100,upd(f){f.x-=.75;f.y=f.y0+Math.sin(f.age*.045+f.ph)*14;fireAt(f,130,70,()=>shoot(f.x-5,f.y,aim(f.x,f.y),1.15))}},
jelly:{hp:4,r:8,sc:200,upd(f){f.x-=f.age%60<30?.5:.22;f.y=f.y0+Math.sin(f.age*.03+f.ph)*20;fireAt(f,150,60,()=>{for(let q=-1;q<2;q++)shoot(f.x-4,f.y,aim(f.x,f.y)+q*.38,1.05)})}},
hermit:{hp:7,r:9,sc:300,init(f){f.sh=9},upd(f){if(f.dash>0){f.dash--;if(f.dash>26){f.tel=2}else{f.x-=3.4;if(f.dash%5===0)puff(f.x+9,f.y+5)}if(!f.dash)f.rest=70}else{f.x-=f.sh>0?.38:.95;f.y+=clamp(P.y-f.y,-.22,.22);if(f.rest)f.rest--;else if(Math.abs(P.y-f.y)<11&&f.x-P.x<100&&f.x>P.x+20){f.dash=52;Snd.fx('tele')}}fireAt(f,170,90,()=>shoot(f.x-9,f.y,aim(f.x,f.y),1.2))}},
centi:{hp:2.5,r:6,sc:120,upd(f){const s=f.age;f.x=172-s*.62;f.y=f.y0+Math.sin(s*.042)*30;fireAt(f,190,40+f.n*22,()=>shoot(f.x-4,f.y,aim(f.x,f.y),1.1))}},
angler:{hp:8,r:10,sc:400,upd(f){const tx=f.age<620?132:-40;f.x+=clamp(tx-f.x,-.7,.7);f.y=f.y0+Math.sin(f.age*.02+f.ph)*18;if(f.age%230===110){items.push({x:f.x-13,y:f.y-6,k:'fake',t:0,vx:-.55});Snd.fx('star')}fireAt(f,210,60,()=>shoot(f.x-12,f.y,aim(f.x,f.y),1,'home'))}},
origami:{hp:3,r:7,sc:250,upd(f){if(!f.sp){f.x+=clamp(126+Math.sin(f.age*.03)*12-f.x,-1.1,1.1);f.y=f.y0+Math.sin(f.age*.06+f.ph)*16;fireAt(f,90,50,()=>shoot(f.x-6,f.y,aim(f.x,f.y),1.35));if(f.age%150===120){f.fold=26;Snd.fx('tele')}if(f.fold&&--f.fold===0){f.sp=1;f.va=clamp(aim(f.x,f.y),-9,9)}}else{f.x+=Math.cos(f.va)*3.3;f.y+=Math.sin(f.va)*3.3;if(f.x<-14){if(f.lap)f.gone=1;f.lap=1;f.x=172;f.sp=0;f.y0=clamp(P.y,26,96);f.age=1}}}},
mirror:{hp:5,r:8,sc:350,upd(f){const h=P.hist[P.hist.length-90]||P;if(f.age<560){f.x+=(140-f.x)*.04}else f.x+=1.4;f.y+=clamp(h.y-f.y,-2,2);if(f.age>60&&f.age%46===0&&f.age<560){shoot(f.x-10,f.y,PI,1.9)}f.tel=f.age%46>34?2:0}},
turret:{hp:4,r:7,sc:200,upd(f){f.x=f.x>40?f.x-.12:f.x;f.y=f.y0+Math.sin(f.age*.04+f.ph)*12;fireAt(f,110,50,()=>shoot(f.x-8,f.y,aim(f.x,f.y),1.35))}}
};
function fireAt(f,per,off,fn){per*=(set.easy?1.45:1)*(1-G.stage*.05);per|=0;const q=(f.age+per-off)%per;if(f.x<14||f.x>158)return;if(q===per-22){f.tel=22}if(q===0)fn()}
function spawn(t,x,y,o={}){const e=E[t],f={t,x,y,y0:y,hp:e.hp,max:e.hp,r:e.r,weak:0,fl:0,age:0,ph:rand(0,TAU),tel:0,hackable:1,link:t,score:e.sc,touch:1,n:0,...o};if(e.init)e.init(f);f.hit=(d,k,x,y)=>hitFoe(f,d,k,x,y);foes.push(f);return f}
function weaken(f){f.weak=set.easy?400:300;f.hp=Math.max(f.hp-2,Math.min(f.max,1.6));f.tel=0;Snd.fx('weak');gain(50);pop(f.x,f.y-10,'!')}
function hitFoe(f,d,k,x,y){if(f.y<0)return false;
 if(f.sh>0){if(k==='rev'||k==='throw'){f.sh=0;spark(f.x,f.y,10,1);Snd.fx('boom');boom(f.x+5,f.y)}else{f.sh--;f.fl=3;Snd.fx('ping');spark(x,y,1);if(!f.sh){spark(f.x,f.y,10,1);boom(f.x+5,f.y);Snd.fx('boom')}return false}}
 f.fl=4;if(k==='rev'){if(!f.weak&&!(f.jam)){weaken(f);return true}d=6}else if(f.weak&&k==='shot')d*=.3;
 f.hp-=d;Snd.fx('hit');spark(x,y,2);if(f.hp<=0)killFoe(f,k);return true}
function killFoe(f,k){f.gone=1;boom(f.x,f.y);spark(f.x,f.y,8);Snd.fx('boom');const s=f.score*(k==='rev'?2:1);gain(s);if(k==='rev')up();pop(f.x,f.y-4,String(s*G.mul));G.shake=Math.max(G.shake,4);drop(f,1)}
function drop(f,n){G.drop+=n;if(G.drop>=13){G.drop=0;items.push({x:f.x,y:f.y,k:P.hp<P.max?'heart':'star',vx:-.45,t:0})}}
/* ---- 自機 ---- */
function hurt(){if(P.inv>0||P.dead||G.st!=='play'||(B&&B.dead))return;
 if(P.link&&P.link.k==='hermit'){boom(P.link.x,P.link.y);P.link=null;P.inv=72;Snd.fx('lose');say('たてが まもった！',60);return}
 P.hp--;P.inv=72;G.mul=1;G.chain=0;G.hits++;G.shake=14;G.stop=5;Snd.fx('hurt');spark(P.x,P.y,12);if(navigator.vibrate)try{navigator.vibrate(40)}catch(_){}
 if(P.hp<=0){P.dead=1;P.link=null;Snd.stop();Snd.fx('bigboom');G.shake=24}}
const pshot=(x,y,a,s,d,k)=>pb.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,d,k,t:0,seen:null});
function nearest(x,y,fn){let b=null,m=1e9;for(const f of foes){if(f.gone||f.off||f.x>158||f.x<2||f.y<0||(fn&&!fn(f)))continue;const d=dist(f.x,f.y,x,y);if(d<m){m=d;b=f}}return b}
function doReverse(){let n=0,just=0;for(let i=eb.length-1;i>=0;i--){const b=eb[i],d=dist(b.x,b.y,P.x,P.y);if(d>27+b.r)continue;n++;const j=d<14;if(j)just++;
  /* 行き先：弱っていない敵を優先し、いなければボス本体 */
  const f=nearest(b.x,b.y,f=>!f.core&&!f.weak&&f.x>P.x-6)||nearest(b.x,b.y,f=>f.core)||nearest(b.x,b.y);
  const a=f?Math.atan2(f.y-b.y,f.x-b.x):Math.atan2(-b.vy,-b.vx);pb.push({x:b.x,y:b.y,vx:Math.cos(a)*(j?4.4:3.4),vy:Math.sin(a)*(j?4.4:3.4),d:(b.k==='big'?5:3)*(j?1.6:1),k:'rev',t:0,to:f,j,seen:null});eb.splice(i,1);spark(b.x,b.y,3)}
 if(n){G.revs+=n;up();gain(10*n);G.tutR=1;P.got+=n;if(just&&!P.jd){P.jd=1;P.cd=14;G.stop=9;Snd.fx('just');pop(P.x+6,P.y-14,'JUST!');gain(50*just);G.white=3;add({k:'ring',x:P.x,y:P.y,t:0,l:16,r:44})}else if(!P.jd){P.cd=Math.min(P.cd,48);G.stop=Math.max(G.stop,3);Snd.fx('rev')}}}
function linkUp(f){P.link={k:f.link,x:f.x,y:f.y,t:540,cd:20,n:f.link==='hermit'?4:0};f.gone=1;if(f.taken)f.taken();G.cap++;G.tutH=1;up();gain(500);Snd.fx('hack');G.stop=8;add({k:'ring',x:f.x,y:f.y,t:0,l:18,r:30});say('のっとり！ '+LINKS[f.link].n,80);drop(f,3);if(B&&B.i===4)B.cnt.hack+=6;P.bw=1}
function playerUpdate(I){
 if(P.dead){P.dead++;if(P.dead<70&&P.dead%8===1){boom(P.x+rand(-10,10),P.y+rand(-8,8));Snd.fx('boom')}if(P.dead===110){G.st='over';G.t=0;G.menu=0;Snd.play('over');if(G.score>set.best){set.best=G.score;store.set('best',G.score)}}return}
 const k=I.x&&I.y?.74:1;const sp=1.45*k;P.x=clamp(P.x+I.x*sp,9,146);P.y=clamp(P.y+I.y*sp,13,115);P.vy=I.y;P.hist.push({x:P.x,y:P.y});if(P.hist.length>200)P.hist.shift();
 if(P.inv>0)P.inv--;if(P.cd>0)P.cd--;
 if(I.ap){if(P.cd<=0){P.rev=9;P.cd=93;P.got=0;P.jd=0;add({k:'ring',x:P.x,y:P.y,t:0,l:10,r:27,f:1});Snd.fx('miss')}else if(P.cd<=14)G.bufA=16;else Snd.fx('ping')}
 if(P.rev>0){doReverse();P.rev--}
 if(!I.b)P.bw=0;
 if(P.link){const L=P.link;L.t--;const front=L.k==='hermit'||L.k==='angler';let tx=P.x+(front?(L.k==='angler'?34:20):4),ty=P.y+(front?0:-17+(P.y<34?34:0));if(L.k==='mirror'){tx=P.x+2;ty=clamp(128-P.y,16,112);if(Math.abs(ty-P.y)<14)ty=P.y-17}L.x+=(tx-L.x)*.16;L.y+=(ty-L.y)*.16;linkAct(L,I);
  if(P.link&&I.bp&&!P.bw){pb.push({x:L.x,y:L.y,vx:2.2,vy:0,d:8,k:'throw',t:0,lk:L.k,to:nearest(L.x,L.y,f=>f.core)||nearest(L.x,L.y,f=>f.x>P.x)});P.link=null;P.bw=1;Snd.fx('thr');G.tutT=1}
  else if(P.link&&L.t<=0){P.link=null;boom(L.x,L.y);Snd.fx('lose')}}
 else if(I.b&&!P.bw){const f=nearest(P.x,P.y,f=>f.weak>0&&f.hackable);P.sc=(P.sc||0)+1;if(f&&dist(f.x,f.y,P.x,P.y)<58){if(!P.scan||P.scan.f!==f)P.scan={f,n:0};P.scan.n++;if(P.scan.n%5===0)Snd.fx('scan');f.weak=Math.max(f.weak,40);if(P.scan.n>=(set.easy?18:26)){linkUp(f);P.scan=null}}else P.scan=null}
 else{P.scan=null;P.sc=0}
 P.fire++;if((!I.b||P.link||P.bw)&&P.fire>=15&&!G.noShot){P.fire=0;pshot(P.x+12,P.y+1,0,4.6,1,'shot');Snd.fx('shot');P.mz=3}if(P.mz)P.mz--}
function linkAct(L,I){L.cd--;const s=(a,v,d,k='opt')=>pshot(L.x+7,L.y,a,v,d,k);
 switch(L.k){
 case'bit':if(L.cd<=0){L.cd=20;const f=nearest(L.x,L.y);s(f?Math.atan2(f.y-L.y,f.x-L.x):0,4,1)}break;
 case'centi':if(L.cd<=0){L.cd=26;for(let q=-1;q<2;q++)s(q*.3,4,.9)}break;
 case'turret':case'arm':if(L.cd<=0){L.cd=24;for(let q=0;q<3;q++)pb.push({x:L.x+7-q*7,y:L.y,vx:4.6,vy:0,d:.9,k:'opt',t:0})}break;
 case'origami':if(L.cd<=0){L.cd=28;s(0,5.4,1.6,'pier')}break;
 case'seg':if(L.cd<=0){L.cd=28;pb.push({x:L.x,y:L.y,vx:2,vy:-1.5,d:2,k:'homing',t:0,to:nearest(L.x,L.y,f=>f.core)||nearest(L.x,L.y)})}break;
 case'mirror':if(L.cd<=0){L.cd=15;s(0,4.6,1)}break;
 case'hermit':for(let i=eb.length-1;i>=0;i--)if(dist(eb[i].x,eb[i].y,L.x-2,L.y)<11){spark(eb[i].x,eb[i].y,2);eb.splice(i,1);Snd.fx('ping')}break;
 case'jelly':for(let i=eb.length-1;i>=0;i--){const b=eb[i],d=dist(b.x,b.y,L.x,L.y);if(d<34){b.x+=(L.x-b.x)*.12;b.y+=(L.y-b.y)*.12;if(d<9){eb.splice(i,1);L.n++;Snd.fx('star');if(L.n>=4){L.n=0;Snd.fx('just');for(let q=0;q<10;q++)pshot(L.x,L.y,q/10*TAU,3.4,1.6,'opt')}}}}break;
 case'angler':for(let i=eb.length-1;i>=0;i--){const b=eb[i],d=dist(b.x,b.y,L.x,L.y);if(d<40&&b.vx<0){b.vy+=clamp(L.y-b.y,-.09,.09)}if(d<9){eb.splice(i,1);spark(b.x,b.y,2)}}break}}
/* ---- 弾 ---- */
function bullets(){
 for(let i=eb.length-1;i>=0;i--){const b=eb[i];b.t++;if(b.k==='home'&&b.t<130){const a=aim(b.x,b.y),c=Math.atan2(b.vy,b.vx);let d=((a-c+PI*3)%TAU)-PI;const n=c+clamp(d,-.022,.022),v=Math.hypot(b.vx,b.vy);b.vx=Math.cos(n)*v;b.vy=Math.sin(n)*v}b.x+=b.vx;b.y+=b.vy;
  if(b.x<-8||b.x>170||b.y<-10||b.y>FH+8){eb.splice(i,1);continue}
  if(dist(b.x,b.y,P.x,P.y+1)<b.r+1.8&&P.inv<=0&&P.rev<=0&&!P.dead){eb.splice(i,1);hurt()}}
 for(let i=pb.length-1;i>=0;i--){const b=pb[i];b.t++;if(b.to&&(b.to.gone||b.to.off))b.to=null;
  if(b.to&&(b.k==='rev'||b.k==='homing'||b.k==='throw')){const v=Math.min(5,Math.hypot(b.vx,b.vy)+(b.k==='throw'?.1:.02)),a=Math.atan2(b.to.y-b.y,b.to.x-b.x),c=Math.atan2(b.vy,b.vx),d=((a-c+PI*3)%TAU)-PI,n=c+clamp(d,-.16,.16);b.vx=Math.cos(n)*v;b.vy=Math.sin(n)*v}
  b.x+=b.vx;b.y+=b.vy;if(b.k==='rev'&&b.t%2===0)add({k:'puff',x:b.x,y:b.y,t:4,l:12,vx:0,vy:0});
  if(b.x>166||b.x<-10||b.y<-10||b.y>FH+8||b.t>240){pb.splice(i,1);continue}
  let dead=false;for(const f of foes){if(f.gone||f.off||f.x>162)continue;const br=b.k==='throw'?9:b.k==='shot'?2:3;if(Math.abs(f.x-b.x)<f.r+br&&Math.abs(f.y-b.y)<f.r+br&&dist(f.x,f.y,b.x,b.y)<f.r+br+1){if(b.seen&&b.seen.has(f))continue;f.hit(b.d,b.k==='pier'||b.k==='homing'?'opt':b.k,b.x,b.y);if(b.k==='pier'){(b.seen=b.seen||new Set()).add(f);continue}dead=true;break}}
  if(dead){if(b.k==='throw'){boom(b.x,b.y);boom(b.x+8,b.y-6);boom(b.x-6,b.y+7);Snd.fx('boom');G.shake=12;G.stop=5;for(let q=eb.length-1;q>=0;q--)if(dist(eb[q].x,eb[q].y,b.x,b.y)<44){puff(eb[q].x,eb[q].y);eb.splice(q,1);gain(20)}foes.forEach(f=>{if(!f.core&&!f.gone&&dist(f.x,f.y,b.x,b.y)<28)f.hit(4,'throw',f.x,f.y)})}pb.splice(i,1)}}
}
function foesUpdate(){for(const f of foes.slice()){if(f.gone)continue;if(f.fl)f.fl--;if(f.weak>0){f.weak--;if(!f.weak){f.hp=Math.min(f.max,f.hp+1.5);f.tel=16}}
  if(f.upd)f.upd();else{if(f.tel)f.tel--;if(!f.weak){f.age++;if(!f.pup||f.t==='origami'||f.t==='hermit')E[f.t].upd(f);else{const x=f.x,y=f.y;E[f.t].upd(f);f.x=x;f.y=y}if(f.pup&&f.t==='hermit'&&!f.dash)f.x+=.4}else if(!f.pup){f.x-=.12;f.y+=Math.sin(G.time*.1)*.15}
   if(f.x<-24||(f.x>200&&f.age>60&&!f.lap))f.gone=1}
  if((f.touch||f.t==='arm')&&!f.off&&!f.weak&&!(B&&B.intro)&&dist(f.x,f.y,P.x,P.y)<f.r+1.5)hurt()}
 for(let i=foes.length-1;i>=0;i--)if(foes[i].gone)foes.splice(i,1)}
function itemsUpdate(){for(let i=items.length-1;i>=0;i--){const m=items[i];m.t++;m.x+=m.vx;if(m.mag&&m.t>16||(m.k!=='fake'&&dist(m.x,m.y,P.x,P.y)<26)){const a=Math.atan2(P.y-m.y,P.x-m.x);m.x+=Math.cos(a)*2.6;m.y+=Math.sin(a)*2.6}else m.y+=Math.sin(m.t*.07)*.3;
  if(m.x<-10){items.splice(i,1);continue}if(dist(m.x,m.y,P.x,P.y)<10&&!P.dead){items.splice(i,1);if(m.k==='heart'){P.hp=Math.min(P.max,P.hp+1);Snd.fx('heal');pop(P.x,P.y-10,'+1')}else if(m.k==='star'){gain(100);Snd.fx('star')}else{say('ニセモノだ！',60);boom(m.x,m.y);for(let q=0;q<8;q++)shoot(m.x+Math.cos(q/8*TAU)*19,m.y+Math.sin(q/8*TAU)*19,q/8*TAU+PI*.9,.7);Snd.fx('lose');}}}}
function fxUpdate(){for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t++;if(f.vx!==undefined){f.x+=f.vx;f.y+=f.vy;if(f.k==='sp'){f.vx*=.92;f.vy*=.92}}if(f.t>=f.l)fx.splice(i,1)}if(G.msg&&++G.msg.t>G.msg.l)G.msg=null;if(G.shake>0)G.shake--;if(G.white>0)G.white--}
/* ---- 面の台本 [コマ,種類,高さ,数,間隔] ---- */
const W_=[
[[60,'bit',40,3,26],[240,'bit',84,3,26],[430,'jelly',50,1],[520,'jelly',84,1],[760,'bit',30,4,20],[800,'bit',96,4,20],[1040,'hermit',62,1],[1220,'jelly',34,1],[1260,'jelly',92,1],[1480,'hermit',40,1],[1540,'hermit',88,1],[1760,'bit',62,6,16],[1980,'jelly',62,1],[2020,'hermit',90,1],[2060,'bit',36,3,22],[2300,'jelly',40,1],[2340,'jelly',84,1],[2380,'bit',62,4,20],[2700,'hermit',62,1],[2780,'bit',34,5,18],[2820,'bit',92,5,18],[3080,'jelly',36,1],[3110,'jelly',62,1],[3140,'jelly',90,1],[3380,'hermit',36,1],[3430,'hermit',90,1]],
[[60,'centi',62,5,11],[360,'jelly',40,2,60],[460,'bit',90,4,20],[720,'angler',58,1],[900,'bit',34,3,24],[1160,'centi',44,6,11],[1240,'centi',84,6,11],[1560,'hermit',50,1],[1620,'jelly',88,2,50],[1860,'angler',44,1],[1960,'centi',80,6,11],[2260,'jelly',36,1],[2280,'jelly',62,1],[2300,'jelly',88,1],[2560,'hermit',40,1],[2600,'hermit',84,1],[2860,'centi',36,7,11],[2940,'centi',88,7,11],[3240,'angler',40,1],[3280,'angler',86,1],[3420,'bit',62,6,16],[3560,'jelly',46,3,40]],
[[60,'origami',46,1],[150,'origami',84,1],[420,'bit',30,5,16],[460,'bit',96,5,16],[700,'hermit',62,1],[760,'origami',36,1],[800,'origami',92,1],[1080,'centi',62,7,11],[1300,'turret',40,1],[1330,'turret',84,1],[1560,'angler',62,1],[1640,'origami',40,2,70],[1960,'jelly',44,1],[1990,'jelly',80,1],[2050,'hermit',62,1],[2280,'origami',36,1],[2300,'origami',62,1],[2320,'origami',90,1],[2520,'bit',62,8,14],[2800,'turret',36,1],[2820,'turret',62,1],[2840,'turret',88,1],[3000,'origami',50,2,60],[3260,'hermit',44,1],[3290,'hermit',82,1],[3420,'centi',62,8,11],[3560,'origami',40,1],[3580,'origami',84,1]],
[[60,'mirror',62,1],[300,'bit',36,4,20],[620,'jelly',40,1],[650,'jelly',86,1],[720,'origami',62,1],[960,'mirror',62,1],[1060,'hermit',46,1],[1120,'hermit',84,1],[1480,'centi',40,6,11],[1540,'centi',86,6,11],[1840,'angler',50,1],[1900,'origami',86,2,60],[2180,'mirror',62,1],[2260,'jelly',36,1],[2300,'jelly',92,1],[2540,'turret',44,1],[2560,'turret',84,1],[2800,'mirror',62,1],[2880,'bit',32,5,16],[2920,'bit',94,5,16],[3160,'origami',40,3,50],[3400,'jelly',50,1],[3430,'jelly',80,1],[3480,'hermit',62,1],[3560,'centi',62,8,11]],
[[50,'bit',30,6,14],[80,'bit',96,6,14],[340,'mirror',62,1],[420,'jelly',44,2,50],[760,'origami',36,1],[780,'origami',62,1],[800,'origami',90,1],[1080,'centi',40,7,11],[1120,'centi',86,7,11],[1420,'angler',44,1],[1460,'angler',84,1],[1560,'hermit',62,1],[1880,'mirror',62,1],[1960,'origami',40,2,60],[2060,'turret',50,1],[2090,'turret',80,1],[2340,'jelly',36,1],[2360,'jelly',62,1],[2380,'jelly',92,1],[2420,'hermit',62,1],[2640,'bit',62,8,12],[2860,'mirror',62,1],[2920,'angler',62,1],[3060,'origami',36,1],[3080,'origami',90,1],[3300,'turret',36,1],[3310,'turret',90,1],[3360,'centi',62,9,11],[3560,'jelly',40,2,40],[3600,'hermit',84,1],[3700,'bit',40,5,12],[3730,'bit',88,5,12]]
];
function startStage(i,keep){clearAll();G.stage=i;G.st='card';G.t=0;G.wt=0;G.wi=0;G.q=[];G.time=0;G.spd=1;G.warn=0;G.msg=null;G.tut=i===0&&!set.tut?1:0;G.tutR=G.tutH=G.tutT=0;G.drop=0;
 P.max=set.easy?8:5;if(!keep)P.hp=P.max;Object.assign(P,{x:-14,y:62,inv:90,cd:0,rev:0,link:null,scan:null,dead:0,hist:[],bw:1});if(i>set.reach){set.reach=i;store.set('reach',i)}Snd.play('s'+i)}
function director(){if(B)return;
 if(G.tut){G.tt=(G.tt||0)+1;const tr=foes.length;if(!tr&&G.tt>60){G.tt=0;const f=spawn('bit',168,P.y<62?52:72);f.tutor=1}
  const cd=eb.some(b=>dist(b.x,b.y,P.x,P.y)<40);const wk=foes.some(f=>f.weak);
  G.hint=P.link?'Bを もういちど：なげつける！':wk?'ちかづいて Bを おしつづけろ！':G.tutR&&!G.tutH?'よわらせて Bで のっとれ！':cd?'いまだ！ Aで はねかえせ！':'てきの たまを ひきつけて A';
  if(G.tutH&&!P.link){G.tut=0;G.hint=null;set.tut=1;store.set('tut',1);say('いいぞ！ しゅつげき！',90);G.wt=0}return}
 G.wt++;const w=W_[G.stage];while(G.wi<w.length&&w[G.wi][0]<=G.wt){const[,t,y,n=1,g=0]=w[G.wi++];for(let q=0;q<n;q++)G.q.push([G.wt+q*g,t,y,q])}
 for(let i=G.q.length-1;i>=0;i--)if(G.q[i][0]<=G.wt){const[,t,y,n]=G.q[i];spawn(t,170,y,{n,ph:t==='centi'?0:n*.5});G.q.splice(i,1)}
 if(G.wi>=w.length&&!G.q.length&&!G.warn&&(!foes.length||G.wt>w[w.length-1][0]+900)){G.warn=1;Snd.stop()}
 if(G.warn){G.warn++;if(G.warn%32===2&&G.warn<130)Snd.fx('warn');if(G.warn===150){foes.length=0;spawnBoss(G.stage);Snd.play('b'+G.stage);G.warn=0}}}
function stageClear(i){G.st='clear';G.t=0;G.bonus=[P.hp*500,G.cap*100];G.score+=G.bonus[0]+G.bonus[1];P.link=null;eb.length=0;Snd.play('clear')}
/* ---- 進行 ---- */
function play(I){G.time++;G.sx+=G.spd*(B?(B.i===2?1.6:.6):1);if(G.st==='card'){P.x+=(32-P.x)*.05;G.t++;fxUpdate();if(G.t>120||(G.t>30&&I.ap)){G.st='play';P.fire=0}return}
 director();playerUpdate(I);foesUpdate();if(G.st!=='play'){fxUpdate();return}bossUpdate();bullets();itemsUpdate();fxUpdate()}
const OPEN=[['ほしを のみこむ きかいの むれ','「INVADER」が やってきた。'],['ちきゅうの ぶきは きかない。','のこされたのは 1きの こがたき。'],['ぶきは、てきの こうげき。','うばって、はねかえせ。']];
const MENU=()=>[['はじめる',''],['つづきから',`${set.reach+1}めん`],['むずかしさ',set.easy?'やさしい':'ふつう'],['がめんの いろ',PALS[set.pal].n],['おと',set.mute?'なし':'あり']];
function menuDo(i,d){if(i===0||i===1){if(d)return;Snd.fx('start');G.score=0;G.mul=1;G.chain=0;G.cap=G.revs=G.hits=0;if(i===1&&set.reach>0){startStage(set.reach)}else{G.st='open';G.t=0;G.pg=0}}
 if(i===2){set.easy=set.easy?0:1;store.set('easy',set.easy);Snd.fx('cur')}if(i===3){set.pal=(set.pal+(d<0?PALS.length-1:1))%PALS.length;setPal(set.pal);store.set('pal',set.pal);Snd.fx('cur')}if(i===4)toggleMute()}
function toggleMute(){set.mute=set.mute?0:1;Snd.setMute(!!set.mute);store.set('mute',set.mute);if(!set.mute)Snd.fx('ok')}
function update(I){
 if(I.ep&&G.st!=='title')toggleMute();
 if(G.st==='play'&&I.sp){G.pause=!G.pause;Snd.fx('ok');if(G.pause){G.menu=0;setTimeout(()=>G.pause&&Snd.hold(true),120)}else Snd.hold(false);return}
 if(G.pause){if(I.yp){G.menu=(G.menu+1)%2}if(I.ap){G.pause=false;Snd.hold(false);if(G.menu===1)toTitle()}return}
 if(G.stop>0){G.stop--;if(I.ap)G.bufA=16;return}if(G.bufA>0){G.bufA--;if(P.cd<=0){I.ap=true;G.bufA=0}}
 if(B&&B.dead>1&&B.dead<120&&(G.slow=(G.slow+1)%3))return;
 G.t++;
 switch(G.st){
 case'title':fxUpdate();if(G.t<70){if(I.ap||I.sp)G.t=70;break}if(I.yp){const n=MENU().length;G.menu=(G.menu+I.yp+n)%n;Snd.fx('cur')}if(I.xp)menuDo(G.menu,I.xp);else if(I.ap||I.sp)menuDo(G.menu,0);if(I.ep)menuDo(3,1);break;
 case'open':if(G.t%3===0&&G.t<OPEN[G.pg].join('').length*3)Snd.fx('type');if(I.sp){startStage(0);break}if(I.ap||G.t>260){const l=OPEN[G.pg].join('').length*3;if(I.ap&&G.t<l){G.t=l;break}G.pg++;G.t=0;if(G.pg>=OPEN.length)startStage(0)}break;
 case'card':case'play':play(I);break;
 case'clear':fxUpdate();P.x+=G.t>90?2.4:0;G.sx+=1;if(G.t>300||(G.t>110&&I.ap)){if(G.stage<4){P.hp=Math.min(P.max,P.hp+2);startStage(G.stage+1,true)}else{G.st='ending';G.t=0;set.best=Math.max(set.best,G.score);store.set('best',set.best);store.set('reach',set.reach=4);Snd.play('end')}}break;
 case'over':if(G.t<50)break;if(I.yp)G.menu^=1,Snd.fx('cur');if(I.ap||I.sp){if(G.menu===0){G.score=0;G.mul=1;G.chain=0;startStage(G.stage)}else toTitle()}break;
 case'ending':G.sx+=.6;fxUpdate();if(G.t>1500&&(I.ap||I.sp))toTitle();break}}
function toTitle(){clearAll();G.st='title';G.t=0;G.menu=0;G.pause=false;G.msg=null;Snd.play('title')}
/* ---- 描く ---- */
function drawFoe(f){if(f.draw){f.draw()}else{const m=f.fl||(f.tel&&(f.tel>>2)&1)?1:0,i=(f.age>>3)&3;let s;
  if(f.t==='hermit')s=(f.sh>0?S.hermit:S.crab)[i];else if(f.t==='centi')s=(f.n===0?S.chead:S.cseg)[i];else if(f.t==='origami')s=f.sp||f.fold?S.spear[i&1]:S.bird[i];else if(f.t==='mirror'||f.t==='turret')s=S[f.t][i&1];else s=S[f.t][i];
  const y=f.y+(f.weak?Math.sin(G.time*.4)*.9:0);spr(s,f.x,y,f.t==='origami'&&f.sp&&Math.cos(f.va)>0,m)}
 if(f.weak){stars(f.x,f.y-f.r-4,G.time);if(f.weak>60||(f.weak>>2)&1)if((G.time>>3)&1)spr(S.key,f.x,f.y-f.r-12)}}
function drawPlay(){drawBG(G.stage,G.sx,G.time);
 if(B&&B.i===0)foes.forEach(f=>{if(f.t==='arm')drawFoe(f)});if(B)BI[B.i].draw(B);foes.forEach(f=>{if(!f.core&&f.t!=='seg'&&f.t!=='arm')drawFoe(f)});foes.forEach(f=>{if(f.t==='seg')drawFoe(f)});
 items.forEach(m=>spr(S[m.k][(m.t>>4)&1],m.x,m.y));
 pb.forEach(b=>{if(b.k==='shot')spr(S.shot,b.x,b.y);else if(b.k==='pier')spr(S.pier,b.x,b.y);else if(b.k==='rev')spr(S.rev[(b.t>>1)&1],b.x,b.y);else if(b.k==='throw')spr(icon(b.lk)[(b.t>>1)%2],b.x,b.y,true,(b.t>>2)&1?1:0);else{rect(b.x-3,b.y-1,6,3,3);rect(b.x-2,b.y,4,1,0)}});
 if(!P.dead&&(G.st!=='clear'||P.x<190)&&!(P.inv>0&&P.inv<90&&(P.inv>>1)&1)){
  if(P.link){const L=P.link;if(!(L.t<90&&(L.t>>2)&1))spr(icon(L.k)[(G.time>>3)%2],L.x,L.y+Math.sin(G.time*.1),true);line(P.x+2,P.y-3,L.x,L.y,0,3,G.time>>1)}
  spr(S.fire[(G.time>>1)%3],P.x-13,P.y+1);spr(S.ship[P.vy<0?1:P.vy>0?2:0],P.x,P.y);if(P.mz)spr(S.puff[0],P.x+13,P.y+1);
  if(P.rev>0||P.cd>84){ring(P.x,P.y,15+(9-P.rev)*1.3,0,1);ring(P.x,P.y,14+(9-P.rev)*1.3,3,2,G.time)}
  if(P.scan){const f=P.scan.f,q=P.scan.n/26;for(let i=0;i<12;i++){const u=i/12,w=Math.sin(u*PI)*Math.sin(G.time*.5+i)*5;const X=P.x+8+(f.x-P.x-8)*u,Y=P.y+(f.y-P.y)*u+w;rect(X-1,Y-1,3,3,3);px(X,Y,0)}box(f.x-9,f.y+f.r+3,19,5,3);rect(f.x-8,f.y+f.r+4,17,3,0);rect(f.x-8,f.y+f.r+4,17*q,3,2)}
  else if(P.sc>0&&!P.link)ring(P.x,P.y,20+(P.sc%24)*1.5,darkBg?0:3,4,P.sc>>1)}
 eb.forEach(b=>spr(b.k==='big'?S.big[(b.t>>3)&1]:b.k==='home'?S.home[(b.t>>2)&1]:S.eb[(b.t>>3)&1],b.x,b.y));
 fx.forEach(f=>{if(f.k==='boom')spr(S.boom[f.t/f.l*6|0],f.x,f.y);else if(f.k==='puff')spr(S.puff[Math.min(2,f.t/f.l*3|0)],f.x,f.y);else if(f.k==='sp'){const c=darkBg?(f.t<f.l*.6?0:1):(f.t<f.l*.6?3:2);px(f.x,f.y,c);if(f.t<f.l*.5)px(f.x+1,f.y,c)}else if(f.k==='ring'){const r=f.r*(f.t/f.l)**.5;ring(f.x,f.y,r,0,f.f?2:1,f.t);ring(f.x,f.y,r+1,3,2,f.t)}else if(f.k==='pop'){const w=tw(f.s),y=f.y-Math.min(9,f.t);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])text(f.s,f.x-w/2+a,y+b,3);text(f.s,f.x-w/2,y,0)}});
 if(G.white>0)for(let i=0;i<FH*W;i++)if(G.white>4||((i%W+(i/W|0))&1))fb[i]=0;
 if(B){const w=96,x=32;rect(x-2,2,w+4,7,3);rect(x,4,w,3,0);const q=w*B.hp/B.max|0;rect(x,4,B.intro?w*(1-B.intro/120):q,3,2);for(let k=1;k<4;k++)px(x+k*24,4,3);if(B.intro>0){const b=BOSS[B.i];rect(0,82,W,28,3);rect(0,84,W,1,0);rect(0,107,W,1,0);ctext(b.s,87,1);ctext(b.n,97,0)}if(B.t===130)say(TIP[B.i],150)}
 if(G.warn&&(G.warn>>4)&1){rect(0,50,W,22,3);ctext('W A R N I N G',54,0);dith(0,68,W,2,0)}
 if(G.warn&&!((G.warn>>4)&1))rect(0,50,W,1,3),rect(0,71,W,1,3);
 const h=G.msg?G.msg.s:G.tut?G.hint:null;if(h){const w=tw(h)+8,x=(W-w)/2|0,y=B?(B.i===3?112:12):16;rect(x,y,w,12,3);box(x+1,y+1,w-2,10,1);text(h,x+4,y+2,0)}
 hud()}
function hud(){darkBg=false;clipB=H;rect(0,FH,W,16,0);rect(0,FH,W,1,3);
 for(let i=0;i<P.max;i++){const x=2+i*7;const on=i<P.hp;const rows=['.3.3.','33333','33333','.333.','..3..'];rows.forEach((r,j)=>[...r].forEach((c,k)=>{if(c==='3')px(x+k,130+j+1,on?3:1)}))}
 text(num(G.score,7),118,130,3);if(G.mul>1)text('×'+G.mul,102,130,3);
 text('A',2,137,3);box(8,138,28,5,3);const q=26*(1-P.cd/93)|0;rect(9,139,Math.max(0,q),3,P.cd<=0?3:1);
 text('B',42,137,3);if(P.link){text(LINKS[P.link.k].n.replace(/ /g,''),49,136,3);box(118,138,40,5,3);rect(119,139,38*P.link.t/540,3,P.link.t<120&&(G.time>>3)&1?1:2)}else{box(49,138,28,5,2);if(foes.some(f=>f.weak)&&(G.time>>3)&1){rect(50,139,26,3,2)}text((G.stage+1)+'めん',W-tw('1めん')-2,136,2)}}
function logo(x,y,s,t,flip){let X=x;[...s].forEach((l,i)=>{const L=S.let[l];const k=clamp((t-i*4)/14,0,1),e=1-(1-k)**3;const w=Math.round(Math.sin(t*.05+i*.6)*1.2);blit(L,X+(L.w>>1),y+(flip?1:-1)*(1-e)*70+(k>=1?w:0),flip&&t%260>200&&t%260<212,0);X+=L.w-1})}
function drawTitle(){const t=G.t;drawBG(1,t*.5,t);darkBg=false;for(let y=0;y<FH;y++)for(let x=0;x<W;x++){const i=y*W+x;if(fb[i]===1&&y<70)fb[i]=((x+y)&1)?0:1;}rect(0,FH,W,16,2);
 logo(31,18,'REVERSE',t,false);logo(35,40,'INVADER',t,true);if(t<60)return;
 spr(S.fire[(t>>1)%3],7,31+Math.sin(t*.06)*3);spr(S.ship[0],20,30+Math.sin(t*.06)*3);const u=t%200;if(u<100)spr(S.eb[0],150-u*1.1,30);else{spr(S.rev[(t>>1)&1],40+(u-100)*1.3,30)}spr(S.jelly[(t>>3)&3],150,30+Math.sin(t*.05)*4,false,u>192?1:0);
 ctext('てきの こうげきが、さいだいの ぶき',57,3);rect(10,68,140,64,0);box(10,68,140,64,3);box(12,70,136,60,1);
 MENU().forEach(([a,b],i)=>{const y=73+i*11,s=i===G.menu;if(s){rect(14,y-1,132,10,3);if((t>>4)&1)text('→',17,y,0)}const dim=i===1&&set.reach===0;text(a,28,y,s?0:dim?1:3);if(b)text(b,142-tw(b),y,s?1:2)});
 text('BEST '+num(set.best,7),3,134,0);text('C TITAN 2026',99,134,1)}
function drawOpen(){cls(3);const t=G.t;for(let i=0;i<40;i++)px((i*37+7-(t*.2*(1+i%3)))%160+160*((i*37+7-(t*.2*(1+i%3)))%160<0),(i*53)%88,i%3?2:1);darkBg=true;
 if(G.pg===0){for(let i=0;i<15;i++){const x=30+(i%5)*25+Math.sin(t*.03)*9,y=18+(i/5|0)*22+Math.sin(t*.05+i)*2;spr([S.jelly,S.bit,S.turret][i/5|0][(t>>3)&1],x,y)}}
 if(G.pg===1){for(let y=-26;y<27;y++)for(let x=-26;x<27;x++)if(x*x+y*y<676){const l=(-x*.5-y*.7)/26+Math.sin(x*.3+y*.12)*.3+((BAY[(y&3)*4+(x&3)]/16)-.5)*.5;px(108+x,46+y,l>.35?0:l>-.15?1:2)}spr(S.fire[(t>>1)%3],25,50);spr(S.ship[0],38,49);for(let k=0;k<3;k++)spr(S.bit[(t>>3)&3],140-((t*.4+k*50)%150),16+k*8)}
 if(G.pg===2){const u=t%110;spr(S.ship[0],36,48);spr(S.fire[(t>>1)%3],23,49);if(u<50)spr(S.eb[0],126-u*1.5,48);else spr(S.rev[(t>>1)&1],51+(u-50)*2.4,48);if(u>42&&u<60)ring(36,48,(u-40)*1.6,0,1);spr(S.hermit[(t>>3)&3],134,46,false,u>82&&u<92?1:0);if(u>82)stars(134,32,t)}
 darkBg=false;rect(4,92,152,46,0);box(5,93,150,44,3);let n=t/3|0;OPEN[G.pg].forEach((l,i)=>{text(l.slice(0,Math.max(0,n)),12,101+i*14,3);n-=l.length});if((t>>4)&1&&n>0)text('↓',143,127,3)}
function drawCard(){drawPlay();if(G.st!=='card')return;const t=G.t,h=Math.min(34,t*3,(122-t)*4);if(h>4){rect(0,62-h/2,W,h,3);rect(0,62-h/2+2,W,1,1);rect(0,62+h/2-3,W,1,1)}if(h>30){ctext('STAGE '+(G.stage+1)+'  '+STG[G.stage].e,52,1);ctext(STG[G.stage].n,65,0)}}
function rank(){const r=G.score;return r>450000?'S':r>300000?'A':r>160000?'B':'C'}
function drawClear(){drawPlay();const t=G.t;if(t<30)return;rect(20,28,120,66,0);box(20,28,120,66,3);box(22,30,116,62,1);ctext('STAGE '+(G.stage+1)+' CLEAR',36,3);if(t>50)text('のこりライフ',30,52,2),text(num(G.bonus[0],5),106,52,3);if(t>70)text('のっとり',30,64,2),text(num(G.bonus[1],5),106,64,3);if(t>90)text('ごうけい',30,78,3),text(num(G.score,7),96,78,3)}
function drawOver(){cls(3);dith(0,0,W,40,2);ctext('GAME OVER',36,0);ctext('SCORE '+num(G.score,7),54,1);if(G.t>50)[(G.stage+1)+'めんから やりなおす','タイトルへ'].forEach((s,i)=>{const y=80+i*16;if(i===G.menu){rect(22,y-3,116,13,0);text('→',26,y,3)}text(s,40,y,i===G.menu?3:1)});ctext(['はねかえした たまは てきを よわらせる','よわった てきは Bで うばえる','ひきつけて はねかえすと JUST！','うばった てきは Bで なげられる'][G.stage%4],122,1)}
const CRED=['','REVERSE INVADER','','きかいの こえが きえた。','','うばった てきたちは','もう だれの めいれいも','きかなくて いい。','','そらは、しずかだった。','','','- STAFF -','','きかく・ディレクション','タイタン','','せいさく','タイタン & AI','','おんがく','4せい チップチューン','','もじ','みさきフォント','','','THANK YOU','FOR PLAYING!'];
function drawEnd(){const t=G.t;drawBG(1,G.sx,t);for(let i=0;i<FH*W;i++){const y=i/W|0;if(fb[i]===2||fb[i]===3)fb[i]=y>100?2:0;else fb[i]=y<40?0:fb[i]}rect(0,FH,W,16,2);darkBg=false;const x=40+Math.sin(t*.01)*8,y=104+Math.sin(t*.03)*4;
 [['jelly',26],['hermit',-24],['origami',50],['angler',78],['mirror',-2],['bit',100]].forEach(([k,o],i)=>{const a=S[{origami:'bird'}[k]||k];const u=clamp((t-60-i*50)/90,0,1);spr(a[(t>>3)%a.length],x+o*u-(1-u)*120+(i%2?6:0),y-20-(i%3)*9+Math.sin(t*.05+i)*3,true)});spr(S.fire[(t>>1)%3],x-13,y+1);spr(S.ship[0],x,y);
 if(t<1500){const o=t*.29;CRED.forEach((l,i)=>{const Y=70+i*13-o|0;if(Y>2&&Y<49)ctext(l,Y,3)})}else{rect(24,16,112,56,0);box(24,16,112,56,3);ctext('FIN',22,3);text('SCORE',34,36,2);text(num(G.score,7),92,36,3);text('のっとり',34,47,2);text(num(G.cap,3),112,47,3);text('RANK',34,58,2);text(rank(),121,58,3);if((t>>4)&1)ctext('A: タイトルへ',132,0)}}
function draw(){clipB=FH;fade=0;const s=G.st;if(s==='title'||s==='open'||s==='over'||s==='ending')clipB=H;
 if(s==='title')drawTitle();else if(s==='open')drawOpen();else if(s==='card')drawCard();else if(s==='play')drawPlay();else if(s==='clear')drawClear();else if(s==='over')drawOver();else drawEnd();
 if(G.pause){darkBg=false;clipB=H;rect(30,38,100,52,3);box(32,40,96,48,1);ctext('PAUSE',46,0);['つづける','タイトルへ'].forEach((l,i)=>{const y=60+i*12;if(i===G.menu)text('→',42,y,0);text(l,56,y,i===G.menu?0:1)})}
 if((s==='open'||s==='over'||s==='ending')&&G.t<24)fade=-(3-(G.t>>3));if(s==='title'&&G.t<16)fade=-(2-(G.t>>3));if(s==='card'&&G.t<18)fade=-(3-(G.t/6|0));if(P.dead>86&&s==='play')fade=(P.dead-86)/8|0;
 const q=G.shake>0&&!G.pause?Math.min(3,Math.ceil(G.shake/5)):0;present(q?(Math.random()*q*2-q)|0:0,q?(Math.random()*q*2-q)|0:0)}
/* ---- 入力と画面合わせ ---- */
const pad=initFcIosController({buttons:{'fc-btn-a':['KeyZ','Space'],'fc-btn-b':['KeyX'],'fc-btn-select':['ShiftLeft'],'fc-btn-start':['Enter']}}),K=pad.K;installFcIosTouchGuard();
const prev={};let tapQ=null;
const rel=()=>{for(const k in K)K[k]=false};
/* 1コマより短いタップも取りこぼさない */
const hot={};const mark=c=>{hot[c]=1};[['fc-btn-a','KeyZ'],['fc-btn-b','KeyX'],['fc-btn-select','ShiftLeft'],['fc-btn-start','Enter']].forEach(([i,c])=>document.getElementById(i).addEventListener('pointerdown',()=>mark(c)));
document.addEventListener('keydown',e=>{if(!e.repeat)mark(e.code);if(/^(Arrow|Space|Enter)/.test(e.code))e.preventDefault();Snd.unlock()});
function input(){let gx=0,gy=0,ga=0,gb=0,gs=0;try{const g=navigator.getGamepads&&[...navigator.getGamepads()].find(Boolean);if(g){gx=Math.abs(g.axes[0])>.35?Math.sign(g.axes[0]):0;gy=Math.abs(g.axes[1])>.35?Math.sign(g.axes[1]):0;const b=i=>g.buttons[i]&&g.buttons[i].pressed;if(b(14))gx=-1;if(b(15))gx=1;if(b(12))gy=-1;if(b(13))gy=1;ga=b(0);gb=b(1)||b(2);gs=b(9)}}catch(_){}
 const h=c=>!!(K[c]||hot[c]);const r={x:clamp((h('ArrowRight')||h('KeyD')?1:0)-(h('ArrowLeft')||h('KeyA')?1:0)+gx,-1,1),y:clamp((h('ArrowDown')||h('KeyS')?1:0)-(h('ArrowUp')||h('KeyW')?1:0)+gy,-1,1),a:h('KeyZ')||h('Space')||h('KeyJ')||!!ga,b:h('KeyX')||h('KeyK')||!!gb,s:h('Enter')||h('KeyP')||!!gs,e:h('ShiftLeft')||h('KeyM')};
 for(const c in hot)delete hot[c];r.ap=r.a&&!prev.a;r.bp=r.b&&!prev.b;r.sp=r.s&&!prev.s;r.ep=r.e&&!prev.e;r.xp=r.x!==prev.x?r.x:0;r.yp=r.y!==prev.y?r.y:0;Object.assign(prev,r);
 if(tapQ){const{y}=tapQ;tapQ=null;if(G.st==='title'&&G.t>=70){const i=Math.floor((y-71)/11);if(i>=0&&i<5){G.menu=i;r.ap=true}}else if(G.pause){G.menu=y>70?1:0;r.ap=true}else if(G.st==='over'){G.menu=y>90?1:0;r.ap=true}else if(G.st!=='play')r.ap=true}return r}
function fit(){const d=window.devicePixelRatio||1,L=innerWidth>innerHeight,vw=innerWidth,vh=innerHeight;let w,h;let bp=L?10:14;if(L){w=vw-2*Math.max(128,vw*.17)-bp*2;h=vh-bp*2-4}else{const q=b=>Math.floor((vw-b*2-4)*d/W);if(q(6)>q(14))bp=6;w=vw-bp*2-4;h=vh*.75-bp*2-26}
 const n=Math.max(1,Math.floor(Math.min(w*d/W,h*d/H))),cw=n*W/d,ch=n*H/d;cv.style.width=cw+'px';cv.style.height=ch+'px';const r=document.documentElement.style;r.setProperty('--sw',cw+bp*2+'px');r.setProperty('--sh',ch+bp*2+'px');r.setProperty('--bp',bp+'px');r.setProperty('--dot',n/d+'px');r.setProperty('--dp',1/d+'px');document.getElementById('grid').style.display=n>3?'':'none'}
initGfx(document.getElementById('cv'));setPal(set.pal);Snd.setMute(!!set.mute);fit();
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,200));
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}const r=cv.getBoundingClientRect();tapQ={x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}});
document.addEventListener('pointerdown',()=>Snd.unlock());document.addEventListener('pointerup',()=>Snd.unlock());
const away=()=>{rel();if(G.st==='play'&&!G.pause){G.pause=true;G.menu=0}Snd.hold(true)};
addEventListener('blur',rel);addEventListener('pagehide',away);document.addEventListener('visibilitychange',()=>{if(document.hidden)away();else if(!G.pause)Snd.hold(false)});
Snd.play('title');
let last=0,acc=0;function loop(n){requestAnimationFrame(loop);if(window.__hold)return;acc+=Math.min(100,n-last);last=n;let c=0;while(acc>=16.6&&c<4){update(input());acc-=16.667;c++}if(c>=4)acc=0;if(c)draw()}
requestAnimationFrame(loop);
