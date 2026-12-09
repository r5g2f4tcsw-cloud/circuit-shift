from pathlib import Path
from playwright.sync_api import sync_playwright
import json, shutil, tempfile, threading, functools, http.server
root=Path(__file__).resolve().parents[1]
base=root.parent/'Circuit_Shift_v071'
results={};errors=[]
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def end_headers(self):
  self.send_header('Cache-Control','no-cache');super().end_headers()
with tempfile.TemporaryDirectory() as d:
 shutil.copytree(base,d,dirs_exist_ok=True)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=d));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/'
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);c=b.new_context(locale='ja-JP',viewport={'width':402,'height':874},is_mobile=True,has_touch=True,device_scale_factor=1);p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.set_default_timeout(5000)
  import base64
  P='circuit-shift-0.5-progress-v1'
  html=(root/'index.html').read_text()
  for f in ['engine.js','capacity.js','stages.js','rewards.js','beta.js','app.js','ux.js']:
   html=html.replace(f'<script src="{f}"></script>','<script>'+(root/f).read_text()+'</script>')
  html=html.replace('src="icon-192.png"','src="data:image/png;base64,'+base64.b64encode((root/'icon-192.png').read_bytes()).decode()+'"')
  initial={P:json.dumps({'version':1,'capacityRevision':2,'records':{'0:1':{'best':3,'stars':3},'5:1':{'best':3,'stars':3}},'last':{'type':'fixed','mode':0,'stage':1}})}
  shim='<script>window.testStore='+json.dumps(initial)+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.testStore[k]??null,setItem:(k,v)=>{window.testStore[k]=String(v)},removeItem:k=>{delete window.testStore[k]}}});</script>'
  p.set_content(html.replace('</head>',shim+'</head>',1));p.wait_for_selector('#home-screen:not([hidden])');assert p.title()=='でんきむすび';v=p.evaluate('k=>JSON.parse(localStorage.getItem(k))',P);assert set(v['records'])=={'0:1','5:1'};assert v['capacityRevision']==2;results['mock_save_preserved']=True
  manifest=json.loads((root/'manifest.webmanifest').read_text());assert manifest['name']=='でんきむすび' and manifest['id']=='./';results['manifest_static']=True
  results['pwa_live_test']='blocked by browser sandbox; not verified'
  p.screenshot(path=str(root.parent/'denki_v072_home_preview.png'))
  K='denki-musubi-beta-v1';assert p.evaluate('k=>localStorage.getItem(k)',K) is None
  def click(sel):p.locator(sel).evaluate('(e)=>e.click()')
  click('#settings-toggle');click('#beta-open');assert not p.locator('#beta-consent').is_checked();p.locator('#beta-consent').check();click('#beta-close');click('#settings-close')
  click('#choose-stage');p.locator('#stage-modes button').nth(0).evaluate('(e)=>e.click()');click('[data-stage="1"]');assert p.locator('#board').evaluate('e=>e.classList.contains("guiding")');assert p.locator('#board .hint').get_attribute('data-guide-arrow')=='↻';assert p.locator('#board .hint').evaluate('e=>getComputedStyle(e).outlineWidth')=='4px';
  click('#game-settings');p.locator('#motion-setting').uncheck();click('#settings-close');assert p.locator('#board .hint').evaluate('e=>getComputedStyle(e).animationName')=='none';results['static_guide_motion_off']=True
  while p.locator('#guided-step').is_visible():click('#board .hint')
  assert p.locator('#popup-next').is_visible();click('#popup-next');assert not p.locator('#board').evaluate('e=>e.classList.contains("guiding")');click('#hint');click('#board .hint');click('#undo');click('#reset');click('#game-home');
  data=p.evaluate('k=>JSON.parse(localStorage.getItem(k))',K);assert data['totals']['wins']==1 and data['totals']['hint']==1 and data['totals']['undo']==1 and data['totals']['reset']==1;results['opt_in_metrics']=data['totals']
  click('#settings-toggle');click('#beta-open');p.locator('#beta-rating').select_option('5');p.locator('#beta-mode').select_option('5');p.locator('#beta-feedback').fill('テスト');click('#beta-copy');p.wait_for_function('!document.querySelector("#beta-output").hidden');report=json.loads(p.locator('#beta-output').input_value());assert report['rating']=='5' and report['favoriteMode']=='CAPACITY' and report['testRecords']['totals']['wins']==1;results['feedback_output']=True;p.screenshot(path=str(root.parent/'denki_v072_feedback_preview.png'))
  p.locator('#beta-consent').uncheck();assert p.evaluate('k=>localStorage.getItem(k)',K) is None;assert p.evaluate('k=>JSON.parse(localStorage.getItem(k)).records["5:1"].stars',P)==3;results['opt_out_preserves_game']=True
  click('#beta-close');click('#settings-close')
  results['errors']=errors;assert not errors,errors;b.close()
 server.shutdown()
print(json.dumps(results,ensure_ascii=False,indent=2))
