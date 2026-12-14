const launch=require('./ui079.cjs')
require('./base079.cjs')
const key='circuit-shift-0.5-progress-v1'
const old={version:1,capacityRevision:2,campaignRevision:2,records:{},dailyRecords:{'2026-12-11:2':{best:30,stars:2}},earned:['first'],themeEarned:['GOLD'],last:{type:'fixed',mode:7,stage:40}}
for(let m=0;m<8;m++)for(let i=1;i<=50;i++)old.records[m+':'+i]={best:10,stars:2}
let store={[key]:JSON.stringify(old)}
let ui=launch(store)
let v=JSON.parse(store[key])
assert.equal(Object.keys(v.records).length,300)
assert.equal(Object.keys(v.archive792.records).length,100)
assert.equal(Object.keys(v.archive792.dailyRecords).length,1)
assert(v.themeEarned.includes('GOLD')&&v.earned.includes('first'))
ui.openFixed(6,1)
const first=ui.read().h
ui.ids['tutorial-toggle'].click()
ui.perform(first)
assert.equal(ui.read().history.length,0)
ui.ids['tutorial-close'].click()
while(ui.read().h)ui.perform(ui.read().h)
assert(launch(store).read().records['6:1'])
let random=rng(792)
for(const mode of [6,7])for(let level=1;level<=50;level++){
 const p=cam.make(mode,level)
 assert(p.groups.length&&!p.tiles.some(t=>t.kind==='diode'))
 let s=p.initial,h=[]
 for(let n=0;n<35;n++){
   const i=Math.floor(random()*s.pos.length)
   const a={i,type:random()<.25?'slide':'rotate'}
   const next=C.act(p,s,a)
   if(next){h.push({before:s,a});s=next}
 }
 for(const a of C.solution(p,s,h).actions)s=C.act(p,s,a)
 assert(C.status(p,s).win)
}
console.log('300 preserved, 100 archived, daily history retained, help lock, linked moves and hints passed')
