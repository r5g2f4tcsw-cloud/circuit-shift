from pathlib import Path
from playwright.sync_api import sync_playwright
import json,zipfile,os
root=Path(__file__).resolve().parents[1];P='circuit-shift-0.5-progress-v1';S='circuit-shift-0.3-save-v1';A='denki-musubi-ads-v1';errors=[]
files=['engine.js','capacity.js','difficulty.js','stages.js','rewards.js','ads.js','ad-dev.js','app.js','ux.js']
def inline(read,old=False):
 h=read('index.html')
 for f in files:
  if f=='difficulty.js' and old:continue
  h=h.replace(f'<script src="{f}"></script>','<script>'+read(f)+'</script>')
 return h
html=inline(lambda f:(root/f).read_text());z=zipfile.ZipFile(os.environ['BASELINE_ZIP']);prefix=z.namelist()[0].split('/')[0]+'/';old=inline(lambda f:z.read(prefix+f).decode(),True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);ctx=b.new_context(locale='ja-JP',viewport={'width':402,'height':874},is_mobile=True,has_touch=True,service_workers='block');page=None
 def load(h,data):
  global page
  if page:page.close()
  page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(5000)
  shim='<script>window.testStore='+json.dumps(data)+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.testStore[k]??null,setItem:(k,v)=>{window.testStore[k]=String(v)},removeItem:k=>{delete window.testStore[k]}}});</script>'
  page.set_content(h.replace('</head>',shim+'</head>',1));page.wait_for_selector('#home-screen:not([hidden])')
 def click(s):page.locator(s).evaluate('e=>e.click()')
 def store():return page.evaluate('window.testStore')
 def stage(m,n):
  click('#choose-stage');page.locator('#stage-modes button').nth(m).evaluate('e=>e.click()');
  if n>25:click('#next-page')
  click(f'[data-stage="{n}"]');assert page.locator('#level').inner_text()==f'{n:02}'
 # Create actual legacy saved game through UI and verify it is reset only once.
 load(old,{})
 click('#continue-game')
 for _ in range(100):
  if not page.locator('#guided-step').is_visible():break
  click('#board .hint')
 assert page.locator('#record-panel').is_visible();click('#popup-next');click('#hint');click('#board .hint');click('#game-home')
 click('#endless-game');click('#hint');click('#board .hint');click('#game-home');click('#show-daily');page.locator('#daily-puzzles button').first.evaluate('e=>e.click()');click('#hint');click('#board .hint');click('#game-home')
 before=store();orig=json.loads(before[P]);assert orig['records'] and orig['fixedSlot']['history'] and orig['dailySlot']['history'];orig['themeEarned']=['ORIGINAL','GOLD'];orig['themeName']='GOLD';orig['earned']=list(set(orig['earned']+['first']));orig['dailyRecords']={'2026-12-09:0':{'best':8,'stars':3}};orig['last']={'type':'fixed','mode':0,'stage':2};before[P]=json.dumps(orig);before[A]=json.dumps({'group':'B','playMs':15000,'clears':7,'last':0,'day':'2026-12-11','count':2,'bonus':True,'trial':None})
 load(html,before);after=store();a=json.loads(after[P]);assert a['records']=={} and a['fixedSlot'] is None and a['campaignRevision']==2 and a['last']=={'type':'fixed','mode':0,'stage':1};assert before[S]==after[S];assert json.loads(before[A])==json.loads(after[A]);
 for k in ['dailyRecords','dailySlot','themeName','earned','themeEarned','stats']:assert orig[k]==a[k],(k,orig[k],a[k])
 click('#continue-game');
 for _ in range(100):
  if not page.locator('#guided-step').is_visible():break
  click('#board .hint')
 assert page.locator('#record-panel').is_visible();click('#game-home');after2=store();assert len(json.loads(after2[P])['records'])==1;load(html,after2);assert len(json.loads(store()[P])['records'])==1
 # Check all stage 50 layouts; fabricated unlocked fixture only for layout tests.
 prog={'version':1,'records':{f'{m}:{n}':{'best':50,'stars':1} for m in range(8) for n in range(1,50)},'last':{'type':'fixed','mode':0,'stage':50},'capacityRevision':2,'campaignRevision':2,'themeName':'ORIGINAL'}
 load(html,{P:json.dumps(prog)});cases=[]
 for lang in ['ja','en']:
  click('#settings-toggle');page.locator('#language-setting').select_option(lang);click('#settings-close')
  for m in range(8):
   stage(m,50)
   for w,h in [(320,568),(320,667),(360,640),(375,667),(402,874),(430,932),(768,1024)]:
    page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(60);r=page.evaluate("()=>({bottom:document.querySelector('#tutorial-toggle').getBoundingClientRect().bottom,board:document.querySelector('#board').getBoundingClientRect().width,tile:document.querySelector('#board .tile').getBoundingClientRect().width,doc:document.documentElement.scrollWidth})");cases.append({'lang':lang,'mode':m,'width':w,'height':h,'board':round(r['board'],1),'tile':round(r['tile'],1),'fits':r['bottom']<=h+1 and r['doc']<=w})
   if m in [5,7] and lang=='ja':page.set_viewport_size({'width':402,'height':874});page.wait_for_timeout(80);page.screenshot(path=str(root.parent/f'denki_v078_{m}_preview.png'))
   # Hint on large board, persist and reload same slot.
   if m==7 and lang=='en':
    click('#hint');assert page.locator('#board .hint').count()==1; click('#game-home');snapshot=store();saved=json.loads(snapshot[P])['fixedSlot'];assert saved['p']['n']==7;load(html,snapshot);assert not page.locator('#save-warning').is_visible();assert json.loads(store()[P])['fixedSlot']==saved
   else:click('#game-home')
 # Endless difficulty preference only applies on next puzzle; ensure larger slot loads and choice persists.
 load(html,{});click('#endless-game');click('#game-menu-toggle');page.locator('#endless-tier').select_option('2');click('#next');assert page.locator('#board .tile').count()==36;click('#game-home');d=store();load(html,d);click('#endless-game');assert page.locator('#board .tile').count()==36;click('#game-menu-toggle');assert page.locator('#endless-tier').input_value()=='2';assert not errors,errors
 b.close()
print(json.dumps({'legacy_fixed_reset_once':True,'new_record_survives_reload':True,'daily_endless_earned_ad_preserved':True,'large_slot_survives_reload':True,'endless_tier_persisted':True,'layout_total':len(cases),'layout_passed':sum(x['fits'] for x in cases),'min_tile_css_px':min(x['tile'] for x in cases),'layout_failures':[x for x in cases if not x['fits']],'all_cases':cases,'errors':errors},ensure_ascii=False,indent=2))
