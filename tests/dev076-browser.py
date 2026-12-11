from pathlib import Path
from playwright.sync_api import sync_playwright
import json, datetime
root=Path(__file__).resolve().parents[1];html=(root/'index.html').read_text()
for f in ['engine.js','capacity.js','stages.js','rewards.js','ads.js','ad-dev.js','app.js','ux.js']:
 html=html.replace(f'<script src="{f}"></script>','<script>'+ (root/f).read_text()+'</script>')
html=html.replace(html[html.index('<script id="dev-loader">'):html.index('</script>',html.index('<script id="dev-loader">'))+9], "<script>if(new URLSearchParams(location.search).get('dev')==='ads'){"+(root/'ad-dev.js').read_text()+'}</script>')
P='circuit-shift-0.5-progress-v1';A='denki-musubi-ads-v1';S='circuit-shift-0.3-save-v1';results={};errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);ctx=b.new_context(locale='ja-JP',viewport={'width':402,'height':874},is_mobile=True,has_touch=True,device_scale_factor=1,service_workers='block')
 def load(data,dev=False,group='B'):
  p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.set_default_timeout(5000);p.clock.install(time=datetime.datetime(2026,12,10,3,tzinfo=datetime.timezone.utc));shim='<script>window.testStore='+json.dumps(data)+';window.failKeys=[];Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.testStore[k]??null,setItem:(k,v)=>{if(window.failKeys.includes(k))throw Error("quota");window.testStore[k]=String(v)},removeItem:k=>{delete window.testStore[k]}}});</script>'
  s=html.replace("new URLSearchParams(location.search).get('ads')",json.dumps(group)).replace("new URLSearchParams(location.search).get('dev')==='ads'",str(dev).lower());p.set_content(s.replace('</head>',shim+'</head>',1));p.wait_for_selector('#home-screen:not([hidden])');return p
 def read(k):return page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',k)
 def tap(s):page.locator(s).tap()
 def click(s):page.locator(s).evaluate('e=>e.click()')
 def solve():
  for i in range(100):
   if page.locator('#popup-next').is_visible():return
   click('#hint');click('#board .hint')
  raise AssertionError('not cleared')
 page=load({},False);tap('#settings-toggle');assert not page.locator('#ad-dev').is_visible();page.close();results['normal_hidden']=True
 page=load({},True);tap('#settings-toggle');assert page.locator('#ad-dev').is_visible();before=page.evaluate('JSON.stringify(window.testStore)');page.locator('#ad-dev').screenshot(path=str(root.parent/'denki_v077_dev_preview.png'));buttons=page.locator('#ad-dev button');buttons.nth(0).click();assert page.locator('#ad-dialog').is_visible();page.clock.fast_forward(5100);tap('#ad-close');assert 'completed' in page.locator('#ad-dev-result').inner_text();buttons.nth(1).click();tap('#ad-cancel');assert 'なし' in page.locator('#ad-dev-result').inner_text();buttons.nth(1).click();page.clock.fast_forward(30100);tap('#ad-close');assert '付与' in page.locator('#ad-dev-result').inner_text()
 for i in [2,4,5]:buttons.nth(i).click();assert '合格' in page.locator('#ad-dev-result').inner_text()
 buttons.nth(3).click();page.clock.run_for(700);assert '合格' in page.locator('#ad-dev-result').inner_text();assert before==page.evaluate('JSON.stringify(window.testStore)');results['dev_scenarios_and_isolation']=True;page.locator('#language-setting').select_option('en');assert 'Developer' in page.locator('#ad-dev h3').inner_text();page.close()
 seed={'group':'B','playMs':0,'clears':9,'day':'2026-12-10','count':0,'last':0,'bonus':False};old={'version':1,'records':{'0:1':{'best':3,'stars':3}},'last':{'type':'fixed','mode':0,'stage':2},'capacityRevision':2,'themeName':'ORIGINAL'};data={P:json.dumps(old),A:json.dumps(seed)}
 page=load(data);tap('#continue-game');solve();tap('#popup-next');assert page.locator('#ad-dialog').is_visible();saved=page.evaluate('window.testStore');assert read(P)['records']['0:2'];page.close();page=load(saved);assert read(P)['records']['0:2'];assert read(A)['count']==1;tap('#continue-game');assert page.locator('#popup-next').is_visible();tap('#popup-next');assert page.locator('#level').inner_text()=='03';assert not page.locator('#ad-dialog').is_visible();page.close();results['restart_during_interstitial']=True
 page=load(data);tap('#show-themes');tap('[data-reward="BAMBOO_BONUS"]');saved=page.evaluate('window.testStore');page.close();page=load(saved);assert not read(A)['bonus'];page.close();results['restart_during_reward_no_grant']=True
 page=load(data);tap('#continue-game');solve();page.evaluate('(k)=>window.failKeys.push(k)',P);tap('#popup-next');assert not page.locator('#ad-dialog').is_visible();assert read(A)['count']==0;page.close();results['failed_progress_write_skips_ad']=True
 page=load({P:'{broken',S:'{broken',A:'{broken'});assert page.evaluate('(ks)=>ks.every(k=>window.testStore[k]==="{broken")',[P,S,A]);assert not page.locator('#home-ad').is_visible();page.close();results['malformed_saved_json_protected']=True
 assert not errors,errors;b.close()
print(json.dumps(results,ensure_ascii=False,indent=2))
