"""指が触れた時刻から、その結果が画面に書かれた時刻までを測る。使い方: lat.py フォルダ"""
import sys,subprocess,time,random,json,statistics as st
from playwright.sync_api import sync_playwright
D=sys.argv[1];PORT=sys.argv[2] if len(sys.argv)>2 else '8131'
sv=subprocess.Popen(['python3','-m','http.server',PORT,'-d',D],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
def q(a):
    a=sorted(a);return f"中央{st.median(a):5.1f} 95%{a[int(len(a)*.95)-1]:5.1f} 最大{a[-1]:5.1f}ms n={len(a)}" if a else '反応なし'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for thr in (1,4,6):
        c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,has_touch=True,is_mobile=True);pg=c.new_page();pg.goto(f'http://localhost:{PORT}/');pg.wait_for_timeout(500)
        pg.evaluate('''()=>{set.tut=1;startStage(4);G.st='play';P.x=90;P.y=62;P.hist=[];window.L=[];let t0=0,px=0,py=0,rv=0,on=0;
          window.keep=setInterval(()=>{P.hp=5;P.inv=60;foes.length=eb.length=0;if(typeof obs!=='undefined')obs.length=0;G.wt=1;G.ei=0;G.wi=0},8);
          addEventListener('pointerdown',e=>{t0=e.timeStamp;px=P.x;py=P.y;P.cd=0;on=1},true);
          const o=present;window.fr=[];let lf=0;present=function(...a){o(...a);const n=performance.now();if(lf)fr.push(n-lf);lf=n;fr.push(0);fr.pop();if(on&&(P.x!==px||P.y!==py||P.cd>80)){L.push(n-t0);on=0}}}''')
        cd=c.new_cdp_session(pg);cd.send('Emulation.setCPUThrottlingRate',{'rate':thr})
        r=pg.evaluate("()=>{const f=q=>{const b=document.querySelector(q).getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2,b.width]};return{d:f('.fc-dpad'),a:f('#fc-btn-a')}}")
        T=lambda t,x,y:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y,'id':1}]})
        out={}
        for name in('方向','A'):
            pg.evaluate('L.length=0')
            for i in range(50):
                pg.evaluate('P.x=90;P.y=62');time.sleep(random.uniform(.03,.06))
                if name=='A':T('touchStart',r['a'][0],r['a'][1])
                else:
                    k=random.choice([(1,0),(-1,0),(0,1),(0,-1)]);T('touchStart',r['d'][0]+k[0]*r['d'][2]*.35,r['d'][1]+k[1]*r['d'][2]*.35)
                time.sleep(.045);T('touchEnd',0,0)
            out[name]=q(pg.evaluate('L'))
        fr=pg.evaluate('fr.slice(-400)');out['コマ間隔']=q(fr)
        print(f'CPU 1/{thr}',out)
        if thr==1:
            # 中心から何px動かせば反応するか / 右入力から左へ変わるまでに要る指の距離
            dirx="(typeof prev!=='undefined'?prev.x:0)"
            def move(x):T('touchMove',x,r['d'][1]);time.sleep(.03);return pg.evaluate(dirx)
            T('touchStart',r['d'][0],r['d'][1]);time.sleep(.04);n=0
            while move(r['d'][0]+n)!=1 and n<80:n+=1
            T('touchEnd',0,0);x0=r['d'][0]+r['d'][2]*.35;T('touchStart',x0,r['d'][1]);time.sleep(.04);m=0
            while move(x0-m)!=-1 and m<140:m+=1
            T('touchEnd',0,0);print(f'  中心から反応まで {n}px / 右→左の切り替え {m}px / 盤の幅 {r["d"][2]:.0f}px')
            print('  停止演出中に動けるか',pg.evaluate("()=>{clearInterval(keep);window.__hold=1;P.x=90;P.cd=0;G.stop=8;for(let i=0;i<8;i++)update({x:1,y:0});const a=P.x-90;G.stop=0;P.x=90;update({x:1,y:0});return JSON.stringify({'停止8コマの移動':+a.toFixed(2),'1コマの移動':+(P.x-90).toFixed(2)})}"))
        c.close()
    b.close()
sv.kill()
