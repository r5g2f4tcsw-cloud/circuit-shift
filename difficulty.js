/* v0.7.8 opt-in difficulty profiles; legacy generators unchanged. */
const Difficulty=(()=>{
 const C=Circuit;
 const profiles=[[{n:3},{n:4},{n:5},{n:6}],[{n:4},{n:5},{n:6},{n:7}],[{n:4,switches:3},{n:5,switches:5},{n:6,switches:7},{n:7,switches:10}],[{n:5,switches:4},{n:6,switches:6},{n:7,switches:8},{n:7,switches:11}],[{n:3,slide:8},{n:4,slide:12},{n:5,slide:18},{n:6,slide:25}],[3,4,6,7],[{n:4,diodes:4},{n:5,diodes:6},{n:6,diodes:9},{n:7,diodes:11}],[{n:5,switches:3,diodes:3,slide:10},{n:6,switches:5,diodes:5,slide:16},{n:7,switches:6,diodes:6,slide:25},{n:7,switches:8,diodes:8,slide:34}]];
 function make(m,b,r=Math.random){const cfg=profiles[m][b];return m===5?Capacity.make(r,cfg):C.generate(m,r,cfg);}
 function random(m,tier,r=Math.random){if(tier===0)return m===5?Capacity.make(r,2+Math.floor(r()*4)):C.generate(m,r);return make(m,tier===1?1:3,r);}
 return {profiles,make,random};
})();
if(typeof module!=='undefined')module.exports=Difficulty;
