'use strict';
// Tiny Web Audio synth - no audio files.
const A={ctx:null,muted:false,
 init(){if(!this.ctx){try{this.ctx=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}
  if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume();},
 tone(f,d,type,v,f2,delay){if(this.muted||!this.ctx)return;const c=this.ctx,t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d);},
 click(){this.tone(620,.07,'square',.06,380);this.tone(300,.08,'triangle',.08,180,.03);},
 bell(){this.tone(1760,.32,'sine',.13);this.tone(2640,.2,'sine',.05);},          // TING (railway-crossing bell)
 horn(m){const k=m>1.2?1.35:m<.9?.8:1,d=m>1.2?.18:.5;                             // fast=high toot-toot, slow=deep long honk
  this.tone(220*k,d,'sawtooth',.045);this.tone(277*k,d,'sawtooth',.045);
  if(m>1.2){this.tone(220*k,d,'sawtooth',.045,null,.24);this.tone(277*k,d,'sawtooth',.045,null,.24);}},
 chug(){this.tone(75,.09,'triangle',.07,45);},
 ding(n){const b=[523,659,784,1047,1319],f=b[Math.min(n,4)];this.tone(f,.2,'triangle',.12);this.tone(f*2,.25,'sine',.06,null,.05);},
 mission(){[523,659,784,1047,1319].forEach((f,i)=>this.tone(f,.25,'triangle',.12,null,i*.09));},
 clap(){if(this.muted||!this.ctx)return;const c=this.ctx,n=(c.sampleRate*.22)|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
  f.type='bandpass';f.frequency.value=2200;g.gain.value=.3;s.buffer=b;s.connect(f);f.connect(g);g.connect(c.destination);s.start();},
 // Cheer sound: random style/pitch each time; bigger tier = longer sparkle run + applause + (optional) spoken word
 cheer(t,w){const k=[1,1.122,1.26,1.335,1.5][(Math.random()*5)|0],s=(Math.random()*3)|0;
  if(t===0){if(s===0)this.tone(880*k,.12,'sine',.1,1760*k);else if(s===1){this.tone(660*k,.1,'triangle',.1);this.tone(990*k,.14,'triangle',.1,null,.07);}else{this.tone(1200*k,.09,'square',.04,1800*k);this.tone(1500*k,.12,'sine',.08,null,.06);}}
  else{const sc=[[523,587,659,784,880,1047,1175],[392,523,659,784,1047,1319,1568],[440,554,659,880,1109,1319,1760]][s],n=t===1?3:t===2?5:7;
   for(let i=0;i<n;i++)this.tone(sc[i]*k*.8,.16+t*.03,s===1?'sine':'triangle',.09,null,i*(.06-t*.006));
   if(t>=2){this.tone(110*k,.25,'sine',.14,60);this.clap();setTimeout(()=>this.clap(),90);setTimeout(()=>this.clap(),190);}
   if(t>=3){for(const f of[523,659,784])this.tone(f*k*.9,.5,'sawtooth',.035);}}
  if(t>=1&&w&&!this.muted&&window.speechSynthesis){try{const u=new SpeechSynthesisUtterance(w.toLowerCase().replace(/[^a-z' -]/g,''));u.rate=1.15;u.pitch=1.7;u.volume=.8;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}},
 rush(){[392,523,659,784,1047].forEach((f,i)=>this.tone(f,.18,'sawtooth',.07,null,i*.07));},
 over(){this.tone(400,.4,'sine',.12,200);this.tone(300,.5,'sine',.1,150,.2);}
};
