from pathlib import Path
from playwright.sync_api import sync_playwright
import threading, http.server, tempfile, zipfile, shutil, functools, json, os
root=Path(__file__).resolve().parents[1]
oldzip=os.environ.get('BASELINE_ZIP')
if not oldzip: raise SystemExit('Set BASELINE_ZIP to the 0.7.4 PWA ZIP path')
with tempfile.TemporaryDirectory() as tmp:
 tmp=Path(tmp);zipfile.ZipFile(oldzip).extractall(tmp);site=next(tmp.iterdir())
 class Handler(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*args):pass
  def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=site));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/'
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server']);ctx=b.new_context(locale='ja-JP',viewport={'width':402,'height':874});p=ctx.new_page();p.set_default_timeout(5000);p.goto(url,timeout=6000);p.wait_for_function('navigator.serviceWorker.controller !== null');assert '0.7.4' in p.locator('.version').text_content();P='circuit-shift-0.5-progress-v1';p.evaluate("k=>{let x=JSON.parse(localStorage.getItem(k));x.records={'0:1':{best:3,stars:3}};localStorage.setItem(k,JSON.stringify(x))}",P)
  for f in root.iterdir():
   if f.is_file():shutil.copy2(f,site/f.name)
  p.evaluate('async()=>{let r=await navigator.serviceWorker.getRegistration();await r.update()}');p.wait_for_function('!document.querySelector("#update").hidden',timeout=10000);p.locator('#update').evaluate('e=>e.click()');p.wait_for_function('document.querySelector(".version").textContent.includes("0.7.5")',timeout=10000);assert p.evaluate('k=>JSON.parse(localStorage.getItem(k)).records["0:1"].stars',P)==3
  cache=p.evaluate('async()=>await caches.keys()');assert any(x.endswith('0.7.5') for x in cache) and not any(x.endswith('0.7.4') for x in cache)
  ctx.set_offline(True);p.reload();p.wait_for_selector('#home-screen:not([hidden])');assert '0.7.5' in p.locator('.version').text_content();assert p.locator('#home-screen .brand-mark').is_visible();p.locator('#choose-stage').click();p.locator('[data-stage="1"]').first.click();assert p.locator('#board .tile').count()>0;b.close()
 server.shutdown()
print(json.dumps({'old_to_new_update':True,'progress_preserved':True,'old_cache_removed':True,'offline_reload_and_game':True,'offline_logo':True},indent=2))
