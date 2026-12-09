/* Daily v1 is stable across devices (JST). Never change the v1 seed/engine. */
const Rewards=(()=>{
 const START='2026-12-09',DAY=86400000;
 const dateKey=(now=Date.now())=>new Date(now+9*3600000).toISOString().slice(0,10);
 const shift=(key,n)=>new Date(Date.parse(key+'T00:00:00Z')+n*DAY).toISOString().slice(0,10);
 const valid=(key,today=dateKey())=>typeof key==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(key)&&key>=START&&key<=today&&Number.isFinite(Date.parse(key))&&shift(key,0)===key;
 function hash(text){let v=2166136261;for(const c of text)v=Math.imul(v^c.charCodeAt(0),16777619);return v>>>0;}
 function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
 const pools=[[0,5],[1,2,4,6],[3,7]];
 const tiers=['初級','中級','上級'];
 function modeFor(day,i){return pools[i][hash('daily-v1-mode:'+day+':'+i)%pools[i].length];}
 function make(day,i){const m=modeFor(day,i),r=rng(hash('daily-v1-board:'+day+':'+i));const candidates=[];for(let k=0;k<5;k++){const p=m===5&&day>='2026-12-10'?Capacity.make(r,2):Circuit.generate(m,r),plan=Circuit.solution(p,p.initial);if(!Circuit.status(p,p.initial).win&&plan.actions.length)candidates.push({p,cost:plan.cost});}if(!candidates.length)throw Error('Daily generation failed');candidates.sort((a,b)=>a.cost-b.cost);return candidates[i===0?0:i===1?Math.floor(candidates.length/2):candidates.length-1].p;}
 const key=(day,i)=>day+':'+i;
 function complete(records,day){return [0,1,2].every(i=>!!records[key(day,i)]);}
 function totals(records,today=dateKey()){const dates=[...new Set(Object.keys(records).map(k=>k.slice(0,10)))].filter(d=>valid(d,today)&&complete(records,d));let d=dates.includes(today)?today:shift(today,-1),streak=0;while(dates.includes(d)){streak++;d=shift(d,-1);}return {days:dates.length,streak,dates};}
 const themes=[
 {name:'ORIGINAL',bg:'#101923',panel:'#182633',tile:'#1a2a39',board:'#0b141e',line:'#32495a',a:'#5ce3bd',b:'#7db6ff',idle:'#8499ad',text:'#e5edf5',muted:'#9aafbf',need:'初期テーマ',stars:0},
 {name:'NEON',bg:'#20132e',panel:'#352044',tile:'#342440',board:'#140e20',line:'#614e76',a:'#e887fc',b:'#72e5f2',idle:'#a69bb9',text:'#f7eaff',muted:'#cfbade',need:'星30個',stars:30},
 {name:'MINIMAL',bg:'#e9e9e3',panel:'#f5f5f0',tile:'#d4d9d7',board:'#f6f6f2',line:'#829a96',a:'#237f6c',b:'#345bb1',idle:'#52686b',text:'#203438',muted:'#405c61',need:'星60個',stars:60,light:true},
 {name:'CYBER',bg:'#101522',panel:'#222b40',tile:'#283249',board:'#080d17',line:'#485775',a:'#e6db66',b:'#54b4f5',idle:'#8e9db5',text:'#e6edf8',muted:'#adb9d1',need:'星120個',stars:120},
 {name:'SAKURA',bg:'#30212d',panel:'#48323f',tile:'#493746',board:'#21141e',line:'#765669',a:'#f7b0c8',b:'#bdaaf7',idle:'#bca7b8',text:'#fff0f5',muted:'#ddc3d4',need:'デイリー7日達成',days:7},
 {name:'GOLD',bg:'#211e19',panel:'#393229',tile:'#393229',board:'#14120f',line:'#73634a',a:'#eaca77',b:'#f5eed6',idle:'#b5a48b',text:'#fff0d6',muted:'#dac5a7',need:'星300個',stars:300}
 ];
 function available(t,a,d){return t.days?d>=t.days:a>=t.stars;}
 function achievements(records,daily,stats,modes,today=dateKey()){
 const fixed=Object.values(records),dr=Object.values(daily),stars=fixed.reduce((n,r)=>n+r.stars,0),cleared=fixed.length,days=totals(daily,today).days;const rows=[];
 const add=(id,title,desc,value,target)=>rows.push({id,title,desc,value:Math.min(value,target),target,done:value>=target});
 add('first','FIRST POWER','初めてクリア',cleared+dr.length+(stats.endlessWins||0),1);
 add('perfect','PERFECT CIRCUIT','初めて星3を獲得',fixed.filter(r=>r.stars===3).length+dr.filter(r=>r.stars===3).length,1);
 add('moves100','ENGINEER','総操作100手',stats.moves||0,100);add('moves500','EXPERT HANDS','総操作500手',stats.moves||0,500);add('play3','REGULAR','3日プレイ',stats.days?.length||0,3);
 for(const n of [10,25,50,100,200,400])add('clear'+n,'CLEAR '+n,'固定ステージ'+n+'問クリア',cleared,n);
 for(const n of [30,60,120,300,1200])add('stars'+n,'STARS '+n,'固定ステージで星'+n+'個',stars,n);
 modes.forEach((m,i)=>add('mode'+i,m.name+' MASTER','このモードの固定50問クリア',Object.keys(records).filter(k=>k.startsWith(i+':')).length,50));
 for(const n of [1,3,7,14,30,100])add('daily'+n,'DAILY '+n,'デイリー'+n+'日分達成',days,n);
 return rows;}
 return {START,dateKey,shift,valid,tiers,modeFor,make,key,complete,totals,themes,available,achievements};
})();
if(typeof module!=='undefined')module.exports=Rewards;
