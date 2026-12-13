const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),launch=require('./ui079.cjs')
function build(base){const ctx=vm.createContext({});for(const f of ['engine','capacity','difficulty','stages','rewards'])vm.runInContext(fs.readFileSync(base+'/'+f+'.js','utf8'),ctx);return vm.runInContext('({Campaign,Rewards,Circuit})',ctx)}
const old=build(process.env.BASELINE_DIR),now=build('.'),same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b))
let lower=0,total=0
for(let m=0;m<8;m++)for(let i=1;i<=50;i++){
 const a=old.Campaign.make(m,i),b=now.Campaign.make(m,i)
 if(m!==4)same(a,b)
 else{same(a.target,b.target);same(a.tiles,b.tiles);assert(now.Circuit.solution(b,b.initial).cost<old.Circuit.solution(a,a.initial).cost);lower++}
}
for(let i=0;i<365;i++){
 let day=now.Rewards.shift('2026-12-13',i)
 for(let k=0;k<3;k++)same(old.Rewards.make(day,k),now.Rewards.make(day,k,false,true))
 let p=now.Rewards.make(day,2),n=now.Circuit.solution(p,p.initial).cost
 assert(n>=40&&n<=60);total+=n
}
let p=old.Campaign.make(4,29),a=old.Circuit.solution(p,p.initial).actions[0],s=old.Circuit.act(p,p.initial,a)
const key='circuit-shift-0.5-progress-v1',day='2026-12-15',data={version:1,capacityRevision:2,campaignRevision:2,records:{'4:28':{best:28,stars:3}},themeEarned:['GOLD'],earned:['first'],dailyRecords:{[day+':2']:{best:86,stars:3}},fixedSlot:{p,s,stage:29,level:29,history:[{a,before:p.initial}]},last:{type:'fixed',mode:4,stage:29}}
let store={[key]:JSON.stringify(data),'denki-musubi-ads-v1':JSON.stringify({group:'B',bonus:true})}
let t=launch(store);t.openFixed(4,29);same(t.read().s,s);assert.equal(t.read().goal.cost,33);assert(t.ad.hasBonus());assert(t.read().earned.includes('first'));assert(t.read().themeEarned.includes('GOLD'));assert(t.read().dailyV2Dates.includes(day))
t.openFixed(4,29,true);assert.equal(t.read().goal.cost,28);same(t.read().records,data.records);same(JSON.parse(store[key]).dailyRecords,data.dailyRecords)
console.log({unchanged:350,lower,retainedSlot:true,retainedAwards:true,dailyMean:total/365})
