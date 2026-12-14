process.chdir(require('path').resolve(__dirname,'..'));require('./base079.cjs')
let rand=rng(124678),seen=new Map
for(let i=0;i<365*3+2400;i++){
let d=i<1095?R.shift('2026-12-14',Math.floor(i/3)):'random',t=i%3,m=Math.floor((i-1095)/300)
try{
let p=d=='random'?Difficulty.random(m,t,rand):R.make(d,t),s=p.initial,l=C.solution(p,s),sig=signature(p),dup=seen.get(sig)||'',h=[]
if(d!='random'){assert.deepStrictEqual(p,R.make(d,t));seen.set(sig,d)}
assert(!C.status(p,s).win)
for(let a of l.actions)s=C.act(p,s,a)
assert(C.status(p,s).win)
console.log([d,t,p.mode,l.cost,+l.exact,dup,p.n,l.nodes||0].join(','))
}catch(e){process.exitCode=1;console.error(i,d,t,m,e.message)}
}
