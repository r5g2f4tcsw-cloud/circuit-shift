/* Denki Musubi v0.7.6 — local mock ads only. No network or SDK. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.DenkiAds=api;})(globalThis,()=>{
'use strict';
const KEY='denki-musubi-ads-v1', CONFIG=Object.freeze({clears:10,intervalMs:300000,cap:5,interstitialMs:5000,rewardMs:30000,trialMs:86400000});
const day=now=>new Date(now+32400000).toISOString().slice(0,10);
const bonus=Object.freeze({name:'BAMBOO_BONUS',label:'竹林',english:'Bamboo',bg:'#142D29',panel:'#203D35',tile:'#2C4940',board:'#142D29',line:'#789786',a:'#E8DAAB',b:'#9DD5CC',c:'#F1AF83',idle:'#B0BDB3',text:'#F4F3DE',muted:'#C3D3C5',amber:'#F5CB75',fault:'#FF9CA3',light:false,need:'広告限定テーマ'});
function create({storage,now=Date.now,online=()=>true,group,defaultGroup='A'}={}){
 let saved,storageSafe=true;try{const raw=storage.getItem(KEY);saved=JSON.parse(raw);if(raw!=null&&(!saved||typeof saved!=='object'||Array.isArray(saved)))storageSafe=false;}catch(e){storageSafe=false;}const n=(v)=>Number.isFinite(v)&&v>=0?v:0;
 const state={group:['A','B'].includes(group)?group:['A','B'].includes(saved?.group)?saved.group:defaultGroup,playMs:n(saved?.playMs),clears:n(saved?.clears),last:n(saved?.last),day:typeof saved?.day==='string'?saved.day:'',count:n(saved?.count),trial:saved?.trial&&typeof saved.trial.theme==='string'&&Number.isFinite(saved.trial.until)?saved.trial:null,bonus:saved?.bonus===true};
 const persist=()=>{if(!storageSafe)return false;try{storage.setItem(KEY,JSON.stringify(state));return true;}catch(e){return false;}};
 function roll(){const d=day(now());if(state.day!==d){state.day=d;state.count=0;persist();}}
 function enabled(){return storageSafe&&state.group==='B'&&online();}
 function eligible(){roll();return enabled()&&state.clears>=CONFIG.clears&&state.count<CONFIG.cap&&(!state.last||now()-state.last>=CONFIG.intervalMs);}
 function commit(patch){const before={...state};Object.assign(state,patch);if(persist())return true;Object.assign(state,before);return false;}
 function begin(){if(!eligible())return false;return commit({clears:0,last:now(),count:state.count+1});}
 function play(){/* legacy API retained; no initial grace period */}
 function clear(){if(state.group==='B'){state.clears=Math.min(CONFIG.clears,state.clears+1);persist();}}
 function trialActive(theme){return state.trial?.theme===theme&&now()<state.trial.until;}
 function grantTrial(theme,previous){if(!enabled())return false;return commit({trial:{theme,previous,until:now()+CONFIG.trialMs}});}
 function grantBonus(){if(!enabled())return false;return commit({bonus:true});}
 function diagnose(){const count=state.day===day(now())?state.count:0;const waitMs=state.last?Math.max(0,CONFIG.intervalMs-(now()-state.last)):0;return {group:state.group,online:online(),clears:state.clears,count,waitMs,ready:enabled()&&state.clears>=CONFIG.clears&&count<CONFIG.cap&&!waitMs};}
 persist();return {diagnose,config:CONFIG,group:state.group,enabled,eligible,begin,play,clear,trialActive,grantTrial,grantBonus,hasBonus:()=>state.bonus,previous:()=>state.trial?.previous,snapshot:()=>({...state,trial:state.trial?{...state.trial}:null})};
}
/* Provider contract: show(kind,{onStart}) -> Promise<'completed'|'cancelled'|'failed'>.
   A future native provider must resolve only after dismissal; reward requires SDK reward event. */
function mockProvider(dialog,online=()=>navigator.onLine){let busy=false;return {show(kind,{onStart=()=>true}={}){if(busy||!online()||document.hidden)return Promise.resolve('failed');return new Promise(resolve=>{
 const hints=kind==='hints',rewarded=hints||kind==='rewarded',duration=kind==='rewarded'?CONFIG.rewardMs:CONFIG.interstitialMs,close=dialog.querySelector('#ad-close'),cancel=dialog.querySelector('#ad-cancel'),remaining=dialog.querySelector('#ad-remaining'),bar=dialog.querySelector('#ad-progress'),title=dialog.querySelector('#ad-kind');let timer=null,done=false,ready=false,start=0;
 function finish(result){if(done)return;done=true;clearInterval(timer);window.removeEventListener('offline',abort);window.removeEventListener('pagehide',abort);document.removeEventListener('visibilitychange',visibility);dialog.removeEventListener('cancel',escape);dialog.removeEventListener('close',closed);close.onclick=null;cancel.onclick=null;if(dialog.open)dialog.close();busy=false;resolve(result);}
 const abort=()=>finish('cancelled'),visibility=()=>{if(document.hidden)abort();},escape=e=>{e.preventDefault();if(rewarded||ready)finish('cancelled');},closed=()=>finish('cancelled');
 function update(){if(!online()||document.hidden){abort();return;}const elapsed=Math.max(0,performance.now()-start);ready=elapsed>=duration;const sec=Math.max(0,Math.ceil((duration-elapsed)/1000));if(remaining.textContent!==String(sec))remaining.textContent=String(sec);bar.value=Math.min(duration,elapsed);close.disabled=!ready;}
 busy=true;title.textContent=hints?'ヒントを5回分回復':rewarded?'任意視聴型テスト広告':'全画面テスト広告';close.textContent=hints?'ヒントを受け取る':rewarded?'報酬を受け取る':'広告を閉じる';close.disabled=true;cancel.hidden=!rewarded;bar.max=duration;bar.value=0;remaining.textContent=String(duration/1000);
 try{dialog.showModal();if(!onStart()){finish('failed');return;}}catch(e){finish('failed');return;}start=performance.now();close.onclick=()=>{if(ready)finish('completed');};cancel.onclick=abort;dialog.addEventListener('cancel',escape);dialog.addEventListener('close',closed);window.addEventListener('offline',abort);window.addEventListener('pagehide',abort);document.addEventListener('visibilitychange',visibility);timer=setInterval(update,100);update();
 });}};}
// Shared across puzzle types, independent of interstitial caps and theme rewards.
function hintWallet(storage){
 const key='denki-musubi-hints-v1';
 let left=5,safe=true,pending=false;
 try{
   const value=storage.getItem(key);
   if(value!==null){if(!/^[0-5]$/.test(value))safe=false;else left=Number(value);}
 }catch{safe=false;}
 function write(n){
   if(!safe)return false;
   try{storage.setItem(key,String(n));left=n;return true;}catch{safe=false;return false;}
 }
 return {
   remaining:()=>left, safe:()=>safe,
   spend(){return !pending&&left>0&&write(left-1);},
   async refill(show){
     if(!safe||pending||left!==0)return false;
     pending=true;
     try{return (await show())==='completed'&&write(5);}
     catch{return false;}finally{pending=false;}
   }
 };
}
return {KEY,CONFIG,bonus,create,mockProvider,hintWallet};
});
