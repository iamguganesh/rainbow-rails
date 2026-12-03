'use strict';
// ---- Game state ----
const S={state:'menu',score:0,best:0,combo:0,maxCombo:0,delivered:0,missions:0,time:0,lvl:0,spawnT:.5,endT:0,base:100,
 xp:0,xpBase:0,rankIdx:0,banner:0,hearts:1,bestAtStart:0,passed:0,hatIdx:0,sw:[0,0,0],act:[1,1,1,1,1,1],warn:[0,0,0],bellT:0,chugT:0,shake:0,flash:0,hint:8,over:'Oops!'};
// sw[j]: lane j junction, 0=left track, 1=right track. Station slot = lane*2+choice.
const M={on:false,type:'',n:0,color:0,prog:0,left:0,text:'',next:5};
const rnd=(a,b)=>Math.round(a+Math.random()*(b-a));
// ---- Cheer words (shown + spoken + sound effect on every delivery; bigger praise for bigger combos) ----
const pick=a=>a[(Math.random()*a.length)|0];
const EMO=['🎉','⭐','🌟','✨','👏','🥳','🚂','🌈','💫','🎊','🏆','👍','😄','🤩','💖','🔥','🎈','🍭','🦄','🚀','🎶','😍','💥','🍀','🌻','🍩','🐱','🐼'];
const CH=[
 ['Nice!','Yay!','Good job!','Great!','Cool!','Sweet!','Yes!','Well done!','Smooth!','Perfect!','Right on!','Bingo!','Choo choo!','On track!','Spot on!','Lovely!','Nailed it!','Super!','Hooray!','Woohoo!','Tada!','Neat!','Yippee!','Bravo!','Good one!','Fun!','Hurray!','All aboard!','Delivered!','Thumbs up!','Sharp!','Clever!','Yummy!','Just right!','Way to go!'],
 ['Awesome!','Amazing!','Brilliant!','Wonderful!','Excellent!','Super star!','You rock!','Fantastic!','Terrific!','Splendid!','Marvelous!','Track star!','Rail master!','Magical!','Dazzling!','Sparkling!','Jolly good!','Shiny!','Great going!','Fabulous!','Rocking it!','Brilliant job!','Cheer cheer!','Pow!','Whoosh!','So smart!','Super smooth!','Hip hip hooray!'],
 ['Incredible!','Unstoppable!','Legendary!','Superb!','Spectacular!','On fire!','Champion!','Genius!','Epic!','Mega!','Wizard!','Train boss!','Speedy star!','Super duper!','Outstanding!','Wowza!','Zoom zoom!','Boom!','Turbo!','Phenomenal!','Flying high!','Rail hero!','Mighty!','Remarkable!'],
 ['LEGEND!','SUPERSTAR!','UNBELIEVABLE!','TRACK KING!','CHOO-CHOO CHAMP!','MIND BLOWN!','PURE MAGIC!','GRAND MASTER!','WORLD CLASS!','NON-STOP!','ROCKET TRAIN!','HIGH FIVE!','FLAWLESS!','YOU ARE A STAR!','TOTALLY EPIC!','SUPER HERO!']];
const ENC=['Oops! You got this! 💪','Almost! Keep going! 🌈','No worries! 😊','Try again, champ! 🏆','Whoops! Next one! 🚂','Shake it off! ✨','So close! 💫','Keep smiling! 😄','You can do it! 🌟','Nice try! 👍','Brave conductor! 🎩'];
const OVERS=['Good try! 🌟','Nice run! 🚂','So close! 💫','Great effort! 🎉','Well played! 👏','Almost there! 🌈','Fun ride! 🎈','You did great! 😄'];
const MISSIONS_DONE=['Mission complete!','Mission master!','Task smashed!','Goal reached!','Mission success!','Challenge won!'];
let lastW='';
function cheerWord(t){let w;do{w=pick(CH[t]);}while(w===lastW);lastW=w;return w;}
// ---- Rush events: every ~20-30s a bonus event (double points / golden train / lucky color) ----
const E={type:'',left:0,dur:0,next:14,last:'',color:0,pending:0,b:0,title:'',head:'',cols:[]};
function evLabel(){const n=i=>NAMES[i].toUpperCase();return E.type==='double'?'🔥 DOUBLE POINTS x2':E.type==='triple'?'💥 TRIPLE POINTS x3':E.type==='lucky'?'⭐ LUCKY '+n(E.color)+' = BIG BONUS':E.type==='colors'?'🎨 ONLY '+E.cols.map(n).join(' + ')+' TRAINS':'🌟 GOLDEN TRAIN = x5 POINTS';}
function startEvent(ft){const ts=['double','triple','golden','lucky','colors'].filter(x=>x!==E.last);E.type=ft||ts[(Math.random()*ts.length)|0];E.last=E.type;E.b=2;E.head='RUSH TIME!';
 if(E.type==='double'){E.dur=15;E.title='DOUBLE POINTS x2!';}
 else if(E.type==='triple'){E.dur=12;E.title='TRIPLE POINTS x3!';}
 else if(E.type==='lucky'){E.dur=15;E.color=(Math.random()*9)|0;E.title='LUCKY '+NAMES[E.color].toUpperCase()+' BONUS!';}
 else if(E.type==='colors'){ // COLOR RUSH: only 2 or 3 random colors (of 9) arrive for 8s. C(9,2)=36 + C(9,3)=84 = 120 combinations
  const all=[0,1,2,3,4,5,6,7,8].sort(()=>Math.random()-.5);E.cols=all.slice(0,Math.random()<.5?2:3);E.dur=8;E.head='COLOR RUSH! (8s)';E.title=E.cols.map(c=>NAMES[c].toUpperCase()).join(' + ');}
 else{E.dur=28;E.pending=1;E.title='GOLDEN TRAIN x5!';}
 E.left=E.dur;A.rush();S.flash=.4;emit(270,330,'#ffd400',30);}
const trains=[],parts=[],pops=[],tmp={x:0,y:0,dx:0,dy:1};
for(let i=0;i<14;i++)trains.push({on:0,color:0,lane:0,path:TRUNK[0],d:0,node:0,choice:0,mult:1,gold:0,x:0,y:0,a:Math.PI,sm:0});
for(let i=0;i<110;i++)parts.push({l:0,x:0,y:0,vx:0,vy:0,g:300,c:'#fff',s:4});
for(let i=0;i<16;i++)pops.push({l:0,x:0,y:0,t:'',c:'#fff'});

// ---- Replay hooks: prizes (hats trains wear), hearts (forgiveness), beat-your-best celebration ----
const HATS=[{p:0,e:''},{p:1000,e:'🎩'},{p:2500,e:'👑'},{p:5000,e:'🌈'},{p:10000,e:'🦄'}];
const hatIndex=sc=>{let k=0;for(let i=0;i<HATS.length;i++)if(sc>=HATS[i].p)k=i;return k;};
const nextHat=sc=>HATS[hatIndex(sc)+1]||null;
// ---- Career ranks: lifetime points (saved) -> Rookie ... Grand. Every run counts, nothing is wasted. ----
const RANKS=[{n:'Rookie',e:'🌱',p:0},{n:'Pro',e:'⚡',p:500},{n:'Cool',e:'😎',p:3000},{n:'Expert',e:'🎯',p:8000},{n:'Top',e:'🚀',p:18000},{n:'Diamond',e:'💎',p:40000},{n:'Grand',e:'👑',p:80000}];
const rankIndex=xp=>{let k=0;for(let i=0;i<RANKS.length;i++)if(xp>=RANKS[i].p)k=i;return k;};
const rankPct=xp=>{const r=rankIndex(xp),N=RANKS[r+1];return N?(xp-RANKS[r].p)/(N.p-RANKS[r].p):1;};
// ---- Difficulty progression (by trains delivered): stage = delivered/6 ----
const stageName=l=>l<1?'Easy':l<3?'Normal':l<5?'Challenging':'Advanced';
const maxAlive=()=>S.lvl<1?2:S.lvl<2?3:S.lvl<4?4:5;
function setLevel(l){S.lvl=l;S.base=Math.min(170,100+l*8);}
const alive=()=>{let n=0;for(const t of trains)if(t.on)n++;return n;};
const switchable=j=>true; // no locked tracks
function resetGame(){S.score=0;S.combo=0;S.maxCombo=0;S.delivered=0;S.missions=0;S.time=0;S.spawnT=.5;S.shake=0;S.flash=0;S.hint=8;
 E.type='';E.next=14;E.b=0;E.pending=0;E.last='';S.xpBase=S.xp;S.rankIdx=rankIndex(S.xp);S.banner=0;S.hearts=1;S.bestAtStart=S.best;S.passed=0;S.hatIdx=hatIndex(S.best);S.sw.fill(1);setLevel(0);M.on=false;M.next=5;
 for(const t of trains)t.on=0;for(const p of parts)p.l=0;for(const p of pops)p.l=0;
 // OPENING HOOK: starts in a x2 points rush with a train already rolling. Fast opening: a train is already rolling at 'GO!', and its track starts on the wrong side so the first tap matters
 if(spawn()){const t=trains[0];t.mult=.85;t.d=30;pos(t.path,30,tmp);t.x=tmp.x;t.y=tmp.y;S.sw[t.lane]=(t.color%3+1)%3;S.spawnT=1;startEvent('double');E.title="LET'S GO! x2!";}}
// Tap handling: junction arrow cycles left->straight->right; colored dots select directly; otherwise the station column selects.
function tapAt(x,y){if(S.state!=='play')return;
 for(let j=0;j<3;j++){const p=J[j];
  if(Math.hypot(x-p.x,y-p.y)<46){S.sw[j]=(S.sw[j]+1)%3;A.click();return;}
  for(let k=0;k<3;k++)if(Math.hypot(x-(p.x+(k-1)*44),y-(p.y+46))<24){selectSlot(j*3+k);return;}}
 selectSlot(Math.min(8,Math.max(0,Math.floor(x/60))));}
// Tap/key a station color -> its lane's junction points straight at it (always 1 tap)
function selectSlot(s){if(S.state!=='play'||s<0||s>8)return;const l=(s/3)|0,c=s%3;if(S.sw[l]!==c){S.sw[l]=c;A.click();}}
function toggleSwitch(j){if(S.state!=='play'||!switchable(j))return;S.sw[j]^=1;A.click();}

// ---- Effects ----
function emit(x,y,c,n){for(const p of parts){if(n<=0)break;if(p.l<=0){p.l=.8;p.x=x;p.y=y;const a=Math.random()*6.28,s=60+Math.random()*200;p.vx=Math.cos(a)*s;p.vy=Math.sin(a)*s-80;p.g=300;p.c=c;p.s=3+Math.random()*4;n--;}}}
function smoke(x,y){for(const p of parts){if(p.l<=0){p.l=.6;p.x=x+(Math.random()-.5)*8;p.y=y;p.vx=(Math.random()-.5)*20;p.vy=-30;p.g=0;p.c='#fff';p.s=4+Math.random()*3;return;}}}
function popup(t,x,y,c){for(const p of pops){if(p.l<=0){p.l=1.2;p.t=t;p.x=x;p.y=y;p.c=c;return;}}}

// ---- Train spawning: random lane, random speed type (slow / normal / fast) ----
function spawn(){const gap=Math.max(.95,1.7-S.lvl*.06)*(E.type==='colors'?.75:1),order=(E.type==='colors'?E.cols.map(c=>(c/3)|0):[0,1,2]).sort(()=>Math.random()-.5);
 for(const ln of order){const r=Math.random(),m=S.delivered<3?.85:r<.3?(S.lvl<1?.85:.7):r<.6?(S.lvl<1?1.25:1.45):1,eta=TRUNK[ln].len/(S.base*m);let ok=true;
  // ONE DECISION AT A TIME: the new train must reach its junction at least `gap` seconds apart from every other undecided train
  // (and on the same lane it must arrive after the train ahead, so a fast train never catches a slow one)
  for(const o of trains)if(o.on&&o.node===0){const e=(o.path.len-o.d)/(S.base*o.mult);if(Math.abs(e-eta)<gap||(o.lane===ln&&eta<e+gap)){ok=false;break;}}
  if(!ok)continue;
  for(const t of trains){if(t.on)continue;
   t.on=1;t.lane=ln;t.color=E.type==='colors'?pick(E.cols.filter(c=>((c/3)|0)===ln)):ln*3+((Math.random()*3)|0);t.path=TRUNK[ln];t.d=0;t.node=0;t.a=Math.PI;t.sm=0;t.mult=m;t.gold=E.pending?(E.pending=0,1):0;
   pos(t.path,0,tmp);t.x=tmp.x;t.y=tmp.y;A.horn(t.mult);return true;}}
 return false;}
// A train reads its junction only when it reaches it, then the route is locked (never changes mid-route).
function advance(t,dt){t.d+=S.base*t.mult*dt;
 while(t.on&&t.d>=t.path.len){t.d-=t.path.len;
  if(t.node===0){t.choice=S.sw[t.lane];t.path=LF[t.lane][t.choice];t.node=1;}
  else{t.d=t.path.len;deliver(t);return;}}}

// ---- Delivery detection + scoring ----
function deliver(t){const slot=t.lane*3+t.choice,x=SLOTX[slot],y=STATION_Y;pos(t.path,t.path.len,tmp);t.x=tmp.x;t.y=tmp.y;
 if(slot!==t.color){if(S.hearts>0){S.hearts--;S.combo=0;t.on=0;S.shake=.3;A.over();popup('Oops! Heart used ❤️',x,y-70,'#fff');popup(pick(ENC),270,300,'#fff');return;}
  S.state='ending';S.endT=1.2;S.shake=.4;S.over=pick(OVERS);A.over();popup('Oops!',x,y-60,'#fff');return;}
 t.on=0;S.combo++;if(S.combo>S.maxCombo)S.maxCombo=S.combo;S.delivered++;
 // random points per train (not a fixed 100): base 60-110 + small combo bonus + fast-train bonus
 let pts=rnd(60,110)+Math.min(S.combo-1,10)*5+(t.mult>1.2?rnd(30,60):0);
 if(t.gold)pts=rnd(400,600);else if(E.type==='lucky'&&t.color===E.color)pts+=rnd(150,250);
 if(E.type==='colors'&&!t.gold)pts+=rnd(40,80);
 if(E.type==='double')pts*=2;else if(E.type==='triple')pts*=3;
 S.score+=pts;
 if(S.delivered===1){popup('AWESOME!',270,300,'#fff');emit(x,y-20,'#fff',30);}
 if(t.gold){emit(x,y-20,'#ffd400',50);popup('GOLDEN!',270,300,'#ffd400');if(E.type==='golden'){E.type='';E.next=S.time+rnd(20,30);}}
 emit(x,y-20,COLORS[slot],22);popup('+'+pts,x,y-70,COLORS[slot]);if(S.combo>=(S.delivered<6?2:3))popup('Combo x'+S.combo+'!',270,300,'#ff9f1c');
 A.ding(S.combo-1);
 const tier=(t.gold||S.combo>=12)?3:S.combo>=7?2:S.combo>=3?1:0,cw=cheerWord(tier);
 popup(cw+' '+pick(EMO),Math.max(190,Math.min(350,x)),y-125,tier>1?'#ffd400':'#fff');A.cheer(tier,cw);if(S.delivered%10===0&&S.hearts<3){S.hearts++;popup('❤️ +1 heart!',270,360,'#ff6b9d');}S.spawnT=Math.min(S.spawnT,1.2);
 missionProgress(slot);
 const l=Math.floor(S.delivered/5);if(l!==S.lvl){setLevel(l);popup('Stage '+(l+1)+'!',270,250,'#fff');}
 if(!M.on&&S.delivered>=M.next)startMission();}

// ---- Missions (optional bonus challenges at milestones) ----
function startMission(){const r=Math.random(),cols=[];for(let i=0;i<9;i++)cols.push(i);M.on=true;M.prog=0;
 if(r<.34){M.type='count';M.n=4+Math.min(S.lvl,3);M.text='Deliver '+M.n+' trains';}
 else if(r<.67){M.type='color';M.color=cols[(Math.random()*cols.length)|0];M.n=3;M.text='Deliver '+M.n+' '+NAMES[M.color]+' trains';}
 else{M.type='timed';M.n=3;M.left=25;M.text='Deliver 3 trains in 25s';}
 popup('New mission!',270,300,'#fff');}
function missionProgress(slot){if(!M.on)return;if(M.type==='color'&&slot!==M.color)return;M.prog++;
 if(M.prog>=M.n){M.on=false;M.next=S.delivered+12;S.missions++;S.score+=300;S.flash=.6;A.mission();emit(270,480,'#ffd400',30);popup(pick(MISSIONS_DONE)+' +300',270,420,'#fff');}}
function failMission(){M.on=false;M.next=S.delivered+8;popup('Next time!',270,300,'#fff');}

// ---- Main update ----
function update(dt){
 if(S.state==='play'){S.time+=dt;if(S.hint>0)S.hint-=dt;
  S.spawnT-=dt;
  if(S.spawnT<=0&&alive()<maxAlive()&&true){S.spawnT=spawn()?Math.max(.8,2.2-S.lvl*.15)*(.55+Math.random()*.9)*((E.type==='double'||E.type==='triple'||E.type==='colors')?.6:1):.25;}
  for(const t of trains)if(t.on&&S.state==='play')advance(t,dt);
  // follow rule: a faster train never overlaps a slower one ahead on the same track
  for(const t of trains){if(!t.on)continue;for(const o of trains)if(o!==t&&o.on&&o.path===t.path&&o.d>t.d&&t.d>o.d-70)t.d=o.d-70;}
  S.warn[0]=S.warn[1]=S.warn[2]=0;
  for(const t of trains){if(!t.on)continue;pos(t.path,t.d,tmp);t.x=tmp.x;t.y=tmp.y;
   const ta=Math.atan2(tmp.dy,tmp.dx)+Math.PI/2;t.a+=Math.atan2(Math.sin(ta-t.a),Math.cos(ta-t.a))*Math.min(1,dt*14);
   if((t.sm-=dt)<=0){smoke(t.x,t.y);t.sm=.14;}
   if(t.node===0&&t.path.len-t.d<150)S.warn[t.lane]=1;}
  if(S.warn[0]||S.warn[1]){if((S.bellT-=dt)<=0){A.bell();S.bellT=.3;}}else S.bellT=0;   // TING TING TING while a train nears a junction
  if(alive()&&(S.chugT-=dt)<=0){A.chug();S.chugT=.26;}
  if(M.on&&M.type==='timed'){M.left-=dt;if(M.left<=0)failMission();}
  if(E.type){E.left-=dt;if(E.left<=0){E.type='';E.pending=0;E.next=S.time+rnd(20,30);}}else if(S.time>=E.next)startEvent();
  if(!S.passed&&S.bestAtStart>0&&S.score>S.bestAtStart){S.passed=1;S.flash=.7;A.mission();emit(270,300,'#ffd400',40);popup('NEW BEST! 🏆',270,260,'#ffd400');}
  const ri=rankIndex(S.xpBase+S.score);if(ri>S.rankIdx){S.rankIdx=ri;S.banner=2.4;S.flash=.7;A.mission();emit(270,330,'#ffd400',40);emit(270,330,'#ff6b9d',25);if(S.hearts<3)S.hearts++;} // RANK UP + gift heart
  const hi=hatIndex(Math.max(S.best,S.score));if(hi>S.hatIdx){S.hatIdx=hi;S.flash=.5;A.mission();emit(270,330,'#ff9f1c',30);popup('Prize: '+HATS[hi].e+' hats!',270,330,'#fff');}}
 else if(S.state==='ending'){S.endT-=dt;if(S.endT<=0)S.state='over';}
 for(const p of parts)if(p.l>0){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;}
 for(const p of pops)if(p.l>0){p.l-=dt;p.y-=40*dt;}
 if(S.banner>0)S.banner-=dt;if(E.b>0)E.b-=dt;if(S.shake>0)S.shake-=dt;if(S.flash>0)S.flash-=dt;}
