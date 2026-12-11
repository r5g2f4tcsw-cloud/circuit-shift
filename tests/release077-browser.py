from pathlib import Path
from playwright.sync_api import sync_playwright
import json,zipfile,os,statistics
root=Path(__file__).resolve().parents[1];P='circuit-shift-0.5-progress-v1';S='circuit-shift-0.3-save-v1';errors=[]
files=['engine.js','capacity.js','stages.js','rewards.js','ads.js','ad-dev.js','app.js','ux.js']
def inline(read):
 h=read('index.html')
 for f in files:h=h.replace(f'<script src="{f}"></script>','<script>'+read(f)+'</script>')
 return h
html=inline(lambda f:(root/f).read_text());z=zipfile.ZipFile(os.environ['BASELINE_ZIP']);prefix=z.namelist()[0].split('/')[0]+'/';old=inline(lambda f:z.read(prefix+f).decode())
prog={'version':1,'records':{f'{m}:{n}':{'best':50,'stars':1} for m in range(8) for n in range(1,50)},'last':{'type':'fixed','mode':0,'stage':50},'capacityRevision':2,'themeName':'ORIGINAL'}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);ctx=b.new_context(locale='ja-JP',viewport={'width':402,'height':874},is_mobile=True,has_touch=True,service_workers='block');page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(4000)
 def load(h,data):
  global page;page.close();page=ctx.new_page();page.on("pageerror",lambda e:errors.append(str(e)));page.set_default_timeout(4000)
  shim='<script>window.testStore='+json.dumps(data)+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.testStore[k]??null,setItem:(k,v)=>{window.testStore[k]=String(v)},removeItem:k=>{delete window.testStore[k]}}});</script>'
  page.set_content(h.replace('</head>',shim+'</head>',1));page.wait_for_selector('#home-screen:not([hidden])')
 def click(s):page.locator(s).evaluate('e=>e.click()')
 def stage(m):
  click('#choose-stage');page.locator('#stage-modes button').nth(m).evaluate('e=>e.click()');click('#next-page');click('[data-stage="50"]');assert page.locator('#level').inner_text()=='50'
 sizes=[(320,568),(320,667),(360,640),(375,667),(402,874),(430,932),(768,1024)];cases=[];data={P:json.dumps(prog)};load(html,data);assert page.evaluate('typeof DenkiAdDev')=='undefined';assert not page.locator('#save-warning').is_visible()
 for lang in ['ja','en']:
  click('#settings-toggle');page.locator('#language-setting').select_option(lang);click('#settings-close')
  for m in range(8):
   stage(m)
   for w,h in sizes:
    page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(50);r=page.evaluate("()=>({bottom:document.querySelector('#tutorial-toggle').getBoundingClientRect().bottom,board:document.querySelector('#board').getBoundingClientRect().width,doc:document.documentElement.scrollWidth})");cases.append({'lang':lang,'mode':m,'width':w,'height':h,'board':round(r['board']),'fits':r['bottom']<=h+1 and r['doc']<=w})
   if m==5 and lang=='ja':page.set_viewport_size({'width':402,'height':874});page.wait_for_timeout(100);page.screenshot(path=str(root.parent/'denki_v077_capacity_preview.png'))
   click('#game-home')
 bad=json.dumps({**prog,'stats':{'days':'bad'}});load(html,{P:bad});assert page.locator('#save-warning').is_visible();assert page.evaluate('(k)=>window.testStore[k]',P)==bad
 badSlot=json.dumps({'mode':0,'slots':[{'p':None}]+[None]*7});load(html,{P:json.dumps(prog),S:badSlot});assert page.locator('#save-warning').is_visible();assert page.evaluate('(k)=>window.testStore[k]',S)==badSlot
 load(html,data);assert not page.locator('#save-warning').is_visible();assert len(json.loads(page.evaluate('(k)=>window.testStore[k]',P))['records'])==392
 timing={}
 for label,h in [('076',old),('077',html)]:
  page.set_viewport_size({'width':402,'height':874});load(h,data);stage(5);page.wait_for_timeout(100)
  times=page.evaluate("()=>{const e=document.querySelector('#reset');for(let i=0;i<10;i++)e.click();let r=[];for(let j=0;j<5;j++){let t=performance.now();for(let i=0;i<30;i++)e.click();r.push(performance.now()-t)}return r}");timing[label]={'samples_ms':times,'median_ms':round(statistics.median(times),2)}
 assert not errors,errors;b.close()
print(json.dumps({'normal_dev_module_not_loaded':True,'layout_total':len(cases),'layout_passed':sum(x['fits'] for x in cases),'layout_failures':[x for x in cases if not x['fits']],'all_cases':cases,'semantic_corruption_preserved':True,'slot_corruption_preserved':True,'reload_valid_data':True,'render_benchmark':timing,'errors':errors},ensure_ascii=False,indent=2))
