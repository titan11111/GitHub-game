/* ボス5体。部品（腕・節・砲台・人形）はふつうの敵と同じ foes に入れ、反転と乗っ取りがそのまま効く */
const PI=Math.PI,TAU=PI*2,rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const BOSS=[
{n:'オクト',s:'はちわん せいぎょ きへい',hp:120},
{n:'ウロボロス',s:'かんじょう きかい りゅう',hp:135},
{n:'ガラシャ',s:'へんけい きかん ようさい',hp:150},
{n:'マリオネット',s:'きかい にんぎょうし',hp:140},
{n:'ゼロ',s:'しんかする きかい せいめいたい',hp:170}];
const TIP=['うでを のっとれ！ めが ひらくぞ','ふしを うばって すきまを つくれ','かたちを みきわめろ','てが きたら ひだりへ にげろ！','おなじ てばかりは つうじない'];
let B=null;
function spawnBoss(i){B={i,hp:BOSS[i].hp,max:BOSS[i].hp,x:222,y:62,t:0,intro:120,fl:0,stun:0,parts:[],dead:0,ph:0};BI[i].init(B)}
/* 本体への当たり。kは shot/rev/opt/throw */
function bossHit(d,k,x,y){if(!B||B.dead||B.intro>0)return false;d=BI[B.i].dmg?BI[B.i].dmg(B,d,k):d;if(d<=0){Snd.fx('ping');spark(x,y,2,1);return false}
 B.hp-=d;B.fl=5;Snd.fx('hit');spark(x,y,k==='shot'?2:6);G.score+=Math.ceil(d)*10*G.mul;if(k!=='shot'){pop(x,y-8,String(Math.round(d*10)))}
 if(B.hp<=0){B.hp=0;B.dead=1;G.stop=16;eb.forEach(b=>{puff(b.x,b.y);b.hz||items.push({x:b.x,y:b.y,k:'star',vx:-1,t:0,mag:1})});eb.length=0;foes.forEach(f=>{if(!f.core)f.gone=1;f.core&&(f.off=1)});Snd.stop();Snd.fx('bigboom');G.shake=30;P.inv=600}
 return true}
const core=(o)=>{const f={t:'core',core:1,x:B.x,y:B.y,r:14,hp:1e9,hit:(d,k,x,y)=>bossHit(d,k,x,y),upd(){},draw(){},touch:1,...o};foes.push(f);return f};
const enraged=()=>B.hp<B.max*.5;
function bossUpdate(){if(!B)return;B.t++;if(B.fl)B.fl--;
 if(B.dead){B.dead++;const n=B.dead;if(n%7===0&&n<130){boom(B.x+rand(-26,26),B.y+rand(-24,24));Snd.fx('boom')}if(n===132){Snd.fx('bigboom');G.white=14;for(let k=0;k<14;k++){const a=k/14*TAU;boom(B.x+Math.cos(a)*24,B.y+Math.sin(a)*22)}foes.length=0}if(n===200){const i=B.i;B=null;stageClear(i)}return}
 if(B.intro>0){B.intro--;BI[B.i].enter(B);return}
 if(B.stun>0)B.stun--;BI[B.i].upd(B)}
const BI=[
/* ---- 第1面 オクト：腕を奪うと目が開く ---- */
{init(b){b.open=0;b.f=core({r:15});b.arms=[];for(let i=0;i<8;i++)this.arm(b,i)},
 arm(b,i){const a={t:'arm',b,i,x:b.x,y:b.y,r:6,hp:5,max:5,weak:0,fl:0,a:PI*(.56+.88*i/7),len:0,act:null,at:0,hackable:1,link:'arm',score:150,
  hit(d,k,x,y){a.fl=4;if(k==='rev'){if(!a.weak){weaken(a);return true}d=5}else if(a.weak)d*=.34;a.hp-=d;Snd.fx('hit');if(a.hp<=0){killFoe(a);BI[0].lost(b,i,90)}return true},
  taken(){BI[0].lost(b,i,240)},
  upd(){a.at++;const L=enraged()?46:42;if(a.len<L)a.len+=.7;const w=Math.sin(b.t*.035+i*1.7)*.16;let tx=b.x+Math.cos(a.a+w)*a.len*1.12,ty=b.y+Math.sin(a.a+w)*a.len;
   if(a.weak){tx+=Math.sin(b.t*.5)*1.5;a.act=null}
   if(a.act){const c=a.act;c.t++;if(c.t===1)Snd.fx('tele');
    if(c.k==='lunge'){if(c.t<30){tx+=c.t*.3;c.x=P.x+4;c.y=P.y}else{const q=c.t<44?(c.t-30)/14:c.t<54?1:1-(c.t-54)/30;const e=q*q*(3-2*q);tx+=(c.x-tx)*e;ty+=(c.y-ty)*e;if(c.t>=84)a.act=null}}
    else if(c.t===30){if(c.k==='aim')shoot(a.x-6,a.y,aim(a.x,a.y),1.45);else for(let q=-1;q<2;q++)shoot(a.x-6,a.y,aim(a.x,a.y)+q*.36,1.2)}else if(c.t>44)a.act=null}
   a.x+=(tx-a.x)*.35;a.y+=(ty-a.y)*.35},
  draw(){const mx=(b.x+a.x)/2+Math.cos(a.a+PI/2)*Math.sin(b.t*.05+i)*9,my=(b.y+a.y)/2+Math.sin(a.a+PI/2)*Math.sin(b.t*.05+i)*9;for(let q=1;q<7;q++){const u=q/7,v=1-u;spr(S.link[q<3?0:q<5?1:2],v*v*b.x+2*u*v*mx+u*u*a.x,v*v*b.y+2*u*v*my+u*u*a.y)}const tel=a.act&&a.act.t<30;spr(S.claw[a.act&&a.act.k==='lunge'||a.weak?1:0],a.x,a.y,false,a.fl||(tel&&(b.t>>2)&1)?1:0)}};b.arms[i]=a;foes.push(a)},
 lost(b,i,t){b.open=Math.max(b.open,t);b.arms[i]={re:540};G.shake=8;Snd.fx('form')},
 dmg(b,d,k){return b.open>0?d*1.4:k==='shot'||k==='opt'?0:k==='rev'?d*.34:d},
 enter(b){b.x+=(150-b.x)*.04;b.f.x=b.x;b.f.y=b.y;b.arms.forEach(a=>a.upd&&a.upd())},
 upd(b){b.y=60+Math.sin(b.t*.018)*14;b.x=150+Math.sin(b.t*.011)*5;b.f.x=b.x-3;b.f.y=b.y;if(b.open>0)b.open--;
  b.arms.forEach((a,i)=>{if(a.re&&--a.re<=0)this.arm(b,i)});
  if(b.t%(enraged()?48:72)===0){const L=b.arms.filter(a=>a.upd&&!a.act&&!a.weak&&a.len>38);if(L.length){const a=L[Math.random()*L.length|0];a.act={k:['aim','aim','three','lunge'][Math.random()*4|0],t:0}}}
  if(enraged()&&b.t%330===0){for(let q=0;q<10;q++)shoot(b.x-8,b.y,q/10*TAU+.2,.95);Snd.fx('tele')}},
 draw(b){const o=b.open>0,m=o?(b.open<30&&(b.open>>2)&1?2:1):0;const sx=b.dead?rand(-2,2):0;spr(S.octo[m],b.x+sx,b.y,false,b.fl&&o?1:0);if(o||b.dead){const a=aim(b.x-6,b.y);const X=b.x-5+sx+Math.cos(a)*4,Y=b.y+Math.sin(a)*3;for(let y=-4;y<5;y++)for(let x=-4;x<5;x++)if(x*x+y*y<18)px(X+x,Y+y,3);rect(X-2,Y-3,2,2,0)}}},
/* ---- 第2面 ウロボロス：輪の中で戦う。節を奪うとすき間ができる ---- */
{init(b){b.x=96;b.y=62;b.R=130;b.a=0;b.segs=[];b.f=core({r:11});for(let i=1;i<7;i++)this.seg(b,i)},
 pos(b,i){const a=b.a+i/7*TAU;return[b.x+Math.cos(a)*b.R*1.12,b.y+Math.sin(a)*b.R*.86]},
 seg(b,i){const s={t:'seg',i,r:8,hp:7,max:7,weak:0,fl:0,x:-50,y:-50,hackable:1,link:'seg',score:180,cd:i*34,touch:1,
  hit(d,k){s.fl=4;if(k==='rev'){if(!s.weak){weaken(s);return true}d=5}else if(s.weak)d*=.34;s.hp-=d;Snd.fx('hit');if(s.hp<=0){killFoe(s);b.segs[i]={re:660};G.shake=6}return true},
  taken(){b.segs[i]={re:900};b.stun=50;G.shake=8},
  upd(){[s.x,s.y]=BI[1].pos(b,i);if(s.weak||b.intro>0)return;if(--s.cd<=0){s.cd=enraged()?170:220;s.tel=24}if(s.tel&&--s.tel===0)shoot(s.x,s.y,aim(s.x,s.y),1.15)},
  draw(){spr(S.dseg[(b.t>>4)&1],s.x,s.y,false,s.fl||(s.tel&&(b.t>>2)&1)?1:0)}};b.segs[i]=s;foes.push(s)},
 dmg(b,d,k){const gaps=b.segs.filter(s=>s&&s.re).length;return d*(1+.35*gaps)*(k==='shot'?1.25:1)},
 enter(b){b.R+=(60-b.R)*.03;b.a+=.012;[b.f.x,b.f.y]=this.pos(b,0);b.segs.forEach(s=>s&&s.upd&&s.upd())},
 upd(b){const c=b.t%560;let R=60+Math.sin(b.t*.02)*3;if(c>400&&c<430){R=62+((b.t>>1)&1)*2;if(c===401)Snd.fx('warn')}else if(c>=430&&c<500)R=34;b.R+=(R-b.R)*.07;
  if(!b.stun)b.a+=(enraged()?.017:.012)*((b.t/900|0)%2?-1:1);
  [b.f.x,b.f.y]=this.pos(b,0);b.segs.forEach((s,i)=>{if(s&&s.re&&--s.re<=0)this.seg(b,i)});
  const h=b.t%190;if(h===150)Snd.fx('tele');b.mouth=h>150;if(h===189)for(let q=-2;q<3;q++)shoot(b.f.x,b.f.y,aim(b.f.x,b.f.y)+q*.3,1.25);
  /* つなぎ目にも当たる（両側の節が残っている所だけ） */
  for(let i=0;i<7;i++)if(this.on(b,i)&&this.on(b,(i+1)%7)){const[p,q]=this.pos(b,i),[r,s]=this.pos(b,i+1);for(const u of[.35,.5,.65])if(dist(p+(r-p)*u,q+(s-q)*u,P.x,P.y)<5)hurt()}},
 on(b,i){return i===0||(b.segs[i]&&!b.segs[i].re)},
 draw(b){for(let i=0;i<7;i++)if(this.on(b,i)&&this.on(b,(i+1)%7)&&!(b.dead>132)){const[p,q]=this.pos(b,i),[r,s]=this.pos(b,i+1);for(const u of[.32,.5,.68])spr(S.link[2],p+(r-p)*u,q+(s-q)*u)}
  if(b.dead)[1,2,3,4,5,6].forEach(i=>{if(b.dead<20+i*16){const[x,y]=this.pos(b,i);if(b.dead===19+i*16)boom(x,y);spr(S.dseg[0],x,y)}});
  const[x,y]=this.pos(b,0);spr(S.dhead[b.mouth?1:0],x+(b.dead?rand(-2,2):0),y,P.x>x,b.fl||(b.mouth&&(b.t>>2)&1)?1:0);if(b.dead){b.ox=x}}},
/* ---- 第3面 ガラシャ：5秒ごとに変形 ---- */
{init(b){b.form=0;b.ft=0;b.tr=0;b.f=core({r:19})},
 enter(b){b.x+=(152-b.x)*.04;b.f.x=b.x;b.f.y=b.y},
 dmg(b,d,k){if(b.tr>0)return 0;return b.form===0?(k==='shot'||k==='opt'?0:d):b.form===2?d*2:d*1.25},
 upd(b){if(b.tr>0){b.tr--;if(b.tr===20)b.form=(b.form+1)%3;if(b.tr>20)return}
  b.ft++;const f=b.ft;
  if(b.form!==2){b.x+=(152+Math.sin(b.t*.02)*6-b.x)*.06;const ty=b.form===1?clamp(P.y,34,94):62+Math.sin(b.t*.025)*22;b.y+=clamp(ty-b.y,-.55,.55)}
  if(b.form===0){if(f%130===20&&foes.filter(q=>q.t==='turret').length<(enraged()?3:2))spawn('turret',b.x-20,b.y+(f%260<130?-18:18));if(f%84===60)Snd.fx('tele');b.tel=f%84>60;if(f%84===83){shoot(b.x-24,b.y-10,PI+.22,.95,'big');shoot(b.x-24,b.y+10,PI-.22,.95,'big')}}
  if(b.form===1){const n=enraged()?50:66;b.tel=f%n>n-20;if(f%n===n-20)Snd.fx('tele');if(f%n===n-1){for(let q=-2;q<3;q++)shoot(b.x-30,b.y,PI+q*.24,1.5);Snd.fx('boom');b.x+=6}}
  if(b.form===2){const c=f%100;if(c<38){b.tel=1;if(c===1)Snd.fx('warn');b.x+=(158-b.x)*.12;b.y+=clamp(P.y-b.y,-1.6,1.6)*(c<30?1:0)}else if(c<80){b.tel=0;b.x-=5.9;if(c===39)Snd.fx('laser');if(c%4===0)puff(b.x+30,b.y+rand(-8,8));if(c%14===0&&enraged()){shoot(b.x+20,b.y,PI/2,.9);shoot(b.x+20,b.y,-PI/2,.9)}}else{if(c===80)b.x=240;b.x+=(158-b.x)*.12}}
  b.f.x=b.x;b.f.y=b.y;b.f.r=b.form===2?14:19;
  if(f>=300){b.ft=0;b.tr=40;b.tel=0;Snd.fx('form');G.shake=10}},
 draw(b){const o=b.tr>0&&b.tr%4<2?(b.form+1)%3:b.form;const s=[S.gfort,S.gcan,S.gdash[(b.t>>2)&1]][o];const sx=b.tr||b.dead?rand(-2,3):0;if(b.form===2&&b.tel&&(b.t>>2)&1)line(b.x-34,b.y,0,b.y,darkBg?0:3,4,b.t);spr(s,b.x+sx,b.y,false,(b.fl&&b.form)||(b.tel&&(b.t>>2)&1)?1:0)}},
/* ---- 第4面 マリオネット：糸で敵をあやつり、奪った敵を奪い返す ---- */
{init(b){b.y=34;b.f=core({r:13});b.pup=[null,null,null];b.cd=[60,150,240];b.steal=0;b.sc=260},
 enter(b){b.x+=(158-b.x)*.04;b.f.x=b.x;b.f.y=b.y+4},
 dmg(b,d,k){const n=b.pup.filter(Boolean).length;return b.stun>0?d*2:d*(k==='shot'||k==='opt'?(n?.55:1.2):1)},
 upd(b){b.x=158+Math.sin(b.t*.013)*14;b.y=(b.stun?46:36)+Math.sin(b.t*.03)*5;b.f.x=b.x;b.f.y=b.y+4;
  for(let i=0;i<3;i++){const p=b.pup[i];if(p){if(p.gone||p.hp<=0){b.pup[i]=null;b.cd[i]=260}else{const x=72+i*40+Math.sin(b.t*.021+i*2)*13,y=62+Math.sin(b.t*.03+i*1.9)*30+i*6;if(!p.weak){p.x+=(x-p.x)*.05;p.y+=clamp(y-p.y,-1.2,1.2)}}}else if(--b.cd[i]<=0&&!b.stun){const p=spawn(['jelly','origami','hermit','mirror','bit'][Math.random()*5|0],b.x,-14);p.pup=1;p.taken=()=>{b.stun=130;Snd.fx('lose');say('いとが きれた！ いまだ！',90)};b.pup[i]=p}}
  /* 奪い返す手 */
  if(P.link&&!b.steal&&!b.stun&&--b.sc<=0){b.steal=1;b.hx=b.x;b.hy=-10;say('うばわれる！ ひだりへ！',80);Snd.fx('warn')}
  if(b.steal){b.steal++;const h=b.steal;if(h<75){b.hx+=(P.x+16-b.hx)*.08;b.hy+=(24-b.hy)*.08}else if(h<92){b.hy+=(P.y-14-b.hy)*.3;if(h===91){if(P.link&&P.x>54){const k=P.link.k;P.link=null;Snd.fx('lose');say('うばいかえされた！',70);const f=spawn(LINKS[k]&&LINKS[k].foe||'bit',b.hx,b.hy);f.age=80;b.sc=300}else{b.stun=100;b.sc=360;say('からぶり！ いまだ！',70)}}}else{b.hy-=2.4;if(h>140)b.steal=0}
   if(h<92&&pb.some(q=>q.k==='throw'&&dist(q.x,q.y,b.hx,b.hy)<20)){b.steal=0;b.stun=190;b.sc=360;bossHit(6,'throw',b.hx,b.hy);boom(b.hx,b.hy);say('てを うちぬいた！',80)}}
  if(b.stun)return;
  const n=enraged()?170:240,c=b.t%n;if(c===0){b.rain=[0,1,2].map(()=>rand(16,128));b.rain[0]=P.x;Snd.fx('tele')}b.rt=c;if(b.rain&&c>40&&c<74&&c%6===0)b.rain.forEach(x=>shoot(x,4,PI/2,2.1));if(c===100)for(let q=-2;q<3;q++)shoot(b.x-8,b.y+8,aim(b.x,b.y)+q*.26,1.15)},
 draw(b){const c=darkBg?1:3;b.pup.forEach((p,i)=>{if(p&&!p.weak&&!p.gone){line(b.x-16+i*4,b.y+8,p.x-4,p.y-6,0,2);line(b.x-14+i*4,b.y+8,p.x+4,p.y-6,0,2)}});if(b.rain&&b.rt<42)b.rain.forEach(x=>line(x,8,x,118,0,5,b.t>>1));
  const sx=b.dead||b.stun?Math.sin(b.t*.8)*1.5:0;line(b.x-12,b.y+4,b.x-20,b.y+6,c);line(b.x+12,b.y+4,b.x+18,b.y+8,c);spr(S.mari[(b.t>>4)&1],b.x+sx,b.y,false,b.fl?1:0);if(!b.steal)spr(S.hand[(b.t>>4)&1],b.x-20,b.y+8);spr(S.hand[(b.t>>5)&1],b.x+19,b.y+10,true);if(b.steal){line(b.x-12,b.y,b.hx,b.hy-6,0,2);spr(S.hand[b.steal>75?1:0],b.hx,b.hy,false,(b.t>>2)&1?1:0)}if(b.stun)stars(b.x,b.y-24,b.t)}},
/* ---- 最終面 ZERO：10秒ごとにこちらの戦い方を調べ、効かなくする ---- */
{init(b){b.f=core({r:16});b.ad=null;b.cnt={shot:0,rev:0,hack:0};b.sc=0;b.sp=0;b.las=null},
 enter(b){b.x+=(148-b.x)*.04;b.f.x=b.x;b.f.y=b.y},
 dmg(b,d,k){const m=k==='rev'?'rev':k==='throw'||k==='opt'?'hack':'shot';if(!b.sc)b.cnt[m]+=d;if(b.sc)return 0;if(b.ad===m)return m==='shot'?d*.22:d*.3;return m==='shot'?d*1.15:d*1.2},
 upd(b){const h=b.hp/b.max;b.lv=h>.66?0:h>.33?1:2;if(b.lv!==b.ol){if(b.ol!==undefined){G.shake=20;G.white=6;Snd.fx('form');eb.forEach(e=>puff(e.x,e.y));eb.length=0;say(['','からだを つくりかえた','さいごの すがた…！'][b.lv],90)}b.ol=b.lv}
  if(b.sc>0){b.sc--;if(b.sc===30){const c=b.cnt;const v=[['shot',c.shot],['rev',c.rev],['hack',c.hack]].sort((p,q)=>q[1]-p[1]);b.ad=v[0][1]>0?v[0][0]:'shot';b.cnt={shot:0,rev:0,hack:0};say({shot:'うつのは もう きかぬ',rev:'はねかえしは もう きかぬ',hack:'のっとりは もう きかぬ'}[b.ad],110);Snd.fx('form')}return}
  if(b.t%600===0){b.sc=80;say('ZERO「かいせき…」',50);Snd.fx('warn');return}
  b.x=148+Math.sin(b.t*.013)*12;b.y=62+Math.sin(b.t*.021)*26;b.f.x=b.x;b.f.y=b.y;const t=b.t;
  if(b.lv===0){if(t%11===0){b.sp+=.42;if(t%220<150)shoot(b.x-10,b.y,PI+Math.sin(b.sp)*1.05,1.15)}if(t%150===0)spawn(['bit','jelly'][t/150&1],200,rand(24,100))}
  if(b.lv===1){if(t%96===0){const o=rand(0,1);for(let q=0;q<12;q++)shoot(b.x,b.y,(q+o)/12*TAU,.95)}if(t%96>50&&t%96<76&&t%8===0)shoot(b.x-12,b.y,aim(b.x,b.y),1.7);if(t%200===0)spawn(['origami','jelly','mirror'][(t/200|0)%3],200,rand(24,100))}
  if(b.lv===2){const c=t%210;if(c===0){b.las={y:P.y,t:0};Snd.fx('tele')}if(t%64===0){const g=aim(b.x,b.y);for(let q=1;q<13;q++)shoot(b.x,b.y,g+.2+q/14*TAU,1.05)}if(t%180===90)spawn(['bit','origami','jelly'][(t/180|0)%3],200,rand(24,100))}
  if(b.las){const l=b.las;l.t++;if(l.t<46)l.y+=clamp(P.y-l.y,-.5,.5);if(l.t===54){Snd.fx('laser');G.shake=14}if(l.t>54&&l.t<86&&Math.abs(P.y-l.y)<7&&P.x<b.x)hurt();if(l.t>92)b.las=null}},
 draw(b){const t=b.t,lv=b.lv||0;if(b.las){const l=b.las;if(l.t<54){if((t>>2)&1){line(0,l.y-6,b.x-14,l.y-6,1,3,t);line(0,l.y+6,b.x-14,l.y+6,1,3,t)}line(0,l.y,b.x-14,l.y,0,l.t<30?6:3,t)}else{const w=l.t<60?(l.t-54)+1:l.t>86?92-l.t:6;rect(0,l.y-w,b.x-8,w*2+1,1);rect(0,l.y-w+2,b.x-8,Math.max(1,w*2-3),0);for(let q=0;q<10;q++)px((q*23+t*7)%150,l.y+rand(-w,w),3)}}
  /* 球の重なりで、うごめく体を毎コマ計算する */
  const n=5+lv*2,rr=13+lv,q=[];for(let i=0;i<n;i++){const a=t*(.021+lv*.008)*(i&1?1:-1)+i*TAU/n;q.push(b.x+Math.cos(a)*(9+Math.sin(t*.05+i)*4+lv*2),b.y+Math.sin(a)*(9+Math.cos(t*.043+i*2)*4+lv*2))}
  const R=34;for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){let X=b.x+x|0,Y=b.y+y|0,s=0,gx=0,gy=0;if(b.ad==='shot'){X=(X&~3)+1;Y=(Y&~3)+1}for(let i=0;i<n*2;i+=2){const u=X-q[i],v=Y-q[i+1],d=u*u+v*v+8,w=rr*3.2/d;s+=w;gx+=u*w/d;gy+=v*w/d}if(s<1)continue;const xx=b.x+x|0,yy=b.y+y|0;let c;if(s<1.22)c=0;else{const m=Math.hypot(gx,gy)+1e-6;const l=(-gx*.5-gy*.85)/m*-1;c=(l*-1+1)*1.1+((BAY[(yy&3)*4+(xx&3)]/16)-.5)*.9;c=clamp(Math.round(c)+ (s>3.2?0:1),1,3)}if(b.fl)c=3-c;px(xx,yy,c)}
  const e=aim(b.x,b.y),o=b.sc?1.5:6;for(let y=-7;y<8;y++)for(let x=-9;x<10;x++){const u=x/9,v=y/o;if(u*u+v*v<=1)px(b.x+x,b.y+y,u*u+v*v>.72?3:0)}if(!b.sc){const X=b.x+Math.cos(e)*4,Y=b.y+Math.sin(e)*2;rect(X-1,Y-4,3,9,3);rect(X-2,Y-2,5,5,3);px(X,Y-2,0)}
  if(b.ad==='rev'){ring(b.x,b.y,33,0,2,t>>2);ring(b.x,b.y,31,1,3,-(t>>2))}
  if(b.ad==='hack')for(let i=0;i<10;i++){const a=i/10*TAU+t*.02;line(b.x+Math.cos(a)*25,b.y+Math.sin(a)*25,b.x+Math.cos(a)*35,b.y+Math.sin(a)*35,0)}
  if(b.sc){const y=b.y-30+(80-b.sc)*.75;line(b.x-32,y,b.x+32,y,0);line(b.x-32,y+1,b.x+32,y+1,3)}}}
];
