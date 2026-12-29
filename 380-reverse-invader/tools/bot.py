import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
import os;D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sv=subprocess.Popen(['python3','-m','http.server','8123','-d',D],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page()
    pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500])); pg.goto('http://localhost:8123/');pg.wait_for_timeout(300)
    pg.evaluate('window.__hold=1'); pg.add_script_tag(path=D+'/tools/bot.js')
    N=int(sys.argv[1]) if len(sys.argv)>1 else 3
    for easy in (0,1):
      pg.evaluate(f'set.easy={easy};set.tut=0;1')
      for st in range(5):
        for im in ('{rr:22,re:.35}','{rr:22,re:.1,lag:10}','{rr:20,re:.05,lag:16}'):
          r=[pg.evaluate(f"playStage({st},{im},false)") for _ in range(N)]
          bad=[x for x in r if x['ok']==-1]
          a=lambda k:round(sum(x.get(k) or 0 for x in r)/N,1)
          print('easy' if easy else 'norm',st+1,im,f"win {sum(x['ok']==1 for x in r)}/{N} sec {a('sec')} boss {a('boss')} hits {a('hits')} cap {a('cap')} score {a('score')}",json.dumps(bad)[:400] if bad else '',[(x.get('scn'),x.get('wt')) for x in r if x['ok']==0][:8])
    b.close()
sv.kill()
