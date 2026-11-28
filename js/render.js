'use strict';
// ---- Rendering: static scenery pre-rendered once per resize, dynamic parts drawn each frame ----
const cv=document.getElementById('c'),ctx=cv.getContext('2d'),bg=document.createElement('canvas'),bctx=bg.getContext('2d');
let K=1;
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function line(c,path){c.beginPath();c.moveTo(path.p[0].x,path.p[0].y);for(let i=1;i<path.p.length;i++)c.lineTo(path.p[i].x,path.p[i].y);}
function txt(s,x,y,size,col,al){ctx.font='bold '+size+'px "Trebuchet MS",system-ui,sans-serif';ctx.textAlign=al||'left';ctx.lineWidth=size/5;ctx.strokeStyle='rgba(0,60,120,.55)';ctx.strokeText(s,x,y);ctx.fillStyle=col||'#fff';ctx.fillText(s,x,y);}
const TREES=[[25,250],[515,250],[180,240],[180,380],[360,240],[360,380],[25,400],[515,400]];
const clouds=[[80,170,1],[330,200,1.3],[470,160,.8]];
function buildBg(){bg.width=cv.width;bg.height=cv.height;const c=bctx;c.setTransform(K,0,0,K,0,0);
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#6ec6ff');g.addColorStop(.17,'#c8f58a');g.addColorStop(1,'#6fdc5a');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.fillStyle='rgba(255,255,255,.12)';for(let y=200;y<H;y+=100)c.fillRect(0,y,W,50);
 for(let i=0;i<70;i++){const x=(i*97)%W,y=210+(i*211)%700;c.fillStyle=['#fff','#ffd6e7','#fff3a3'][i%3];c.beginPath();c.arc(x,y,3.5,0,6.3);c.fill();}
 for(const t of TREES){c.fillStyle='#a0693a';c.fillRect(t[0]-5,t[1],10,26);c.fillStyle='#2fb344';c.beginPath();c.arc(t[0],t[1],24,0,6.3);c.fill();c.fillStyle='#4fe06a';c.beginPath();c.arc(t[0]-7,t[1]-7,13,0,6.3);c.fill();}
 c.lineJoin='round';c.lineCap='round';
 for(let i=3;i<12;i++){line(c,ALL_PATHS[i]);c.lineWidth=40;c.strokeStyle=COLORS[i-3];c.globalAlpha=.8;c.stroke();} // colored tracks = station color
 c.globalAlpha=1;
 for(const p of ALL_PATHS){line(c,p);c.lineWidth=30;c.strokeStyle='rgba(90,60,30,.55)';c.stroke();}
 c.setLineDash([4,10]);for(const p of ALL_PATHS){line(c,p);c.lineWidth=26;c.strokeStyle='#7a5a38';c.stroke();}c.setLineDash([]);
 for(const p of ALL_PATHS){line(c,p);c.lineWidth=16;c.strokeStyle='#9aa4ad';c.stroke();line(c,p);c.lineWidth=9;c.strokeStyle='#f3ead8';c.stroke();}
 for(const x of LANEX){c.fillStyle='#8c8f99';rr(c,x-36,150,72,56,24);c.fill();c.fillStyle='#2b2b3a';rr(c,x-25,164,50,46,18);c.fill();}} // tunnels
function drawTrain(t){ctx.save();ctx.translate(t.x,t.y);ctx.rotate(t.a);
 if(t.gold){ctx.fillStyle='rgba(255,215,0,'+(.35+.15*Math.sin(S.time*10))+')';ctx.beginPath();ctx.arc(0,0,44,0,6.3);ctx.fill();}
 ctx.fillStyle='rgba(0,0,0,.18)';rr(ctx,-14,-26,34,60,11);ctx.fill();
 ctx.fillStyle='#333';ctx.fillRect(-20,-20,5,14);ctx.fillRect(15,-20,5,14);ctx.fillRect(-20,8,5,14);ctx.fillRect(15,8,5,14);
 ctx.fillStyle=COLORS[t.color];rr(ctx,-16,-31,32,62,12);ctx.fill();ctx.lineWidth=3.5;ctx.strokeStyle='rgba(0,0,0,.35)';ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.35)';rr(ctx,-12,-26,7,52,3);ctx.fill();
 ctx.fillStyle='rgba(0,0,0,.22)';rr(ctx,-12,8,24,18,6);ctx.fill();ctx.fillStyle='#555';ctx.beginPath();ctx.arc(0,-2,6,0,6.3);ctx.fill();
 for(const ex of[-7,7]){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex,-19,6,0,6.3);ctx.fill();ctx.fillStyle='#222';ctx.beginPath();ctx.arc(ex,-21,3,0,6.3);ctx.fill();}
 ctx.restore();
 if(t.gold){ctx.font='22px serif';ctx.textAlign='center';ctx.fillText('✨',t.x-24,t.y-22);}
 if(E.type==='lucky'&&t.color===E.color){ctx.font='20px serif';ctx.textAlign='center';ctx.fillText('⭐',t.x-24,t.y+6);}
 if(S.hatIdx>0){ctx.font='22px serif';ctx.textAlign='center';ctx.fillStyle='#000';ctx.fillText(HATS[S.hatIdx].e,t.x,t.y-30);}
 if(t.mult>1.2||t.mult<.9){ctx.font='20px serif';ctx.textAlign='center';ctx.fillText(t.mult>1?'⚡':'🐢',t.x+22,t.y-18);}}
function drawStation(i){const x=SLOTX[i],y=STATION_Y;
 ctx.fillStyle='#fff8e7';rr(ctx,x-26,y+22,52,72,10);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.25)';ctx.stroke();
 ctx.fillStyle=COLORS[i];rr(ctx,x-29,y,58,34,12);ctx.fill();ctx.stroke();
 ctx.fillStyle=COLORS[i];ctx.beginPath();ctx.arc(x,y+56,14,0,6.3);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();
 txt(String(i+1),x,y+90,15,'#fff','center');
 const w=Math.sin(S.time*5+i)*3;ctx.fillStyle=COLORS[i];ctx.beginPath();ctx.moveTo(x+14,y-22);ctx.lineTo(x+30+w,y-16);ctx.lineTo(x+14,y-10);ctx.fill();ctx.fillStyle='#555';ctx.fillRect(x+12,y-24,3,26);
 if(E.type==='lucky'&&E.color===i){const pu=1+Math.sin(S.time*8)*.15;ctx.lineWidth=6;ctx.strokeStyle='#ffd400';rr(ctx,x-33,y-3,66,100,14);ctx.stroke();ctx.font=(26*pu)+'px serif';ctx.textAlign='center';ctx.fillText('⭐',x,y-32);}
 if(E.type==='colors'&&E.cols.indexOf(i)>=0){ctx.globalAlpha=.6+.4*Math.sin(S.time*9);ctx.lineWidth=6;ctx.strokeStyle='#fff';rr(ctx,x-33,y-3,66,100,14);ctx.stroke();ctx.globalAlpha=1;ctx.font='24px serif';ctx.textAlign='center';ctx.fillText('🎨',x,y-30);}}
function drawSwitch(j){const p=J[j];
 const flash=S.warn[j]&&Math.floor(S.time*6)%2;
 for(const s of[-1,1]){ctx.fillStyle=flash?(s>0?'#ff3b3b':'#ffd400'):'#555';ctx.beginPath();ctx.arc(p.x+s*30,p.y-48,8,0,6.3);ctx.fill();}
 for(let k=0;k<3;k++){const dx=(k-1)*44,on=S.sw[j]===k;ctx.fillStyle=COLORS[j*3+k];ctx.beginPath();ctx.arc(p.x+dx,p.y+46,on?13:9,0,6.3);ctx.fill();if(on){ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.stroke();}}
 const pulse=1+Math.sin(S.time*5+j)*.06;ctx.save();ctx.translate(p.x,p.y);ctx.scale(pulse,pulse);
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,32,0,6.3);ctx.fill();ctx.lineWidth=7;ctx.strokeStyle='#ff9f1c';ctx.stroke();
 ctx.rotate(-(S.sw[j]-1)*.75);ctx.fillStyle='#ff6b00'; // real block arrow (shaft + head), points to the selected track
 ctx.beginPath();ctx.moveTo(-5,-17);ctx.lineTo(5,-17);ctx.lineTo(5,1);ctx.lineTo(14,1);ctx.lineTo(0,19);ctx.lineTo(-14,1);ctx.lineTo(-5,1);ctx.closePath();ctx.fill();ctx.restore();}
function draw(){
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(bg,0,0);ctx.setTransform(K,0,0,K,0,0);
 if(S.shake>0)ctx.translate(Math.sin(S.time*90)*6*S.shake,0);
 for(const c of clouds){const x=((c[0]+S.time*12*c[2])%700)-80;ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(x,c[1],18*c[2],0,6.3);ctx.arc(x+20*c[2],c[1]-8,22*c[2],0,6.3);ctx.arc(x+42*c[2],c[1],17*c[2],0,6.3);ctx.fill();}
 ctx.lineJoin='round';ctx.lineCap='round';
 for(let l=0;l<3;l++){ // veil the track that is NOT selected; moving dashes show the selected route
  if(!switchable(l)){ctx.strokeStyle='rgba(140,160,180,.75)';ctx.lineWidth=44;for(const p of[TRUNK[l],LF[l][0],LF[l][1]]){line(ctx,p);ctx.stroke();}continue;}
  ctx.strokeStyle='rgba(140,160,180,.6)';ctx.lineWidth=42;for(let c=0;c<3;c++)if(c!==S.sw[l]){const q=LF[l][c].p;ctx.beginPath();ctx.moveTo(q[1].x,q[1].y);ctx.lineTo(q[2].x,q[2].y);ctx.lineTo(q[3].x,q[3].y);ctx.stroke();}
  ctx.strokeStyle='#fff';ctx.lineWidth=7;ctx.setLineDash([14,18]);ctx.lineDashOffset=-S.time*70;line(ctx,LF[l][S.sw[l]]);ctx.stroke();ctx.setLineDash([]);}
 for(let i=0;i<9;i++)drawStation(i);

 drawSwitch(0);drawSwitch(1);drawSwitch(2);
 for(const t of trains)if(t.on)drawTrain(t);
 for(const p of parts)if(p.l>0){ctx.globalAlpha=Math.min(1,p.l*2);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,6.3);ctx.fill();}ctx.globalAlpha=1;
 for(const p of pops)if(p.l>0){ctx.globalAlpha=Math.min(1,p.l*2);txt(p.t,p.x,p.y,p.t.length>12?30:38,p.c,'center');}ctx.globalAlpha=1;
 if(S.state==='play'&&S.hint>0&&S.delivered<2)txt('Tap the arrow or a color!',270,Math.round(380+Math.sin(S.time*6)*5),30,'#fff','center');
 // OPENING GUIDE: bouncing hand + glowing frame on the station the next train needs (first 3 trains)
 if(S.state==='play'&&S.delivered<3){let tt=null;for(const t of trains)if(t.on&&t.node===0&&(!tt||t.d>tt.d))tt=t;
  if(tt){const x=SLOTX[tt.color],bob=Math.sin(S.time*9)*8;ctx.globalAlpha=.6+.4*Math.sin(S.time*9);ctx.lineWidth=6;ctx.strokeStyle='#fff';rr(ctx,x-33,STATION_Y-6,66,104,14);ctx.stroke();ctx.globalAlpha=1;
   ctx.font='36px serif';ctx.textAlign='center';ctx.fillText('👆',x,STATION_Y-14+bob);}}
 // HUD
 txt('Score '+S.score,20,52,40,'#fff');txt('Best '+S.best+'   Combo x'+S.combo,20,82,22,'#fff7a8');
 ctx.font='24px serif';ctx.textAlign='left';ctx.fillStyle='#000';ctx.fillText(S.hearts?'❤️'.repeat(S.hearts):'💔',262,84);
 const xp=S.xpBase+S.score,R=RANKS[rankIndex(xp)];
 txt(R.e+' '+R.n,450,34,24,'#fff','right');txt('Stage '+(S.lvl+1),450,64,18,'#fff7a8','right');
 ctx.fillStyle='rgba(255,255,255,.5)';rr(ctx,20,146,500,10,5);ctx.fill();ctx.fillStyle='#ff9f1c';rr(ctx,20,146,Math.max(10,500*rankPct(xp)),10,5);ctx.fill(); // rank progress bar
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(490,52,28,0,6.3);ctx.fill();ctx.fillStyle='#3a7bd5';
 if(S.state==='paused'){ctx.beginPath();ctx.moveTo(481,40);ctx.lineTo(502,52);ctx.lineTo(481,64);ctx.fill();}else{ctx.fillRect(480,40,8,24);ctx.fillRect(494,40,8,24);}
 ctx.fillStyle='rgba(255,255,255,.88)';rr(ctx,20,96,500,44,22);ctx.fill();
 ctx.font='bold 20px "Trebuchet MS",system-ui';
 if(M.on){const f=M.prog/M.n;ctx.fillStyle='#ffd88a';rr(ctx,24,100,Math.max(30,492*f),36,18);ctx.fill();
  ctx.textAlign='left';ctx.fillStyle='#1d4e89';ctx.fillText('🎯 '+M.text+'  '+M.prog+'/'+M.n+(M.type==='timed'?'  ⏱'+Math.ceil(M.left):''),34,125);}
 else{ctx.textAlign='center';ctx.fillStyle='#1d4e89';ctx.fillText('Next mission at '+M.next+' trains ('+S.delivered+')',270,125);}
 if(E.type==='double'||E.type==='triple'){ctx.strokeStyle=(E.type==='triple'?'rgba(255,60,160,':'rgba(255,200,0,')+(.45+.3*Math.sin(S.time*8))+')';ctx.lineWidth=10;rr(ctx,5,5,530,950,20);ctx.stroke();}
 if(E.type){ // rush event bar (bottom) with draining timer
  const lbl=evLabel();
  ctx.fillStyle='rgba(124,58,237,.9)';rr(ctx,20,914,500,38,19);ctx.fill();ctx.fillStyle='#ffd400';rr(ctx,24,918,Math.max(30,492*E.left/E.dur),30,15);ctx.fill();
  ctx.font='bold 19px "Trebuchet MS",system-ui';ctx.textAlign='center';ctx.fillStyle='#3b1a6b';ctx.fillText(lbl+'  '+Math.ceil(E.left)+'s',270,940);}
 if(E.b>0){const k=Math.min(1,E.b*3);ctx.globalAlpha=k;ctx.fillStyle='rgba(124,58,237,.92)';rr(ctx,40,270,460,100,26);ctx.fill();ctx.lineWidth=5;ctx.strokeStyle='#fff';ctx.stroke();txt(E.head||'RUSH TIME!',270,308,26,'#ffd400','center');txt(E.title,270,352,E.title.length>18?28:36,'#fff','center');ctx.globalAlpha=1;}
 if(S.banner>0){const k=Math.min(1,S.banner*3),sc=1+Math.sin(S.time*14)*.03,Q=RANKS[S.rankIdx];ctx.save();ctx.globalAlpha=k;ctx.translate(270,330);ctx.scale(sc,sc);ctx.fillStyle='rgba(255,159,28,.95)';rr(ctx,-220,-72,440,144,30);ctx.fill();ctx.lineWidth=6;ctx.strokeStyle='#fff';ctx.stroke();ctx.restore();
  ctx.globalAlpha=k;txt('RANK UP!',270,315,42,'#fff','center');txt(Q.e+' '+Q.n+'!',270,370,48,'#fff','center');ctx.globalAlpha=1;}
 if(S.flash>0){ctx.fillStyle='rgba(255,255,255,'+S.flash*.5+')';ctx.fillRect(0,0,W,H);}}
