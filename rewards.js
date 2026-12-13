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
 function make(day,i,legacy=false,v2=false){const m=modeFor(day,i),r=rng(hash('daily-v1-board:'+day+':'+i));if(!legacy&&!v2&&i===2&&day>='2026-12-13'&&typeof Difficulty!=='undefined'){
   // Stable daily seed. Avoid long 7x7 MASTER routes for the daily challenge.
   let best=null,gap=Infinity;
   for(let j=0;j<12;j++){
     const p=Difficulty.make(m,m===7?1:2,r),cost=Circuit.solution(p,p.initial).cost;
     if(cost>=40&&cost<=60)return p;
     if(cost>0&&Math.abs(cost-50)<gap){best=p;gap=Math.abs(cost-50);}
   }
   if(best)return best;
 }
 if(!legacy&&i===2&&day>='2026-12-12'&&typeof Difficulty!=='undefined')return Difficulty.make(m,3,r);const candidates=[];for(let k=0;k<5;k++){const p=m===5&&day>='2026-12-10'?Capacity.make(r,2):Circuit.generate(m,r),plan=Circuit.solution(p,p.initial);if(!Circuit.status(p,p.initial).win&&plan.actions.length)candidates.push({p,cost:plan.cost});}if(!candidates.length)throw Error('Daily generation failed');candidates.sort((a,b)=>a.cost-b.cost);return candidates[i===0?0:i===1?Math.floor(candidates.length/2):candidates.length-1].p;}
 const key=(day,i)=>day+':'+i;
 function complete(records,day){return [0,1,2].every(i=>!!records[key(day,i)]);}
 function totals(records,today=dateKey()){const dates=[...new Set(Object.keys(records).map(k=>k.slice(0,10)))].filter(d=>valid(d,today)&&complete(records,d));let d=dates.includes(today)?today:shift(today,-1),streak=0;while(dates.includes(d)){streak++;d=shift(d,-1);}return {days:dates.length,streak,dates};}
 const themes=[
 {
  "name": "ORIGINAL",
  "label": "和紙",
  "english": "Washi",
  "bg": "#F8F4EB",
  "panel": "#FFFAEF",
  "tile": "#EBE4D6",
  "board": "#F8F4EB",
  "line": "#A99A83",
  "a": "#284D81",
  "b": "#9D4B16",
  "c": "#5B357F",
  "idle": "#685F52",
  "text": "#283E50",
  "muted": "#625D53",
  "need": "初期テーマ",
  "stars": 0,
  "days": 0,
  "light": true,
  "amber": "#805500",
  "fault": "#A22435"
 },
 {
  "name": "CYBER",
  "label": "藍染",
  "english": "Aizome",
  "bg": "#142B45",
  "panel": "#1C3652",
  "tile": "#25425F",
  "board": "#10243A",
  "line": "#57718B",
  "a": "#EBDCC0",
  "b": "#72BDDF",
  "c": "#F5B769",
  "idle": "#9EADBF",
  "text": "#F0E7D8",
  "muted": "#C2D0DE",
  "need": "星120個",
  "stars": 120,
  "days": 0,
  "light": false,
  "amber": "#FFCF76",
  "fault": "#FF929A"
 },
 {
  "name": "SAKURA",
  "label": "桜",
  "english": "Sakura",
  "bg": "#F5E6E9",
  "panel": "#FFF5F6",
  "tile": "#EBD0D9",
  "board": "#F0DDE2",
  "line": "#AC8591",
  "a": "#9D3156",
  "b": "#36577D",
  "c": "#6D4B18",
  "idle": "#785565",
  "text": "#693B4B",
  "muted": "#714B59",
  "need": "今日の挑戦を7日分達成",
  "stars": 0,
  "days": 7,
  "light": true,
  "amber": "#805500",
  "fault": "#A22435"
 },
 {
  "name": "MATCHA",
  "label": "抹茶",
  "english": "Matcha",
  "bg": "#E7E9D7",
  "panel": "#F5F6EB",
  "tile": "#CED8B9",
  "board": "#DDE4CD",
  "line": "#8B9979",
  "a": "#335B36",
  "b": "#8A4119",
  "c": "#51427D",
  "idle": "#5F6B4F",
  "text": "#344D36",
  "muted": "#465742",
  "need": "星10個",
  "stars": 10,
  "days": 0,
  "light": true,
  "amber": "#805500",
  "fault": "#A22435"
 },
 {
  "name": "SUMI",
  "label": "墨",
  "english": "Sumi",
  "bg": "#202224",
  "panel": "#2C3031",
  "tile": "#383B3C",
  "board": "#17191A",
  "line": "#727675",
  "a": "#EBE8E0",
  "b": "#9DBACD",
  "c": "#E9B36C",
  "idle": "#A4A6A3",
  "text": "#E9E7E2",
  "muted": "#C1C4C0",
  "need": "星450個",
  "stars": 450,
  "days": 0,
  "light": false,
  "amber": "#FFCF76",
  "fault": "#FF929A"
 },
 {
  "name": "MOMIJI",
  "label": "紅葉",
  "english": "Momiji",
  "bg": "#F3E5CE",
  "panel": "#FFF4E3",
  "tile": "#E8CBA8",
  "board": "#F0DDBF",
  "line": "#AD8765",
  "a": "#922F20",
  "b": "#46551C",
  "c": "#4D4B89",
  "idle": "#735A44",
  "text": "#713D2B",
  "muted": "#6F4936",
  "need": "星180個",
  "stars": 180,
  "days": 0,
  "light": true,
  "amber": "#805500",
  "fault": "#A22435"
 },
 {
  "name": "MINIMAL",
  "label": "雪",
  "english": "Yuki",
  "bg": "#F4F7F9",
  "panel": "#FFFFFF",
  "tile": "#E0E8EE",
  "board": "#EAF0F4",
  "line": "#93A7B7",
  "a": "#285E8B",
  "b": "#854C28",
  "c": "#594078",
  "idle": "#526879",
  "text": "#304C62",
  "muted": "#465D70",
  "need": "星60個",
  "stars": 60,
  "days": 0,
  "light": true,
  "amber": "#805500",
  "fault": "#A22435"
 },
 {
  "name": "FUJI",
  "label": "藤",
  "english": "Fuji",
  "bg": "#EDE7F3",
  "panel": "#FAF6FF",
  "tile": "#DCD0E8",
  "board": "#E7DDEF",
  "line": "#A190B6",
  "a": "#63418D",
  "b": "#245F5C",
  "c": "#8C471D",
  "idle": "#695A7A",
  "text": "#514068",
  "muted": "#615272",
  "need": "星90個",
  "stars": 90,
  "days": 0,
  "light": true,
  "amber": "#805500",
  "fault": "#A22435"
 },
 {
  "name": "NEON",
  "label": "夜桜",
  "english": "Yozakura",
  "bg": "#211D35",
  "panel": "#302840",
  "tile": "#393047",
  "board": "#191629",
  "line": "#71617E",
  "a": "#F2A4C7",
  "b": "#91C8D4",
  "c": "#F0C66F",
  "idle": "#B2A4C1",
  "text": "#F5E5F1",
  "muted": "#D7C4D7",
  "need": "星30個",
  "stars": 30,
  "days": 0,
  "light": false,
  "amber": "#FFCF76",
  "fault": "#FF929A"
 },
 {
  "name": "GOLD",
  "label": "金箔",
  "english": "Kinpaku",
  "bg": "#211F19",
  "panel": "#302B20",
  "tile": "#3C3628",
  "board": "#171610",
  "line": "#817052",
  "a": "#E7C36C",
  "b": "#B7D1D9",
  "c": "#DCA7D8",
  "idle": "#B6AA91",
  "text": "#F3E3BB",
  "muted": "#D9CBAE",
  "need": "星300個",
  "stars": 300,
  "days": 0,
  "light": false,
  "amber": "#FFCF76",
  "fault": "#FF929A"
 }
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
