/* ============================================================
   AUDIO SYSTEM - Web Audio API (tiada fail audio diperlukan)
   Dipermudahkan dengan helper tone()/noise(); setting disimpan dalam save.
   ============================================================ */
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
