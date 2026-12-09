from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=html.replace('<script src="engine.js"></script>','<script>'+ (root/'engine.js').read_text()+'</script>').replace('<script src="stages.js"></script>','<script>'+ (root/'stages.js').read_text()+'</script>').replace('<script src="rewards.js"></script>','<script>'+ (root/'rewards.js').read_text()+'</script>').replace('<script src="app.js"></script>','<script>'+ (root/'app.js').read_text()+'</script>')
html=html.replace('<script src="capacity.js"></script>','<script>'+ (root/'capacity.js').read_text()+'</script>')
html=html.replace('<script src="beta.js"></script>','<script>'+(root/'beta.js').read_text()+'</script>')
html=html.replace('<script src="ux.js"></script>','<script>'+ (root/'ux.js').read_text()+'</script>')
# Environment blocks HTTP and file navigation. Inject actual app scripts in Chromium,
# and emulate localStorage, retaining serialized values across reinitializations.
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    ctx=browser.new_context(locale='ja-JP',viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    page=ctx.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    def load(data=None):
        storage=json.dumps(data or {},ensure_ascii=True).replace('</','<\\/')
        shim='<script>window.testStore='+storage+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.testStore[k]??null,setItem:(k,v)=>{window.testStore[k]=String(v)}}});</script>'
        page.set_content(html.replace('<script>/* Circuit Shift','<script>/* Circuit Shift',1).replace('</head>',shim+'</head>',1));page.locator('#endless-game').click();page.wait_for_selector('#board .tile')
    def swipe(tile, toward=True, touch=True, cancel=False):
        tile.scroll_into_view_if_needed(); a=tile.bounding_box(); b=page.locator('#board .empty').bounding_box()
        x,y=a['x']+a['width']/2,a['y']+a['height']/2
        dx,dy=b['x']+b['width']/2-x,b['y']+b['height']/2-y
        if not toward: dx,dy=-dx,-dy
        if touch:
            cdp=ctx.new_cdp_session(page)
            def event(t,pts): cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':pts})
            event('touchStart',[{'x':x,'y':y}]);event('touchMove',[{'x':x+dx*.6,'y':y+dy*.6}]);event('touchCancel' if cancel else 'touchEnd',[]);cdp.detach()
        else:
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+dx*.6,y+dy*.6,steps=5);page.mouse.up()
    def do_hint():
        page.locator('#hint').click();tile=page.locator('#board .hint');assert tile.count()==1
        if 'スワイプ' in page.locator('#message').inner_text(): swipe(tile)
        else: tile.tap()
    load();results=[]
    for m in range(8):
        page.locator('#endless-mode').select_option(str(m));page.locator('#next').click()
        assert page.locator('#moves').inner_text()=='0'
        for n in range(120):
            if 'CLEAR!' in page.locator('#message').inner_text(): break
            do_hint()
        assert 'CLEAR!' in page.locator('#message').inner_text(), (m,n)
        assert page.locator('#hint').is_disabled()
        page.locator('#undo').click();assert 'CLEAR!' not in page.locator('#message').inner_text()
        page.locator('#reset').click();assert page.locator('#moves').inner_text()=='0'
        do_hint()
        expected=page.locator('#moves').inner_text();assert expected=='1'
        data=page.evaluate('window.testStore');page.close();page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));load(data)
        assert page.locator('#moves').inner_text()==expected
        assert page.locator(f'[data-mode="{m}"]').get_attribute('aria-pressed')=='true'
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        results.append({'mode':m,'hint_clear_steps':n,'undo_reset_restore_mock_storage':'passed'})
    page.locator('#endless-mode').select_option('0');assert page.locator('#moves').inner_text()=='1'
    page.locator('#endless-mode').select_option('7');assert page.locator('#moves').inner_text()=='1'
    gesture_results=[]
    for m in [4,7]:
        page.locator('#endless-mode').select_option(str(m));page.locator('#next').click()
        def state(): return page.evaluate("JSON.parse(window.testStore['circuit-shift-0.3-save-v1']).slots["+str(m)+"].s")
        def adjacent(): return page.locator('#board .movable:not(:disabled)').first
        assert 'スワイプ' in page.locator('#instruction').inner_text()
        before=state();moves=page.locator('#moves').inner_text();swipe(adjacent(),toward=False);assert state()==before and page.locator('#moves').inner_text()==moves
        swipe(adjacent(),cancel=True);assert state()==before and page.locator('#moves').inner_text()==moves
        swipe(adjacent());after=state();assert before['pos']!=after['pos'] and before['ori']==after['ori'];assert int(page.locator('#moves').inner_text())==int(moves)+1
        page.locator('#undo').click();assert state()==before
        swipe(adjacent(),touch=False);assert state()==after
        page.locator('#undo').click();assert state()==before
        tile=adjacent();i=int(tile.get_attribute('data-index'));blank=before['pos'].index(-1);n=3 if m==4 else 5
        d={1:'ArrowRight',-1:'ArrowLeft',n:'ArrowDown',-n:'ArrowUp'}[blank-i];tile.focus();page.keyboard.press(d);assert state()==after
        page.locator('#undo').click();assert state()==before
        # A normal tap on a rotatable tile must not move it or count twice.
        i=page.evaluate("(()=>{const x=JSON.parse(window.testStore['circuit-shift-0.3-save-v1']).slots["+str(m)+"];return x.s.pos.findIndex(id=>id>=0&&!x.p.tiles[id].source&&x.p.tiles[id].opts.length>1)})()");tile=page.locator(f'#board [data-index="{i}"]');tile.tap();now=state();assert now['pos']==before['pos'] and now['ori']!=before['ori'];assert page.locator('#moves').inner_text()=='1'
        gesture_results.append({'mode':m,'tap_rotate_touch_swipe_mouse_drag_keyboard_wrong_direction_cancel_undo':'passed'})
    # Settings, accessibility, guide, audio and animation (audio/haptics API mocked).
    page.locator('#endless-mode').select_option('0');page.locator('#next').click()
    page.evaluate("""() => { window.feedbackLog=[]; window.AudioContext=class {constructor(){this.state='running';this.currentTime=0;this.destination={}} createOscillator(){return {frequency:{},connect(){},start(){window.feedbackLog.push('sound')},stop(){}}} createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}};Object.defineProperty(navigator,'vibrate',{configurable:true,value:x=>{window.feedbackLog.push('vibrate');return true}}); }""")
    # Reload a fresh page to guarantee the sound engine has not yet been initialized.
    data=page.evaluate('window.testStore');page.close();page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));load(data)
    page.evaluate("""() => { window.feedbackLog=[];window.AudioContext=class {constructor(){this.state='running';this.currentTime=0;this.destination={}} createOscillator(){return {frequency:{},connect(){},start(){window.feedbackLog.push('sound')},stop(){}}} createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}};Object.defineProperty(navigator,'vibrate',{configurable:true,value:x=>{window.feedbackLog.push('vibrate');return true}}); }""")
    page.locator('#game-settings').click();assert page.locator('#settings-panel').is_visible()
    page.locator('#sound-test').click();assert page.evaluate("window.feedbackLog.filter(x=>x==='sound').length") == 4
    page.locator('#sound-setting').uncheck();page.locator('#vibration-setting').uncheck();page.locator('#motion-setting').uncheck();page.locator('#settings-close').click()
    assert page.locator('body').evaluate("el=>el.classList.contains('motion-off')")
    page.locator('#tutorial-toggle').click();assert '基本' in page.locator('#tutorial-title').inner_text();page.locator('#tutorial-hint').click();assert page.locator('#board .hint').count()==1
    page.evaluate('window.feedbackLog=[]');page.locator('#board .hint').tap();assert page.evaluate('window.feedbackLog.length')==0
    page.locator('#endless-mode').select_option('4');assert 'スワイプ' in page.locator('#tutorial-text').inner_text();assert not page.locator('#tutorial-panel').is_visible()
    data=page.evaluate('window.testStore');page.close();page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));load(data);page.locator('#game-settings').click()
    for setting in ['sound','vibration','motion']: assert not page.locator('#'+setting+'-setting').is_checked()
    page.locator('#motion-setting').check();page.locator('#settings-close').click();page.locator('#endless-mode').select_option('0');page.locator('#next').click()
    assert page.locator('#board .flow').count()>0
    assert page.locator('#board .flow').first.evaluate("el=>getComputedStyle(el).animationName")=='current-flow'
    # Capture the animation call deterministically without depending on timing.
    page.evaluate("""()=>{window.animLog=[];let original=Element.prototype.animate;Element.prototype.animate=function(frames,opts){window.animLog.push(frames);return original.call(this,frames,opts)}}""")
    do_hint();assert page.evaluate("window.animLog.some(f=>f[0].transform==='rotate(-90deg)')")
    for _ in range(100):
        if 'CLEAR!' in page.locator('#message').inner_text():break
        do_hint()
    assert 'CLEAR!' in page.locator('#message').inner_text();assert page.locator('#board.cleared').count()==1
    assert page.locator('#board .celebration i').count()==28
    page.locator('#undo').click();assert page.locator('#board .celebration').count()==0
    page.locator('#endless-mode').select_option('4');page.locator('#next').click();swipe(page.locator('#board .movable:not(:disabled)').first)
    assert page.evaluate("window.animLog.some(f=>f[0].transform?.startsWith('translate('))")
    page.emulate_media(reduced_motion='reduce');assert page.locator('body').evaluate("el=>el.classList.contains('motion-off')")
    page.emulate_media(reduced_motion='no-preference');page.locator('#tutorial-toggle').click()
    page.screenshot(path=str(root.parent/'circuit_v071_game_preview.png'),full_page=True,animations='disabled')
    page.set_viewport_size({'width':320,'height':750});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors, errors
    print(json.dumps({'modes':results,'gestures':gesture_results,'mode_resume':'passed','storage':'simulated localStorage','service_worker_offline_reload':'not tested: navigation blocked','local_file':'not tested: navigation blocked','320_and_390_width':'passed','effects_settings_guide_motion_audio_mock':'passed','javascript_errors':errors},indent=2))
    browser.close()
