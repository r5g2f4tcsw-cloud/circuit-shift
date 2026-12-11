from pathlib import Path
from playwright.sync_api import sync_playwright
import json,datetime
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
for f in ['engine.js','capacity.js','difficulty.js','stages.js','rewards.js','ads.js','ad-dev.js','app.js','ux.js']:
 html=html.replace(f'<script src="{f}"></script>','<script>'+ (root/f).read_text()+'</script>')
P='circuit-shift-0.5-progress-v1'; A='denki-musubi-ads-v1'; results={}; errors=[]
old={'version':1,'records':{'0:1':{'best':3,'stars':3},'5:1':{'best':3,'stars':3}},'last':{'type':'fixed','mode':0,'stage':2},'capacityRevision':2,'campaignRevision':2,'themeName':'ORIGINAL','themeEarned':['ORIGINAL','NEON'],'earned':['first','perfect'],'dailyRecords':{'2026-12-09:0':{'best':5,'stars':2}},'stats':{'moves':90,'days':['2026-12-09'],'seconds':500}}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);ctx=b.new_context(locale='ja-JP',viewport={'width':402,'height':874},is_mobile=True,has_touch=True,device_scale_factor=1,service_workers='block')
 def load(data,group=None):
  page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(4000)
  page.clock.install(time=datetime.datetime(2026,12,10,3,tzinfo=datetime.timezone.utc))
  # Restricted sandbox: inlined scripts, mock localStorage and URL group input.
  shim='<script>window.testStore='+json.dumps(data)+';window.testOnline=true;Object.defineProperty(navigator,"onLine",{get:()=>window.testOnline});Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.testStore[k]??null,setItem:(k,v)=>{window.testStore[k]=String(v)},removeItem:k=>{delete window.testStore[k]}}});</script>'
  if group:html2=html.replace("new URLSearchParams(location.search).get('ads')",json.dumps(group))
  else:html2=html
  page.set_content(html2.replace('</head>',shim+'</head>',1));page.wait_for_selector('#home-screen:not([hidden])');results['url_routing']='mock group parameter; real URL navigation blocked'
  return page
 def tap(sel):page.locator(sel).tap()
 def click(sel):page.locator(sel).evaluate('(e)=>e.click()')
 def read(k):return page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',k)
 def solve():
  for i in range(100):
   if page.locator('#popup-next').is_visible():return
   click('#hint');click('#board .hint')
  raise AssertionError('not cleared')
 page=load({P:json.dumps(old)})
 assert read(A)['group']=='A';assert not page.locator('#home-ad').is_visible();tap('#show-themes');assert not page.locator('#bonus-section').is_visible();assert page.locator('.reward-ad-button').count()==0;assert read(P)['records']==old['records'];assert read(P)['dailyRecords']==old['dailyRecords'];assert set(old['earned'])<=set(read(P)['earned']);assert set(old['themeEarned'])<=set(read(P)['themeEarned']);results['legacy_progress_and_group_A']=True;page.close()
 seed={'group':'A','playMs':0,'clears':9,'day':'2026-12-10','count':0,'last':0}
 page=load({P:json.dumps(old),A:json.dumps(seed)},'B');assert read(A)['group']=='B';assert page.locator('#home-ad').is_visible()
 for w,h in [(320,568),(375,667),(402,874),(440,956)]:
  page.set_viewport_size({'width':w,'height':h});page.clock.run_for(100);pos=page.locator('#home-ad').bounding_box();assert pos['y']+pos['height']<=h,(w,h,pos);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 page.set_viewport_size({'width':402,'height':874});page.clock.run_for(100);page.screenshot(path=str(root.parent/'denki_v078_banner_preview.png'));results['banner_layout_4_sizes']=True
 tap('#continue-game');solve();assert read(A)['clears']==10;assert read(P)['records']['0:2']['stars']>=1;tap('#popup-next');assert page.locator('#ad-dialog').is_visible();assert page.locator('#ad-close').is_disabled();assert read(A)['count']==1;assert page.locator('#level').inner_text()=='02';page.screenshot(path=str(root.parent/'denki_v078_interstitial_preview.png'));page.clock.fast_forward(5100);assert page.locator('#ad-close').is_enabled();tap('#ad-close');assert page.locator('#level').inner_text()=='03';assert not page.locator('#ad-dialog').is_visible();results['interstitial_save_before_display_and_resume']=True
 tap('#game-home');tap('#show-themes');assert page.locator('.theme-card').count()==10;assert page.locator('#bonus-section').is_visible();assert page.locator('[data-reward="GOLD"]').is_visible();page.screenshot(path=str(root.parent/'denki_v078_rewards_preview.png'),full_page=True)
 tap('[data-reward="GOLD"]');assert page.locator('#ad-dialog').is_visible();tap('#ad-cancel');assert read(A)['trial'] is None;assert read(P)['themeName']=='ORIGINAL';tap('[data-reward="GOLD"]');page.clock.fast_forward(30100);tap('#ad-close');assert read(P)['themeName']=='GOLD';assert 'GOLD' not in read(P)['themeEarned'];assert read(A)['trial']['theme']=='GOLD';page.clock.fast_forward(86400001);page.clock.run_for(1100);assert read(P)['themeName']=='ORIGINAL';assert page.locator('[data-reward="GOLD"]').is_visible();results['reward_cancel_trial_and_expiry']=True
 tap('[data-reward="BAMBOO_BONUS"]');page.screenshot(path=str(root.parent/'denki_v078_rewarded_preview.png'));page.clock.fast_forward(30100);tap('#ad-close');assert read(A)['bonus'];assert read(P)['themeName']=='BAMBOO_BONUS';assert page.locator('body').get_attribute('data-theme')=='BAMBOO_BONUS';page.screenshot(path=str(root.parent/'denki_v078_bamboo_preview.png'),full_page=True)
 page.evaluate("window.testOnline=false;window.dispatchEvent(new Event('offline'))");assert page.locator('.reward-ad-button').count()==0;tap('#themes-home');assert not page.locator('#home-ad').is_visible();saved=page.evaluate('window.testStore');page.close();page=load(saved,'A');assert read(A)['bonus'];assert read(P)['themeName']=='BAMBOO_BONUS';assert not page.locator('#home-ad').is_visible();results['bonus_persisted_and_offline_banner']=True
 page.close();page=load({P:json.dumps(old),A:json.dumps(seed)},'B');tap('#continue-game');solve();page.evaluate("window.testOnline=false;window.dispatchEvent(new Event('offline'))");tap('#popup-next');assert not page.locator('#ad-dialog').is_visible();assert page.locator('#level').inner_text()=='03';assert read(A)['count']==0;page.close()
 page=load({P:json.dumps(old),A:json.dumps(seed)},'B');tap('#continue-game');solve();page.evaluate("()=>{document.getElementById('ad-dialog').showModal=()=>{throw Error('test provider failure')}}");tap('#popup-next');assert page.locator('#level').inner_text()=='03';assert read(A)['count']==0;page.close()
 page=load({P:json.dumps(old),A:json.dumps(seed)},'B');tap('#continue-game');solve();tap('#popup-next');assert page.locator('#ad-dialog').is_visible();page.evaluate("window.testOnline=false;window.dispatchEvent(new Event('offline'))");assert page.locator('#level').inner_text()=='03';assert not page.locator('#ad-dialog').is_visible();assert read(P)['records']['0:2']['stars']>=1;results['offline_and_provider_failure_skip']=True
 page.evaluate("window.testOnline=true;window.dispatchEvent(new Event('online'))");tap('#game-home');tap('#show-themes');tap('[data-reward="BAMBOO_BONUS"]');page.evaluate("window.testOnline=false;window.dispatchEvent(new Event('offline'))");assert not read(A)['bonus'];assert not page.locator('#ad-dialog').is_visible();results['reward_interrupted_offline_no_grant']=True;tap('#themes-home')
 tap('#settings-toggle');page.locator('#language-setting').select_option('en');tap('#settings-close');assert page.locator('#home-screen h1').inner_text()=='Denki Musubi';assert not errors,errors;results['english_no_js_errors']=True;b.close()
print(json.dumps(results,ensure_ascii=False,indent=2))
