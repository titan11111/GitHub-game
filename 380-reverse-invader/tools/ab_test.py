"""A（はね返す）とB（乗っ取る）を、スマホ画面への本物のタッチで1項目ずつ確かめる。使い方: python3 tools/ab_test.py"""
import os,time,json
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));res=[]
def ck(n,ok,ev=''):res.append(ok);print('○' if ok else '×',n,'｜',ev,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,has_touch=True,is_mobile=True);pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+D+'/index.html');pg.wait_for_timeout(500);cd=c.new_cdp_session(pg);g=pg.evaluate
    q=lambda s:g("q=>{const b=document.querySelector(q).getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2,b.width]}",s);A,Bt,DP=q('#fc-btn-a'),q('#fc-btn-b'),q('#pad')
    def T(t,*pts):cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for x,y,i in pts]})
    def tap(P,ms=60):T('touchStart',(P[0],P[1],1));time.sleep(ms/1000);T('touchEnd')
    # 敵の自然発生を止めた空の場。敵は動かず撃たない
    g('''()=>{set.tut=1;set.easy=0;window.log=[];const pp=Snd.fx;
     window.arena=(o={})=>{startStage(0);G.stop=0;G.bufA=0;G.bufB=0;G.tut=0;G.st='play';G.ei=1e9;G.wi=0;G.wt=1;G.scn=9;terInit(null);Object.assign(P,{x:60,y:62,inv:0,cd:0,rev:0,link:null,scan:null,hp:5,bw:0,fire:o.shot?0:-1e9});};
     window.still=(t,x,y)=>{const f=spawn(t,x,y);const n=()=>{};f.upd=()=>{f.age++;f.x=x;f.y=y};if(f.sh)f.sh=0;return f};
     const U=playerUpdate;playerUpdate=function(I){window.HP0=P.hp;U(I)}}''')
    g("()=>{const d=director;director=()=>{}}")
    print('── A：はね返す')
    for k,n in (('n','ふつうの弾'),('big','大きい弾'),('home','追いかける弾'),('fire','火の玉'),('ice','つらら'),('stal','落石'),('acid','酸'),('frag','輪のかけら')):
        g("k=>{arena();window.F=still('jelly',150,62);eb.push({x:78,y:62,vx:-.3,vy:0,k,t:0,r:2,hz:k==='n'||k==='big'||k==='home'?0:1})}",k);tap(A);r=g("()=>({e:eb.length,p:pb.filter(b=>b.k==='rev').length})");time.sleep(.75);w=g("F.weak");ck(n,r['e']==0 and r['p']==1 and w>0 and g("P.hp")==5,f"敵弾が消えた={r['e']==0} 味方の弾に={r['p']} 敵が弱った={w>0}")
    for k,n in (("OBS.rock(62,1,0,0,82)",'隕石'),("OBS.mine(62,84)",'機雷')):
        g("()=>{arena();window.F=still('hermit',150,62);obs.push("+k+")}");tap(A);r=g("[obs.filter(o=>!o.gone).length,pb.length]");time.sleep(.8);ck(n+'を投げ返す',r==[0,1] and g("F.gone||F.hp<F.max"),f"場から消えた={r[0]==0} 敵に命中={g('!!(F.gone||F.hp<F.max)')}")
    r=g('''()=>{const o=[];window.__hold=1;for(let a=0;a<8;a++)for(const d of[8,14,20,26,30,34]){arena();eb.push({x:60+Math.cos(a*TAU/8)*d,y:62+Math.sin(a*TAU/8)*d,vx:0,vy:0,k:'n',t:0,r:2});P.inv=99;update({x:0,y:0,a:true,ap:true});o.push([d,eb.length===0])}window.__hold=0;return[8,14,20,26,30,34].map(d=>d+':'+o.filter(v=>v[0]===d&&v[1]).length+'/8').join(' ')}''');ck('届く範囲（8方向）','26:8/8' in r and '34:0/8' in r,r+'（ドット:成功数）')
    # 飛んでくる弾に対し、何コマ前に押すと成功するか
    r=g('''()=>{window.__hold=1;const o={};for(const v of[1,1.5,2,2.5]){let ok=0;for(let pre=0;pre<60;pre++){arena();eb.push({x:62+v*45,y:62,vx:-v,vy:0,k:'n',t:0,r:2});let hit=0;for(let n=0;n<70;n++){const h=P.hp;update({x:0,y:0,a:n===pre,ap:n===pre});if(P.hp<h)hit=1}if(!hit&&G.revs>0)ok++;G.revs=0}o[v]=ok}window.__hold=0;return o}''');ck('押すタイミングの広さ',all(v>=15 for v in r.values()),' '.join(f"速さ{k}:{v}コマ({v/60:.2f}秒)" for k,v in r.items()))
    g("()=>{arena();still('jelly',150,62);eb.push({x:71,y:62,vx:0,vy:0,k:'n',t:0,r:2});P.inv=30}");tap(A);r=g("[P.jd,P.cd]");ck('引きつけるとJUST',r[0]==1 and r[1]<=14,f"JUST={r[0]} 次に使えるまで{r[1]}コマ")
    g("arena()");tap(A);r=g("P.cd");time.sleep(.3);cd0=g("P.cd");tap(A);r2=g("[P.cd,P.rev]");time.sleep(1.4);ck('空振りの待ち時間',r>80 and r2[0]<cd0 and g("P.cd")==0,f"空振り直後{r}コマ→約1.6秒後に再使用可={g('P.cd')==0}")
    t=['bit','jelly','hermit','centi','angler','origami','mirror','turret'];JP=dict(bit='ビット',jelly='クラゲ',hermit='ヤドカリ',centi='ムカデ',angler='アンコウ',origami='折り紙',mirror='ミラー',turret='砲台')
    for k,n in (('jelly','クラゲ'),('bit','ビット')):
        g("k=>{arena();window.F=still(k,130,62);for(let i=-1;i<2;i++)eb.push({x:78,y:62+i*8,vx:0,vy:0,k:'n',t:0,r:2})}",k);tap(A);time.sleep(1);r=g("[F.weak>0,!!F.gone]");ck('3発まとめて返しても'+n+'が倒れず弱る',r==[True,False],f'弱った={r[0]} 倒れた={r[1]}')
    g("()=>{arena();window.FS=[30,62,94].map(y=>still('jelly',140,y));for(let i=-1;i<2;i++)eb.push({x:78,y:62+i*8,vx:0,vy:0,k:'n',t:0,r:2})}");tap(A);time.sleep(1);n=g("FS.filter(f=>f.weak>0).length");ck('3発が3体へ散る',n==3,f'弱った敵 {n}/3体')
    g("()=>{arena({shot:1});window.F=still('bit',120,62);weaken(F);P.fire=0}");time.sleep(2.2);ck('弱った敵が自動射撃ですぐ倒れない（2.2秒）',g("!F.gone"))
    print('── A→B：はね返して弱らせ、長押しで奪う（全部の敵）')
    for k in t:
        g("k=>{arena();window.F=still(k,100,62);eb.push({x:78,y:62,vx:0,vy:0,k:'n',t:0,r:2})}",k);tap(A);time.sleep(.45);w=g("F.weak>0&&!F.gone")
        s=time.time();T('touchStart',(Bt[0],Bt[1],2));tt=None
        while time.time()-s<1.5:
            if g("!!P.link"):tt=time.time()-s;break
            time.sleep(.02)
        r=g("P.link&&P.link.k");T('touchEnd');ck(JP[k],bool(w and r==k),f"弱った={w} 奪った={r} 長押し{tt and round(tt,2)}秒")
    print('── B：奪ったあとの力')
    ef={'bit':"pb.length>0",'centi':"pb.length>=3",'turret':"pb.length>=3",'origami':"pb.some(b=>b.k==='pier')",'mirror':"pb.length>0",'arm':"pb.length>=3",'seg':"pb.some(b=>b.k==='homing')"}
    for k,js in ef.items():
        g("k=>{arena();still('hermit',170,30);P.link={k,x:60,y:45,t:540,cd:5,n:0}}",k);ok=False
        for _ in range(20):
            time.sleep(.04);ok=ok or g(js)
        ck({**JP,'arm':'オクトの腕','seg':'ウロボロスの節'}[k]+'の援護射撃',ok)
    g("()=>{arena();P.link={k:'hermit',x:80,y:62,t:540,cd:5,n:4};P.inv=0;hurt()}");ck('ヤドカリの盾',g("P.hp===5&&!P.link"),'被弾しても体力そのまま')
    g("()=>{arena();P.link={k:'jelly',x:60,y:45,t:540,cd:5,n:0};for(let i=0;i<4;i++)eb.push({x:70+i*4,y:40,vx:0,vy:0,k:'n',t:0,r:2})}");ok=False
    for _ in range(25):
        time.sleep(.04);ok=ok or g("eb.length===0&&pb.length>=8")
    ck('クラゲの吸収→全方向弾',ok);g("()=>{arena();P.link={k:'angler',x:94,y:62,t:540,cd:5,n:0}}");time.sleep(.3);ck('アンコウのおとり',g("Math.abs(aim(180,62)-Math.atan2(P.link.y-62,P.link.x-180))<.01&&lure()===P.link"),'敵のねらいがおとりへ向く')
    g("()=>{arena();window.F=still('hermit',150,62);P.link={k:'bit',x:62,y:45,t:540,cd:9e9,n:0}}");tap(Bt);r=g("[!!P.link,pb.some(b=>b.k==='throw')]");time.sleep(1.2);ck('もう一度Bで投げる',r==[False,True] and g("!!F.gone"),f"手を離れた={not r[0]} 敵を倒した={g('!!F.gone')}")
    g("()=>{arena();P.link={k:'bit',x:62,y:45,t:20,cd:9e9,n:0}}");time.sleep(.6);ck('時間切れで外れる',g("!P.link"))
    print('── B：まちがって働かないか')
    def holdB(ms):T('touchStart',(Bt[0],Bt[1],2));time.sleep(ms/1000)
    g("()=>{arena();window.F=still('jelly',95,62)}");holdB(900);r=g("!!P.link");T('touchEnd');ck('元気な敵は奪えない',not r)
    g("()=>{arena();window.F=still('jelly',140,62);F.weak=300}");holdB(900);r=g("!!P.link");T('touchEnd');ck('遠すぎると奪えない',not r,'距離80（届くのは58まで）')
    g("()=>{arena();window.F=still('jelly',95,62);F.weak=300}");holdB(150);T('touchEnd');time.sleep(.5);ck('途中で離すと奪えない',not g("!!P.link"))
    g("()=>{arena({shot:1});window.F=still('jelly',95,62);F.weak=300;P.fire=0}");holdB(60);time.sleep(.1);n=g("pb.length");time.sleep(.15);ck('長押し中は射撃が止まる',g("pb.length")<=n);T('touchEnd')
    print('── 同時押し')
    L=(DP[0],DP[1]-45,1)
    g("()=>{arena();window.F=still('jelly',95,50);F.weak=300}");T('touchStart',L);T('touchStart',L,(Bt[0],Bt[1],2));time.sleep(.55);r=g("[P.y<55,!!P.link]");T('touchEnd');ck('上へ動きながらB',r==[True,True],f"動いた={r[0]} 奪えた={r[1]}")
    g("()=>{arena();eb.push({x:80,y:50,vx:0,vy:0,k:'n',t:0,r:2})}");T('touchStart',L);T('touchStart',L,(A[0],A[1],2));time.sleep(.08);r=g("[P.y<62,eb.length]");T('touchEnd');ck('上へ動きながらA',r==[True,0])
    g("()=>{arena();window.F=still('jelly',95,62);F.weak=300;setTimeout(()=>eb.push({x:80,y:50,vx:0,vy:0,k:'n',t:0,r:2}),100)}");h=(Bt[0],Bt[1],2);T('touchStart',h);time.sleep(.15);T('touchStart',h,(A[0],A[1],3));time.sleep(.5);r=g("[eb.length,!!P.link]");T('touchEnd');ck('B長押しのままA',r==[0,True],f"はね返した={r[0]==0} 奪えた={r[1]}")
    g("()=>{arena();window.H=0;P.cd=0}");n=0
    for i in range(20):
        g("()=>{arena();eb.push({x:78,y:62,vx:0,vy:0,k:'n',t:0,r:2})}");tap(A,8);time.sleep(.03);n+=g("eb.length===0")
    ck('一瞬（8ミリ秒）だけ触れるA 20回',n==20,f'{n}/20');n=0
    for i in range(20):
        g("()=>{arena();P.link={k:'bit',x:62,y:45,t:540,cd:9e9,n:0};G.stop=%d}"%(4 if i%2 else 0));tap(Bt,8);time.sleep(.15);n+=g("!P.link")
    ck('一瞬だけ触れるB（投げ）20回',n==20,f'{n}/20（半分は停止演出中）')
    print('── ボス')
    N=['オクト','ウロボロス','ガラシャ','マリオネット','ZERO']
    for i,part in enumerate(["foes.find(f=>f.t==='arm')","foes.find(f=>f.t==='seg'&&f.x>90)","spawn('turret',120,62)","B.pup.find(Boolean)","spawn('jelly',120,62)"]):
        g("()=>{window.__hold=1;arena();P.inv=1e9;spawnBoss(%d);for(let n=0;n<330;n++){update({x:0,y:0});P.inv=1e9}eb.length=0;G.msg=null}"%i)
        r=g("()=>{P.cd=0;const f="+part+";if(!f)return'部位なし';window.F=f;const h0=B.hp;eb.length=0;P.x=clamp(f.x-24,10,170);P.y=f.y;eb.push({x:P.x+16,y:P.y,vx:0,vy:0,k:'n',t:0,r:2});update({x:0,y:0,a:true,ap:true});for(let n=0;n<60&&!f.weak;n++){P.x=clamp(f.x-24,10,170);P.y=f.y;update({x:0,y:0})}return f.weak>0}")
        g("()=>{window.kp=setInterval(()=>{if(F&&!F.gone){P.x=clamp(F.x-24,10,170);P.y=F.y}eb.length=0},8);window.last=performance.now();window.__hold=0}");T('touchStart',(Bt[0],Bt[1],2));time.sleep(.8);l=g("[P.link&&P.link.k,B&&(B.open||B.stun||0)]");T('touchEnd');g("clearInterval(kp)");ck(N[i]+'戦で はね返し→乗っ取り',r==True and bool(l[0]),f"弱った={r} 奪った={l[0]}"+({0:f" 目がひらく残り{l[1]}コマ",1:f" ひるみ{l[1]}コマ",3:f" 糸が切れてひるみ{l[1]}コマ"}.get(i,'')))
        d=g("()=>{window.__hold=1;const c=foes.find(f=>f.core);if(B.i===0)B.open=0;const h=B.hp;P.x=70;c.hit(3,'rev',B.x,B.y);const a=h-B.hp,h2=B.hp;c.hit(8,'throw',B.x,B.y);return[+a.toFixed(1),+(h2-B.hp).toFixed(1)]}");ck(N[i]+'本体に効く',d[0]>0 and d[1]>0,f"はね返し弾{d[0]} 投げつけ{d[1]}");g("window.__hold=0")
    ck('エラーなし',not errs,str(errs[:2]));b.close()
print(f'合計 {sum(map(bool,res))}/{len(res)} 合格')
