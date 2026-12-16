/* ============================================================
   AUDIO SYSTEM - Web Audio API (tiada fail audio diperlukan)
   Dipermudahkan dengan helper tone()/noise(); setting disimpan dalam save.
   ============================================================ */

/* ============================================================
   MUSIC - muzik latar prosedur (Web Audio, tiada fail)
   Tiga lagu: menu (tenang), battle (rancak), boss (gelap & pantas).
   Scheduler lookahead; loop tanpa jahitan; crossfade antara lagu.
   ============================================================ */
const Music = {
  enabled: true, vol: 0.5, mode: null, gain: null, _timer: null, _next: 0, _step: 0, _bus: null,
  // nota (Hz) — skala A minor
  N: {A1:55,C2:65.4,D2:73.4,E2:82.4,F2:87.3,G2:98,A2:110,C3:130.8,D3:146.8,E3:164.8,F3:174.6,G3:196,A3:220,B3:246.9,
      C4:261.6,D4:293.7,E4:329.6,F4:349.2,G4:392,A4:440,B4:493.9,C5:523.3,D5:587.3,E5:659.3,G5:784},
  SONGS: {
    menu:  { bpm:84,  prog:['A','F','C','G'], pad:true,  bass:0, drums:0, arp:'slow', lead:0 },
    battle:{ bpm:118, prog:['A','A','F','G'], pad:true,  bass:1, drums:1, arp:'fast', lead:0 },
    boss:  { bpm:142, prog:['A','F','G','E'], pad:true,  bass:2, drums:2, arp:'fast', lead:1 }
  },
  CH: { A:['A3','C4','E4'], F:['F3','A3','C4'], C:['C4','E4','G4'], G:['G3','B3','D4'], E:['E3','G3','B3'] },
  ROOT: { A:'A1', F:'F2', C:'C2', G:'G2', E:'E2' },

  init(){
    const A = Audio; if(!A.ctx) return;
    this.bus = A.ctx.createGain(); this.bus.gain.value = 0;
    // sedikit "ruang" ringkas: delay suapan balik
    const d = A.ctx.createDelay(1), fb = A.ctx.createGain(), wet = A.ctx.createGain();
    d.delayTime.value = 0.28; fb.gain.value = 0.3; wet.gain.value = 0.22;
    this.bus.connect(A.master); this.bus.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(A.master);
    const gs = (typeof game!=='undefined' && game && game.settings) || {};
    this.enabled = gs.music !== false; this.vol = clamp(gs.musicVol ?? 0.5, 0, 1);
    const c = document.getElementById('chkMusic'); if(c) c.checked = this.enabled;
    const v = document.getElementById('musicSlider'); if(v) v.value = Math.round(this.vol*100);
    document.addEventListener('visibilitychange', () => {
      if(document.hidden) this._halt(); else if(this.mode) { const m=this.mode; this.mode=null; this.set(m); }
    });
  },

  _level(){ return this.enabled && Audio.enabled ? this.vol * 0.55 : 0; },

  set(mode){
    const A = Audio; if(!A.ctx || !this.bus) return;
    if(mode === this.mode) { this._fade(); return; }
    this.mode = mode;
    if(!mode){ this._halt(); return; }
    this._halt(true);
    this._step = 0; this._next = A.ctx.currentTime + 0.1;
    this._fade();
    this._timer = setInterval(() => this._schedule(), 60);
  },

  _fade(){
    const A = Audio, g = this.bus.gain, t = A.ctx.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(this._level(), t + 0.8);
  },
  _halt(keepBus){
    if(this._timer){ clearInterval(this._timer); this._timer = null; }
    if(!keepBus && this.bus){ const t = Audio.ctx.currentTime; this.bus.gain.cancelScheduledValues(t); this.bus.gain.setValueAtTime(this.bus.gain.value, t); this.bus.gain.linearRampToValueAtTime(0, t + 0.3); }
  },

  setEnabled(on){ this.enabled = on; if(game&&game.settings) game.settings.music = on; saveGame(true); if(this.bus) this._fade(); },
  setVolume(v){ this.vol = clamp(v,0,1); if(game&&game.settings) game.settings.musicVol = this.vol; saveGame(true); if(this.bus) this._fade(); },

  _schedule(){
    const A = Audio, c = A.ctx; if(!c) return;
    if(c.state === 'suspended') return;           // tunggu gesture pertama
    const song = this.SONGS[this.mode]; if(!song) return;
    const sixteenth = 60 / song.bpm / 4;
    if(this._next < c.currentTime - 0.5) this._next = c.currentTime + 0.05;   // tab tertidur → sync semula
    while(this._next < c.currentTime + 0.25){
      this._play(song, this._step, this._next, sixteenth);
      this._next += sixteenth; this._step++;
    }
  },

  _osc(freq, t, dur, { type='sine', vol=0.2, slideTo=null, attack=0.01, lp=null } = {}){
    const c = Audio.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let out = g;
    o.connect(g);
    if(lp){ const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; g.connect(f); out = f; }
    out.connect(this.bus); o.start(t); o.stop(t + dur + 0.05);
  },
  _noise(t, dur, vol, freq, type='highpass'){
    const c = Audio.ctx, len = Math.floor(c.sampleRate * dur);
    const b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for(let i=0;i<len;i++) d[i] = (Math.random()*2-1) * (1 - i/len);
    const s = c.createBufferSource(); s.buffer = b;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = c.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(this.bus); s.start(t);
  },

  _play(song, step, t, sx){
    const N = this.N, bar = Math.floor(step / 16) % song.prog.length, pos = step % 16;
    const chord = song.prog[bar], notes = this.CH[chord].map(n => N[n]);
    const barLen = sx * 16;
    // pad: satu kord setiap bar
    if(song.pad && pos === 0){
      notes.forEach(f => {
        this._osc(f, t, barLen * 1.02, { type:'sawtooth', vol:0.06, attack:barLen*0.35, lp:900 });
        this._osc(f * 1.005, t, barLen * 1.02, { type:'triangle', vol:0.08, attack:barLen*0.3 });
      });
    }
    // bass
    if(song.bass){
      const root = N[this.ROOT[chord]];
      const hits = song.bass === 2 ? [0,2,3,6,8,10,11,14] : [0,3,6,8,11,14];
      if(hits.includes(pos)) this._osc(root * (pos>=8&&song.bass===2&&pos%4===2?2:1), t, sx*1.8, { type:'sawtooth', vol:0.13, lp: song.bass===2?700:500 });
    }
    // drum
    if(song.drums){
      if(pos % 4 === 0) this._osc(150, t, 0.16, { type:'sine', vol:0.38, slideTo:42 });                    // kick
      if(song.drums === 2 && (pos === 7 || pos === 15)) this._osc(150, t, 0.14, { type:'sine', vol:0.25, slideTo:42 });
      if(pos === 4 || pos === 12){ this._noise(t, 0.14, 0.2, 1800, 'bandpass'); this._osc(210, t, 0.08, { type:'triangle', vol:0.12 }); } // snare
      if(pos % 2 === 0) this._noise(t, 0.04, pos%4===2 ? 0.1 : 0.05, 7000);                               // hat
    }
    // arpeggio
    if(song.arp === 'slow'){
      if(pos % 2 === 0){ const f = notes[(pos/2) % 3] * 2; this._osc(f, t, sx*3.5, { type:'triangle', vol:0.11 }); }
    } else if(song.arp === 'fast'){
      const seq = [0,1,2,1,0,1,2,1, 0,2,1,2,0,2,1,2];
      const f = notes[seq[pos] % 3] * 2;
      this._osc(f, t, sx*1.4, { type:'square', vol:0.045, lp:2600 });
    }
    // lead (boss): motif pendek pada bar ganjil
    if(song.lead && (pos === 0 || pos === 6 || pos === 10) && bar % 2 === 1){
      const m = { 0:'E5', 6:'D5', 10:'C5' }[pos];
      this._osc(N[m], t, sx*4, { type:'sawtooth', vol:0.06, lp:3000, slideTo:N[m]*0.99 });
    }
  }
};

const Audio = {
  ctx: null,
  master: null,
  enabled: true,
  volume: 0.5,
  _lastPlay: {},          // throttle bunyi yang sama supaya tak bising

  init(){
    try{
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
    }catch(e){
      console.warn('Web Audio API not supported');
      this.enabled = false;
      return;
    }
    // Pulihkan setting dari save
    if(typeof game !== 'undefined' && game && game.settings){
      this.enabled = game.settings.sound !== false;
      this.volume  = clamp(game.settings.volume ?? 0.5, 0, 1);
    }
    this.master.gain.value = this.volume;
    Music.init();
    // Sync UI kawalan
    const chk = document.getElementById('chkAudio'); if(chk) chk.checked = this.enabled;
    const vol = document.getElementById('volumeSlider'); if(vol) vol.value = Math.round(this.volume*100);

    // Browser sekat audio sehingga ada gesture pertama
    const unlock = () => { if(this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); };
    ['pointerdown','keydown','touchstart'].forEach(ev => document.addEventListener(ev, unlock, { passive:true }));
  },

  /* ---- primitif ---- */
  tone(freq, { type='sine', start=0, dur=0.15, vol=0.3, slideTo=null } = {}){
    const c = this.ctx, t0 = c.currentTime + start;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if(slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  },

  noise({ start=0, dur=0.1, vol=0.25, freq=1800 } = {}){
    const c = this.ctx, t0 = c.currentTime + start;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate), data = buf.getChannelData(0);
    for(let i=0;i<len;i++) data[i] = (Math.random()*2-1) * (1 - i/len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t0);
  },

  arp(notes, { step=0.09, type='sine', dur=0.22, vol=0.28 } = {}){
    notes.forEach((n, i) => this.tone(n, { type, start:i*step, dur, vol }));
  },

  play(type){
    if(!this.enabled || !this.ctx) return;
    if(this.ctx.state === 'suspended') this.ctx.resume();
    // throttle: bunyi sama dalam 45ms diabaikan
    const now = performance.now();
    if(now - (this._lastPlay[type]||0) < 45) return;
    this._lastPlay[type] = now;

    switch(type){
      case 'hit':    this.noise({ dur:.09, vol:.22, freq:900 }); this.tone(170, { type:'square', dur:.09, vol:.18, slideTo:90 }); break;
      case 'crit':   this.noise({ dur:.16, vol:.3, freq:2200 }); this.tone(420, { type:'sawtooth', dur:.2, vol:.25, slideTo:160 });
                     this.tone(840, { type:'triangle', start:.04, dur:.22, vol:.2 }); break;
      case 'skill':  this.tone(300, { type:'sine', dur:.35, vol:.28, slideTo:900 }); this.noise({ start:.18, dur:.2, vol:.15, freq:3000 }); break;
      case 'heal':   this.arp([523, 659, 880], { step:.07, dur:.25, vol:.22 }); break;
      case 'levelUp':this.arp([523, 659, 784, 1047], { step:.09, type:'triangle', dur:.28, vol:.28 }); break;
      case 'victory':this.arp([523, 659, 784, 1047, 1319], { step:.12, type:'triangle', dur:.34, vol:.3 }); break;
      case 'defeat': this.arp([392, 330, 262, 196], { step:.2, type:'sawtooth', dur:.35, vol:.22 }); break;
      case 'click':  this.tone(820, { dur:.05, vol:.12 }); break;
      case 'summon': this.tone(160, { type:'sine', dur:.8, vol:.28, slideTo:1100 }); this.noise({ dur:.7, vol:.12, freq:2600 }); break;
      case 'rare':   this.arp([659, 784, 988, 1319, 1568], { step:.08, type:'triangle', dur:.4, vol:.28 }); break;
      case 'coin':   this.tone(1200, { type:'square', dur:.07, vol:.1 }); this.tone(1700, { type:'square', start:.07, dur:.12, vol:.1 }); break;
      case 'ok':     this.arp([660, 880], { step:.07, dur:.15, vol:.2 }); break;
      case 'fail':   this.tone(220, { type:'sawtooth', dur:.22, vol:.2, slideTo:110 }); break;
      case 'open':   this.tone(500, { dur:.08, vol:.12, slideTo:700 }); break;
    }
  },

  toggle(){
    this.enabled = !this.enabled;
    if(game && game.settings) game.settings.sound = this.enabled;
    saveGame(true);
    if(Music.bus) Music._fade();
    return this.enabled;
  },

  setVolume(vol){
    this.volume = clamp(vol, 0, 1);
    if(this.master) this.master.gain.value = this.volume;
    if(game && game.settings) game.settings.volume = this.volume;
    saveGame(true);
    this.play('click');
  }
};
