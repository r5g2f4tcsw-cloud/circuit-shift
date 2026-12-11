from pathlib import Path
from playwright.sync_api import sync_playwright
import zipfile,json,os
root=Path(__file__).resolve().parents[1]
old=zipfile.ZipFile(os.environ['BASELINE_ZIP']);prefix=old.namelist()[0].split('/')[0]+'/'
def inline(read,files):
 html=read('index.html')
 for f in files:html=html.replace(f'<script src="{f}"></script>','<script>'+read(f)+'</script>')
 return html
files=['engine.js','capacity.js','stages.js','rewards.js','app.js','ux.js'];oldhtml=inline(lambda f:old.read(prefix+f).decode(),files+['ads.js','ad-dev.js']);newhtml=inline(lambda f:(root/f).read_text(),files+['ads.js','ad-dev.js']);P='circuit-shift-0.5-progress-v1';S='circuit-shift-0.3-save-v1';errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);ctx=b.new_context(locale='ja-JP',viewport={'width':402,'height':874},is_mobile=True,has_touch=True,service_workers='block')
 def load(html,data):
  p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.set_default_timeout(4000);shim='<script>window.testStore='+json.dumps(data)+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.testStore[k]??null,setItem:(k,v)=>{window.testStore[k]=String(v)},removeItem:k=>{delete window.testStore[k]}}});</script>';p.set_content(html.replace('</head>',shim+'</head>',1));p.wait_for_selector('#home-screen:not([hidden])');return p
 page=load(oldhtml,{})
 def tap(s):page.locator(s).tap()
 def click(s):page.locator(s).evaluate('(e)=>e.click()')
 tap('#continue-game');
 while page.locator('#guided-step').is_visible():tap('#board .hint')
 tap('#popup-next');click('#hint');click('#board .hint');tap('#game-home');tap('#endless-game');click('#hint');click('#board .hint');tap('#game-home');tap('#show-daily');page.locator('#daily-puzzles button').first.evaluate('(e)=>e.click()');click('#hint');click('#board .hint');tap('#game-home');tap('#settings-toggle');page.locator('#motion-setting').uncheck();page.locator('#sound-setting').uncheck();tap('#settings-close');before=page.evaluate('window.testStore');before['denki-musubi-ads-v1']=json.dumps({'group':'B','playMs':15000,'clears':7,'last':0,'day':'2026-12-11','count':2,'bonus':True,'trial':{'theme':'GOLD','previous':'ORIGINAL','until':9999999999999}});page.close();page=load(newhtml,before);after=page.evaluate('window.testStore');a=json.loads(before[P]);z=json.loads(after[P]);assert a['records'] and a['fixedSlot']['history'] and a['dailySlot']['history'] and json.loads(before[S])['slots'][0]['history'];
 for k in ['records','fixedSlot','last','dailyRecords','dailySlot','themeName','earned','themeEarned','capacityRevision','stats']:assert a[k]==z[k],k
 assert before[S]==after[S];assert json.loads(before['denki-musubi-ads-v1'])==json.loads(after['denki-musubi-ads-v1']);assert before['circuit-shift-effects-v1']==after['circuit-shift-effects-v1'];assert not errors,errors;b.close()
print(json.dumps({'actual_076_to_077_mock_storage':True,'fixed_record_and_unfinished_slot':True,'daily_slot':True,'endless_slot':True,'theme_achievements_stats_effects':True,'errors':errors},indent=2))
