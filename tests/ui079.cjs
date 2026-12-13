const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path')
process.chdir(path.resolve(__dirname,'..'))
const html=fs.readFileSync('index.html','utf8')
function launch(store={},query='',fail=''){
 let ms=0,events={},clock=new Map,ids={},counter=0
 function el(){let kids=[],props={},sub={};return {children:kids,style:{setProperty(){},removeProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},listeners:{},querySelector:q=>q.startsWith('#')?ids[q.slice(1)]:sub[q]??=el(),querySelectorAll:()=>[],addEventListener(k,f){this.listeners[k]=f},removeEventListener(){},append(...a){kids.push(...a)},appendChild(a){kids.push(a)},replaceChildren(...a){kids.splice(0,kids.length,...a.flatMap(x=>x.frag?x.children:[x]))},getBoundingClientRect:()=>({left:0,top:0}),setAttribute(k,v){props[k]=v},getAttribute(k){return props[k]},removeAttribute(k){delete props[k]},focus(){},click(){if(!this.disabled)return this.onclick?.()},showModal(){this.open=true},close(){this.open=false},get lastElementChild(){return kids.at(-1)},get firstElementChild(){return kids[0]}}}
 for(let m of html.matchAll(/\bid="([^"]+)"/g))ids[m[1]]=el()
 const ctx=vm.createContext({console,URLSearchParams,location:{search:query},navigator:{onLine:true},document:{body:el(),documentElement:el(),hidden:false,getElementById:id=>{assert(ids[id],id);return ids[id]},createDocumentFragment:()=>Object.assign(el(),{frag:true}),createElement:el,querySelector:()=>el(),querySelectorAll:()=>[],addEventListener(){},removeEventListener(){}},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{if(fail&&k.includes(fail))throw Error('quota');store[k]=v}},addEventListener(k,f){(events[k]??=[]).push(f)},removeEventListener(k,f){events[k]=events[k]?.filter(x=>x!==f)},matchMedia:()=>({matches:true}),performance:{now:()=>ms},setInterval(f){clock.set(++counter,f);return counter},clearInterval(k){clock.delete(k)},setTimeout(){},clearTimeout(){},scrollTo(){},requestAnimationFrame(){}})
 ctx.window=ctx
 for(let file of ['engine','capacity','difficulty','stages','rewards','ads','app']){
 let src=fs.readFileSync(file+'.js','utf8')
 if(file==='app')src=src.replace(/\}\)\(\);\s*$/,'globalThis.api={openFixed,openDaily,openEndless,perform,save,requestHint,read:()=>({p,s,h,history,records,goal,lastBoardSaveOK,dailyV2Dates,themeEarned,earned,adBusy}),ad,hintWallet};})();')
 vm.runInContext(src,ctx,{filename:file+'.js'})
 }
 return {ids,...ctx.api,advance(n){ms+=n;for(let f of clock.values())f()},offline(){ctx.navigator.onLine=false;for(let f of events.offline||[])f()},get:q=>vm.runInContext(q,ctx)}
}
module.exports=launch
if(require.main===module){const t=launch();t.openFixed(0,1);console.log(t.read().goal)}
