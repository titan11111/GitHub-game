/* 調整値はすべてここ（仕様書の初期値。変更点はHANDOFF.md） */
const DATA={
 time:180,
 cam:{h:2.9,back:6.9,look:1.35,tall:1.12,fight:1.1,fightUp:.7,boss:1.35,star:.72}, // ローアングル＋寄り（2026-12-31 タイタン指示）
 player:{hp:100,speed:5.8,dodge:.30,iA:.07,iB:.23,dodgeSpd:12.5,parry:.16,guardCut:.5,buf:.10,
  atk:[{su:5,ac:4,re:13,dmg:12},{su:5,ac:4,re:13,dmg:15},{su:6,ac:5,re:17,dmg:20}],reach:2.5,arc:1.15},
 weak:1.5,dull:.4,dullBoss:.2,           // 弱点の色／隙が無いときの倍率
 star:{cost:3,dmg:[8,8,8,8,8,8,12],boss:4,limit:3.5,limitKey:5,limitAssist:9,retry:.75,grace:.5,rad:8,radAssist:13},
 colors:[
  {id:'kinari',name:'生成り',crest:'◇',eff:'浄化',hex:'#EDE1CB'},
  {id:'asagi',name:'浅葱',crest:'≋',eff:'水撃',hex:'#3cc3d6'},
  {id:'yamabuki',name:'山吹',crest:'ϟ',eff:'雷撃',hex:'#F5AD16'},
  {id:'sakura',name:'桜',crest:'✿',eff:'回復',hex:'#F2B8C9'},
  {id:'moegi',name:'萌黄',crest:'♧',eff:'再生',hex:'#AFC151'},
  {id:'fuji',name:'藤',crest:'☾',eff:'幻術',hex:'#B39AD0'},
  {id:'wakatake',name:'若竹',crest:'彡',eff:'風撃',hex:'#5FAE88'},
  {id:'rindou',name:'竜胆',crest:'✠',eff:'封印',hex:'#8A74B8'},
  {id:'kaki',name:'柿',crest:'♨',eff:'炎撃',hex:'#E8863F'},
  {id:'kuchiba',name:'朽葉',crest:'▲',eff:'大地',hex:'#AD8660'},
  {id:'ai',name:'藍',crest:'▣',eff:'結界',hex:'#3A6492'},
  {id:'shu',name:'朱',crest:'✕',eff:'破邪',hex:'#DB4B35'}],
 seasons:[['春',[3,4,2]],['夏',[5,6,1]],['秋',[7,8,9]],['冬',[10,0,11]]],
 fx:{heal:3,regen:1.5,chain:.3,fujiDelay:.7,wind:{kb:2,reach:.5},seal:.45,burn:{dmg:3,n:4,every:.5},earthGuard:.25,barrierCd:8,shu:1.25},
 enemies:{
  kami:{name:'紙影',hp:110,weak:1,spd:2.9,r:.6,cd:[.9,1.5],moves:[{k:'dash',tell:.45,act:.22,rec:.95,dist:3.6,range:3.4,dmg:14,parry:true}]},
  hi:{name:'灯喰い',hp:110,weak:2,spd:2.3,r:.65,cd:[1.0,1.7],moves:[{k:'line',tell:.55,act:.05,rec:1.25,len:5,wid:1.5,range:4,dmg:16}]},
  boss:{name:'宵面',hp:480,half:240,weak:-1,spd:2.6,r:1.1,cd:[.45,.8],barrier:3,moves:[
   {k:'spit',tell:.7,act:.6,rec:1.35,len:7,wid:1.7,range:6.5,dmg:16},
   {k:'fan',tell:.65,act:.05,rec:1.3,len:5,half:.95,range:4,dmg:18},
   {k:'dash',tell:.55,act:.32,rec:1.2,dist:7,range:9,dmg:20,parry:true},
   {k:'ring',tell:.8,act:.05,rec:1.35,len:3.9,range:4,dmg:18,phase2:true}]}},
 clues:[
  {id:'hankachi',x:-9.5,z:-2.4,name:'刺繍のハンカチ',txt:['手巾は「手切れ」。別れの品、のはずだが……','刺繍がある。「星の夜に、かならず」。これは再会の約束だ。'],memo:'ハンカチ：別れの品に見えて、再会の約束。'},
  {id:'tegami',x:7,z:-2.4,name:'白紙の手紙',txt:['文字が消えている。星筆でなぞってみよう。','「また、星の下で。」……インクだけ怪異に喰われたのか。'],memo:'手紙：「また、星の下で。」墨は怪異に喰われた。'},
  {id:'futo',x:-5.5,z:11.6,name:'古い封筒',txt:['染めても、晒してもいない。布そのままの色の封筒だ。','ここだけ墨が寄りつかない。結界をほどく鍵だな。'],memo:'封筒：染めも晒しもしない、布そのままの色。墨が寄りつかない。'}],
 wrong:{asagi:'浅葱は、葱の葉で染めた青緑。封筒は「染めていない」色だった。',yamabuki:'山吹は、花の赤みをもつ黄。封筒は「染めていない」色だった。'},
 boss2:{merge:2.6,scale:1.4,r:1.45,reach:1.18},   // 半分で合体→巨大化
 rects:{street:[-48,-7,46,7],west:[-189,-12.5,-47,7],east:[45,-12.5,189,7],way1:[-13,2.5,-8,10],alley:[-14,9,1,14.2],link:[0,9.8,5,13.4],way2:[8,2.5,12,9],plaza:[4,7.6,19.5,18.6]},
 dipper:[[13,21],[27,13],[39,19],[51,28],[54,46],[78,47],[85,27]]
};
