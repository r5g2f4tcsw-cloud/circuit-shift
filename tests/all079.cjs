const launch=require('./ui079.cjs'),assert=require('assert/strict'),C=require('../engine.js')
let store={},t=launch(store,'?ads=A'),steps=0
for(let m=0;m<8;m++)for(let i=1;i<=50;i++){
 t.openFixed(m,i)
 let {p,s,goal}=t.read(),sol=C.solution(p,s)
 assert.equal(p.mode,m)
 for(const a of sol.actions){t.perform(a,false);steps++}
 assert.equal(t.read().records[m+':'+i].stars,3)
 if(i===50)t=launch(store)
}
assert.equal(Object.keys(t.read().records).length,400)
assert.equal(Object.values(t.read().records).reduce((a,r)=>a+r.stars,0),1200)
console.log({steps,cleared:400,stars:1200})
