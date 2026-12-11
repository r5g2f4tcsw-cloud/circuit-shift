from pathlib import Path
from playwright.sync_api import sync_playwright
import json, base64
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
for f in ['engine.js','capacity.js','stages.js','rewards.js','ads.js','ad-dev.js','app.js','ux.js']:
 html=html.replace(f'<script src="{f}"></script>','<script>'+ (root/f).read_text()+'</script>')
html=html.replace('src="icon-192.png?v=073"','src="data:image/png;base64,'+base64.b64encode((root/'icon-192.png').read_bytes()).decode()+'"')
P='circuit-shift-0.5-progress-v1';S='circuit-shift-0.3-save-v1';errors=[];res={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);ctx=b.new_context(locale='ja-JP',viewport={'width':402,'height':874},is_mobile=True,has_touch=True,device_scale_factor=1,service_workers='block');page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(3000)
 old={'version':1,'records':{**{f'5:{i}':{'best':3,'stars':3} for i in range(1,21)},'0:1':{'best':3,'stars':3}},'last':{'type':'fixed','mode':5,'stage':21},'stats':{'moves':100,'days':[],'seconds':0},'dailyRecords':{'2026-12-09:0':{'best':5,'stars':2}},'themeName':'NEON','earned':['first','perfect','stars60']}
 data={P:json.dumps(old)}
 def load(data):
  shim='<script>window.testStore='+json.dumps(data)+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.testStore[k]??null,setItem:(k,v)=>{window.testStore[k]=String(v)},removeItem:k=>{delete window.testStore[k]}}});</script>'
  page.set_content(html.replace('</head>',shim+'</head>',1));page.wait_for_selector('#home-screen:not([hidden])')
 load(data);v=page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',P);assert set(v['records'])=={'0:1'};assert v['themeName']=='NEON' and 'MINIMAL' in v['themeEarned'] and 'stars60' in v['earned'];assert v['dailyRecords']==old['dailyRecords'];assert v['last']['stage']==1;assert v['capacityRevision']==2;res['migration']='passed'
 page.locator('#settings-toggle').click();assert page.locator('#backup-export').count()==0;assert '0.7.7' in page.locator('.version').inner_text();page.locator('#motion-setting').uncheck();page.locator('#sound-setting').uncheck();page.locator('#settings-close').click()
 def click(sel):page.locator(sel).evaluate('(el)=>el.click()')
 def solve_guided():
  count=0; kinds=set();cdp=ctx.new_cdp_session(page)
  while page.locator('#guided-step').is_visible():
   assert count<100;tile=page.locator('#board .hint');assert tile.count()==1
   msg=page.locator('#message').inner_text();step=page.locator('#guided-step').inner_text()
   if 'スワイプ' in msg:
    a=tile.bounding_box();z=page.locator('#board .empty').bounding_box();x=a['x']+a['width']/2;y=a['y']+a['height']/2;dx=z['x']+z['width']/2-x;dy=z['y']+z['height']/2-y
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx*.75,'y':y+dy*.75}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});kinds.add('swipe')
   elif page.locator('#board').evaluate("e=>e.classList.contains('swipe-board')"):
    tile.tap();kinds.add('tap')
   else:tile.evaluate('(e)=>e.click()');kinds.add('tap')
   count+=1
  cdp.detach();assert 'クリア！' in page.locator('#message').text_content(), (m,count,page.locator('#level').text_content(),page.locator('#message').text_content(),errors);assert page.locator('#popup-next').is_visible();return count,sorted(kinds)
 results=[]
 for m in range(8):
  click('#choose-stage');page.locator('#stage-modes button').nth(m).evaluate('(e)=>e.click()');click('[data-stage="1"]');assert page.locator('#guided-step').is_visible();assert page.locator('#board .hint').count()==1
  # an incorrect enabled tile is ignored during tutorial.
  wrong=page.locator('#board button.tile:not(.hint):not([disabled])').first
  if wrong.count() and m not in (4,7):
   before=page.locator('#moves').inner_text();wrong.evaluate('(e)=>e.click()');assert page.locator('#moves').inner_text()==before
  if m in (5,7):
   sizes=[]
   for w,h in [(375,667),(390,844),(393,852),(402,874),(430,932),(440,956),(320,750)]:
    page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(70);pos=page.evaluate("()=>({bottom:document.querySelector('#tutorial-toggle').getBoundingClientRect().bottom,board:document.querySelector('#board').getBoundingClientRect().width,width:document.documentElement.scrollWidth})");assert pos['bottom']<=h and pos['width']<=w,(m,w,h,pos);sizes.append([w,h,round(pos['board'])])
   res['layout_'+str(m)]=sizes;page.set_viewport_size({'width':402,'height':874});page.wait_for_timeout(100)
   if m==5:page.screenshot(path=str(root.parent/'denki_v077_tutorial_preview.png'))
  count,kinds=solve_guided();assert int(page.locator('#moves').inner_text())==count
  if m==0:page.screenshot(path=str(root.parent/'denki_v077_clear_preview.png'))
  page.locator('#popup-next').tap();assert page.locator('#level').inner_text()=='02' and not page.locator('#guided-step').is_visible();results.append({'mode':m,'moves':count,'inputs':kinds,'nextStage':True});click('#game-home')
 res['tutorials']=results
 # Reopening after migration preserves new CAPACITY completion.
 saved=page.evaluate('window.testStore');page.close();page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));load(saved);v=page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',P);assert '5:1' in v['records'];assert v['themeName']=='NEON';res['migration_idempotent']=True
 click('#choose-stage');page.locator('#stage-modes button').nth(5).evaluate('(e)=>e.click()');click('[data-stage="1"]');assert page.locator('#guided-step').is_visible();click('#game-settings');page.locator('#language-setting').select_option('en');click('#settings-close');assert 'Guide' in page.locator('#guided-step').inner_text();assert 'Undo' in page.locator('#undo').inner_text();res['english_guide']=True
 # Late-stage three-source UI and next buttons for daily/endless.
 click('#game-settings');page.locator('#language-setting').select_option('ja');click('#settings-close');click('#game-home');saved=page.evaluate('window.testStore');prog=json.loads(saved[P]);prog['records'].update({f'5:{i}':{'best':20,'stars':1} for i in range(1,50)});saved[P]=json.dumps(prog);page.close();page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));load(saved)
 click('#choose-stage');page.locator('#stage-modes button').nth(5).evaluate('(e)=>e.click()');click('#next-page');click('[data-stage="50"]');assert page.locator('#capacity div').count()==3 and page.locator('#legend-c').get_attribute('hidden') is None;page.wait_for_timeout(100);page.screenshot(path=str(root.parent/'denki_v077_capacity_preview.png'))
 for w,h in [(375,667),(402,874),(320,750)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(80);assert page.locator('#tutorial-toggle').bounding_box()['y']+page.locator('#tutorial-toggle').bounding_box()['height']<=h
 page.set_viewport_size({'width':402,'height':874});page.wait_for_timeout(100)
 def solve_normal():
  for i in range(100):
   if page.locator('#popup-next').is_visible():return
   click('#hint');tile=page.locator('#board .hint');assert tile.count()==1;tile.evaluate('(e)=>e.click()')
  raise AssertionError('not cleared')
 solve_normal();page.locator('#popup-next').tap();assert page.locator('#select-screen').is_visible();res['capacity_50_and_finish']=True
 click('#select-home');click('#endless-game');page.locator('#endless-mode').select_option('0');solve_normal();lv=int(page.locator('#level').inner_text());page.locator('#popup-next').tap();assert int(page.locator('#level').inner_text())==lv+1;res['endless_popup']=True
 click('#game-home');click('#show-daily');page.locator('#daily-puzzles button').first.evaluate('(e)=>e.click()') if page.locator('#daily-puzzles button').count() else page.locator('#daily-list button').first.evaluate('(e)=>e.click()');solve_normal();page.locator('#popup-next').tap();assert page.locator('#level').inner_text()=='02';res['daily_popup']=True
 res['errors']=errors;assert not errors,errors;b.close()
print(json.dumps(res,ensure_ascii=False,indent=2))
