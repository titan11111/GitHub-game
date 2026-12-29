"""Adapter-only test: intercept the not-yet-built Unity loader; receiver records SendMessage.
This tests real DOM and input wiring, not Unity gameplay."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import json,os
root=Path(__file__).resolve().parents[1]
web=root/"UnityProject/Assets/WebGLTemplates/Shuten"
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(web)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/index.html"
report=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get("TITAN_CHROMIUM"),headless=True)
 for w,h in [(390,844),(844,390),(360,640)]:
  ctx=browser.new_context(viewport={"width":w,"height":h},has_touch=True,is_mobile=True)
  page=ctx.new_page()
  # no fake loader file; suppress network request just in isolated test.
  page.route("**/Build/**",lambda r:r.abort())
  err=[];page.on("pageerror",lambda e:err.append(str(e)))
  page.goto(url);page.wait_for_timeout(120)
  page.evaluate("""() => {window.calls=[];ShutenConnect({SendMessage:(o,m,v)=>calls.push({o,m,v})});ShutenHUD(JSON.stringify({state:'Playing',zone:'月夜の川',hp:5,bombs:3,score:0,left:180,bossHp:0}));}""")
  bounds=page.evaluate("""() => ({h:innerHeight,top:document.querySelector('#viewport').getBoundingClientRect().height,deck:document.querySelector('#deck').getBoundingClientRect().height,scroll:document.documentElement.scrollWidth,win:innerWidth,buttons:[...document.querySelectorAll('#fc-dpad-wrap,#fc-btn-a,#fc-btn-b')].map(e=>({id:e.id,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}))})""")
  assert abs(bounds["deck"]/bounds["h"]-.25)<.005,bounds
  assert bounds["scroll"]<=bounds["win"]+1,bounds
  d=page.locator("#fc-dpad-wrap").bounding_box();b=page.locator("#fc-btn-b").bounding_box();a=page.locator("#fc-btn-a").bounding_box()
  def point(r,x,y,id):return {"x":r["x"]+r["width"]*x,"y":r["y"]+r["height"]*y,"id":id}
  c=ctx.new_cdp_session(page)
  def touch(kind,pts):c.send("Input.dispatchTouchEvent",{"type":kind,"touchPoints":pts})
  right=point(d,.86,.5,1);up=point(d,.5,.14,1);slow=point(b,.5,.5,2);bomb=point(a,.5,.5,3)
  touch("touchStart",[right]);touch("touchStart",[right,slow]);page.wait_for_timeout(40)
  touch("touchMove",[up,slow]);page.wait_for_timeout(40)
  touch("touchStart",[up,slow,bomb]);page.wait_for_timeout(40)
  touch("touchEnd",[]);page.wait_for_timeout(40)
  page.keyboard.down("ArrowLeft");page.keyboard.up("ArrowLeft");page.keyboard.press("Escape")
  page.evaluate("window.dispatchEvent(new Event('blur'))")
  calls=page.evaluate("calls")
  inp=[json.loads(x["v"]) for x in calls if x["m"]=="SetInput"]
  assert any(x["x"]==1 and x["slow"] for x in inp),(w,inp)
  assert any(x["y"]==1 and x["slow"] for x in inp),(w,inp)
  assert any(x["m"]=="Bomb" for x in calls),calls
  assert any(x["m"]=="TogglePause" for x in calls),calls
  assert any(x["m"]=="FocusLost" for x in calls),calls
  assert inp[-1]=={"x":0,"y":0,"slow":False},inp[-1]
  assert not err,err
  report.append({"viewport":[w,h],"deck_ratio":bounds["deck"]/bounds["h"],"buttons":bounds["buttons"],"multitouch":True,"slide":True,"release":True,"keyboard":True,"focus":True,"page_errors":err})
  ctx.close()
 browser.close()
server.shutdown()
(root/"Tests/control-results.json").write_text(json.dumps(report,indent=2),encoding="utf8")
print(json.dumps(report,indent=2))
