const launch=require('./ui079.cjs')
require('./base079.cjs')
const key='circuit-shift-0.5-progress-v1'
function seed(stars,done=0){
 const records={}
 for(let i=0;stars>0;i++,stars-=3)records[Math.floor(i/50)+':'+(i%50+1)]={best:10,stars:Math.min(3,stars)}
 for(let i=0;i<done;i++)records['7:'+(50-i)]={best:100,stars:1}
 return {[key]:JSON.stringify({version:1,capacityRevision:2,campaignRevision:2,linkedRevision:1,records})}
}
for(const [j,v] of [50,150,250,350,450,550,650,750,900,1050].entries())for(const d of [-1,0]){
 const t=launch(seed(v+d),'?ads=A')
 t.ids['choose-stage'].click();t.ids['stage-modes'].children[7].click()
 for(let page=0;page<2;page++){
  if(page)t.ids['next-page'].click()
  t.ids['stage-grid'].children.forEach((b,i)=>assert.equal(b.disabled,page*25+i>=(j+1+d)*5))
 }
 assert(t.ids['super-game'].hidden)
}
function solve(t){
 const {p,s}=t.read()
 for(const a of C.solution(p,s).actions)t.perform(a,false)
 assert(C.status(t.read().p,t.read().s).win)
}
let t=launch(seed(50),'?ads=A')
t.openFixed(7,5);solve(t);t.ids['popup-next'].click()
assert(!t.ids['select-screen'].hidden)
assert(t.ids['stage-grid'].children[5].disabled)
t.openFixed(7,6);assert(!t.ids['select-screen'].hidden)
let store=seed(1050,49)
t=launch(store,'?ads=A');assert(t.ids['super-game'].hidden)
t.openFixed(7,1);assert(t.read().h);solve(t)
assert(t.ids['record-new'].textContent.includes('スーパー'))
t.ids['game-home'].click();assert(!t.ids['super-game'].hidden)
t.ids['super-game'].click();assert(t.read().p.superEndless)
assert(t.ids['mode-picker'].hidden)
t.perform(C.solution(t.read().p,t.read().s).actions[0],false)
const saved=JSON.stringify(t.read().s)
t=launch(store,'?ads=A');t.ids['continue-game'].click()
assert.equal(JSON.stringify(t.read().s),saved);assert.equal(t.read().history.length,1)
for(let i=0;i<3;i++){
 const {p,s,history}=t.read()
 for(const a of C.solution(p,s,history).actions)t.perform(a,false)
 assert(C.status(p,t.read().s).win)
 t.ids['popup-next'].click()
 assert(t.read().p!==p&&t.read().p.superEndless&&t.read().goal.cost===77)
}
t.ids['game-home'].click();t.ids['endless-game'].click();assert(t.read().p.mode!==7)
assert.equal(t.ids['endless-mode'].children.length,7)
for(let j=0;j<3650;j++)for(let i=0;i<3;i++)assert(R.modeFor(R.shift('2026-12-09',j),i)<7)
console.log('10 unlock boundaries, locked next, guide, 50 clears out of order, Super resume/advance, daily exclusions OK')
