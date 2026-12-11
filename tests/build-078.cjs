// Historical candidate-selection prototype, NOT a release rebuild tool. Final CAPACITY band 0 was reselected after this pass.
if(require.main===module)throw Error("Published catalog is frozen; do not regenerate.");
const fs=require('fs'),vm=require('vm'),C=global.Circuit=require('../engine.js'),Cap=global.Capacity=require('../capacity.js'),D=global.Difficulty=require('../difficulty.js'),{rng,signature}=require('./build-stages.cjs');
const old=vm.runInNewContext(fs.readFileSync('../stages.js','utf8')+'\nCampaign',{Circuit:C,Capacity:Cap});
const catalog=[];for(let m=0;m<8;m++){
 const entries=old.catalog[m].slice(0,5).map(e=>({...e,legacy:true})),seen=new Set(Array.from({length:5},(_,i)=>signature(old.make(m,i+1))));
 for(let b=0;b<4;b++){
  const size=[10,15,15,5][b],start=entries.length,prev=entries.at(-1).cost,pool=[];
  for(let i=0;i<(m===5?120:150);i++){
   const seed=(Math.imul(i+1,2654435761)+Math.imul(m+7,2246822519)+Math.imul(b+2,1597334677))>>>0;
   try{let p=D.make(m,b,rng(seed)),plan=C.solution(p,p.initial);if(plan.cost<prev||!plan.cost||(!plan.exact&&![4,7].includes(m)))continue;let k=signature(p);if(seen.has(k))continue;seen.add(k);pool.push({seed,cost:plan.cost,exact:plan.exact,band:b});}catch(e){}
  }
  pool.sort((a,b)=>a.cost-b.cost||a.seed-b.seed);if(pool.length<size)throw Error('pool '+m+' '+b+' '+pool.length+' prev '+prev);
  for(let i=0;i<size;i++){let q=b===3? .45+.55*i/(size-1): .12+.62*i/(size-1);entries.push(pool[Math.min(pool.length-size+i,Math.max(i,Math.round(q*(pool.length-size))+i))]);}
  console.log(m,b,pool.length,entries[start].cost,entries.at(-1).cost);
 }
 catalog.push(entries);
}
fs.writeFileSync('../stages.js',`/* Campaign revision 2: first five unchanged, stages 6–50 strengthened. */\nconst Campaign=(()=>{const catalog=${JSON.stringify(catalog)};function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}return {catalog,make:(m,n)=>{const e=catalog[m][n-1];return e.legacy?(m===5?Capacity.stage(n):Circuit.generate(m,rng(e.seed))):Difficulty.make(m,e.band,rng(e.seed));}};})();\n`);
