'use strict';
// ---- Init, UI, input, game loop ----
const $=id=>document.getElementById(id),wrap=$('wrap'),ovs=['menu','pause','over'];
try{S.best=+localStorage.getItem('cts_best')||0;S.xp=+localStorage.getItem('cts_xp')||0;A.muted=localStorage.getItem('cts_mute')==='1';}catch(e){}
function show(id){for(const o of ovs)$(o).classList.toggle('hide',o!==id);}
function resize(){const s=Math.min(innerWidth/W,innerHeight/H),d=Math.min(window.devicePixelRatio||1,2);
 wrap.style.width=W*s+'px';wrap.style.height=H*s+'px';wrap.style.left=(innerWidth-W*s)/2+'px';wrap.style.top=(innerHeight-H*s)/2+'px';wrap.style.fontSize=s*20+'px';
 cv.width=Math.round(W*s*d);cv.height=Math.round(H*s*d);K=cv.width/W;buildBg();}
function saveXP(){try{localStorage.setItem('cts_xp',S.xpBase+S.score);}catch(e){}}
function rankLine(xp){const r=rankIndex(xp),R=RANKS[r],N=RANKS[r+1];return R.e+' '+R.n+(N?' · '+(N.p-xp)+' pts to '+N.e+' '+N.n:' · MAX RANK!');}
function updateUI(){$('mrank').textContent='Rank: '+rankLine(S.xp);$('mbest').textContent=S.best;for(const id of['snd1','snd2'])$(id).textContent=A.muted?'🔇 Sound OFF':'🔊 Sound ON';}
function start(){A.init();resetGame();S.state='play';overShown=false;show(null);Platform.gameplayStart();}
function pause(){if(S.state!=='play')return;S.state='paused';saveXP();show('pause');Platform.gameplayStop();}
function resume(){if(S.state!=='paused')return;S.state='play';show(null);Platform.gameplayStart();}
function toggleSound(){A.muted=!A.muted;A.init();try{localStorage.setItem('cts_mute',A.muted?'1':'0');}catch(e){}updateUI();}
let overShown=false;
function showOver(){overShown=true;const prev=S.best;if(S.score>S.best){S.best=S.score;try{localStorage.setItem('cts_best',S.best);}catch(e){}}
 $('otitle').textContent=S.over;$('oscore').textContent=S.score;$('obest').textContent=S.best;$('otr').textContent=S.delivered;$('ocombo').textContent=S.maxCombo;$('omis').textContent=S.missions;
 const st=S.score>=2500?3:S.score>=1000?2:S.score>=300?1:0,nx=nextHat(Math.max(S.best,S.score));
 let msg=S.score>prev?'New best score! 🏆':(prev>0&&prev-S.score<=prev*.3)?'So close! Only '+(prev-S.score+1)+' more points to beat your best!':nx?'Next prize: '+nx.e+' hats at '+nx.p+' points!':'Can you beat your best?';
 $('omsg').textContent=('⭐'.repeat(st)||'🙂')+' '+msg;
 const b4=S.xpBase,af=b4+S.score;S.xp=af;saveXP();const rb=rankIndex(b4),ra=rankIndex(af),pc=x=>Math.round(rankPct(x)*100)+'%',bar=$('obar');
 $('orank').textContent=(ra>rb?'🎉 RANK UP! ':'')+rankLine(af);
 bar.style.transition='none';bar.style.width=ra>rb?'0%':pc(b4);void bar.offsetWidth;bar.style.transition='width .9s';setTimeout(()=>{bar.style.width=pc(af);},80);
 updateUI();show('over');Platform.gameplayStop();}
// Input: tap/click nearest junction (generous hit area), pause button, keyboard 1/2/3, Space, Enter
cv.addEventListener('pointerdown',e=>{e.preventDefault();A.init();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
 if(S.state!=='play')return;
 if(Math.hypot(x-490,y-52)<44){pause();return;}
 tapAt(x,y);}); // tap a station column = send the train there
addEventListener('keydown',e=>{if(e.code==='Enter'){if(S.state==='menu'||S.state==='over')start();}
 else if(e.code==='Space'){e.preventDefault();S.state==='play'?pause():resume();}
 else if(e.key>='1'&&e.key<='9')selectSlot(+e.key-1);});
document.addEventListener('touchend',()=>A.init()); // iOS: resume audio after interruptions (needs a touchend gesture)
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false}); // no scrolling / pull-to-refresh on phones
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
$('play').onclick=start;$('again').onclick=start;$('resume').onclick=resume;$('snd1').onclick=toggleSound;$('snd2').onclick=toggleSound;
addEventListener('resize',resize);addEventListener('orientationchange',resize);
let last=0;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(S.state==='play'||S.state==='ending'||S.state==='menu'){if(S.state==='menu')S.time+=dt;else update(dt);}
 if(S.state==='over'&&!overShown)showOver();
 draw();}
resize();updateUI();show('menu');Platform.loadingDone();requestAnimationFrame(loop);
