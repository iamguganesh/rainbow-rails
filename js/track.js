'use strict';
// ---- Track geometry: 3 lanes. Each lane: tunnel -> trunk -> junction -> 2 colored tracks -> 2 stations (6 stations) ----
const W=540,H=960;
const COLORS=['#ff4d4d','#3b82f6','#2ecc71','#ffd400','#a855f7','#ff8a1f','#ff6fb5','#22d3ee','#a1662f'];
const NAMES=['red','blue','green','yellow','purple','orange','pink','cyan','brown'];
// 9 stations (60px apart). Lane l owns stations l*3 (left), l*3+1 (straight), l*3+2 (right).
const SLOTX=[30,90,150,210,270,330,390,450,510],STATION_Y=815,LANEX=[90,270,450],JY=470,START_Y=190;
const J=LANEX.map(x=>({x,y:JY})); // junction positions
const P=(x,y)=>({x,y});
function mk(pts){const c=[0];for(let i=1;i<pts.length;i++)c.push(c[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));return{p:pts,c,len:c[c.length-1]};}
const TRUNK=LANEX.map(x=>mk([P(x,START_Y),P(x,JY)]));
const leaf=(jx,sx)=>mk([P(jx,JY),P(jx,JY+50),P(sx,JY+140),P(sx,STATION_Y)]);
// LF[lane][choice 0=left,1=straight,2=right] -> station slot = lane*3+choice (slot color = COLORS[slot])
const LF=LANEX.map((x,l)=>[0,1,2].map(c=>leaf(x,SLOTX[l*3+c])));
const ALL_PATHS=[...TRUNK,...LF.flat()]; // index 3+slot = that station's track
// Position + direction at distance d along a path (writes into o, no allocation).
function pos(path,d,o){const c=path.c,p=path.p;let i=1;while(i<c.length-1&&c[i]<d)i++;
 const a=p[i-1],b=p[i],l=c[i]-c[i-1]||1,t=Math.max(0,Math.min(1,(d-c[i-1])/l));
 o.x=a.x+(b.x-a.x)*t;o.y=a.y+(b.y-a.y)*t;o.dx=(b.x-a.x)/l;o.dy=(b.y-a.y)/l;}
