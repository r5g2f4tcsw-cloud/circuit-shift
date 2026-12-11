from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
for f in ['engine.js','capacity.js','difficulty.js','stages.js','rewards.js','ads.js','ad-dev.js','app.js','ux.js']:
 html=html.replace(f'<script src="{f}"></script>','<script>'+ (root/f).read_text()+'</script>')
P='circuit-shift-0.5-progress-v1'; errors=[]; result={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);ctx=b.new_context(locale='ja-JP',viewport={'width':402,'height':874},is_mobile=True,has_touch=True,device_scale_factor=1,service_workers='block');page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(3000)
 shim='<script>window.testStore={};Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.testStore[k]??null,setItem:(k,v)=>{window.testStore[k]=String(v)},removeItem:k=>{delete window.testStore[k]}}});</script>'
 page.set_content(html.replace('</head>',shim+'</head>',1));page.wait_for_selector('#home-screen:not([hidden])')
 def tap(s):page.locator(s).tap()
 assert page.locator('#continue-title').inner_text()=='はじめる';assert not page.locator('#continue-label').is_visible();assert page.locator('#home-screen h1').inner_text()=='でんきむすび';assert page.locator('#home-screen button:visible').count()==6
 for w,h in [(320,568),(375,667),(402,874),(440,956)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(80);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');assert page.locator('#show-stats').bounding_box()['y']+page.locator('#show-stats').bounding_box()['height']<=h
 result['fresh_home_and_4_sizes']=True
 page.set_viewport_size({'width':402,'height':874});page.wait_for_timeout(80);page.screenshot(path=str(root.parent/'denki_v078_fresh_home_preview.png'))
 tap('#continue-game');assert page.locator('#guided-step').is_visible();assert not page.locator('#record-next').is_visible();assert not page.locator('.legend').is_visible();assert not page.locator('#difficulty').is_visible()
 tap('#tutorial-toggle');assert page.locator('.legend').is_visible();assert page.locator('#difficulty').is_visible();assert page.locator('#goal').is_visible();page.screenshot(path=str(root.parent/'denki_v078_help_preview.png'));tap('#tutorial-close')
 tap('#game-menu-toggle');assert page.locator('#game-menu').is_visible();assert page.locator('#game-select').is_visible();assert not page.locator('#next').is_visible();tap('#game-settings');assert not page.locator('#game-menu').is_visible();assert page.locator('#settings-panel').is_visible();assert page.locator('#pwa-note').is_visible();tap('#settings-close')
 result['help_and_menu']=True
 while page.locator('#guided-step').is_visible():tap('#board .hint')
 assert page.locator('#record-panel').is_visible();assert page.locator('#record-summary > div').count()==1;page.screenshot(path=str(root.parent/'denki_v078_clear_washi_preview.png'));tap('#popup-next');assert page.locator('#level').inner_text()=='02';assert not page.locator('#record-panel').is_visible();assert not page.locator('#guided-step').is_visible();page.screenshot(path=str(root.parent/'denki_v078_normal_preview.png'));tap('#game-home');assert page.locator('#continue-title').inner_text()=='つづきから'
 tap('#show-stats');assert page.locator('#stats-content').is_visible();assert not page.locator('#achievements-content').is_visible();tap('#achievements-tab');assert page.locator('#achievements-content').is_visible();assert page.locator('#achievement-list .achievement').count()==30;assert page.locator('[data-achievement="first"]').evaluate("el=>el.classList.contains('done')");page.screenshot(path=str(root.parent/'denki_v078_records_preview.png'));tap('#stats-tab');assert page.locator('#stats-content').is_visible();tap('#stats-home')
 result['clear_next_records_tabs']=True
 tap('#endless-game');tap('#game-menu-toggle');assert page.locator('#next').is_visible();lv=int(page.locator('#level').inner_text());tap('#next');assert not page.locator('#game-menu').is_visible();assert int(page.locator('#level').inner_text())==lv+1;tap('#game-home');tap('#show-daily');assert page.locator('#daily-puzzles button').count()==3;tap('#daily-home')
 result['endless_new_and_daily']=True
 tap('#settings-toggle');page.locator('#language-setting').select_option('en');tap('#settings-close');assert page.locator('#home-screen h1').inner_text()=='Denki Musubi';assert page.locator('#show-stats span').inner_text()=='Records';tap('#show-stats');assert page.locator('#achievements-tab').inner_text()=='Achievements';tap('#stats-home');assert not errors,errors;result['english_and_no_js_errors']=True
 b.close()
print(json.dumps(result,ensure_ascii=False,indent=2))
