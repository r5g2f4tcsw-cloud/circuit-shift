from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64
root=Path(__file__).resolve().parents[1]; html=(root/'index.html').read_text()
for f in ['engine.js','capacity.js','stages.js','rewards.js','beta.js','app.js','ux.js']:html=html.replace(f'<script src="{f}"></script>','<script>'+ (root/f).read_text()+'</script>')
html=html.replace('src="icon-192.png?v=073"','src="data:image/png;base64,'+base64.b64encode((root/'icon-192.png').read_bytes()).decode()+'"')
P='circuit-shift-0.5-progress-v1'; results={};errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);ctx=b.new_context(locale='ja-JP',viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1);page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
 def load(data=None):
  storage=json.dumps(data or {},ensure_ascii=True).replace('</','<\\/')
  shim='<script>window.testStore='+storage+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.testStore[k]??null,setItem:(k,v)=>{window.testStore[k]=String(v)}}});</script>'
  page.set_content(html.replace('</head>',shim+'</head>',1));page.wait_for_selector('#home-screen:not([hidden])')
 def reload():
  global page
  data=page.evaluate('window.testStore');page.close();page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));load(data)
 def progress():return page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',P)
 def hint():
  page.locator('#hint').click();tile=page.locator('#board .hint');assert tile.count()==1
  if 'スワイプ' in page.locator('#message').inner_text():
   tile.scroll_into_view_if_needed();a=tile.bounding_box();z=page.locator('#board .empty').bounding_box();x=a['x']+a['width']/2;y=a['y']+a['height']/2;dx=z['x']+z['width']/2-x;dy=z['y']+z['height']/2-y
   c=ctx.new_cdp_session(page);c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]});c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx*.65,'y':y+dy*.65}]});c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});c.detach()
  else:tile.tap()
 def solve():
  for _ in range(110):
   if 'クリア！' in page.locator('#message').inner_text():return
   hint()
  raise AssertionError('not cleared')
 # seed 0.5 user progress and preferences, verify retained when opening daily
 old={f'0:{n}':{'stars':3,'best':n+2} for n in range(1,11)};load({P:json.dumps({'version':1,'records':old,'last':{'type':'fixed','mode':0,'stage':11},'stats':{'moves':123,'days':['2026-12-09'],'seconds':60}}),'circuit-shift-effects-v1':json.dumps({'sound':False,'motion':False,'vibration':False})});assert progress()['records']==old
 page.locator('#show-themes').click();assert page.locator('[data-theme="NEON"]').is_enabled();assert page.locator('[data-theme="GOLD"]').is_disabled();page.locator('[data-theme="NEON"]').click();assert progress()['themeName']=='NEON';reload();assert page.locator('body').evaluate("el=>el.classList.contains('themed')");page.locator('#show-themes').click();page.locator('[data-theme="ORIGINAL"]').click();page.locator('#themes-home').click();results['v05_records_and_theme_reload']='passed'
 page.locator('#show-achievements').click();assert page.locator('[data-achievement]').count()==30;assert page.locator('[data-achievement="first"]').evaluate("el=>el.classList.contains('done')");page.locator('#achievements-home').click();page.locator('#show-daily').click();assert page.locator('[data-daily]').count()==3;day=page.locator('#daily-date').inner_text().split()[0];page.locator('[data-daily="0"]').click();hint();reload();page.locator('#continue-game').click();assert page.locator('#moves').inner_text()=='1';solve();assert progress()['dailyRecords'][day+':0']['stars']>=1;assert progress()['records']==old
 for i in [1,2]:page.locator('#record-next').click();solve();assert day+':'+str(i) in progress()['dailyRecords']
 page.locator('#record-next').click();assert page.locator('#daily-screen').is_visible();assert '✓' in page.locator('[data-date="'+day+'"]').inner_text();assert '1日' in page.locator('#daily-summary').inner_text();assert 'daily1' in progress()['earned'];results['daily_resume_all_three_calendar_rewards']='passed'
 page.locator('#daily-home').click();page.screenshot(path=str(root.parent/'circuit_v071_preview.png'),full_page=True,animations='disabled');page.locator('#show-daily').click();page.screenshot(path=str(root.parent/'circuit_v071_daily_preview.png'),full_page=True,animations='disabled');page.locator('#daily-home').click();page.locator('#choose-stage').click();page.locator('#stage-modes button').nth(7).click();page.locator('[data-stage="1"]').click()
 layout=[]
 for w,h in [(390,844),(320,750),(375,667)]:
  page.set_viewport_size({'width':w,'height':h});page.evaluate('window.scrollTo(0,0)');pos=page.evaluate("()=>Object.fromEntries(['undo','hint','reset','record-next','board'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return [id,{top:r.top,bottom:r.bottom}]}))");assert pos['undo']['bottom']<pos['board']['top'];assert pos['record-next']['bottom']<pos['board']['top'];assert pos['record-next']['bottom']<=h;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');layout.append({'width':w,'height':h,'buttonsInViewport':True,'boardInViewport':pos['board']['bottom']<=h,'boardBottom':round(pos['board']['bottom'])})
 page.set_viewport_size({'width':390,'height':844});page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(root.parent/'circuit_v071_game_preview.png'),animations='disabled');results['layout']=layout;assert not errors,errors;results['javascript_errors']=errors;b.close()
print(json.dumps(results,ensure_ascii=False,indent=2))
