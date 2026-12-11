from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
for f in ['engine.js','capacity.js','stages.js','rewards.js','ads.js','ad-dev.js','app.js','ux.js']:
 html=html.replace(f'<script src="{f}"></script>','<script>'+ (root/f).read_text()+'</script>')
html=html.replace('src="icon-192.png?v=073"','src="data:image/png;base64,'+base64.b64encode((root/'icon-192.png').read_bytes()).decode()+'"')
P='circuit-shift-0.5-progress-v1'; B='denki-musubi-beta-v1'; ids=['ORIGINAL','CYBER','SAKURA','MATCHA','SUMI','MOMIJI','MINIMAL','FUJI','NEON','GOLD']; names=['和紙','藍染','桜','抹茶','墨','紅葉','雪','藤','夜桜','金箔']; modes=['つなぐ','2色つなぎ','きりかえ','ミックス','スライド','電力バランス','矢印つなぎ','マスター']; oldids=['ORIGINAL','NEON','MINIMAL','CYBER','SAKURA','GOLD']; errors=[];result={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);ctx=b.new_context(locale='ja-JP',viewport={'width':402,'height':874},is_mobile=True,has_touch=True,device_scale_factor=1,service_workers='block');page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(3000)
 def load(data):
  shim='<script>window.testStore='+json.dumps(data)+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.testStore[k]??null,setItem:(k,v)=>{window.testStore[k]=String(v)},removeItem:k=>{delete window.testStore[k]}}});</script>'
  page.set_content(html.replace('</head>',shim+'</head>',1));page.wait_for_selector('#home-screen:not([hidden])')
 def click(s):page.locator(s).evaluate('(e)=>e.click()')
 def prog():return page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',P)
 old={'version':1,'records':{'5:1':{'stars':3,'best':3},'0:1':{'stars':3,'best':3}},'last':{'type':'fixed','mode':5,'stage':1},'themeName':'NEON','themeEarned':oldids,'earned':['first','perfect','stars300'],'capacityRevision':2,'dailyRecords':{'2026-12-09:0':{'stars':3,'best':4}}}
 load({P:json.dumps(old),B:'{"version":1}'})
 assert prog()['records']==old['records'] and prog()['dailyRecords']==old['dailyRecords'] and set(oldids)<=set(prog()['themeEarned']) and set(old['earned'])<=set(prog()['earned']);assert page.locator('body').get_attribute('data-theme')=='NEON';assert page.evaluate('k=>localStorage.getItem(k)',B) is None
 click('#settings-toggle');assert page.locator('#beta-open,#beta-dialog').count()==0;click('#settings-close');click('#show-themes');assert page.locator('.theme-card strong').all_text_contents()==names;assert page.locator('.theme-card button:not([disabled])').count()==5
 result['legacy_records_theme_and_beta_removal']=True
 # Unlock all via seeded existing star records; no modifications to engine.
 page.close();page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));old['records']={f'{m}:{i}':{'stars':3,'best':30} for m in range(8) for i in range(1,51)};old['themeName']='ORIGINAL';load({P:json.dumps(old)})
 page.screenshot(path=str(root.parent/'denki_v077_home_preview.png'))
 click('#choose-stage');assert page.locator('#stage-modes button span:not(.mode-icon)').all_text_contents()==modes;page.screenshot(path=str(root.parent/'denki_v077_modes_preview.png'));click('#select-home')
 click('#show-themes');page.screenshot(path=str(root.parent/'denki_v077_themes_preview.png'),full_page=True)
 layouts=[]
 for id,name in zip(ids,names):
  if page.locator(f'[data-theme="{id}"]').count()>1: pass
  button=page.locator(f'button[data-theme="{id}"]');
  if not button.is_disabled():button.click()
  assert prog()['themeName']==id and page.locator('body').get_attribute('data-theme')==id
  click('#themes-home');click('#choose-stage');page.locator('#stage-modes button').nth(5).evaluate('(e)=>e.click()');click('#next-page');click('[data-stage="50"]');assert page.locator('#capacity div').count()==3
  for w,h in [(375,667),(402,874)]:
   page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(70);pos=page.evaluate('()=>({bottom:document.querySelector("#tutorial-toggle").getBoundingClientRect().bottom,width:document.documentElement.scrollWidth})');assert pos['bottom']<=h and pos['width']<=w,(id,pos);layouts.append([id,w,h])
  if id in ['ORIGINAL','NEON','GOLD']:page.screenshot(path=str(root.parent/f'denki_v077_{id.lower()}_preview.png'))
  click('#game-home');click('#show-themes')
 result['themes']=len(ids);result['layout_cases']=layouts
 click('#themes-home');click('#settings-toggle');page.locator('#language-setting').select_option('en');click('#settings-close');click('#choose-stage');assert page.locator('#stage-modes button span:not(.mode-icon)').all_text_contents()==['CLASSIC','DUAL','SWITCH','FUSION','SHIFT','CAPACITY','DIODE','MASTER'];click('#select-home');click('#show-themes');assert page.locator('.theme-card strong').all_text_contents()==['Washi','Aizome','Sakura','Matcha','Sumi','Momiji','Yuki','Fuji','Yozakura','Kinpaku'];result['english_names']=True;assert not errors,errors
 b.close()
print(json.dumps(result,ensure_ascii=False,indent=2))
