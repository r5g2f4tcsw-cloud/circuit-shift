/* Capacity v2: independent bus-routing generator, old engine retained for legacy daily. */
const Capacity=(()=>{
const C=Circuit;
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
function make(r,tier=4){
 const n=tier===0?3:tier<=2?4:tier<=5?5:tier===6?6:7, buses=tier>=4?3:2, rows=Array.from({length:buses},(_,i)=>i*2), sources=[1,2,4];
 for(let attempt=0;attempt<1000;attempt++){
 const cells=[], choices=[]; const add=(x,y,t)=>{cells.push({x,y,t});};
 // Each source feeds a distinct backbone. Shared loads can connect to either adjacent backbone.
 const possible=[];for(let b=0;b<buses-1;b++)for(let x=1;x<n;x++)possible.push({x,y:b*2+1,b});
 const want=tier===0?2:tier===1?2:tier===2?3:tier===3?4:tier===4?6:tier===5?8:tier===6?10:12;
 for(let i=possible.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[possible[i],possible[j]]=[possible[j],possible[i]];}
 const loads=possible.slice(0,want).sort((a,b)=>a.y-b.y||a.x-b.x).map((a,i)=>({...a,d:1+Math.floor(r()*(tier===0?4:tier>=6?18:9)),side:r()<.5?0:1}));
 if(tier===0){loads[0].d=2;loads[1].d=3;loads[0].side=0;loads[1].side=1;}
 const caps=Array(buses).fill(0);for(const l of loads)caps[l.b+l.side]+=l.d;if(caps.some(x=>!x))continue;
 // Count feasible assignments (all supply exactly used). Prefer constrained instances.
 let solutions=0;for(let m=0;m<(1<<loads.length);m++){let use=Array(buses).fill(0);loads.forEach((l,i)=>use[l.b+((m>>i)&1)]+=l.d);if(use.every((v,i)=>v===caps[i]))solutions++;}
 if(solutions>(tier<4||tier>=6?1:3))continue;
 const turn=Math.floor(r()*4),mirror=r()<.5;
 const xy=(x,y)=>{if(mirror)x=n-1-x;for(let i=0;i<turn;i++)[x,y]=[n-1-y,x];return y*n+x;};
 const mask=m=>{let z=0;for(let d of C.bits(m)){if(mirror)d=(4-d)%4;z|=1<<((d+turn)%4);}return z;};
 function tile(opts,kind='wire',source=0,sink=0,demand=0,capacity=null){return {source,sink,kind,demand,capacity,opts:opts.map(v=>({mask:mask(v)}))};}
 for(let b=0;b<buses;b++){
  const y=rows[b];add(0,y,tile([2],'source',sources[b],0,0,caps[b]));
  for(let x=1;x<n;x++){
   const backbone=x===n-1?8:10;const above=loads.find(l=>l.x===x&&l.y===y-1),below=loads.find(l=>l.x===x&&l.y===y+1);let selected=backbone|(above&&above.side===1?1:0)|(below&&below.side===0?4:0),opts=[selected];
   for(let k=0;k<4;k++){if((k&1)&&!above||(k&2)&&!below)continue;let v=backbone|(k&1?1:0)|(k&2?4:0);if(!opts.includes(v))opts.push(v);}
   add(x,y,tile(opts,opts.length>1?'switch':'wire'));
  }
 }
 for(const l of loads)add(l.x,l.y,tile(l.side===0?[1,4]:[4,1],'sink',0,3,l.d));
 const pos=Array(n*n).fill(-2),tiles=[];for(const {x,y,t} of cells){pos[xy(x,y)]=tiles.length;tiles.push(t);}
 const p={n,mode:5,capacityV2:true,tiles,target:{pos,ori:tiles.map(()=>0)},scramble:[],assignmentCount:solutions};
 const initial=C.clone(p.target); // Start from a physically connected but overloaded assignment, then disturb some switches on harder boards.
 const wrong=loads.slice();const flips=tier===0?1:Math.min(loads.length,1+Math.floor(tier/2)+Math.floor(r()*2)+(tier>=6?3:0));
 for(let i=wrong.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[wrong[i],wrong[j]]=[wrong[j],wrong[i]];}
 for(const l of wrong.slice(0,flips)){
  const id=pos[xy(l.x,l.y)];initial.ori[id]=1;
 }
 // Orient bus branches to match the flipped device positions.
 for(let b=0;b<buses;b++)for(let x=1;x<n;x++){
  const id=pos[xy(x,rows[b])],t=tiles[id];let desired=x===n-1?8:10;
  for(const l of loads.filter(l=>l.x===x)){const side=l.side^initial.ori[pos[xy(l.x,l.y)]];if(l.b+side===b)desired|=side===0?4:1;}
  initial.ori[id]=t.opts.findIndex(o=>o.mask===mask(desired));
 }
 if(C.status(p,initial).win||!C.status(p,initial).overload.length)continue;
 if(tier>=2){const ids=tiles.map((t,i)=>t.kind==='switch'?i:-1).filter(i=>i>=0);for(let k=0;k<(tier>=6?tier+4:tier-1);k++){const id=ids[Math.floor(r()*ids.length)];initial.ori[id]=(initial.ori[id]+1)%tiles[id].opts.length;}}
 p.initial=initial;if(C.status(p,p.initial).win)continue;
 return p;
 }
 throw Error('Capacity v2 generation failed');
}
const tierFor=n=>n===1?0:n<=10?1:n<=20?2:n<=30?3:n<=40?4:5;
let catalog=[{"seed":2654435769,"cost":3,"exact":true},{"seed":2800415841,"cost":3,"exact":true},{"seed":3722896384,"cost":3,"exact":true},{"seed":4018749642,"cost":3,"exact":true},{"seed":1660167131,"cost":3,"exact":true},{"seed":1547161271,"cost":6,"exact":true},{"seed":1843014529,"cost":6,"exact":true},{"seed":111059303,"cost":6,"exact":true},{"seed":3687975615,"cost":6,"exact":true},{"seed":942116147,"cost":6,"exact":true},{"seed":1693141343,"cost":7,"exact":true},{"seed":3777452757,"cost":7,"exact":true},{"seed":792242961,"cost":7,"exact":true},{"seed":679237101,"cost":8,"exact":true},{"seed":1214440687,"cost":8,"exact":true},{"seed":4016803085,"cost":8,"exact":true},{"seed":1658220574,"cost":8,"exact":true},{"seed":3446678730,"cost":8,"exact":true},{"seed":3594605359,"cost":8,"exact":true},{"seed":3742531988,"cost":8,"exact":true},{"seed":2226398372,"cost":8,"exact":true},{"seed":790296404,"cost":8,"exact":true},{"seed":3353308474,"cost":8,"exact":true},{"seed":198589888,"cost":9,"exact":true},{"seed":973143802,"cost":9,"exact":true},{"seed":733793474,"cost":9,"exact":true},{"seed":2670178259,"cost":9,"exact":true},{"seed":2818104888,"cost":9,"exact":true},{"seed":72245420,"cost":9,"exact":true},{"seed":1860703576,"cost":9,"exact":true},{"seed":971197245,"cost":9,"exact":true},{"seed":2428881374,"cost":9,"exact":true},{"seed":3773559643,"cost":10,"exact":true},{"seed":992779406,"cost":10,"exact":true},{"seed":1562903761,"cost":11,"exact":true},{"seed":3259938218,"cost":11,"exact":true},{"seed":1858757019,"cost":12,"exact":true},{"seed":2133028116,"cost":13,"exact":true},{"seed":3294858987,"cost":14,"exact":true},{"seed":3625633014,"cost":16,"exact":true},{"seed":638476661,"cost":16,"exact":true},{"seed":1652380903,"cost":16,"exact":true},{"seed":3976042645,"cost":16,"exact":true},{"seed":1708883833,"cost":16,"exact":true},{"seed":1743804602,"cost":17,"exact":true},{"seed":2666285145,"cost":18,"exact":true},{"seed":1025753618,"cost":18,"exact":true},{"seed":1948234161,"cost":18,"exact":true},{"seed":251199704,"cost":19,"exact":true},{"seed":3292912430,"cost":19,"exact":true}]; // populated by release builder below
return {make,rng,tierFor,catalog,stage:n=>make(rng(catalog[n-1].seed),tierFor(n)),random:()=>make(Math.random,2+Math.floor(Math.random()*4))};
})();
if(typeof module!=='undefined')module.exports=Capacity;
