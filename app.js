(()=>{'use strict';const $=id=>document.getElementById(id),C=Circuit,colors=['#8499ad','#5ce3bd','#7db6ff','#ff848b','#e8c76c'],names=['','A','B','!','C'],desc=['3×3・基本回転','4×4・2色の電源','4×4・切替スイッチ','5×5・2色＋切替','3×3・回転＋移動','3×3〜5×5・電力配分','同じ番号が連動','5×5・全ギミック'],instructions=['パネルを回転し、全装置に通電させよう。','AとBを対応する装置に届け、ショートを防ごう。','Sをタップして経路を切り替えよう。','2色の電源と切替スイッチを組み合わせよう。','タップで回転。空きマスに隣接するパネルを、空きマス方向へスワイプして移動しよう。','◇の装置はどちらの電源でも接続可能。供給量を超えない経路を選ぼう。','同じ番号が一緒に回転。↶は左回転、1+2は両方に連動。','タップで回転・切替、空きマス方向へスワイプで移動。同じ番号の連動と容量に注意。'];
const modeLabels=['つなぐ','2色つなぎ','きりかえ','ミックス','スライド','電力バランス','れんどう','？？？'];const SAVE='circuit-shift-0.3-save-v1';let mode=0,slots=Array(8).fill(null),p,s,history=[],level=1,goal,h=null,notice='';
const PROG='circuit-shift-0.5-progress-v1';let type='endless',screen='home',selectedMode=0,stagePage=0,fixedStage=1,records={},fixedSlot=null,last={type:'endless',mode:0,stage:1},stats={moves:0,days:[],seconds:0},activeSince=null,recordNotice='';
let linkedRevision=0,archive792=null;
let dailyV2Dates=[],dailyRecords={},dailyLegacyDates=[],dailySlot=null,dailyDate=Rewards.dateKey(),dailyIndex=0,calendarDate=dailyDate,calendarMonth=dailyDate.slice(0,7),themeName='ORIGINAL',earned=[],themeEarned=[],capacityRevision=0,campaignRevision=0,toastTimer=null;
const ad=DenkiAds.create({defaultGroup:'B',storage:{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)},online:()=>navigator.onLine,group:new URLSearchParams(location.search).get('ads')});
const hintWallet=DenkiAds.hintWallet({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
const adProvider=DenkiAds.mockProvider($('ad-dialog'));let adPending=false,adBusy=false,adTrialWasActive=!!(ad.snapshot().trial&&ad.trialActive(ad.snapshot().trial.theme));
function refreshBanner(){$('home-ad').hidden=!ad.enabled();document.body.classList.toggle('has-home-ad',ad.enabled());$('ad-group').textContent=ad.group;}
function usableThemes(){const base=unlockedThemes();return [...base,...Rewards.themes.filter(t=>!base.includes(t)&&ad.trialActive(t.name)),...(ad.hasBonus()?[DenkiAds.bonus]:[])];}
function themeFallback(){const usable=usableThemes();return usable.find(t=>t.name===themeName)||usable.find(t=>t.name===ad.previous())||Rewards.themes[0];}
function refreshExpired(){const trial=ad.snapshot().trial,active=!!(trial&&ad.trialActive(trial.theme)),expired=adTrialWasActive&&!active;adTrialWasActive=active;if(usableThemes().some(t=>t.name===themeName)){if(expired&&screen==='themes')renderThemes();return;}if(screen==='game'&&gesture)return;applyTheme();writeProgress();if(screen==='game')render();if(screen==='themes')renderThemes();}
async function rewardAd(theme){if(adBusy||!ad.enabled())return;const isBonus=theme===DenkiAds.bonus;if(isBonus?ad.hasBonus():unlockedThemes().includes(theme)||ad.trialActive(theme.name))return;adBusy=true;let result;try{result=await adProvider.show('rewarded');}catch(e){result='failed';}finally{adBusy=false;}if(result==='completed'&&ad.enabled()){const previous=ad.trialActive(themeName)&&!unlockedThemes().some(t=>t.name===themeName)?ad.previous()||'ORIGINAL':themeName;const ok=isBonus?ad.grantBonus():ad.grantTrial(theme.name,previous);if(ok){if(!isBonus)adTrialWasActive=true;themeName=theme.name;applyTheme();writeProgress();}}if(screen==='themes')renderThemes();}
let progressSafe=true,slotSafe=true,lastBoardSaveOK=true;
const isObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const validRecord=x=>isObject(x)&&Number.isInteger(x.stars)&&x.stars>=1&&x.stars<=3&&Number.isInteger(x.best)&&x.best>=0;
function validProgress(v){if(!isObject(v)||v.version!==1||!isObject(v.records)||!Object.entries(v.records).every(([k,r])=>/^[0-7]:([1-9]|[1-4][0-9]|50)$/.test(k)&&validRecord(r)))return false;
 if(v.dailyLegacyDates!==undefined&&(!Array.isArray(v.dailyLegacyDates)||!v.dailyLegacyDates.every(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d))))return false;
 if(v.dailyRecords!==undefined&&(!isObject(v.dailyRecords)||!Object.values(v.dailyRecords).every(validRecord)))return false;
 if(v.stats!==undefined&&(!isObject(v.stats)||('moves'in v.stats&&(!Number.isFinite(v.stats.moves)||v.stats.moves<0))||('seconds'in v.stats&&(!Number.isFinite(v.stats.seconds)||v.stats.seconds<0))||('days'in v.stats&&(!Array.isArray(v.stats.days)||!v.stats.days.every(d=>typeof d==='string')))))return false;
 if(v.last!==undefined&&(!isObject(v.last)||!['fixed','daily','endless'].includes(v.last.type)||!Number.isInteger(v.last.mode)||v.last.mode<0||v.last.mode>7||(v.last.type==='fixed'&&(!Number.isInteger(v.last.stage)||v.last.stage<1||v.last.stage>50))||(v.last.type==='daily'&&(typeof v.last.date!=='string'||![0,1,2].includes(v.last.index)))))return false;
 for(const k of ['earned','themeEarned'])if(v[k]!==undefined&&(!Array.isArray(v[k])||!v[k].every(x=>typeof x==='string')))return false;
 if(v.themeName!==undefined&&typeof v.themeName!=='string')return false;
 if(v.campaignRevision!==undefined&&(!Number.isInteger(v.campaignRevision)||v.campaignRevision<0||v.campaignRevision>2))return false;
 for(const k of ['fixedSlot','dailySlot'])if(v[k]!=null&&!validSlot(v[k],v[k]?.p?.mode))return false;
 return true;}
function readProgress(){try{const raw=localStorage.getItem(PROG),v=JSON.parse(raw);if(raw!==null&&!validProgress(v)){progressSafe=false;return;}if(v?.version===1){linkedRevision=v.linkedRevision||0;archive792=v.archive792||null;records=v.records||{};fixedSlot=v.fixedSlot||null;last=v.last||last;stats={...stats,...v.stats};dailyRecords=v.dailyRecords||{};
dailyV2Dates=Array.isArray(v.dailyV2Dates)?v.dailyV2Dates:[...new Set([...Object.keys(dailyRecords).filter(k=>k.endsWith(':2')).map(k=>k.slice(0,10)),...(v.dailySlot?.index===2?[v.dailySlot.date]:[])])];
dailyLegacyDates=v.dailyLegacyDates||[];dailySlot=v.dailySlot||null;themeName=v.themeName||'ORIGINAL';earned=v.earned||[];themeEarned=v.themeEarned||[];capacityRevision=v.capacityRevision||0;campaignRevision=v.campaignRevision||0;}}catch(e){progressSafe=false;}}
function writeProgress(){if(!progressSafe){$('save-status').textContent='進捗を保存できません。既存データを保護しています。';return false;}try{const raw=JSON.stringify({version:1,linkedRevision,archive792,records,fixedSlot,last,stats,dailyRecords,dailyV2Dates,dailyLegacyDates,dailySlot,themeName,earned,themeEarned,capacityRevision,campaignRevision});localStorage.setItem(PROG,raw);return true;}catch(e){return false;}}
function key(m,n){return m+':'+n;}
const secretStars=[50,150,250,350,450,550,650,750,900,1050];
function normalStars(){return summary().stars-summary(7).stars;}
function superReady(){return summary(7).cleared===50;}
function unlocked(m,n,stars){
 if(m!==7)return n===1||!!records[key(m,n-1)];
 return (stars??normalStars())>=secretStars[Math.floor((n-1)/5)]||!!records[key(m,n)]||
   (fixedSlot?.p.mode===7&&fixedSlot.stage===n);
}
function secretProgress(stars,cleared){
 const head='通常7モード ★ '+stars+' / 1,050',next=secretStars.find(v=>v>stars);
 if(next)return head+' · あと★'+(next-stars)+'で次の5問を解放';
 return head+' · '+(cleared===50?'スーパーエンドレスモードを解放！':'全50問クリアでスーパーエンドレスモード解放');
}
function summary(m=null){const r=Object.entries(records).filter(([k])=>m===null||k.startsWith(m+':')).map(([,v])=>v);return {cleared:r.length,stars:r.reduce((a,v)=>a+v.stars,0),perfect:r.filter(v=>v.stars===3).length};}
function cells(el,items){el.replaceChildren(...items.map(([k,v])=>{const d=document.createElement('div'),a=document.createElement('small'),b=document.createElement('b');a.textContent=k;b.textContent=v;d.append(a,b);return d;}));}
function dateKey(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
let helpOpen=false,skipGuide=false,quietUntil=0;
function tick(){
 if(activeSince===null)return;
 const elapsed=Math.max(0,Date.now()-activeSince);
 stats.seconds+=elapsed/1000;
 if(!(type==='fixed'&&fixedStage===1))ad.play(elapsed);
 activeSince=null;
}
function startClock(status){if(screen==='game'&&!helpOpen&&!adBusy&&!document.hidden&&p&&!(status||C.status(p,s)).win&&activeSince===null)activeSince=Date.now();}
function showScreen(name){adPending=false;tick();$('reward-toast').hidden=true;screen=name;document.body.classList.toggle('playing',name==='game');for(const k of ['home','select','stats','game','daily','themes'])$(k+'-screen').hidden=k!==name;clearGesture();if(name==='home'){refreshBanner();$('continue-label').textContent=(modeLabels[last.mode]||modeLabels[0])+' · '+(last.type==='fixed'?'ステージ '+last.stage:last.type==='daily'?'今日の挑戦 '+last.date+' / '+(last.index+1):'エンドレス');renderHomeExtras();}if(name==='select')renderSelect();if(name==='stats'){renderStats();renderAchievements();setRecordTab(false);}if(name==='daily')renderDaily();if(name==='themes')renderThemes();startClock();writeProgress();window.scrollTo(0,0);}
function renderSelect(){const a=summary(selectedMode),stars=normalStars();
$('secret-info').hidden=selectedMode!==7;
$('secret-info').textContent=selectedMode===7?secretProgress(stars,a.cleared):'';
$('mode-progress').textContent=modeLabels[selectedMode]+' · '+a.cleared+'/50 クリア · ★ '+a.stars+'/150';$('stage-modes').replaceChildren(...C.modes.map((m,i)=>{const b=document.createElement('button');const icon=document.createElement('span');icon.className='mode-icon';icon.setAttribute('aria-hidden','true');icon.textContent=['↻','◉','⇄','✣','↔','⚖','→','✦'][i];const label=document.createElement('span');label.textContent=modeLabels[i];b.append(icon,label);b.className=i===selectedMode?'active':'';b.onclick=()=>{selectedMode=i;stagePage=0;renderSelect();};return b;}));$('stage-grid').replaceChildren(...Array.from({length:25},(_,i)=>{const n=stagePage*25+i+1,r=records[key(selectedMode,n)],b=document.createElement('button'),small=document.createElement('small');b.textContent=String(n).padStart(2,'0');b.dataset.stage=n;b.disabled=!unlocked(selectedMode,n,stars);b.className=r?'complete':b.disabled?'':'unlocked';small.textContent=r?'★'.repeat(r.stars)+'☆'.repeat(3-r.stars):b.disabled?(selectedMode===7?'★'+secretStars[Math.floor((n-1)/5)]:'🔒'):'PLAY';b.setAttribute('aria-label','ステージ '+n+(r?'、ベスト '+r.best+'手、星 '+r.stars:b.disabled?'、未解放':'、挑戦可能'));if(r){const best=document.createElement('small');best.textContent=r.best+'手';best.style.color='var(--muted)';b.append(small,best);}else b.append(small);b.onclick=()=>openFixed(selectedMode,n,n===1&&!!records[key(selectedMode,n)]&&fixedSlot?.p.mode===selectedMode&&fixedSlot.stage===1&&C.status(fixedSlot.p,fixedSlot.s).win);return b;}));$('prev-page').disabled=stagePage===0;$('next-page').disabled=stagePage===1;$('page-label').textContent=(stagePage*25+1)+'–'+(stagePage*25+25)+' / 50';}
function setRecordTab(ach){$('stats-content').hidden=ach;$('achievements-content').hidden=!ach;$('stats-tab').setAttribute('aria-pressed',String(!ach));$('achievements-tab').setAttribute('aria-pressed',String(ach));}
function closeGameMenu(){$('game-menu').hidden=true;$('game-menu-toggle').setAttribute('aria-expanded','false');}
function renderStats(){
 const retired=Object.keys(archive792?.records||{}).length;
 const past=Object.keys(archive792?.dailyRecords||{}).length;
 $('past-count').hidden=!(retired||past);
 $('past-count').textContent=document.documentElement?.lang==='en'
   ?'Previous version · Fixed '+retired+' · Daily '+past
   :'旧版のクリア記録　固定 '+retired+'問・デイリー '+past+'問';
const a=summary();let streak=0,d=new Date();if(!stats.days.includes(dateKey()))d.setDate(d.getDate()-1);for(let i=0;i<stats.days.length;i++){const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(!stats.days.includes(k))break;streak++;d.setDate(d.getDate()-1);}cells($('stats-summary'),[['クリア',a.cleared+' / 400'],['獲得した星','★ '+a.stars],['星3クリア',a.perfect],['総操作手数',stats.moves],['プレイ時間（概算）',Math.floor(stats.seconds/60)+'分'],['連続プレイ',streak+'日'],['デイリー達成',Rewards.totals(dailyRecords).days+'日'],['デイリー連続',Rewards.totals(dailyRecords).streak+'日']]);$('stats-modes').replaceChildren(...C.modes.map((m,i)=>{const d=document.createElement('div');d.className='stat-line';d.textContent=modeLabels[i]+' · '+summary(i).cleared+'/50';return d;}));}
function openFixed(m,n,retry=false){if(!unlocked(m,n))return;tick();skipGuide=false;type='fixed';mode=m;fixedStage=n;level=n;const x=fixedSlot;if(!retry&&x?.stage===n&&validSlot(x,m)){({p,s,history}=x);}else{p=Campaign.make(m,n);s=C.clone(p.initial);history=[];}goal=initialGoal(p);h=null;notice='';recordNotice='';last={type,mode,stage:n};showScreen('game');render();}
function openEndless(m){tick();type='endless';loadMode(m);showScreen('game');}
function recordWin(){const before=normalStars(),k=key(mode,fixedStage),old=records[k],moves=history.length,stars=moves<=goal.cost?3:moves<=Math.ceil(goal.cost*1.5)?2:1;recordNotice=!old||moves<old.best?'自己ベスト更新！':'';records[k]={best:Math.min(old?.best??Infinity,moves),stars:Math.max(old?.stars||0,stars)};
if(mode===7&&!old&&superReady())recordNotice='スーパーエンドレスモードを解放！';
if(mode!==7&&secretStars.some(v=>before<v&&normalStars()>=v))recordNotice='「？？？」を5問解放！';
tick();updateRewards(true);writeProgress();}
function renderRecord(v){
 $('game-screen').classList.toggle('won',v.win);
 $('win-actions').hidden=!v.win;
 $('guide-replay').hidden=type!=='fixed'||fixedStage!==1||v.win;
const campaign=type==='fixed',daily=type==='daily',recorded=campaign||daily;$('game-type').textContent=campaign?'CAMPAIGN · '+C.modes[mode].name:daily?'DAILY · '+C.modes[mode].name:'ENDLESS';$('modes').hidden=recorded||mode===7;$('mode-picker').hidden=recorded||mode===7;$('endless-mode').value=String(mode);$('game-type').textContent=!recorded&&mode===7?'スーパーエンドレスモード':modeLabels[mode]+(campaign?'':daily?' · 今日の挑戦':' · エンドレス');$('record-panel').hidden=!v.win;$('popup-next').textContent=campaign?(fixedStage===50||!unlocked(mode,fixedStage+1)?'ステージ選択へ':'次のステージへ →'):daily?(dailyIndex===2?'デイリー一覧へ':'次のデイリーへ →'):'次の問題へ →';$('record-select').textContent=daily?'デイリー一覧':'ステージ選択';$('next').hidden=recorded;$('endless-tier-wrap').hidden=recorded||mode===7;$('record-next').hidden=true;$('record-next').disabled=!v.win;$('record-next').textContent=!v.win?'クリアすると次へ':campaign?(fixedStage===50||!unlocked(mode,fixedStage+1)?'ステージ選択へ':'次のステージへ →'):(dailyIndex===2?'デイリー一覧へ':'次のデイリーへ →');$('game-select').textContent=daily?'デイリー':'ステージ選択';$('record-select').textContent=daily?'デイリー一覧':'ステージ選択';if(!recorded&&v.win){$('record-stars').textContent=history.length<=goal.cost?'★★★':history.length<=Math.ceil(goal.cost*1.5)?'★★☆':'★☆☆';$('record-title').textContent=(mode===7?'スーパーエンドレスモード':modeLabels[mode]+' · エンドレス')+' '+level;cells($('record-summary'),[['今回',history.length+'手']]);$('record-new').textContent='';}if(recorded&&v.win){const r=campaign?records[key(mode,fixedStage)]:dailyRecords[Rewards.key(dailyDate,dailyIndex)];if(r){const stars=history.length<=goal.cost?3:history.length<=Math.ceil(goal.cost*1.5)?2:1;$('record-stars').textContent='★'.repeat(stars)+'☆'.repeat(3-stars);$('record-title').textContent=campaign?modeLabels[mode]+' · ステージ '+fixedStage:dailyDate+' · 今日の挑戦 '+(dailyIndex+1);cells($('record-summary'),[['今回',history.length+'手']]);$('record-new').textContent=recordNotice;}}}
function openDaily(day,i,retry=false){if(!Rewards.valid(day)||!Number.isInteger(i)||i<0||i>2)return;tick();type='daily';dailyDate=day;dailyIndex=i;calendarDate=day;calendarMonth=day.slice(0,7);mode=Rewards.modeFor(day,i);level=i+1;const x=dailySlot;if(!retry&&x?.date===day&&x.index===i&&validSlot(x,mode)){({p,s,history}=x);}else{p=Rewards.make(day,i,dailyLegacyDates.includes(day),dailyV2Dates.includes(day));s=C.clone(p.initial);history=[];}goal=initialGoal(p);h=null;notice='';recordNotice='';last={type,mode,date:day,index:i,stage:i+1};showScreen('game');render();}
function recordDaily(){const k=Rewards.key(dailyDate,dailyIndex),old=dailyRecords[k],moves=history.length,stars=moves<=goal.cost?3:moves<=Math.ceil(goal.cost*1.5)?2:1;recordNotice=!old||moves<old.best?'自己ベスト更新！':'';dailyRecords[k]={best:Math.min(old?.best??Infinity,moves),stars:Math.max(old?.stars||0,stars)};tick();updateRewards(true);writeProgress();}
function achievementRows(){return Rewards.achievements(records,dailyRecords,stats,C.modes);}
function unlockedThemes(){const a=summary().stars,d=Rewards.totals(dailyRecords).days;for(const t of Rewards.themes)if(Rewards.available(t,a,d)&&!themeEarned.includes(t.name))themeEarned.push(t.name);return Rewards.themes.filter(t=>themeEarned.includes(t.name));}
function updateRewards(notify=false){unlockedThemes();const fresh=achievementRows().filter(a=>a.done&&!earned.includes(a.id));if(fresh.length){earned.push(...fresh.map(a=>a.id));if(notify){$('reward-toast').textContent='実績解除！ '+fresh.map(a=>a.title).join(' / ');$('reward-toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('reward-toast').hidden=true,2400);}}}
function renderHomeExtras(){
$('super-game').hidden=!superReady();
if(last.type==='endless'&&last.mode===7)$('continue-label').textContent='スーパーエンドレスモード';
const started=summary().cleared>0||stats.moves>0||!!fixedSlot||!!dailySlot||slots.some(Boolean);$('continue-title').textContent=started?'つづきから':'はじめる';$('continue-label').hidden=!started;}
function renderDaily(){const today=Rewards.dateKey();if(!Rewards.valid(calendarDate,today)){calendarDate=today;calendarMonth=today.slice(0,7);}const first=calendarMonth+'-01',d=new Date(first+'T00:00:00Z'),offset=(d.getUTCDay()+6)%7,days=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate(),grid=$('daily-calendar');$('daily-month').textContent=calendarMonth;$('daily-prev').disabled=calendarMonth<=Rewards.START.slice(0,7);$('daily-next-month').disabled=calendarMonth>=today.slice(0,7);grid.replaceChildren();for(const w of ['月','火','水','木','金','土','日']){const e=document.createElement('span');e.textContent=w;grid.append(e);}for(let j=0;j<offset;j++)grid.append(document.createElement('span'));for(let n=1;n<=days;n++){const day=calendarMonth+'-'+String(n).padStart(2,'0'),b=document.createElement('button'),count=[0,1,2].filter(i=>dailyRecords[Rewards.key(day,i)]).length;b.textContent=n;b.dataset.date=day;b.disabled=!Rewards.valid(day,today);b.className=(day===calendarDate?'selected ':'')+(count===3?'complete':'');b.setAttribute('aria-label',day+' '+count+'/3 クリア');const small=document.createElement('small');small.textContent=count===3?'✓':count?count+'/3':'·';b.append(small);b.onclick=()=>{calendarDate=day;renderDaily();};grid.append(b);}const a=Rewards.totals(dailyRecords,today);$('daily-summary').textContent='今月 '+a.dates.filter(x=>x.startsWith(calendarMonth)).length+'日達成 · 累計 '+a.days+'日 · 連続 '+a.streak+'日';$('daily-date').textContent=calendarDate+' の3問';$('daily-puzzles').replaceChildren(...[0,1,2].map(i=>{const m=Rewards.modeFor(calendarDate,i),r=dailyRecords[Rewards.key(calendarDate,i)],b=document.createElement('button'),title=document.createElement('strong'),small=document.createElement('small');b.dataset.daily=i;title.textContent=Rewards.tiers[i]+' · '+modeLabels[m];small.textContent=r?'★'.repeat(r.stars)+'☆'.repeat(3-r.stars)+' / ベスト '+r.best+'手':'挑戦する';const past=archive792?.dailyRecords?.[Rewards.key(calendarDate,i)];
 if(past){
   const note=document.createElement('small');
   note.textContent=(document.documentElement?.lang==='en'?'Previous ':'旧版 ')+'★'.repeat(past.stars)+' · '+past.best+(document.documentElement?.lang==='en'?' moves':'手');
   b.append(title,small,note);
 }else b.append(title,small);
 b.onclick=()=>openDaily(calendarDate,i);return b;}));}
function changeMonth(delta){const d=new Date(calendarMonth+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+delta);const m=d.toISOString().slice(0,7);if(m<Rewards.START.slice(0,7)||m>Rewards.dateKey().slice(0,7))return;calendarMonth=m;calendarDate=m===Rewards.dateKey().slice(0,7)?Rewards.dateKey():m===Rewards.START.slice(0,7)?Rewards.START:m+'-01';renderDaily();}
function renderAchievements(){updateRewards();const rows=achievementRows();$('achievement-summary').textContent=earned.length+' / 30 解除済み';$('achievement-list').replaceChildren(...rows.map(a=>{const d=document.createElement('div'),title=document.createElement('strong'),sub=document.createElement('small'),bar=document.createElement('div'),fill=document.createElement('i');d.className='achievement'+(earned.includes(a.id)?' done':'');d.dataset.achievement=a.id;title.textContent=(earned.includes(a.id)?'✓ ':'')+a.title;sub.textContent=a.desc+' · '+(earned.includes(a.id)?a.target:a.value)+' / '+a.target;bar.className='bar';fill.style.width=(earned.includes(a.id)?100:100*a.value/a.target)+'%';bar.append(fill);d.append(title,sub,bar);return d;}));}
function applyTheme(){const t=themeFallback();themeName=t.name;document.body.classList.add('themed');document.body.dataset.theme=t.name;document.body.classList.toggle('light-theme',!!t.light);for(const [k,v] of Object.entries({bg:t.bg,panel:t.panel,tile:t.tile,board:t.board,line:t.line,mint:t.a,blue:t.b,text:t.text,muted:t.muted,amber:t.amber,fault:t.fault,'primary-ink':labelColor(t.a)}))document.body.style.setProperty('--'+k,v);colors[0]=t.idle;colors[1]=t.a;colors[2]=t.b;colors[3]=t.fault;colors[4]=t.c;document.body.style.setProperty('--power-c',colors[4]);document.querySelectorAll('.legend .dot').forEach((el,i)=>el.style.background=colors[[1,2,0,3,4][i]]);}
function renderThemes(){const unlocked=unlockedThemes(),usable=usableThemes();$('theme-summary').textContent=unlocked.length+' / '+Rewards.themes.length+' 解放 · 選択中 '+(usable.find(t=>t.name===themeName)?.label||'和紙');
function card(t,bonus=false){const el=document.createElement('div'),title=document.createElement('strong'),sub=document.createElement('small'),b=document.createElement('button'),preview=document.createElement('div');el.className=(bonus?'bonus-card':'theme-card')+(t.name===themeName?' selected':'');title.textContent=t.label;const permanent=bonus?ad.hasBonus():unlocked.includes(t),trial=!permanent&&ad.trialActive(t.name);sub.textContent=trial?'24時間体験中':bonus&&permanent?'永久解放済み':t.need;preview.innerHTML=`<svg viewBox="0 0 120 76" aria-hidden="true"><rect width="120" height="76" fill="${t.bg}"/><rect x="8" y="9" width="104" height="58" rx="7" fill="${t.tile}"/><path d="M20 23 H60 V45 H100" stroke="${t.a}" stroke-width="5" fill="none"/><path d="M20 54 H40 V35 H80 V20 H100" stroke="${t.b}" stroke-width="4" fill="none"/><circle cx="20" cy="23" r="5" fill="${t.a}"/><circle cx="100" cy="20" r="5" fill="${t.b}"/></svg>`;b.dataset.theme=t.name;b.disabled=!usable.includes(t)||t.name===themeName;b.textContent=t.name===themeName?'使用中':usable.includes(t)?'使用する':'未解放';b.onclick=()=>{if(!usableThemes().includes(t))return;themeName=t.name;applyTheme();writeProgress();renderThemes();};el.append(title,sub,preview,b);if(!permanent&&!trial&&ad.enabled()){const r=document.createElement('button');r.className='reward-ad-button';r.dataset.reward=t.name;r.textContent=bonus?'広告で永久解放（30秒）':'広告で24時間体験（30秒）';r.onclick=()=>rewardAd(t);el.append(r);}return el;}
$('theme-list').replaceChildren(...Rewards.themes.map(t=>card(t)));$('bonus-section').hidden=!(ad.group==='B'||ad.hasBonus());$('bonus-list').replaceChildren(card(DenkiAds.bonus,true));}

const PREF='circuit-shift-effects-v1',defaults={sound:true,vibration:true,motion:true};let prefs={...defaults},audio=null;
try{const x=JSON.parse(localStorage.getItem(PREF));for(const k of Object.keys(defaults))if(typeof x?.[k]==='boolean')prefs[k]=x[k];}catch(e){}
const reduce=matchMedia('(prefers-reduced-motion: reduce)');const motion=()=>prefs.motion&&!reduce.matches;
function applyPrefs(){document.body.classList.toggle('motion-off',!motion());for(const k of Object.keys(defaults))$(k+'-setting').checked=prefs[k];$('device-note').textContent=typeof navigator.vibrate==='function'?'振動は端末・ブラウザの設定によって動作しない場合があります。':'このブラウザでは振動に対応していません（iPhone Safariなど）。';$('motion-note').textContent=reduce.matches?'端末の「視差効果を減らす」設定を優先しています。':'設定はこの端末に保存されます。';}
function setPref(k,value){prefs[k]=value;try{localStorage.setItem(PREF,JSON.stringify(prefs));}catch(e){}applyPrefs();if(!motion()){document.querySelectorAll('#board .tile, #board .tile svg, #board .celebration i').forEach(el=>el.getAnimations?.().forEach(a=>a.cancel()));$('board').querySelector('.celebration')?.remove();}if(k==='sound'&&value)feedback('rotate',false);}
function feedback(kind,haptic=true){if(haptic&&prefs.vibration&&typeof navigator.vibrate==='function'){try{navigator.vibrate(kind==='clear'?[35,45,45]:kind==='error'?18:kind==='power'?16:9);}catch(e){}}
 if(!prefs.sound)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{audio=audio||new AC();const play=()=>{if(!prefs.sound||audio.state!=='running')return;const notes={rotate:[[370,0,.055]],slide:[[260,0,.075]],switch:[[520,0,.06]],power:[[520,0,.065],[780,.065,.09]],error:[[160,0,.10]],clear:[[523,0,.13],[659,.10,.13],[784,.20,.15],[1047,.31,.25]],undo:[[330,0,.07]]}[kind]||[];for(const [f,t,d] of notes){const start=audio.currentTime+t,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(.055,start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+d);o.connect(g);g.connect(audio.destination);o.start(start);o.stop(start+d+.01);}};if(audio.state==='running')play();else audio.resume().then(play).catch(()=>{});}catch(e){}}
function animate(el,frames,options){if(motion()&&el?.animate)el.animate(frames,options);}
function celebrate(){if(!motion())return;const box=document.createElement('div');box.className='celebration';box.setAttribute('aria-hidden','true');const colors=['#5ce3bd','#7db6ff','#ffcf76','#e9f9ff'];for(let i=0;i<28;i++){const t=i*Math.PI*2/28,r=85+(i%5)*23,part=document.createElement('i');part.style.setProperty('--dx',Math.cos(t)*r+'px');part.style.setProperty('--dy',Math.sin(t)*r+'px');part.style.setProperty('--spin',(i%2?1:-1)*(90+i*8)+'deg');part.style.setProperty('--particle',colors[i%4]);box.append(part);} $('board').append(box);setTimeout(()=>box.remove(),950);}
const tips=[['基本：電源から装置へ','固定された⚡電源から線をつなぎます。配線をタップして向きを変え、すべての線端を接続するとクリア。'],['2色：AとBを分ける','A・Bそれぞれの色に対応する装置へ通電。赤い配線はショートなので、回路を分離してください。'],['切替：Sを操作','Sパネルは回転ではなく、実線と点線の経路を切り替えます。'],['複合：2色とS','AとBの回路を分けながら、Sで経路を選びます。'],['移動：タップとスワイプ','タップで回転。黄色い矢印の付いたパネルを点線の空きマスへスワイプ。指を離すと移動します。'],['電気を分けよう','A 5/2 は上限2に対して3オーバー。Bに3余っていれば、◇3の向きと上下のSを切り替えてBへ。A 2/2、B 3/3なら成功！'],['れんどうの仕組み','番号を押すと同じ番号が全部回ります。↶だけ左回転。1+2を押すと両組が動き、1+2自身は2回転します。'],['応用：全ギミック','スワイプで移動。Sで切替。同じ番号は一緒に回転し、↶は左回転。1+2は両組に連動。色と容量も合わせます。']];
function toggleGuide(show){
 const panel=$('tutorial-panel');
 if(show===helpOpen)return;
 clearGesture();
 helpOpen=show;
 document.body.classList.toggle('help-open',show);
 $('tutorial-toggle').setAttribute('aria-expanded',String(show));
 if(show){
   tick();panel.hidden=false;panel.showModal();panel.scrollTop=0;
 }else{
   panel.close();panel.hidden=true;startClock();
 }
}
$('tutorial-panel').addEventListener('cancel',event=>{event.preventDefault();toggleGuide(false);});
$('guide-skip').onclick=()=>{skipGuide=true;h=null;render();};
$('guide-replay').onclick=()=>{toggleGuide(false);skipGuide=false;h=null;render();};

function updateGuide(){ $('tutorial-title').textContent=tips[mode][0];$('tutorial-text').textContent=tips[mode][1];$('tutorial-hint').disabled=C.status(p,s).win;}
$('settings-toggle').onclick=()=>{const show=$('settings-panel').hidden;$('settings-panel').hidden=!show;$('settings-toggle').setAttribute('aria-expanded',String(show));};for(const k of Object.keys(defaults))$(k+'-setting').onchange=e=>setPref(k,e.target.checked);$('sound-test').onclick=()=>feedback('clear',false);$('tutorial-toggle').onclick=()=>toggleGuide(!helpOpen);$('tutorial-close').onclick=()=>toggleGuide(false);$('tutorial-hint').onclick=()=>{$('hint').click();$('board').querySelector('.hint')?.scrollIntoView({block:'nearest'});};reduce.addEventListener?.('change',applyPrefs);applyPrefs();
function initialGoal(p){let plan=C.solution(p,p.initial);return {cost:plan.cost,exact:plan.exact,difficulty:C.difficulty(p,plan)};}
function validSlot(x,m){try{if(!x||x.p.mode!==m||(!Number.isInteger(x.p.n)||x.p.n<3||x.p.n>7||(x.p.capacityV2&&m!==5))||!Number.isInteger(x.level)||x.level<1||!Array.isArray(x.history))return false;const p=x.p,N=p.n*p.n;if(!Array.isArray(p.tiles)||!p.tiles.length||p.tiles.length>N||!p.tiles.every(t=>t&&Array.isArray(t.opts)&&t.opts.length&&t.opts.every(o=>Number.isInteger(o.mask)&&o.mask>0&&o.mask<16)))return false;const validState=s=>s&&Array.isArray(s.pos)&&s.pos.length===N&&Array.isArray(s.ori)&&s.ori.length===p.tiles.length&&s.ori.every((v,i)=>Number.isInteger(v)&&v>=0&&v<p.tiles[i].opts.length)&&s.pos.every(v=>Number.isInteger(v)&&v>=-2&&v<p.tiles.length)&&p.tiles.every((_,i)=>s.pos.filter(v=>v===i).length===1);if(!validState(p.target)||!validState(p.initial)||!validState(x.s)||!C.status(p,p.target).win)return false;let z=p.initial;for(let a of x.history){if(!validState(a.before)||!C.samePos(z.pos,a.before.pos)||!C.samePos(z.ori,a.before.ori))return false;z=C.act(p,z,a.a);if(!z)return false;}return C.samePos(z.pos,x.s.pos)&&C.samePos(z.ori,x.s.ori);}catch(e){return false}}
function migrate(){try{let old=JSON.parse(localStorage.getItem('circuit-shift-0.2-save-v1'));if(!old||old.mode<0||old.mode>3)return false;let m=old.mode,o=old.p,tiles=o.target.map((mask,i)=>C.tile(mask,{source:o.tiles[i].source,sink:o.tiles[i].sink,alt:o.tiles[i].alt})),pos=tiles.map((_,i)=>i),ori=b=>b.map((mask,i)=>tiles[i].opts.findIndex(v=>v.mask===mask)),p={mode:m,n:o.n,tiles,target:{pos:pos.slice(),ori:tiles.map(()=>0)},initial:{pos:pos.slice(),ori:ori(o.initial)},scramble:[]};let z=C.clone(p.initial),hist=[];for(const [i,mask] of old.history){if(tiles[i].opts[z.ori[i]].mask!==mask)return false;let a={type:'rotate',i},next=C.act(p,z,a);if(next){hist.push({before:z,a});z=next;}}let x={p,s:{pos:pos.slice(),ori:ori(old.b)},history:hist,level:old.levels[m]||1};if(!validSlot(x,m))return false;slots[m]=x;mode=m;notice='Ver.0.2.1のプレイ中の盤面を引き継ぎました。';return true;}catch(e){return false;}}
function restore(){try{const raw=localStorage.getItem(SAVE);let x=JSON.parse(raw);if(raw!==null&&(!x||!Array.isArray(x.slots)||x.slots.length!==8)){slotSafe=false;return;}if(x&&Array.isArray(x.slots)&&x.slots.length===8){if(x.slots.some((slot,i)=>slot!==null&&!validSlot(slot,i)))slotSafe=false;slots=x.slots.map((slot,i)=>validSlot(slot,i)?slot:null);mode=Number.isInteger(x.mode)&&C.modes[x.mode]?x.mode:0;return;}migrate();}catch(e){slotSafe=false;}}
function save(){if(type==='daily'){dailySlot={p,s,history,level,date:dailyDate,index:dailyIndex};last={type,mode,date:dailyDate,index:dailyIndex,stage:level};$('save-status').textContent=(lastBoardSaveOK=writeProgress())?'端末に進捗を保存しました。':'進捗を保存できません。';return;}if(type==='fixed'){fixedSlot={p,s,history,level,stage:fixedStage};last={type,mode,stage:fixedStage};$('save-status').textContent=(lastBoardSaveOK=writeProgress())?'端末に進捗を保存しました。':'進捗を保存できません。';return;}slots[mode]={p,s,history,level};last={type,mode,stage:1};lastBoardSaveOK=writeProgress();try{if(!slotSafe)throw Error("Existing save protected");localStorage.setItem(SAVE,JSON.stringify({mode,slots}));$('save-status').textContent=lastBoardSaveOK?'端末に進捗を保存しました。':'進捗を保存できません。';}catch(e){lastBoardSaveOK=false;$('save-status').textContent='進捗を保存できません（端末の設定をご確認ください）。'}}
let endlessTier=0;try{const t=Number(localStorage.getItem("denki-endless-tier-v2"));if([0,1,2].includes(t))endlessTier=t;}catch(e){}
function newStage(increment=true){level=increment?(slots[mode]?.level||0)+1:1;p=Difficulty.random(mode,endlessTier);s=C.clone(p.initial);history=[];goal=initialGoal(p);h=null;render();}
function loadMode(m){if(m===7&&!superReady())m=0;mode=m;let x=slots[m];if(m===7&&!x?.p.superEndless)x=null;if(!x){newStage(false);return;}({p,s,history,level}=x);goal=initialGoal(p);h=null;render();}
function perform(a,keepFocus=true,dragOffset=null){if(helpOpen||adBusy)return;if(guided()&&(!h||a.i!==h.i||a.type!==h.type)){notice='ガイドで示されたパネルを操作してください。';render();return;}let before=C.status(p,s);if(before.win)return;let next=C.act(p,s,a);if(!next){notice=a.type==='slide'?'空きマスに隣接するパネルを選んでください。':'このパネルは回転できません。';render();return;}const id=s.pos[a.i],t=p.tiles[id],from=$('board').children[a.i]?.getBoundingClientRect();history.push({before:s,a});s=next;h=null;notice='';stats.moves++;const day=dateKey();if(!stats.days.includes(day))stats.days.push(day);if(C.status(p,s).win){if(!(type==='fixed'&&fixedStage===1)){ad.clear();adPending=true;}if(type==='fixed')recordWin();else if(type==='daily')recordDaily();else{stats.endlessWins=(stats.endlessWins||0)+1;tick();updateRewards(true);}}else updateRewards(true);const dest=s.pos.indexOf(id);render(keepFocus?dest:-1);const after=C.status(p,s),el=$('board').children[dest];if(a.type==='slide'&&from&&el){const to=el.getBoundingClientRect(),dx=from.left-to.left+(dragOffset?.[0]||0),dy=from.top-to.top+(dragOffset?.[1]||0);animate(el,[{transform:`translate(${dx}px,${dy}px)`,zIndex:4},{transform:'translate(0,0)',zIndex:4}],{duration:150,easing:'cubic-bezier(.2,.75,.3,1)'});}else if(t.kind==='switch'){animate(el?.querySelector('svg'),[{opacity:.45},{opacity:1}],{duration:170});}else{animate(el?.querySelector('svg'),[{transform:'rotate(-90deg)'},{transform:'rotate(0deg)'}],{duration:150,easing:'cubic-bezier(.2,.75,.3,1)'});}
 if(after.win){celebrate();feedback('clear');}else if((after.short&&!before.short)||(after.wrong&&!before.wrong)||(after.overload.length&&!before.overload.length))feedback('error');else if(after.powered>before.powered)feedback('power');else feedback(a.type==='slide'?'slide':t.kind==='switch'?'switch':'rotate');}
function labelColor(hex){const rgb=hex.slice(1).match(/../g).map(x=>{let n=parseInt(x,16)/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]>.18?'#102630':'#ffffff';}
const svgCache=new WeakMap();
function draw(t,o,v,wrong){let cache=svgCache.get(t);if(!cache){cache=new Map();svgCache.set(t,cache);}const key=[t.opts.indexOf(o),v,!!wrong,document.body.classList.contains('light-theme'),document.body.classList.contains('identify'),colors.join(',')].join('|');if(cache.has(key))return cache.get(key);const svg=drawUncached(t,o,v,wrong);if(cache.size>=64)cache.clear();cache.set(key,svg);return svg;}
function drawUncached(t,o,v,wrong){let c=colors[v],svg='<svg viewBox="0 0 48 48" aria-hidden="true">';if(t.kind==='switch'){let unused=t.opts.reduce((m,o)=>m|o.mask,0)&~o.mask;for(let d of C.bits(unused)){let [x,y]=C.D[d];svg+=`<path d="M24 24 L${24+x*24} ${24+y*24}" stroke="#b69b68" stroke-width="2.5" stroke-dasharray="3 3"/>`;}}for(let d of C.bits(o.mask)){let [x,y]=C.D[d];svg+=`<path d="M24 24 L${24+x*24} ${24+y*24}" class="${v===2?'wire-b':v===4?'wire-c':''}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;if(v)svg+=`<path class="flow${v===3?' fault':''}${o.input===d?' reverse':''}" d="M24 24 L${24+x*24} ${24+y*24}" fill="none" stroke="${v===3?'#ffe1e2':'#effffb'}" stroke-width="1.7" stroke-linecap="round"/>`;}if(t.source||t.sink){let k=t.source||t.sink,sc=k===3?(document.body.classList.contains('light-theme')?'#6E4A24':'#e0d0a7'):colors[k],ok=!!t.source||v===k||(k===3&&(v===1||v===2||v===4));svg+=`<${(k===2||k===4)&&document.body.classList.contains('identify')?'rect x="14" y="14" width="20" height="20" rx="3"':'circle cx="24" cy="24" r="10"'} fill="${t.source?sc:ok?c:document.body.classList.contains('light-theme')?'#FFF9ED':'#192b3b'}" stroke="${wrong?'#ff848b':sc}" stroke-width="2.2"/><text x="24" y="28" font-size="12" text-anchor="middle" fill="${ok?labelColor(t.source?sc:c):sc}" font-weight="800">${k===3?'◇':names[k]}</text>`;if(t.source)svg+='<path d="M36 5l-4 7h4l-2 6 7-9h-4l2-4z" fill="#ffcf76"/>';let value=t.source?t.capacity:t.demand;if(value!==null&&value>0)svg+=`<rect x="2" y="2" width="14" height="12" rx="3" fill="#111e29" stroke="${sc}" stroke-width=".8"/><text x="9" y="11" font-size="10" text-anchor="middle" fill="#fff" font-weight="700">${value}</text>`;}
else if(t.kind==='switch')svg+='<rect x="17" y="17" width="14" height="14" rx="4" fill="#253243" stroke="#ffcf76" stroke-width="1.5"/><text x="24" y="27.5" text-anchor="middle" font-size="10" font-weight="bold" fill="#ffcf76">S</text>';
else if(t.kind==='diode'){svg+=`<circle cx="24" cy="24" r="10" fill="#182a38" stroke="#ffcf76" stroke-width="1.5"/><path d="M19 18 L30 24 L19 30 Z" fill="#ffcf76" transform="rotate(${(o.output-1)*90} 24 24)"/>`;}return svg+'</svg>';}
let hintUnavailable=false;
function meteredHints(){
 return !hintUnavailable&&ad.enabled()&&hintWallet.safe()&&lastBoardSaveOK&&progressSafe&&slotSafe;
}
function paintHints(){
 const left=hintWallet.remaining(),metered=meteredHints();
 const label=!metered?'ヒント ∞':left?'ヒント '+left+'/5':'回復 0/5';
 const button=$('hint');
 button.querySelector('span').textContent=label;
 button.setAttribute('aria-label',label);
 $('hint-info').hidden=ad.group!=='B';
 button.classList.toggle('needs-refill',metered&&!left);
}
// Use the completed touch directly. Keep click for mouse and keyboard.
const hintButton=$('hint');
let hintTouch=null;
hintButton.addEventListener('touchstart',event=>{
 const touch=event.changedTouches[0];
 hintTouch=event.touches.length===1?{id:touch.identifier,x:touch.clientX,y:touch.clientY}:null;
},{passive:true});
hintButton.addEventListener('touchcancel',()=>{hintTouch=null;});
hintButton.addEventListener('touchend',event=>{
 const start=hintTouch;
 hintTouch=null;
 if(!start||event.touches.length||!event.cancelable)return;
 const touch=Array.from(event.changedTouches).find(item=>item.identifier===start.id);
 if(!touch||Math.hypot(touch.clientX-start.x,touch.clientY-start.y)>12)return;
 const bounds=hintButton.getBoundingClientRect();
 if(touch.clientX<bounds.left||touch.clientX>bounds.right||touch.clientY<bounds.top||touch.clientY>bounds.bottom)return;
 event.preventDefault();
 void requestHint();
},{passive:false});
async function requestHint(){
 if(helpOpen||adBusy||screen!=='game'||!p||C.status(p,s).win||guided())return;
 const paid=meteredHints();
 if(!paid||hintWallet.remaining()>0){
   if(h)return;
   const action=C.solution(p,s,history).actions[0];
   if(!action)return;
   h=action;notice='';
   if(paid)hintWallet.spend();
   render();
   if(!paid||hintWallet.remaining()!==0||!meteredHints())return;
 }
 // The fifth tip stays highlighted when the modal closes. Retrying at zero
 // only refills the wallet and never consumes a sixth tip.
 tick();adBusy=true;
 try{
   await hintWallet.refill(async()=>{
     try{
       const result=await adProvider.show('hints',{onStart:()=>meteredHints()});
       if(result==='failed')hintUnavailable=true;
       return result;
     }catch{hintUnavailable=true;return 'failed';}
   });
 }finally{quietUntil=Date.now()+30000;adBusy=false;paintHints();startClock();}
}


function guided(){return !skipGuide&&type==='fixed'&&fixedStage===1&&p&&!C.status(p,s).win;}
function render(focus=-1){clearGesture();if(guided())h=C.solution(p,s,history).actions[0]||null;let v=C.status(p,s),cfg=C.modes[mode],blank=s.pos.indexOf(-1);$('modes').querySelectorAll('button').forEach(b=>{let on=+b.dataset.mode===mode;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)});$('instruction').textContent=['タップ：回転・全装置に通電','A/Bを分けて通電','S：経路切替','A/Bを分離・Sで切替','タップ：回転・スワイプ：移動','供給量以内に電力を分配','同じ番号が一緒に回転','タップ：回転・切替／スワイプ：移動'][mode];$('level').textContent=String(level).padStart(2,'0');$('moves').textContent=history.length;$('power').textContent=v.powered+'/'+v.total;$('move-target').textContent=' / '+goal.cost;$('difficulty').textContent=type==='daily'?Rewards.tiers[dailyIndex]+' · '+dailyDate:type==='fixed'?'モード内難易度：'+(fixedStage===50?'最高難度':fixedStage>=46?'極難問':fixedStage>=41?'超難問':fixedStage>=31?'達人':fixedStage>=21?'上級':fixedStage>=11?'中級':fixedStage>=6?'初級':'入門'):'難易度目安：'+goal.difficulty;$('goal').textContent=(goal.exact?'最少手数：':'★3の目安：')+goal.cost;$('legend-c').hidden=!p.capacityV2||v.caps[4]==null;$('capacity').hidden=!cfg.capacity;$('capacity').innerHTML='';if(cfg.capacity)for(let k=1;k<=4;k++)if(v.caps[k]!=null){let d=document.createElement('div');d.className=v.overload.includes(k)?'over':'';const delta=v.caps[k]-v.used[k];
 const en=document.documentElement?.lang==='en';
 d.textContent=names[k]+' '+v.used[k]+'/'+v.caps[k]+' '+(delta===0?'✓':delta<0?(en?'Over ':'超過 ')+(-delta):(en?'Left ':'残り ')+delta);
 d.classList.add('gauge');
 d.style.setProperty('--fill',Math.min(100,100*v.used[k]/v.caps[k])+'%');
 d.style.setProperty('--gauge',delta<0?'#db5346':delta===0?'#cd922b':'#39977b');d.style.borderLeft='3px solid '+colors[k];$('capacity').append(d);}$('gesture-note').hidden=!cfg.slide;$('board').classList.toggle('swipe-board',!!cfg.slide);$('board').classList.toggle('cleared',v.win);$('board').style.gridTemplateColumns=`repeat(${p.n},1fr)`;const fragment=document.createDocumentFragment();s.pos.forEach((id,i)=>{let b=document.createElement('button');b.dataset.index=i;let label=`${Math.floor(i/p.n)+1}行${i%p.n+1}列 `;if(id<0){b.className='tile '+(id===-1?'empty':'wall');b.disabled=true;b.textContent=id===-1?'＋':'·';b.setAttribute('aria-label',label+(id===-1?'空きマス':'壁'));}else{let t=p.tiles[id],o=t.opts[s.ori[id]],live=v.live[i],wrong=t.sink&&live&&live!==t.sink&&t.sink!==3,moveable=cfg.slide&&!t.source&&C.D.some((_,d)=>C.nb(p.n,i,d)===blank);b.className='tile live'+live+(t.source?' src':'')+(t.kind==='switch'?' switch':'')+(h?.i===i?' hint':'')+(moveable?' movable':'')+(t.source&&v.overload.includes(t.source)?' overload':'');b.disabled=!!t.source||v.win||(t.opts.length<2&&!moveable);b.setAttribute('aria-label',label+(t.source?'電源 '+names[t.source]:t.sink?'装置 '+(t.sink===3?'共用':names[t.sink]):t.kind==='switch'?'切替':t.kind==='diode'?'一方通行':'配線')+(live?' 通電 '+names[live]:' 未通電'));b.innerHTML=draw(t,o,live,wrong);
 if(t.links){
   const mark=document.createElement('span');
   mark.className='link-tag';
   mark.textContent=t.links.map(g=>g+1).join('+')+(t.reverse?'↶':'');
   b.append(mark);
   b.setAttribute('aria-label',b.getAttribute('aria-label')+' '+mark.textContent);
   if(h?.type==='rotate'&&p.tiles[s.pos[h.i]]?.links?.some(g=>t.links.includes(g)))b.classList.add('partner');
 }
b.onclick=e=>{if(!cfg.slide||(e.detail===0&&!e.pointerType&&Date.now()-lastPointerUp>650)){if(t.opts.length>1)perform({type:'rotate',i});else if(moveable)perform({type:'slide',i});}};if(moveable){b.setAttribute('aria-label',b.getAttribute('aria-label')+' 空きマスへ移動可能');const d=C.D.findIndex((_,d)=>C.nb(p.n,i,d)===blank);b.dataset.moveArrow=['↑','→','↓','←'][d];}}fragment.append(b);});$('board').replaceChildren(fragment);let msg=$('message');msg.className='message'+(v.win?' win':v.short||v.wrong||v.overload.length?' error':'');let stars=history.length<=goal.cost?'★★★':history.length<=Math.ceil(goal.cost*1.5)?'★★☆':'★☆☆';msg.textContent=v.win?`クリア！ ${history.length}手　${goal.exact?stars:'参考 '+goal.cost+'手'}`:h?`${Math.floor(h.i/p.n)+1}行${h.i%p.n+1}列の強調パネルを${h.type==='slide'?'空きマス方向にスワイプ':'1回タップ'}。`:notice|| (v.short?'ショート発生！ 電源を分離しよう。':v.wrong?'装置に異なる色の電力が流れています。':v.overload.length?'電源の容量超過！ 電力を分配し直そう。':`未接続の配線端：${v.open}　未通電パネル：${v.dead}`);msg.classList.toggle('quiet',!v.win&&!h&&!notice&&!v.short&&!v.wrong&&!v.overload.length);$('undo').disabled=!history.length;$('hint').disabled=v.win;$('next').textContent=v.win?'次のステージへ →':'新しい問題 →';if(focus>=0&&document.activeElement?.tagName==='BODY')$('board').children[focus]?.focus({preventScroll:true});updateGuide();renderRecord(v);$('guided-step').hidden=!guided();if(guided()&&h){const t=p.tiles[s.pos[h.i]],kind=t.kind==='sink'&&p.capacityV2?'◇をタップして接続先を変更':h.type==='slide'?'空きマス方向へスワイプ':t.kind==='switch'?'Sをタップして経路を切替':t.kind==='diode'?'矢印をタップして向きを変更':'光るパネルをタップ';$('guided-step').textContent='ガイド '+(history.length+1)+' · '+kind; if(p.capacityV2&&history.length===0)$('guided-step').textContent+=' · 容量超過を解消';}save();paintHints();startClock(v);}
C.modes.slice(0,7).forEach((m,i)=>{let b=document.createElement('button');b.dataset.mode=i;b.innerHTML=String(i+1).padStart(2,'0')+'　'+m.name+'<small>'+desc[i]+'</small>';b.onclick=()=>{if(type==='endless'&&mode!==i){notice='';loadMode(i);}};$('modes').append(b);});$('undo').onclick=()=>{if(history.length){s=history.pop().before;h=null;notice='';recordNotice='';render();feedback('undo');}};$('reset').onclick=()=>{s=C.clone(p.initial);history=[];h=null;notice='';recordNotice='';render();};$('hint').onclick=requestHint;$('next').onclick=()=>{closeGameMenu();notice='';newStage();};
const boardEl=$('board');let gesture=null,lastPointerUp=-Infinity;
// A swipe can complete a stage before the browser dispatches its compatibility click.
// Require a fresh pointer press on the clear panel, so the same gesture cannot skip a stage.
let clearPanelPress=-Infinity;$('win-actions').addEventListener('pointerdown',()=>{clearPanelPress=Date.now();});$('win-actions').addEventListener('click',e=>{if(e.detail>0&&lastPointerUp>clearPanelPress){e.preventDefault();e.stopImmediatePropagation();}},true);
function clearGesture(){if(!gesture)return;const g=gesture;gesture=null;g.tile.style.removeProperty('translate');g.tile.classList.remove('dragging');if(boardEl.hasPointerCapture(g.id))boardEl.releasePointerCapture(g.id);}
function direction(dx,dy){return Math.abs(dx)>=Math.abs(dy)?(dx>=0?1:3):(dy>=0?2:0);}
function rejectSwipe(){notice='空きマスに隣接するパネルを、空きマスの方向へスワイプしてください。';render();}
boardEl.addEventListener('pointerdown',e=>{
 if(!C.modes[mode].slide)return;
 if(gesture){if(e.pointerId!==gesture.id)clearGesture();return;}
 if(!e.isPrimary||e.button!==0)return;
 const tile=e.target.closest('button.tile');if(!tile||tile.disabled)return;
 const i=+tile.dataset.index,r=tile.getBoundingClientRect();
 gesture={id:e.pointerId,tile,i,x:e.clientX,y:e.clientY,threshold:Math.max(12,Math.min(22,r.width*.23)),size:r.width,state:s,mode,moved:false};
 boardEl.setPointerCapture(e.pointerId);e.preventDefault();
});
boardEl.addEventListener('pointermove',e=>{
 const g=gesture;if(!g||g.id!==e.pointerId)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y;if(Math.hypot(dx,dy)>=g.threshold)g.moved=true;
 if(g.state!==s||g.mode!==mode){clearGesture();return;}
 const d=direction(dx,dy),blank=s.pos.indexOf(-1),valid=C.nb(p.n,g.i,d)===blank&&blank>=0;
 if(g.moved&&valid){const [x,y]=C.D[d],dist=Math.min(g.size*.85,Math.abs(x?dx:dy));g.tile.classList.add('dragging');g.tile.style.translate=`${x*dist}px ${y*dist}px`;}
 else{g.tile.classList.remove('dragging');g.tile.style.removeProperty('translate');}
});
boardEl.addEventListener('pointerup',e=>{
 const g=gesture;if(!g||g.id!==e.pointerId)return;lastPointerUp=Date.now();const dx=e.clientX-g.x,dy=e.clientY-g.y;const swipe=g.moved||Math.hypot(dx,dy)>=g.threshold;const offset=g.tile.style.translate?g.tile.style.translate.split(/\s+/).map(parseFloat):[0,0];clearGesture();
 if(g.state!==s||g.mode!==mode)return;
 if(swipe){const d=direction(dx,dy),blank=s.pos.indexOf(-1);if(Math.hypot(dx,dy)>=g.threshold&&blank>=0&&C.nb(p.n,g.i,d)===blank)perform({type:'slide',i:g.i},false,offset);else rejectSwipe();}
 else{const id=s.pos[g.i];if(id>=0&&p.tiles[id].opts.length>1)perform({type:'rotate',i:g.i},false);}
});
boardEl.addEventListener('pointercancel',e=>{if(gesture?.id===e.pointerId){lastPointerUp=Date.now();clearGesture();}});
boardEl.addEventListener('lostpointercapture',e=>{if(gesture?.id===e.pointerId){lastPointerUp=Date.now();clearGesture();}});
boardEl.addEventListener('contextmenu',e=>{if(C.modes[mode].slide)e.preventDefault();});
boardEl.addEventListener('keydown',e=>{if(!C.modes[mode].slide)return;const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key),tile=e.target.closest('button.tile');if(!tile||tile.disabled)return;const i=+tile.dataset.index;if(e.key==='Enter'||e.key===' '){e.preventDefault();if(e.repeat)return;const id=s.pos[i];if(p.tiles[id].opts.length>1)perform({type:'rotate',i});return;}if(d<0)return;e.preventDefault();const blank=s.pos.indexOf(-1);if(blank>=0&&C.nb(p.n,i,d)===blank)perform({type:'slide',i});else rejectSwipe();});

try{localStorage.removeItem('denki-musubi-beta-v1');}catch(e){}
restore();last={type:slots.some(Boolean)?'endless':'fixed',mode,stage:1};readProgress();$('save-warning').hidden=progressSafe&&slotSafe;updateRewards();
// One-time migration: reset only obsolete CAPACITY campaign/endless records; preserve daily and earned rewards.
if(capacityRevision!==2){for(const k of Object.keys(records))if(k.startsWith('5:'))delete records[k];if(fixedSlot?.p.mode===5)fixedSlot=null;if(last.mode===5&&last.type!=='daily')last={type:'fixed',mode:5,stage:1};capacityRevision=2;writeProgress();}
if(slots[5]&&!slots[5].p.capacityV2){slots[5]=null;try{if(!slotSafe)throw Error("Existing save protected");localStorage.setItem(SAVE,JSON.stringify({mode,slots}));}catch(e){}}
// Campaign v2: reset all fixed records exactly once, preserve earned rewards and other game modes.
if(progressSafe&&campaignRevision!==2){dailyLegacyDates=[...new Set([...dailyLegacyDates,...Object.keys(dailyRecords).filter(k=>k.endsWith(":2")).map(k=>k.slice(0,10)),...(dailySlot?.index===2?[dailySlot.date]:[])])];records={};fixedSlot=null;if(last.type==='fixed')last={type:'fixed',mode:last.mode,stage:1};campaignRevision=2;writeProgress();}
// Archive the retired puzzles before writing any new scores.
if(progressSafe&&!linkedRevision){
 const retired=Object.fromEntries(Object.entries(records).filter(([k])=>/^[67]:/.test(k)));
 archive792={records:retired,dailyRecords,dailySlot,
   fixedSlot:fixedSlot?.p.mode>=6?fixedSlot:null};
 for(const k of Object.keys(retired))delete records[k];
 if(archive792.fixedSlot)fixedSlot=null;
 dailyRecords={};dailySlot=null;
 if(last.type==='daily'||(last.type==='fixed'&&last.mode>=6)){
   last={type:'fixed',mode:last.mode,stage:1};
 }
 linkedRevision=1;
 if(!writeProgress()){progressSafe=false;$('save-warning').hidden=false;}
}
if(slotSafe){
 for(const m of [6,7])if(slots[m]&&(!slots[m].p.groups||(m===7&&!slots[m].p.superEndless))){
   try{
     const key=(slots[m].p.groups?'denki-792-endless-':'denki-retired-endless-')+m;
     if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(slots[m]));
   }catch{slotSafe=false;$('save-warning').hidden=false;}
   slots[m]=null;
 }
}
if(last.mode===7&&last.type==='fixed'&&!unlocked(7,last.stage))last={type:'fixed',mode:0,stage:1};
if(last.mode===7&&last.type==='daily'&&Rewards.valid(last.date))last.mode=Rewards.modeFor(last.date,last.index);
if(last.mode===7&&last.type==='endless'&&!superReady())last.mode=0;
applyTheme();
$('continue-game').onclick=()=>last.type==='fixed'?openFixed(last.mode,last.stage):last.type==='daily'&&Rewards.valid(last.date)?openDaily(last.date,last.index):openEndless(last.mode);$('choose-stage').onclick=()=>{selectedMode=last.mode;stagePage=0;showScreen('select');};$('super-game').onclick=()=>{if(superReady())openEndless(7);};$('endless-game').onclick=()=>openEndless(Number.isInteger(last.mode)&&last.mode!==7?last.mode:0);$('show-stats').onclick=()=>showScreen('stats');$('stats-tab').onclick=()=>setRecordTab(false);$('achievements-tab').onclick=()=>setRecordTab(true);$('select-home').onclick=$('stats-home').onclick=$('game-home').onclick=()=>showScreen('home');$('game-select').onclick=$('record-select').onclick=()=>{if(type==='daily'){showScreen('daily');return;}selectedMode=mode;stagePage=type==='fixed'?Math.floor((fixedStage-1)/25):0;showScreen('select');};$('prev-page').onclick=()=>{stagePage=0;renderSelect();};$('next-page').onclick=()=>{stagePage=1;renderSelect();};$('popup-next').onclick=async()=>{if(adBusy||!C.status(p,s).win)return;const eligible=adPending&&Date.now()>=quietUntil&&ad.eligible()&&lastBoardSaveOK&&writeProgress()&&slotSafe;adPending=false;const advance=()=>type==='endless'?$('next').click():$('record-next').click();if(!eligible){advance();return;}adBusy=true;try{await adProvider.show('interstitial',{onStart:()=>ad.begin()});}catch(e){}finally{adBusy=false;}advance();};$('record-retry').onclick=()=>type==='endless'?$('reset').click():type==='daily'?openDaily(dailyDate,dailyIndex,true):openFixed(mode,fixedStage,true);$('record-next').onclick=()=>{if(!C.status(p,s).win)return;if(type==='daily'){if(dailyIndex<2)openDaily(dailyDate,dailyIndex+1);else showScreen('daily');}else if(fixedStage<50&&unlocked(mode,fixedStage+1))openFixed(mode,fixedStage+1);else $('record-select').click();};
$('show-daily').onclick=()=>{calendarDate=Rewards.dateKey();calendarMonth=calendarDate.slice(0,7);showScreen('daily');};$('show-themes').onclick=()=>showScreen('themes');$('daily-home').onclick=$('themes-home').onclick=()=>showScreen('home');$('daily-prev').onclick=()=>changeMonth(-1);$('daily-next-month').onclick=()=>changeMonth(1);$('daily-today').onclick=()=>{calendarDate=Rewards.dateKey();calendarMonth=calendarDate.slice(0,7);renderDaily();};
document.addEventListener('visibilitychange',()=>{if(document.hidden){tick();writeProgress();}else{startClock();if(screen==='home')renderHomeExtras();if(screen==='daily')renderDaily();}});window.addEventListener('pagehide',()=>{tick();writeProgress();});setInterval(()=>{if(activeSince!==null){tick();startClock();writeProgress();}},15000);showScreen('home');
// v0.7 UI hooks: preserve original engine and save keys.
const UX='circuit-shift-ux-v1';let ux={contrast:false,seen:[]};try{const q=JSON.parse(localStorage.getItem(UX));if(q&&typeof q==='object')ux={...ux,...q,seen:Array.isArray(q.seen)?q.seen:[]};}catch(e){}
function saveUX(){try{localStorage.setItem(UX,JSON.stringify(ux));}catch(e){}}
$('contrast-setting').checked=!!ux.contrast;document.body.classList.toggle('identify',!!ux.contrast);
$('contrast-setting').onchange=e=>{ux.contrast=e.target.checked;saveUX();document.body.classList.toggle('identify',ux.contrast);if(screen==='game')render();};
$('game-settings').onclick=()=>{closeGameMenu();$('settings-toggle').click();};$('game-menu-toggle').onclick=()=>{$('game-menu').hidden=!$('game-menu').hidden;$('game-menu-toggle').setAttribute('aria-expanded',String(!$('game-menu').hidden));};$('game-menu-close').onclick=closeGameMenu;$('settings-close').onclick=()=>{$('settings-panel').hidden=true;$('settings-toggle').setAttribute('aria-expanded','false');};
C.modes.slice(0,7).forEach((m,i)=>{const o=document.createElement('option');o.value=i;o.textContent=modeLabels[i];$('endless-mode').append(o);});$('endless-mode').onchange=e=>{if(type==='endless')loadMode(+e.target.value);};$('endless-tier').value=String(endlessTier);$('endless-tier').onchange=e=>{endlessTier=Number(e.target.value);try{localStorage.setItem('denki-endless-tier-v2',String(endlessTier));}catch(e){}};
function coach(){$('coach').hidden=true;}
function seen(){if(!ux.seen.includes(mode)){ux.seen.push(mode);saveUX();}coach();}
$('coach-start').onclick=()=>{seen();toggleGuide(true);};$('coach-skip').onclick=seen;
$('tutorial-hint').onclick=()=>{seen();toggleGuide(false);$('hint').click();};
const oldRender=render;render=function(...args){oldRender(...args);coach();
 $('guide-tools').hidden=!guided();
 if(guided()&&h)previewGuide();
const b=$('board');b.classList.toggle('guiding',!!(guided()&&h));if(guided()&&h){const el=b.children[h.i],tile=p.tiles[s.pos[h.i]];let symbol='↻';
 if(h.type==='slide'){
   const blank=s.pos.indexOf(-1);
   symbol=['↑','→','↓','←'][C.D.findIndex((_,d)=>C.nb(p.n,h.i,d)===blank)];
   b.children[blank]?.classList.add('guide-destination');
 }else if(tile.kind==='switch')symbol='⇄';
 el.dataset.guideArrow=symbol;
}};
function previewGuide(){
 const id=s.pos[h.i],tile=p.tiles[id],next=C.act(p,s,h);
 const moving=h.type==='slide';
 const before=draw(tile,tile.opts[s.ori[id]],C.status(p,s).live[h.i],false);
 const after=draw(tile,tile.opts[next.ori[id]],C.status(p,next).live[next.pos.indexOf(id)],false);
 const demo=$('guide-demo');
 const direction=moving?C.D.findIndex((_,d)=>C.nb(p.n,h.i,d)===s.pos.indexOf(-1)):-1;
 if(moving){
   demo.style.setProperty('--dx',C.D[direction][0]*12+'px');
   demo.style.setProperty('--dy',C.D[direction][1]*12+'px');
 }
 const arrow=moving?['↑','→','↓','←'][direction]:'→';
 demo.innerHTML=before+'<b>'+arrow+'</b>'+after;
 demo.className=motion()?(moving?'demo-slide':tile.kind==='switch'||tile.opts.length===2&&p.capacityV2?'demo-switch':'demo-turn'):'';
 let text=moving?'点線の空きマスへスワイプ':tile.links?'タップで同じ番号が一緒に回転':tile.kind==='switch'?'Sをタップして分岐を切り替え':'黄色のマスをタップして右に90°回転';
 if(p.capacityV2&&goal.cost===3)text=['Aは2まで。3の装置をBに移そう','◇3をタップして下向きにしよう','BのSを押して3を受け持とう'][history.length]||text;
 else if(mode===1)text='黄色をタップ。AとBは別々につなぐ';
 else if(mode===3&&tile.kind!=='switch')text='黄色をタップ。色ごとに配線しよう';
 $('guided-step').textContent=text;
}
const oldShow=showScreen;showScreen=function(name){closeGameMenu();toggleGuide(false);$('settings-panel').hidden=true;oldShow(name);if(name==='game')coach();};

setInterval(()=>{refreshExpired();},1000);
function adConnectivity(){refreshBanner();paintHints();if(screen==='themes')renderThemes();}
window.addEventListener('online',adConnectivity);window.addEventListener('offline',adConnectivity);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshExpired();adConnectivity();}});
refreshBanner();
if(new URLSearchParams(location.search).get('dev')==='ads'&&globalThis.DenkiAdDev)DenkiAdDev.mount({diagnose:()=>({...ad.diagnose(),pending:adPending,tutorial:screen==='game'&&type==='fixed'&&fixedStage===1,saveSafe:progressSafe&&slotSafe&&lastBoardSaveOK}),provider:adProvider});
})();
