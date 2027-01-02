/* 住民を斬ると逃げる。3人で憲兵10人 → 牢屋で取り調べ（脱走もできる）。追われたら月影寺の和尚へ。問答3つに通ればかくまってもらえ、和尚になりきって憲兵をごまかす。血は出ない（みね打ち）。 */
window.makePolice=function(V,KT,H){
const T3=window.THREE,PI=Math.PI,hyp=Math.hypot,sc=V.sc;
const ST=[52,-4.4],TEMPLE=[74,-3.4],JAIL=-36;
const S={hit:new Set(),mode:'',t:0,mom:false,hold:0,det:0,asked:false,retry:0,noMonk:false,out:false,sus:0,good:0};
const scared=new Map(),cops=[];let swing=false,build=null;
const mat=c=>new T3.MeshLambertMaterial({color:c}),box=(g,c,x,y,z,w,h,d)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);g.add(m);return m};
const label=(g,txt,y,z)=>{const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='#ede1cb';x.fillRect(0,0,256,64);x.fillStyle='#1b1b24';x.font='800 40px serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,34);const m=new T3.Mesh(new T3.PlaneGeometry(2.8,.7),new T3.MeshBasicMaterial({map:new T3.CanvasTexture(c)}));m.position.set(0,y,z);g.add(m)};
/* 警察署の外観 */
{const g=new T3.Group();g.position.set(ST[0],0,-7.4);box(g,0xb8b4aa,0,1.8,0,5.4,3.6,2.4);box(g,0x2c344c,0,3.75,0,6,.3,2.9);box(g,0x1a1418,0,1,1.22,1.4,2,.06);for(const s of[-1,1]){box(g,0xffd98a,s*1.75,1.8,1.22,1,1.1,.05);for(let i=-1;i<=1;i++)box(g,0x2a2a34,s*1.75+i*.3,1.8,1.27,.07,1.1,.04);box(g,0x8a8680,s*.95,1.2,1.3,.24,2.4,.2)}
 label(g,'星見町 警察署',2.85,1.26);const l=new T3.Mesh(new T3.SphereGeometry(.2,10,8),new T3.MeshBasicMaterial({color:0xff4a3a}));l.position.set(0,2.35,1.4);g.add(l);sc.add(g)}
const cop=i=>{if(!cops[i]){const h=V.human({kimono:0x1c2440,haori:0x1c2440,obi:0xc9a45c,hakama:0x151a2c,boot:0x0e0c10,skin:0xeac3a0,hair:0x16121a,hat:0x1c2440,ol:false,s:.96});h.root.rotation.order='YXZ';sc.add(h.root);cops[i]={h,x:0,z:0,down:0,on:false,hp:3,stun:0,vx:0,vz:0}}return cops[i]};
const put=(c,x,z,ry)=>{c.on=true;c.down=0;c.hp=3;c.stun=0;c.vx=c.vz=0;c.x=x;c.z=z;c.h.root.visible=true;c.h.root.position.set(x,0,z);c.h.root.rotation.set(0,ry||0,0)};
function summon(n,cx){for(let i=0;i<n;i++){const s=i%2?1:-1;put(cop(i),cx+s*(8+(i>>1)*.9),-2.6+(i%5)*1.1)}}
const clearCops=()=>{for(const c of cops){c.on=false;c.h.root.visible=false}};
const residents=()=>[...V.folk.map(h=>h.root),...V.waiters.map(w=>w.h.root),...KT.movers.map(m=>m.g)];
const end=()=>{S.mode='';S.t=0;S.noMonk=false;S.out=false;S.hit.clear();clearCops()};
/* 選択肢は毎回ならべ替える */
function quiz(who,q,opts,then){const o=opts.map((t,i)=>[t,i]).sort(()=>Math.random()-.5);H.choose(`${who}「${q}」`,o.map(a=>a[0]),k=>then(o[k][1]))}
/* ==== 牢屋 ==== */
const det=()=>H.door('jail').h;
function arrest(){clearCops();S.mode='jail';S.t=0;S.mom=false;S.det=0;S.asked=false;S.retry=0;S.hit.clear();det().root.visible=false;H.jailIn();H.se('gong');H.toast('ガシャン。牢屋に入れられた……',3)}
function release(msg,x,z){end();H.jailOut(x??ST[0],z??ST[1]+.6);H.toast(msg,3);H.se('star')}
function backdoor(){S.mode='chase';S.t=0;S.hold=0;S.noMonk=false;S.out=false;S.hit.clear();H.jailOut(ST[0]-4,-1.6);summon(20,ST[0]-4);H.se('scream');H.toast('脱走だ！ 追手20人。月影寺の和尚さんへ駆け込もう',4)}
const CASE=[['なぜ町の人に刀を向けた？',['驚かせてしまいました。申し訳ありません','向こうが勝手に騒いだのです','さて、覚えておりません']],
 ['怖い思いをさせた人へ、どうする？',['一人ずつ、頭を下げて詫びます','そのうち忘れるでしょう','団子を配れば済みます']],
 ['二度としないと誓えるか？',['刀は、人を守るときにだけ抜きます','たぶん、しません','相手しだいです']]];
function interrogate(){S.asked=true;S.good=0;H.say('刑事',['待たせたな。これより取り調べを始める。','格子の前へ出ろ。正直に答えるんだ。'],()=>question(0))}
function question(i){if(i===CASE.length){if(S.good>=2)return H.say('刑事',['……よろしい。反省の色は見えた。','出してやる。二度とするでないぞ。'],()=>release('取り調べに通って、出してもらえた'));
  return H.say('刑事',['反省が足りん！ しばらく頭を冷やせ。'],()=>{S.retry=20;H.toast('20秒後に刑事を呼べる。脱走するなら裏口か右の窓',3.5)})}
 quiz(`刑事（${i+1}／3）`,CASE[i][0],CASE[i][1],k=>{if(k===0)S.good++;H.se(k===0?'ok':'guard');question(i+1)})}
function jailStep(dt){S.t+=dt;if(S.retry>0)S.retry=Math.max(0,S.retry-dt);const h=det(),r=h.root;
 if(!S.mom&&S.t>6&&!H.asking()){S.mom=true;H.say('母の声',['（窓の外から）……こっちです。右の窓が外れますよ。'])}
 if(S.t>9){if(!S.det){S.det=1;r.visible=true;r.position.set(4.4,0,2.3);H.toast('コツ、コツ……足音が近づいてくる',2.5);H.se('guard')}
  const x=Math.max(1.5,4.4-(S.t-9)*1.1);r.position.x=x;r.rotation.y=x>1.5?-PI/2:-2.3;h.pose(x>1.5?V.walk(S.t*7,.6):{},.4)}
 if(!S.asked&&S.t>12.5&&!H.asking())interrogate()}
/* ==== 月影寺：問答 → 和尚になりきる ==== */
const LIFE=[['道に迷うた旅人がおる。おぬしなら何とする？',['いっしょに道を探します','自分で探せと言います','銭をくれたら教えます']],
 ['大きくしくじった。さて、どうする？',['認めて、次に生かします','人のせいにします','なかったことにします']],
 ['おぬしにとって、いちばん大切なものは？',['そばにいる人と過ごす今日','誰にも負けぬ剣の腕','使いきれぬほどの銭']]];
const FOOL=[['和尚、刀を持った者がここへ来なかったか？',['今夜来たのは、月と猫だけじゃ','はて、近ごろ目も耳も遠くてのう','き、来ておらん！ 絶対に来ておらん！']],
 ['奥で物音がしたぞ。誰かおるのか？',['ねずみじゃ。お供えの団子を狙うておる','気のせいじゃろう','覗くな！ そこだけは覗くでない！']],
 ['ならば中を改めさせてもらう。',['どうぞ。まず経を一巻、ご一緒に','明日にしてくれんかのう','わしを疑うと、たたるぞ！']]];
let seat=null;
const monk=()=>H.door('temple').h.root;
function refuge(){if(H.room()!=='temple')H.enterRoom('temple');clearCops();S.mode='ask';S.good=0;
 H.say('和尚',['息を切らして、どうなされた。'],()=>H.say('和尚',['……ほう。わしに、かくまってほしいと言うのか。'],()=>H.choose('かくまってほしい？',['はい。お願いします','いいえ。自分で逃げます'],k=>{
  if(k)return shut('ならば行くがよい。門の外で待っておるぞ。');
  H.say('和尚',['よかろう。ただし、人生の問答を三つ。','二つ以上、心にかなえば、かくまおう。'],()=>life(0))})))}
function shut(msg){H.say('和尚',[msg],()=>{S.mode='chase';S.noMonk=true;S.out=false;S.t=Math.min(S.t,20)})}
function life(i){if(i===LIFE.length){if(S.good<2)return shut('まだ修行が足りぬ。今夜は、かくまえぬ。');
  return H.say('和尚',['合格じゃ。……ところで、わしは腰が痛い。','おぬし、この袈裟を着て、和尚になりすませ。'],disguise)}
 quiz(`和尚の問答（${i+1}／3）`,LIFE[i][0],LIFE[i][1],k=>{if(k===0)S.good++;H.se(k===0?'star':'guard');life(i+1)})}
function disguise(){S.mode='fool';S.sus=0;const m=monk();seat={x:m.position.x,z:m.position.z};m.position.set(0,0,.9);m.rotation.y=0;
 const x=H.door('temple').x;[[-1.8,61.9],[1.8,61.9],[-1.25,63]].forEach((a,i)=>put(cop(i),x+a[0],a[1],PI));
 H.toast('あなたは和尚。憲兵をうまくごまかそう',3);H.se('gong');H.say('憲兵',['御免！ 町で刀を振るった者を追っている。'],()=>fool(0))}
function unseat(){const m=monk();if(seat){m.position.set(seat.x,0,seat.z);seat=null}}
function fool(i){if(S.sus>=2)return H.say('憲兵',['怪しい……。その袈裟の下、刀が見えておるぞ！','者ども、出会え！'],()=>{unseat();S.mode='chase';S.noMonk=true;S.out=false;S.t=0;S.hold=0;H.leaveRoom(TEMPLE[0],TEMPLE[1]);summon(20,TEMPLE[0]);H.se('scream');H.toast('ごまかせなかった！ 追手が20人',3.5)});
 if(i===FOOL.length)return H.say('憲兵',['む……。失礼した。ほかを当たるぞ！'],()=>{unseat();end();H.toast('和尚になりきって、ごまかし切った！',3.5);H.se('star')});
 quiz(`憲兵（怪しまれ度 ${S.sus}／2）`,FOOL[i][0],FOOL[i][1],k=>{S.sus+=k;H.se(k?'guard':'ok');fool(i+1)})}
function near(p){
 if(S.mode==='jail'){const x=p.x-JAIL;
  if(x<-1.7)return{n:'裏口をこじ開けて脱走',f:backdoor,x:JAIL-2.8,z:60,y:2.4};
  if(S.mom&&x>1.7)return{n:'外の手助けで脱出する',f:()=>release('母の手引きで、こっそり抜け出した'),x:JAIL+2.8,z:60,y:2.4};
  if(S.asked&&!H.asking())return{n:'刑事を呼ぶ',f:()=>S.retry>0?H.toast(`あと${Math.ceil(S.retry)}秒は取り合ってくれない`,2):interrogate(),x:p.x,z:p.z,y:2.4};
  return{n:'格子をゆする',f:()=>{H.se('guard');H.toast('びくともしない。左の裏口が怪しい',2)},x:p.x,z:p.z,y:2.4}}
 if(hyp(p.x-ST[0],p.z-ST[1])<1.9)return{n:'警察署',f:()=>H.say('刑事',['町の平和は、われわれが守る。','人に刀を向ければ、牢屋行きだぞ。']),x:ST[0],z:ST[1],y:2.4};return null}
function update(dt,T,attacking){const p=H.p();
 /* 逃げた住民は、少しの間離れた所にいる（毎フレーム元の位置に足す） */
 for(const[o,q]of scared){q.t+=dt;if(q.t>8&&dt){scared.delete(o);continue}const k=Math.min(1,q.t/1.2)*Math.min(1,(8-q.t)/1.5);o.position.x+=q.dx*7*k;o.position.z+=q.dz*1.6*k;if(q.t<1.6)o.rotation.y=Math.atan2(q.dx,q.dz)}
 if(S.mode==='fool'){V.saku.root.visible=false;for(const c of cops)if(c.on)c.h.pose({},.4)}
 if(!dt)return;
 const hitNow=attacking&&!swing;swing=attacking;
 if(H.busy()){if(S.mode){unseat();end()}return}
 if(S.mode==='jail')return jailStep(dt);
 if(S.mode==='ask'||S.mode==='fool')return;
 const facing=(x,z,a)=>Math.abs(Math.atan2(Math.sin(Math.atan2(x,z)-p.a),Math.cos(Math.atan2(x,z)-p.a)))<a;
 if(hitNow&&!H.indoor()&&(S.mode===''||S.mode==='wanted'))for(const o of residents()){if(!o.visible||scared.has(o))continue;const dx=o.position.x-p.x,dz=o.position.z-p.z;if(hyp(dx,dz)>2.1||!facing(dx,dz,1.4))continue;
  scared.set(o,{t:0,dx:Math.sign(dx)||1,dz:dz<0?-.6:.6});H.pop(o.position.x,2.2,o.position.z,'きゃあっ！','hurt');H.se('scream');
  if(S.mode===''){S.hit.add(o);if(S.hit.size>=3){S.mode='wanted';S.t=0;S.noMonk=false;summon(10,p.x);H.toast('「そこの者、止まれ！」憲兵が駆けつけた',3.5);H.se('roar')}else H.toast(`町の人を怖がらせた（${S.hit.size}／3）`,2)}break}
 if(S.mode!=='wanted'&&S.mode!=='chase')return;
 S.t+=dt;
 if(!S.noMonk&&(H.room()==='temple'||!H.indoor()&&(hyp(p.x-TEMPLE[0],p.z-TEMPLE[1])<3.5&&S.mode==='chase')))return refuge();
 /* 憲兵は建物の中まで入らない。外で待ち構える */
 if(H.indoor()){if(!S.out){S.out=true;for(const c of cops)c.h.root.visible=false;H.toast('憲兵は外で待ち構えている……',2.5)}if(S.t>50){end();H.toast('憲兵は、あきらめて帰っていった',3)}return}
 if(S.out){S.out=false;S.hold=0;S.t=Math.min(S.t,30);let i=0;for(const c of cops)if(c.on&&!c.down){const s=i%2?1:-1;c.x=p.x+s*(7+(i>>1)*.8);c.z=-2.6+(i%5)*1.1;c.h.root.visible=true;i++}}
 let alive=0,touch=false;
 for(const c of cops){if(!c.on)continue;const r=c.h.root;
  if(c.down>0){c.down+=dt;c.x+=c.vx*dt;c.z+=c.vz*dt;c.vx*=1-dt*5;c.vz*=1-dt*5;r.rotation.x=-Math.min(1.5,c.down*4.5);r.position.set(c.x,.1,c.z);if(c.down>1.6){c.on=false;r.visible=false}continue}
  alive++;const dx=p.x-c.x,dz=p.z-c.z,d=hyp(dx,dz)||1,v=S.t<1?0:H.speed*(d>10?1.1:.86);
  if(hitNow&&d<2.5&&facing(-dx,-dz,1.7)){c.hp--;c.stun=.6;c.vx=-dx/d*9;c.vz=-dz/d*9;H.se('hit');V.burst(c.x,1.2,c.z,0xffffff,6,2,.08,0,.25);
   if(c.hp<=0){c.down=.001;H.pop(c.x,2,c.z,'みね打ち','weak')}else H.pop(c.x,2.2,c.z,c.hp===2?'ぐっ！':'ぐはっ！','hurt')}
  if(c.stun>0){c.stun-=dt;c.x+=c.vx*dt;c.z+=c.vz*dt;c.vx*=1-dt*6;c.vz*=1-dt*6;const k=Math.max(0,c.stun)/.6;r.position.set(c.x,Math.sin(k*PI)*.18,c.z);r.rotation.y=Math.atan2(dx,dz);r.rotation.x=-.75*k;c.h.pose({rx:-1.1,lx:-1.1,hx:-.45},.6);continue}
  if(d>.7){c.x+=dx/d*v*dt;c.z+=dz/d*v*dt}for(const o of cops)if(o!==c&&o.on){const ex=c.x-o.x,ez=c.z-o.z,e=hyp(ex,ez);if(e<.7&&e>0){c.x+=ex/e*dt*1.5;c.z+=ez/e*dt*1.5}}
  r.position.set(c.x,0,c.z);r.rotation.set(0,Math.atan2(dx,dz),0);c.h.pose(V.walk(T*11+c.x,1),.5);if(d<.9)touch=true}
 S.hold=touch&&S.t>2.5?S.hold+dt:Math.max(0,S.hold-dt);
 if(S.hold>.8){arrest();return}
 if(!alive){end();H.toast('追手を振り切った！',3);H.se('star')}
 else if(S.t>50){end();H.toast('追手は、あきらめて帰っていった',3)}}
return{update,near,get S(){return S},cops,reset(){unseat();end()}}};
