from pathlib import Path
from playwright.sync_api import sync_playwright
import json, base64, re, tempfile
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
for f in ['engine.js','stages.js','rewards.js','app.js','ux.js']:html=html.replace(f'<script src="{f}"></script>','<script>'+ (root/f).read_text()+'</script>')
html=html.replace('restoring=true;location.reload();','restoring=true;window.testRestored=true;')
html=html.replace('src="icon-192.png"','src="data:image/png;base64,'+base64.b64encode((root/'icon-192.png').read_bytes()).decode()+'"')
P='circuit-shift-0.5-progress-v1';U='circuit-shift-ux-v1';errors=[];res={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);ctx=b.new_context(locale='ja-JP',viewport={'width':402,'height':874},is_mobile=True,has_touch=True,device_scale_factor=1,accept_downloads=True,service_workers='block');page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(2500)
 # Mock storage + reload boundary; retain values in the same page for validation.
 shim="""<script>window.testStore={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window.testStore[k]??null,setItem:(k,v)=>{window.testStore[k]=String(v)},removeItem:k=>{delete window.testStore[k]}}});const oldURL=URL.createObjectURL;URL.createObjectURL=b=>{window.exportedBlob=b;return oldURL.call(URL,b)};const ac=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(!this.download)ac.call(this)};</script>"""
 page.set_content(html.replace('</head>',shim+'</head>',1));page.wait_for_selector('#home-screen:not([hidden])');page.locator('#choose-stage').click();page.locator('#stage-modes button').nth(7).click();page.locator('[data-stage="1"]').click();page.wait_for_timeout(100)
 layout=[]
 for w,h in [(375,667),(390,844),(393,852),(402,874),(430,932),(440,956),(320,750)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(70);pos=page.evaluate("()=>({bottom:document.querySelector('.legend').getBoundingClientRect().bottom,board:document.querySelector('#board').getBoundingClientRect().width,scroll:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth})");layout.append({'size':[w,h],**pos});assert pos['bottom']<=h and pos['width']<=w,(w,h,pos)
 page.set_viewport_size({'width':402,'height':874});page.wait_for_timeout(80);page.screenshot(path=str(root.parent/'circuit_v07_game_preview.png'));res['layout']=layout
 page.locator('#coach-start').click();assert page.locator('#tutorial-panel').is_visible();page.locator('#tutorial-hint').click();assert page.locator('#board .hint').count()==1 and not page.locator('#tutorial-panel').is_visible();assert 7 in page.evaluate('(k)=>JSON.parse(localStorage.getItem(k)).seen',U);res['guided_hint']='passed'
 page.locator('#game-settings').click();page.locator('#contrast-setting').check();assert page.locator('body').evaluate("el=>el.classList.contains('identify')");page.locator('#language-setting').select_option('en');page.locator('#settings-close').click();assert 'Undo' in page.locator('#undo').inner_text();assert 'Swipe' in page.locator('#instruction').inner_text();assert page.locator('#board svg rect').count()>0;page.locator('#game-settings').click();page.locator('#language-setting').select_option('ja');assert '1手戻す' in page.locator('#undo').inner_text();res['language_and_identification']='passed'
 # Export, alter settings, restore from exported data.
 page.locator('#backup-export').click();backup=Path(tempfile.mkdtemp())/'save.json';backup.write_text(page.evaluate('window.exportedBlob.text()'));data=json.loads(backup.read_text());assert data['format']=='circuit-shift-backup-v1';assert data['data'][P];assert json.loads(data['data'][U])['contrast']
 bad=backup.parent/'bad.json';bad.write_text('{"format":"bad"}');page.locator('#backup-file').set_input_files(str(bad));page.wait_for_function("document.querySelector('#backup-status').textContent.includes('復元できません')");assert page.evaluate('(k)=>JSON.parse(localStorage.getItem(k)).contrast',U);
 page.locator('#contrast-setting').uncheck();assert not page.locator('body').evaluate("el=>el.classList.contains('identify')");page.once('dialog',lambda d:d.accept());page.locator('#backup-file').set_input_files(str(backup));page.wait_for_function('window.testRestored===true');assert page.evaluate('(k)=>JSON.parse(localStorage.getItem(k)).contrast',U);assert page.evaluate('(k)=>JSON.parse(localStorage.getItem(k)).last.mode',P)==7
 # Restore reinitialization is mocked, verify persistent serialized values; invalid file must not change them.
 page.locator('#settings-close').click();page.locator('#game-home').click();page.screenshot(path=str(root.parent/'circuit_v07_preview.png'));res['backup_export_restore_invalid_rejection']='passed';res['errors']=errors;assert not errors,errors;b.close()
print(json.dumps(res,ensure_ascii=False,indent=2))
