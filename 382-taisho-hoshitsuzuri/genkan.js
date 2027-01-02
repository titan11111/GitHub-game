/* すべての建物の玄関：近づくと引き戸が開き、そのまま歩いて進むと入る（ボタン不要）。
   店や家の中身もここで足す（部屋は extra.js の room() を使う）。 */
window.makeGenkan=C=>{
const{V,EX,se,say,toast,heal}=C,T=V.T,sc=V.sc,PI=Math.PI,{box,cyl,ball,mesh,CN,room}=EX.kit;
const list=[];let lock=false;

/* ==== 戸 ==== */
function door(x,z,tz,o,go){const{w=1.5,h=2,y=0,yo=false}=o,g=new T.Group();g.position.set(x,y,z);sc.add(g);
 const wood=yo?'#4a2418':'#3a261b';
 box(g,'#160d09',0,h/2,0,w,h,.02,true);box(g,'#ffb866',0,h*.36,.012,w*.62,h*.5,.008,true);box(g,'#160d09',0,h*.2,.018,w*.64,h*.2,.006,true);
 for(const s of[-1,1])box(g,wood,s*(w/2+.06),h/2,.08,.12,h+.12,.14);box(g,wood,0,h+.08,.08,w+.34,.14,.16);box(g,'#8a847a',0,.03,.16,w+.2,.06,.3);
 const leaves=[-1,1].map(s=>{const l=new T.Group();l.position.set(s*w/4,0,.09);g.add(l);const W=w/2;
  if(yo){box(l,'#6a3420',0,h/2,0,W,h,.05);box(l,'#ffdca0',0,h*.68,.03,W*.62,h*.4,.01,true);box(l,wood,0,h*.68,.04,.035,h*.4,.01);box(l,wood,0,h*.68,.04,W*.62,.035,.01);box(l,'#4a2010',0,h*.24,.03,W*.62,h*.26,.015);ball(l,'#d9b45a',-s*W*.34,h*.47,.06,.035)}
  else{box(l,'#f3dfb0',0,h*.62,0,W,h*.66,.03,true);box(l,'#6a4a30',0,h*.16,0,W,h*.3,.045);for(let i=0;i<=3;i++)box(l,wood,-W/2+i*W/3,h/2,.025,.035,h,.02);for(let i=0;i<=4;i++)box(l,wood,0,h*.3+i*h*.175,.025,W,.028,.02)}
  return{l,s}});
 list.push({x,z,tz,w,g,leaves,go,k:0})}

/* ==== 新しく入れる建物の中 ==== */
let n=0;
function inner(id,o,front){o.x=206+(n++)*12;o.door=[front.x,front.tz];o.floor=o.floor||'#7a5a38';o.wall=o.wall||'#c9b690';o.nx=o.nx??1.2;room(id,o);
 const d=EX.doors[EX.doors.length-1];d.use=()=>{se('ok');const line=d.lines[d.i++%d.lines.length];say(d.who,line,d.after)};d.i=0;
 door(front.x,front.z,front.tz,front,()=>C.enter(d))}
const counter=(g,c='#6a4a30')=>{box(g,c,-1.3,.42,-.7,2.4,.84,.6);box(g,'#a8845a',-1.3,.87,-.7,2.5,.07,.68)};
const shelf=(g,cols,kind)=>{for(let r=0;r<3;r++){const y=.75+r*.72;box(g,'#4a2e20',-1.3,y,-1.76,3.3,.08,.34);for(let i=0;i<9;i++){const x=-2.8+i*.37,c=cols[(i+r*3)%cols.length];
 if(kind==='jar'){cyl(g,c,x,y+.22,-1.72,.12,.34);cyl(g,'#3a2418',x,y+.43,-1.72,.07,.08)}else if(kind==='roll'){const q=cyl(g,c,x,y+.17,-1.72,.13,.32);q.rotation.x=PI/2}else box(g,c,x,y+.2+(i%3)*.03,-1.74,.22,.34+(i%3)*.06,.22)}}};
const healed=()=>{heal();toast('体力がすっかり戻った',2)};
const yo={yo:true,w:1.4,h:2.15};
const street=(x,o={})=>({x,z:-7.88,tz:-7,...o});

inner('star',{name:'星影商會',who:'番頭',act:'舶来品を見る',floor:'#5a3a26',wall:'#55707e',npc:{kimono:0x2a3a4a,hakama:0x22222c,haori:0x6a5a3a},
 deco:g=>{shelf(g,['#c9a45c','#9ab8e8','#c8402e','#e8dcc4'],'jar');counter(g,'#3a2418');ball(g,'#3f6a9a',-2,1.22,-.7,.27);cyl(g,'#c9a45c',-2,.94,-.7,.16,.08);for(const x of[-1.2,-.6]){cyl(g,'#c9a45c',x,1,-.7,.09,.2);ball(g,'#ffe2a0',x,1.22,-.7,.15,true)}},
 lines:[['この地球儀は、倫敦から船で参りました。','星の見える町は、地図にも小さく載っておりますよ。'],['硝子の灯は、七つそろえると願いが叶うとか。……商売の口上でございます。']]},street(2.6,yo));
inner('photo',{name:'写真館',who:'写真師',act:'写真を撮ってもらう',floor:'#5a4434',wall:'#8a7a70',npc:{kimono:0x2a2a30,haori:0x4a3a4a,hakama:0x22222c},
 deco:g=>{box(g,'#6a8a9a',-1.4,1.7,-1.9,3,2.8,.06);ball(g,'#f4efe2',-2.1,2.5,-1.85,.22,true);for(let i=0;i<5;i++)mesh(g,CN,'#3f5a4a',-2.6+i*.55,1,-1.82,.3,.9+(i%2)*.4,.06);box(g,'#a83230',-1.4,.5,-1,.8,.12,.7);box(g,'#a83230',-1.4,.9,-1.32,.8,.75,.1);
  for(const s of[-.28,0,.28]){const l=cyl(g,'#3a2418',2.5+s,.6,-.4,.03,1.25);l.rotation.z=s*.5}box(g,'#5a3420',2.5,1.38,-.4,.55,.45,.5);const q=cyl(g,'#c9a45c',2.15,1.38,-.4,.13,.22);q.rotation.z=PI/2;box(g,'#15121a',2.85,1.45,-.4,.2,.55,.55)},
 lines:[['はい、そのまま……瞬きなさらぬように。','（ぽんっ、と白い光。よい一枚が撮れた）']]},street(-47.8,yo));
inner('bungu',{name:'文具店',who:'店主',act:'筆を試す',floor:'#6a4a30',wall:'#c9b690',npc:{kimono:0x4a4a3a,hakama:0x2a2a22,hair:0xbfb8b0},
 deco:g=>{shelf(g,['#f4efe2','#234d69','#c8402e','#e8c94a'],'box');counter(g);for(let i=0;i<7;i++){const x=-2.2+i*.17;cyl(g,'#8a6a40',x,1.12,-.7,.022,.44);mesh(g,CN,'#1a1216',x,1.4,-.7,.045,.14,.045)}box(g,'#1c1a22',-.6,.93,-.6,.4,.06,.3);box(g,'#f4efe2',-1,.915,-.45,.5,.01,.36)},
 lines:[['星を書くなら、この筆がよろしい。','払いの先が、きれいに光りますぞ。']]},street(25,yo));
inner('post',{name:'郵便局',who:'局員',act:'手紙をたずねる',floor:'#5a4e44',wall:'#a8a098',npc:{kimono:0x23426a,hakama:0x1c2438,hat:0x23426a},
 deco:g=>{counter(g,'#5a4430');for(let r=0;r<4;r++)for(let i=0;i<8;i++){box(g,'#4a2e20',-2.8+i*.42,1.3+r*.4,-1.8,.38,.36,.2);if((i+r*3)%3)box(g,'#f4efe2',-2.8+i*.42,1.25+r*.4,-1.68,.26,.16,.03)}cyl(g,'#c8402e',2.6,.7,-1,.3,1.4);ball(g,'#c8402e',2.6,1.42,-1,.31);box(g,'#15121a',2.6,1.1,-.7,.3,.05,.04)},
 lines:[['届かなかった手紙ですか。','星の消えた晩は、宛名の墨まで薄くなるんです。'],['切手は一銭五厘。……いえ、お代は結構ですよ。']]},street(42,yo));
inner('clock',{name:'時計店',who:'時計師',act:'時計を見る',floor:'#5a3e2c',wall:'#7a6450',npc:{kimono:0x3a3430,hakama:0x22201e,hair:0x8a8480},
 deco:g=>{for(let i=0;i<12;i++){const x=-2.9+(i%6)*.56,y=1.5+(i/6|0)*.9;const f=cyl(g,'#5a3420',x,y,-1.86,.24,.09);f.rotation.x=PI/2;const q=cyl(g,'#f4efe2',x,y,-1.8,.19,.03,true);q.rotation.x=PI/2;for(const[a,l]of[[i*.9,.14],[i*2.3,.1]]){const h=box(g,'#15121a',x+Math.sin(a)*l/2,y+Math.cos(a)*l/2,-1.775,.022,l,.01);h.rotation.z=-a}}counter(g,'#3a2418');box(g,'#5a3420',2.6,1.1,-1.6,.6,2.2,.4);const q=cyl(g,'#f4efe2',2.6,1.8,-1.38,.22,.03,true);q.rotation.x=PI/2;ball(g,'#d9b45a',2.6,.8,-1.36,.12)},
 lines:[['この町の時計は、どれも少しずつ遅れておる。','大入道が出る刻だけは、きっちり合うのじゃが。']]},street(-3.68));
inner('drug',{name:'薬屋',who:'薬種屋',act:'薬湯をもらう',floor:'#6a5038',wall:'#a8987a',npc:{kimono:0x3f5a4a,hakama:0x2a3a30,hair:0xbfb8b0},
 deco:g=>{for(let r=0;r<5;r++)for(let i=0;i<9;i++){const x=-2.9+i*.38,y=.55+r*.4;box(g,'#7a4e30',x,y,-1.78,.35,.36,.22);box(g,'#c9a45c',x,y-.03,-1.65,.07,.04,.02);box(g,'#f4efe2',x,y+.09,-1.665,.17,.08,.005)}counter(g);cyl(g,'#8a847a',-2,1,-.7,.17,.18);cyl(g,'#5a544e',-1.95,1.18,-.7,.035,.3);for(let i=0;i<6;i++)ball(g,'#6f8a48',-1+i*.25,3.1,-1.4,.1)},
 lines:[['よもぎと生姜の薬湯です。苦いですよ。','（飲み干すと、体がぽかぽかしてきた）']],after:healed},street(18.12));
inner('gofuku',{name:'呉服屋',who:'女将',act:'反物を見る',floor:'#8a7a4a',wall:'#d9c9ae',npc:{fem:true,kimono:0x2f5a6a,obi:0xc9a45c,hakama:0x3a2a44,style:'hime',rib:0xc8402e},
 deco:g=>{shelf(g,['#b8475d','#234d69','#F5AD16','#2f7a5a','#8a62d8'],'roll');for(const[x,c,d]of[[2.4,'#b8475d','#f4d0d8'],[3.15,'#234d69','#9ab8e8']]){box(g,'#3a2418',x,2.25,-1.3,.9,.05,.05);box(g,c,x,1.5,-1.3,.5,1.5,.08);for(const s of[-1,1])box(g,c,x+s*.33,1.9,-1.3,.2,.6,.07);for(let i=0;i<7;i++)ball(g,d,x-.16+(i*37%9)*.04,1+i*.17,-1.24,.035)}},
 lines:[['藍の反物が入りましたの。','夜道でも、星あかりを吸ってきれいに見えますわ。']]},street(-28.35));
inner('ice',{name:'氷屋',who:'氷屋の娘',act:'かき氷を食べる',floor:'#6a6458',wall:'#b8c8d4',npc:{fem:true,kimono:0x5a8ab0,obi:0xf4efe2,hakama:0x2a3a5a,style:'braid',rib:0xc8402e},
 deco:g=>{counter(g,'#3a5a6a');box(g,'#dff4ff',-2.2,1.12,-.7,.55,.42,.45,true);cyl(g,'#234d69',-1.2,1.35,-.7,.04,.9);box(g,'#234d69',-1.2,1.8,-.7,.5,.08,.2);const w=cyl(g,'#c9a45c',-.9,1.8,-.7,.2,.05);w.rotation.z=PI/2;for(const[i,c]of['#e0506a','#6ab86a','#f4c84a'].entries()){cyl(g,'#e8f4ff',-1.85+i*.32,.98,-.45,.11,.14);mesh(g,CN,c,-1.85+i*.32,1.16,-.45,.13,.22,.13)}box(g,'#c8402e',2.5,2.4,-1.85,.9,1,.04,true);ball(g,'#f4efe2',2.5,2.4,-1.8,.22,true)},
 lines:[['いちご、抹茶、れもん。どれにします？','（きーんと冷えて、頭がすっきりした）']],after:healed},street(-38.01));
inner('kashi',{name:'和洋菓子店',who:'菓子職人',act:'味見をする',floor:'#7a5a38',wall:'#e0d0b0',npc:{kimono:0xf4efe2,hakama:0x5a3a2a,obi:0x8a5a3a},
 deco:g=>{shelf(g,['#f4b6ca','#f4efe2','#a8c86a','#c8782a'],'jar');counter(g);for(let i=0;i<14;i++){const x=-2.35+(i%7)*.28,z=-.85+(i/7|0)*.28;ball(g,['#f4b6ca','#f4efe2','#a8c86a','#7a4a30'][i%4],x,.98,z,.09)}for(let i=0;i<3;i++)cyl(g,['#f4efe2','#e8c070','#f4efe2'][i],2.5,.8+i*.22,-1,.42-i*.1,.2);ball(g,'#c8402e',2.5,1.5,-1,.08)},
 lines:[['新作の「星最中」です。','（ほろりと甘い。元気が出た）']],after:healed},street(34.99));
inner('cinema',{name:'活動写真　星世界座',who:'弁士',act:'口上を聞く',floor:'#3a2a2e',wall:'#4a1c22',npc:{kimono:0x1c1a24,haori:0x2a2430,hakama:0x15121a},nx:2.6,
 deco:g=>{box(g,'#15121a',-.4,2,-1.9,4.6,2.6,.06);box(g,'#d8d4c4',-.4,2,-1.85,4.2,2.2,.03,true);ball(g,'#8a8478',-1.4,2.4,-1.82,.35,true);box(g,'#5a544c',.3,1.45,-1.82,1.2,.9,.01,true);for(const s of[-2.9,2.1])box(g,'#8a1c28',s,2,-1.8,.5,2.9,.12);for(let r=0;r<2;r++){box(g,'#6a4a30',-1.9,.35,.4+r*1,2.2,.12,.4);box(g,'#3a2418',-1.9,.17,.4+r*1,.1,.34,.4)}},
 lines:[['さてもお立ち会い！ 月下にあらわれたる大入道！','受けて立つは、星の筆を持つ若き剣士にござぁい！']]},{x:10,z:-8.22,tz:-7,w:2.4,h:2.3,yo:true});
inner('koban',{name:'星見町 警察署',who:'署長',act:'話を聞く',floor:'#5a564e',wall:'#8a8a82',npc:{kimono:0x1c2440,haori:0x1c2440,hakama:0x151a2c,hat:0x1c2440},
 deco:g=>{counter(g,'#3a2a1c');cyl(g,'#c9a45c',-2.2,1.15,-.7,.03,.5);mesh(g,CN,'#2f6a4a',-2.2,1.48,-.7,.22,.2,.22);box(g,'#f4efe2',-1.2,.92,-.6,.5,.02,.36);box(g,'#d8c8a0',-1.3,2.3,-1.88,2.2,1.2,.04,true);for(let i=0;i<6;i++)box(g,'#f4efe2',-2.1+(i%3)*.8,2.55-(i/3|0)*.5,-1.84,.5,.38,.01,true);for(let i=-1;i<=1;i++)cyl(g,'#4a2e20',2.6+i*.3,1.1,-1.6,.035,2.2)},
 lines:[['町で刀を振り回せば、牢屋行きだぞ。','まあ、怪異が相手なら……見なかったことにしよう。']]},{x:52,z:-6.15,tz:-5.4,w:1.4,h:2});
inner('house_n',{name:'茅葺きの家',who:'おかみさん',act:'話しかける',floor:'#7a5a38',wall:'#b9a488',npc:{fem:true,kimono:0x6a5a48,obi:0x8a3a2a,hakama:0x3a342c,style:'braid',rib:0x8a3a2a},
 deco:g=>{box(g,'#3a2418',-1,.1,-.8,1.6,.2,1.2);box(g,'#1a1210',-1,.22,-.8,1,.05,.7);ball(g,'#ff7a3a',-1,.3,-.8,.16,true);cyl(g,'#222026',-1,.95,-.8,.28,.32);cyl(g,'#3a2a20',-1,2.4,-.8,.02,2.6);for(const x of[-2.9,-2.5,-2.1])cyl(g,'#c9a860',x,.35,-1.6,.2,.7)},
 lines:[['おや、旅の方。囲炉裏で温まっておいき。','（芋がゆをもらって、元気が出た）']],after:healed},{x:-111.43,z:-13.88,tz:-12.2,w:1.55,h:1.75,y:.3});
inner('house_k',{name:'小さな農家',who:'わらべ',act:'話しかける',floor:'#7a5a38',wall:'#a9937a',npc:{kimono:0x3a6a8a,hakama:0x2a3a4a,s:.72},
 deco:g=>{for(let i=0;i<3;i++){const c=['#c8402e','#e8c94a','#3f7a5a'][i];ball(g,c,-2.2+i*.45,.18,-.6,.18);ball(g,'#f4efe2',-2.2+i*.45,.27,-.47,.07,true)}cyl(g,'#c9a45c',-1,.5,-1.4,.03,1);for(let i=0;i<4;i++){const q=box(g,['#c8402e','#f4efe2'][i%2],-1+Math.cos(i*1.57)*.17,1.05+Math.sin(i*1.57)*.17,-1.37,.28,.12,.02);q.rotation.z=i*1.57+.5}box(g,'#4a2e20',2.5,.4,-1.4,1,.8,.6)},
 lines:[['おにいちゃん、黒猫みなかった？ すぐ逃げるんだよ。'],['大入道はね、建物のうしろから、ぬうって出るんだって。']]},{x:-63.02,z:-13.98,tz:-12.2,w:1.15,h:1.5,y:.28});
inner('house_g',{name:'田んぼの古民家',who:'娘',act:'話しかける',floor:'#6a4e32',wall:'#9a8a6a',npc:{fem:true,kimono:0x8a6a8a,obi:0xe8dcc4,hakama:0x4a3a4a,style:'bob'},
 deco:g=>{const w=mesh(g,new T.TorusGeometry(.5,.035,6,22),'#6a4a30',-2,.75,-1.2);for(let i=0;i<4;i++){const q=box(w,'#6a4a30',0,0,0,1,.04,.03);q.rotation.z=i*PI/4}box(g,'#4a2e20',-1.6,.18,-1.2,1.4,.12,.4);box(g,'#3a2418',.3,.5,-1.7,1.2,1,.35);ball(g,'#d8d4cc',-1.2,.4,-1.2,.14)},
 lines:[['おばあちゃんなら、表に出ていますよ。','……でも、夜のおばあちゃんは、少し怖いの。']]},{x:183.77,z:-13.48,tz:-12.2,w:1.34,h:1.62,y:.28});

/* ==== もともと入れた建物の戸 ==== */
const old=(id,x,z,tz,o)=>{const d=EX.doors.find(d=>d.id===id);door(x,z,tz,o,()=>C.enter(d))};
old('chiyogami',-10.66,-7.88,-7,{w:1.6,h:2});
old('shrine',-158,-13.66,-12.1,{w:2.2,h:2.2,y:.8});
old('temple',74,-15.5,-12.1,{w:2.8,h:2.45,y:1.02});
old('mill',-103.65,-13.45,-12.2,{w:1.3,h:1.7});
old('farm',-91.23,-13.48,-12.2,{w:1.34,h:1.62,y:.28});
old('tea',132.92,-5.26,-4.4,{w:1.3,h:1.7});
old('yokan',-76.85,-15.18,-12.2,{w:1,h:1.7,y:.55,yo:true});
door(-21,-7.86,-7,yo,()=>C.cafe());

/* iz は手前が＋。奥（－）へ歩き込むと入る。 */
function update(px,pz,iz,ix,dt,ok){/* 上へ倒していれば、少しずれていても戸の正面へ寄せて入れる */
 const up=iz<-.28&&-iz>Math.abs(ix)*.55;if(iz>-.2)lock=false;
 for(const d of list){const dx=Math.abs(px-d.x);d.g.visible=dx<34;if(!d.g.visible){d.k=0;continue}
  const near=ok&&dx<2.4&&pz<d.tz+2.4&&pz>d.tz-2;if(near&&d.k===0)se('talk');d.k=Math.max(0,Math.min(1,d.k+(near?dt*3.5:-dt*3)));
  for(const{l,s}of d.leaves)l.position.x=s*d.w*(.25+.5*d.k*d.k*(3-2*d.k));
  if(ok&&up&&!lock&&dx<d.w/2+1&&pz<=d.tz+1.7&&pz>d.tz-1.4)C.nudge((d.x-px)*Math.min(1,dt*7));
  if(ok&&!lock&&up&&d.k>.3&&dx<d.w/2+.65&&pz<=d.tz+.75&&pz>=d.tz-1.4){lock=true;C.stand(d.x,d.tz+.45);d.go();return}}}
return{update,list,reset(){lock=false;for(const d of list)d.k=0}}};
