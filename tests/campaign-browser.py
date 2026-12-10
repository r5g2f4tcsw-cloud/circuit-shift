from pathlib import Path
from playwright.sync_api import sync_playwright
import json, base64
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
for f in ['engine.js','capacity.js','stages.js','rewards.js','beta.js','app.js','ux.js']:html=html.replace(f'<script src="{f}"></script>','<script>'+ (root/f).read_text()+'</script>')
html=html.replace('src="icon-192.png?v=073"','src="data:image/png;base64,'+base64.b64encode((root/'icon-192.png').read_bytes()).decode()+'"')
results={};errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);ctx=b.new_context(locale='ja-JP',viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1);page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
 def load(data=None):
  storage=json.dumps(data or {},ensure_ascii=True).replace('</','<\\/')
  shim='<script>window.testStore='+storage+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.testStore[k]??null,setItem:(k,v)=>{window.testStore[k]=String(v)},removeItem:k=>{delete window.testStore[k]}}});</script>'
  page.set_content(html.replace('</head>',shim+'</head>',1));page.wait_for_selector('#home-screen:not([hidden])')
 def reload():
  global page
  data=page.evaluate('window.testStore');page.close();page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));load(data)
 load();page.wait_for_selector('#home-screen:not([hidden])');page.locator('#choose-stage').click();assert page.locator('[data-stage="2"]').is_disabled();page.locator('[data-stage="1"]').click();assert page.locator('#game-screen').is_visible()
 def hint():
  page.locator('#hint').click();tile=page.locator('#board .hint');assert tile.count()==1
  if 'スワイプ' in page.locator('#message').inner_text():
   tile.scroll_into_view_if_needed();a=tile.bounding_box();z=page.locator('#board .empty').bounding_box();x=a['x']+a['width']/2;y=a['y']+a['height']/2;dx=z['x']+z['width']/2-x;dy=z['y']+z['height']/2-y
   c=ctx.new_cdp_session(page);c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]});c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx*.65,'y':y+dy*.65}]});c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});c.detach()
  else:tile.tap()
 def solve():
  for _ in range(100):
   if 'クリア！' in page.locator('#message').inner_text():return
   hint()
  raise AssertionError('not cleared')
 hint();reload();page.locator('#continue-game').click();assert page.locator('#moves').inner_text()=='1';solve();assert page.locator('#record-panel').is_visible();assert '★★★' in page.locator('#record-stars').inner_text();page.locator('#record-select').click();assert page.locator('[data-stage="2"]').is_enabled();assert page.locator('[data-stage="3"]').is_disabled();page.locator('[data-stage="1"]').click();assert page.locator('#record-panel').is_visible();page.locator('#record-retry').click();assert page.locator('#moves').inner_text()=='0';solve();page.locator('#record-next').click();assert page.locator('#level').inner_text()=='02';results['fixed_save_clear_unlock_retry_next']='passed'
 for m in range(1,8):
  page.locator('#game-select').click();page.locator('#stage-modes button').nth(m).click();page.locator('[data-stage="1"]').click();solve();assert page.locator('#record-panel').is_visible();assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 results['all_8_campaign_modes_with_hint']='passed'
 page.locator('#game-home').click();page.locator('#show-stats').click();assert '8 / 400' in page.locator('#stats-summary').inner_text();assert '24' in page.locator('#stats-summary').inner_text();page.locator('#stats-home').click();page.locator('#endless-game').click();page.locator('#endless-mode').select_option('0');page.locator('#next').click();hint();assert page.locator('#moves').inner_text()=='1';old=page.evaluate("localStorage.getItem('circuit-shift-0.3-save-v1')");reload();page.locator('#endless-game').click();assert page.locator('#moves').inner_text()=='1';assert old==page.evaluate("localStorage.getItem('circuit-shift-0.3-save-v1')");results['statistics_endless_resume']='passed'
 # simulate 0.4 data without a 0.5 save
 page.evaluate("localStorage.removeItem('circuit-shift-0.5-progress-v1')");reload();page.locator('#continue-game').click();assert page.locator('#moves').inner_text()=='1';results['legacy_storage_resume']='passed'
 page.locator('#game-home').click();page.screenshot(path=str(root.parent/'circuit_v071_preview.png'));results['pwa_offline_reload']='not tested: HTTP navigation blocked by environment'
 assert not errors, errors;results['javascript_errors']=errors;b.close()
print(json.dumps(results,ensure_ascii=False,indent=2))
