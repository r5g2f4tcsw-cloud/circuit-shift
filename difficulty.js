/* v0.7.8 opt-in difficulty profiles; legacy generators unchanged. */
const Difficulty=(()=>{
 const C=Circuit;
 const profiles=[[{n:3},{n:4},{n:5},{n:6}],[{n:4},{n:5},{n:6},{n:7}],[{n:4,switches:3},{n:5,switches:5},{n:6,switches:7},{n:7,switches:10}],[{n:5,switches:4},{n:6,switches:6},{n:7,switches:8},{n:7,switches:11}],[{n:3,slide:8},{n:4,slide:12},{n:5,slide:18},{n:6,slide:25}],[3,4,6,7],[{n:4,diodes:4},{n:5,diodes:6},{n:6,diodes:9},{n:7,diodes:11}],[{n:5,switches:3,diodes:3,slide:10},{n:6,switches:5,diodes:5,slide:16},{n:7,switches:6,diodes:6,slide:25},{n:7,switches:8,diodes:8,slide:34}]];
 function make(m,b,r=Math.random){const cfg=profiles[m][b];return m===5?Capacity.make(r,cfg):C.generate(m,r,cfg);}
 function linked(mode,level,r=Math.random){
   const master=mode===7;
   const band=level<=5?0:level<=15?1:level<=30?2:level<=45?3:4;
   const n=(master?[4,5,5,6,7]:[3,4,5,6,7])[band];
   const count=[1,2,2,3,4][band];
   const size=band>=2?3:2;
   for(let trial=0;trial<100;trial++){
     const board=C.generate(mode,r,{n,diodes:0,switches:master?[1,2,3,4,5][band]:0,
       slide:master?[3,6,10,14,20][band]:0});
     const ids=board.tiles.map((_,i)=>i).filter(i=>board.tiles[i].opts.length===4);
     if(ids.length<size*count)continue;
     board.groups=[];
     for(let group=0;group<count;group++){
       const members=[];
       for(let k=0;k<size;k++){
         const id=ids.splice(Math.floor(r()*ids.length),1)[0];
         members.push(id);
         const tile=board.tiles[id];
         tile.links=[group];
         tile.reverse=level>=26&&k===size-1;
         board.initial.ori[id]=0;
       }
       board.groups.push(members);
     }
     if(level>=36){
       const shared=board.groups[0][1];
       board.tiles[shared].links.push(1);
       board.groups[1].push(shared);
     }
     for(const [leader] of board.groups){
       const steps=1+Math.floor(r()*3);
       for(let j=0;j<steps;j++){
         board.initial=C.act(board,board.initial,{type:'rotate',i:board.initial.pos.indexOf(leader)});
       }
     }
     if(!C.status(board,board.initial).win)return board;
   }
   throw Error('Linked generation failed');
 }
 // Match stage 50's reference route without altering linked groups or slide positions.
 function superEndless(r=Math.random){
   for(let attempt=0;attempt<50;attempt++){
     const p=linked(7,50,r);
     let delta=77-C.solution(p,p.initial).cost;
     const ids=p.tiles.map((_,i)=>i).filter(i=>!p.tiles[i].source&&!p.tiles[i].links&&p.tiles[i].opts.length>1);
     while(delta&&ids.length){
       const id=ids.splice(Math.floor(r()*ids.length),1)[0],len=p.tiles[id].opts.length;
       const old=(len-p.initial.ori[id])%len, desired=Math.max(0,Math.min(len-1,old+delta));
       p.initial.ori[id]=(len-desired)%len;
       delta-=desired-old;
     }
     if(!delta&&C.solution(p,p.initial).cost===77){p.superEndless=true;return p;}
   }
   throw Error('Could not generate Super Endless board');
 }
 function random(m,tier,r=Math.random){if(m===7)return superEndless(r);if(m===6)return linked(m,[4,20,46][tier],r);if(tier===0)return m===5?Capacity.make(r,2+Math.floor(r()*4)):C.generate(m,r);return make(m,tier===1?1:3,r);}
 return {profiles,make,random,linked,superEndless};
})();
if(typeof module!=='undefined')module.exports=Difficulty;
