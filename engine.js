/* Circuit Shift 0.3 — independent deterministic game engine. */
const Circuit = (()=>{
'use strict';
const D=[[0,-1],[1,0],[0,1],[-1,0]], modes=[
 {name:'CLASSIC',n:3,colors:1,switches:0,diodes:0},
 {name:'DUAL',n:4,colors:2,switches:0,diodes:0},
 {name:'SWITCH',n:4,colors:1,switches:2,diodes:0},
 {name:'FUSION',n:5,colors:2,switches:3,diodes:0},
 {name:'SHIFT',n:3,colors:1,switches:0,diodes:0,slide:5},
 {name:'CAPACITY',n:4,colors:2,capacity:true,template:true},
 {name:'LINK',n:4,colors:1,switches:0,diodes:3},
 {name:'MASTER',n:5,colors:2,switches:2,diodes:2,slide:7,capacity:true}
];
const rot=m=>((m<<1)&15)|(m>>3), bits=m=>D.map((_,d)=>d).filter(d=>m&(1<<d)), nb=(n,i,d)=>{const x=i%n+D[d][0],y=Math.floor(i/n)+D[d][1];return x>=0&&x<n&&y>=0&&y<n?y*n+x:-1}, opposite=d=>(d+2)%4;
const clone=s=>({pos:s.pos.slice(),ori:s.ori.slice()});
const samePos=(a,b)=>a.every((v,i)=>v===b[i]);
const pick=(arr,rng)=>arr[Math.floor(rng()*arr.length)];
function options(mask,source=0,alt=0,diode=null){if(source)return [{mask}];if(alt)return [{mask},{mask:alt}];let opts=[];for(let k=0;k<4;k++){let o={mask};if(diode){o.input=(diode[0]+k)%4;o.output=(diode[1]+k)%4;}if(!opts.some(x=>x.mask===o.mask&&x.input===o.input&&x.output===o.output))opts.push(o);mask=rot(mask);}return opts}
function tile(mask,{source=0,sink=0,alt=0,diode=null,demand=0,capacity=null}={}){return {source,sink,kind:source?'source':sink?'sink':alt?'switch':diode?'diode':'wire',demand,capacity,opts:options(mask,source,alt,diode)}}
function status(p,s){if(p.capacityV2)return statusCapacity(p,s);const {n,tiles}=p,{pos,ori}=s,N=pos.length,live=Array(N).fill(0),q=[],opts=pos.map(id=>id>=0?tiles[id].opts[ori[id]]:null);let open=0,wrong=0,short=0,total=0,powered=0,dead=0;const used=[0,0,0],caps=[null,null,null];for(let i=0;i<N;i++){const id=pos[i];if(id<0)continue;const t=tiles[id],o=opts[i];if(t.source){live[i]=t.source;q.push(i);caps[t.source]=t.capacity;}for(const d of bits(o.mask)){const j=nb(n,i,d);if(j<0||!opts[j]||!(opts[j].mask&(1<<opposite(d))))open++;}}
for(let k=0;k<q.length;k++){const i=q[k],a=opts[i];for(const d of bits(a.mask)){if(a.output!==undefined&&a.output!==d)continue;const j=nb(n,i,d),b=j>=0?opts[j]:null;if(!b||!(b.mask&(1<<opposite(d)))||(b.input!==undefined&&b.input!==opposite(d)))continue;const v=live[j]|live[i];if(v!==live[j]){live[j]=v;q.push(j);}}}
for(let i=0;i<N;i++){if(pos[i]<0)continue;const t=tiles[pos[i]],v=live[i];if(v===3)short++;if(!v)dead++;if(t.sink){total++;if((v===1||v===2)&&(t.sink===3||v===t.sink)){powered++;used[v]+=t.demand;}else if(v)wrong++;}}
const overload=[1,2].filter(c=>caps[c]!==null&&used[c]>caps[c]);return {live,open,wrong,short,total,powered,dead,used,caps,overload,win:open===0&&wrong===0&&short===0&&dead===0&&powered===total&&overload.length===0};}
// v2 capacity uses source bits 1,2,4; combined bits are displayed as a fault.
function statusCapacity(p,s){const {n,tiles}=p,{pos,ori}=s,N=pos.length,live=Array(N).fill(0),q=[],opts=pos.map(id=>id>=0?tiles[id].opts[ori[id]]:null),used=[0,0,0,0,0],caps=[null,null,null,null,null];let open=0,wrong=0,short=0,total=0,powered=0,dead=0;
for(let i=0;i<N;i++){if(pos[i]<0)continue;const t=tiles[pos[i]];if(t.source){live[i]=t.source;caps[t.source]=t.capacity;q.push(i);}for(const d of bits(opts[i].mask)){const j=nb(n,i,d);if(j<0||!opts[j]||!(opts[j].mask&(1<<opposite(d))))open++;}}
for(let k=0;k<q.length;k++){const i=q[k];for(const d of bits(opts[i].mask)){const j=nb(n,i,d);if(j<0||!opts[j]||!(opts[j].mask&(1<<opposite(d))))continue;const v=live[j]|live[i];if(v!==live[j]){live[j]=v;q.push(j);}}}
for(let i=0;i<N;i++){if(pos[i]<0)continue;const t=tiles[pos[i]],v=live[i];if(v&&![1,2,4].includes(v))short++;if(!v)dead++;if(t.sink){total++;if([1,2,4].includes(v)){powered++;used[v]+=t.demand;}else if(v)wrong++;}}
const overload=[1,2,4].filter(c=>caps[c]!==null&&used[c]>caps[c]);return {live:live.map(v=>[0,1,2,4].includes(v)?v:3),open,wrong,short,total,powered,dead,used,caps,overload,win:open===0&&wrong===0&&short===0&&dead===0&&powered===total&&overload.length===0};}
function finish(p,rng,config=null){const cfg=config||modes[p.mode];let s=clone(p.target);p.scramble=[];if(cfg.slide){let prev=-1;for(let k=0;k<cfg.slide;k++){let blank=s.pos.indexOf(-1),valid=D.map((_,d)=>nb(p.n,blank,d)).filter(i=>i>=0&&s.pos[i]>=0&&!p.tiles[s.pos[i]].source);if(valid.length>1)valid=valid.filter(i=>i!==prev);if(!valid.length)break;let i=pick(valid,rng);[s.pos[i],s.pos[blank]]=[s.pos[blank],s.pos[i]];p.scramble.push([i,blank]);prev=blank;}}
for(let id=0;id<p.tiles.length;id++)s.ori[id]=Math.floor(rng()*p.tiles[id].opts.length);if(status(p,s).win){let id=p.tiles.findIndex(t=>t.sink&&t.opts.length>1);s.ori[id]=(s.ori[id]+1)%p.tiles[id].opts.length;}p.initial=s;return p;}
function capacityTemplate(mode,rng){const n=4,N=16,turns=Math.floor(rng()*4),mirror=rng()<.5,flip=rng()<.5,swap=rng()<.5;
const transform=(x,y)=>{if(mirror)x=n-1-x;for(let k=0;k<turns;k++)[x,y]=[n-1-y,x];return y*n+x;};const maskTransform=m=>{let v=0;for(let d of bits(m)){if(mirror)d=(4-d)%4;d=(d+turns)%4;v|=1<<d;}return v;};
// Four two-way switches support two physically valid routings. Only one fits the source budgets.
const lo=1+Math.floor(rng()*3),hi=lo+1+Math.floor(rng()*3),a=swap?2:1,b=swap?1:2;
const top=flip?hi:lo,bottom=flip?lo:hi;
const entries=[ [0,1,2,{source:a,capacity:top}], [3,2,8,{source:b,capacity:bottom}], [2,0,4,{sink:3,demand:top}], [1,3,1,{sink:3,demand:bottom}], [1,1,10,{alt:12}], [2,1,9,{alt:5}], [1,2,6,{alt:5}], [2,2,10,{alt:3}] ];
// top/bottom horizontal pairing; optionally choose vertical as target, with capacities swapped.
const vertical=rng()<.5;if(vertical){entries[0][3].capacity=bottom;entries[1][3].capacity=top;for(let i=4;i<8;i++){let e=entries[i];[e[2],e[3].alt]=[e[3].alt,e[2]];}}
let pos=Array(N).fill(-2),tiles=[];for(const [x,y,m,t] of entries){pos[transform(x,y)]=tiles.length;tiles.push(tile(maskTransform(m),{...t,alt:t.alt?maskTransform(t.alt):0}));}return finish({n,mode,tiles,target:{pos,ori:tiles.map(()=>0)}},rng);}
function generate(mode,rng=Math.random,overrides=null){const cfg=overrides?{...modes[mode],...overrides}:modes[mode];if(!cfg)throw Error('unknown mode');if(cfg.template)return capacityTemplate(mode,rng);const {n,colors,switches,diodes}=cfg,N=n*n;for(let attempt=0;attempt<1000;attempt++){
 const roots=colors===1?[0]:[0,N-1],blank=cfg.slide? n-1:-1,owner=Array(N).fill(0),masks=Array(N).fill(0),parent=Array(N).fill(-1),edges=[];if(blank>=0)owner[blank]=-1;
 function add(i){for(let d=0;d<4;d++){let j=nb(n,i,d);if(j>=0&&!owner[j])edges.push([i,j,d]);}}roots.forEach((i,k)=>owner[i]=k+1);roots.forEach(add);let seen=roots.length;while(edges.length){let [i,j,d]=edges.splice(Math.floor(rng()*edges.length),1)[0];if(owner[j])continue;owner[j]=owner[i];parent[j]=i;masks[i]|=1<<d;masks[j]|=1<<opposite(d);seen++;add(j);}if(seen!==N-(blank>=0?1:0)||roots.some((_,k)=>owner.filter(v=>v===k+1).length<3))continue;
 let specs=masks.map((m,i)=>({source:roots.includes(i)?owner[i]:0,sink:m&&!roots.includes(i)&&bits(m).length===1?owner[i]:0,alt:0,diode:null,demand:0,capacity:null}));
 const middle=masks.map((m,i)=>i).filter(i=>masks[i]&&parent[i]>=0&&bits(masks[i]).length===2&&!specs[i].sink);if(middle.length<switches+diodes)continue;
 let sc=middle.filter(i=>bits(masks[i]).some(common=>D.some((_,d)=>!(masks[i]&(1<<d))&&nb(n,i,d)>=0&&nb(n,i,d)!==blank)));if(sc.length<switches)continue;
 for(let k=0;k<switches;k++){let i=pick(sc,rng),common=pick(bits(masks[i]),rng),other=pick(D.map((_,d)=>d).filter(d=>!(masks[i]&(1<<d))&&nb(n,i,d)>=0&&nb(n,i,d)!==blank),rng);specs[i].alt=(1<<common)|(1<<other);sc=sc.filter(j=>j!==i);}
 let dc=middle.filter(i=>!specs[i].alt);for(let k=0;k<diodes;k++){let i=pick(dc,rng);dc=dc.filter(j=>j!==i);let input=bits(masks[i]).find(d=>nb(n,i,d)===parent[i]);let output=bits(masks[i]).find(d=>d!==input);specs[i].diode=[input,output];}
 if(cfg.capacity){for(let c=1;c<=colors;c++){let sinks=specs.map((t,i)=>t.sink===c?i:-1).filter(i=>i>=0);for(let i of sinks)specs[i].demand=1+Math.floor(rng()*3);specs[roots[c-1]].capacity=sinks.reduce((sum,i)=>sum+specs[i].demand,0);specs[pick(sinks,rng)].sink=3;}}
 let pos=[],tiles=[];for(let i=0;i<N;i++){if(i===blank){pos.push(-1);continue;}pos.push(tiles.length);tiles.push(tile(masks[i],specs[i]));}let p={n,mode,tiles,target:{pos,ori:tiles.map(()=>0)}};if(!status(p,p.target).win)continue;return finish(p,rng,cfg);
}throw Error('generation failed');}
function act(p,s,a){if(!a||!Number.isInteger(a.i)||a.i<0||a.i>=s.pos.length)return null;const id=s.pos[a.i];if(id<0||p.tiles[id].source)return null;let out=clone(s);if(a.type==='rotate'){let len=p.tiles[id].opts.length;if(len<2)return null;const tile=p.tiles[id];
 if(tile.links){
   for(const group of tile.links){
     for(const member of p.groups[group]){
       const step=p.tiles[member].reverse?3:1;
       out.ori[member]=(out.ori[member]+step)%4;
     }
   }
 }else out.ori[id]=(out.ori[id]+1)%len;}else if(a.type==='slide'){let blank=s.pos.indexOf(-1);if(blank<0||!D.some((_,d)=>nb(p.n,a.i,d)===blank))return null;[out.pos[a.i],out.pos[blank]]=[out.pos[blank],out.pos[a.i]];}else return null;return out;}
// Exact minimum for fixed-position boards via constraint propagation + branch-and-bound.
// Each rotation is a clockwise tap, switches toggle. All compatible alternatives are considered.
function solveFixed(p,s,limit=50000){if(modes[p.mode].slide)return null;const N=s.pos.length,ids=s.pos,tiles=p.tiles,domains=ids.map((id,i)=>id<0?[]:tiles[id].opts.map((o,k)=>k).filter(k=>bits(tiles[id].opts[k].mask).every(d=>{let j=nb(p.n,i,d);return j>=0&&ids[j]>=0;})));let nodes=0,limited=false,best=null,bestCost=Infinity;const cost=(id,k)=>(k-s.ori[id]+tiles[id].opts.length)%tiles[id].opts.length;
 function evaluate(ori){let state={pos:ids,ori};if(!status(p,state).win)return;let c=ori.reduce((sum,k,id)=>sum+cost(id,k),0);if(c<bestCost){bestCost=c;best=ori.slice();}}
 if(samePos(ids,p.target.pos))evaluate(p.target.ori);
 function propagate(ds){let change=true;while(change){change=false;for(let i=0;i<N;i++){let id=ids[i];if(id<0)continue;for(let d=0;d<4;d++){let j=nb(p.n,i,d);if(j<0||ids[j]<0)continue;let allowed=0;for(let k of ds[j])allowed|=1<<((tiles[ids[j]].opts[k].mask>>opposite(d))&1);let next=ds[i].filter(k=>allowed&(1<<((tiles[id].opts[k].mask>>d)&1)));if(!next.length)return false;if(next.length!==ds[i].length){ds[i]=next;change=true;}}if(!ds[i].length)return false;}}return true;}
 function dfs(ds){if(nodes++>=limit){limited=true;return;}if(!propagate(ds))return;let lower=0,branch=-1;for(let i=0;i<N;i++){if(ids[i]<0)continue;lower+=Math.min(...ds[i].map(k=>cost(ids[i],k)));if(ds[i].length>1&&(branch<0||ds[i].length<ds[branch].length))branch=i;}if(lower>=bestCost)return;if(branch<0){let o=s.ori.slice();for(let i=0;i<N;i++)if(ids[i]>=0)o[ids[i]]=ds[i][0];evaluate(o);return;}for(let k of ds[branch].slice().sort((a,b)=>cost(ids[branch],a)-cost(ids[branch],b))){let next=ds.map(x=>x.slice());next[branch]=[k];dfs(next);if(limited)return;}}
 dfs(domains);return {cost:bestCost,ori:best,exact:!limited,nodes};}
function slideRoute(p,s,history){let path=[];const add=(a,b)=>{let last=path[path.length-1];if(last&&last[0]===b&&last[1]===a)path.pop();else path.push([a,b]);};for(let [a,b] of p.scramble)add(a,b);for(let h of history){if(h.a.type==='slide')add(h.a.i,h.before.pos.indexOf(-1));}return path.reverse().map(([a,b])=>({type:'slide',i:b}));}
function rotationPlan(p,s,ori){let out=[];for(let i=0;i<s.pos.length;i++){let id=s.pos[i];if(id<0)continue;let len=p.tiles[id].opts.length,steps=(ori[id]-s.ori[id]+len)%len;for(let k=0;k<steps;k++)out.push({type:'rotate',i});}return out;}
function linkedSolution(p,s,history){
 const actions=samePos(s.pos,p.target.pos)?[]:slideRoute(p,s,history);
 let current=s;
 for(const move of actions)current=act(p,current,move);
 // The first member is an independent clockwise control for each group.
 // Shared tiles receive both contributions, even after sliding.
 for(const [leader] of p.groups){
   const tap={type:'rotate',i:current.pos.indexOf(leader)};
   const steps=(4-current.ori[leader])%4;
   for(let i=0;i<steps;i++){
     current=act(p,current,tap);
     actions.push(tap);
   }
 }
 if(p.tiles.some((tile,i)=>tile.links&&current.ori[i]!==0))throw Error('Invalid link state');
 actions.push(...rotationPlan(p,current,p.target.ori));
 return {actions,cost:actions.length,exact:false};
}
function solution(p,s,history=[],limit=50000){if(p.groups&&!status(p,s).win)return linkedSolution(p,s,history);if(status(p,s).win)return {actions:[],exact:true,cost:0};if(!modes[p.mode].slide){let x=solveFixed(p,s,limit);let actions=rotationPlan(p,s,x.ori||p.target.ori);return {actions,exact:x.exact,cost:actions.length,nodes:x.nodes};}let moves=samePos(s.pos,p.target.pos)?[]:slideRoute(p,s,history),cur=clone(s);for(let a of moves){cur=act(p,cur,a);if(!cur)throw Error('invalid slide history');}if(!samePos(cur.pos,p.target.pos))throw Error('slide history not reversible');let actions=moves.concat(rotationPlan(p,cur,p.target.ori));return {actions,exact:false,cost:actions.length};}
function difficulty(p,plan){const special=p.tiles.filter(t=>t.kind==='switch'||t.kind==='diode').length+(modes[p.mode].slide?2:0)+(modes[p.mode].capacity?2:0);let score=plan.cost+special*2+(p.n-3)*2;return score<=9?'初級':score<=20?'中級':score<=34?'上級':'達人';}
return {D,modes,bits,nb,rot,clone,status,generate,act,solution,solveFixed,difficulty,tile,options,samePos};})();
if(typeof module!=='undefined'&&module.exports)module.exports=Circuit;
