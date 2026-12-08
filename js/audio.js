/* ============================================================
   AUDIO SYSTEM - Web Audio API sound effects
   ============================================================ */
const Audio = {
  ctx: null,
  enabled: true,
  volume: 0.5,

  init(){
    try{
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }catch(e){
      console.warn('Web Audio API not supported');
      this.enabled = false;
    }
  },

  play(type){
    if(!this.enabled || !this.ctx) return;
    
    // Resume context if suspended
    if(this.ctx.state === 'suspended'){
      this.ctx.resume();
    }

    const sounds = {
      hit: () => this.playHit(),
      crit: () => this.playCrit(),
      skill: () => this.playSkill(),
      heal: () => this.playHeal(),
      levelUp: () => this.playLevelUp(),
      victory: () => this.playVictory(),
      defeat: () => this.playDefeat(),
      click: () => this.playClick(),
      summon: () => this.playSummon()
    };

    if(sounds[type]) sounds[type]();
  },

  playHit(){
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.frequency.value = 200;
    osc.type = 'square';
    
    gain.gain.setValueAtTime(this.volume * 0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
    
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + 0.1);
  },

  playCrit(){
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.frequency.value = 400;
    osc.type = 'sawtooth';
    
    gain.gain.setValueAtTime(this.volume * 0.4, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
    
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + 0.2);

    // Second tone
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    
    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    
    osc2.frequency.value = 600;
    osc2.type = 'sawtooth';
    
    gain2.gain.setValueAtTime(this.volume * 0.3, this.ctx.currentTime + 0.05);
    gain2.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);
    
    osc2.start(this.ctx.currentTime + 0.05);
    osc2.stop(this.ctx.currentTime + 0.25);
  },

  playSkill(){
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.3);
    osc.type = 'sine';
    
    gain.gain.setValueAtTime(this.volume * 0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
    
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + 0.3);
  },

  playHeal(){
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.frequency.setValueAtTime(400, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.2);
    osc.type = 'sine';
    
    gain.gain.setValueAtTime(this.volume * 0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
    
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + 0.2);
  },

  playLevelUp(){
    const notes = [523, 659, 784]; // C, E, G
    
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.frequency.value = freq;
      osc.type = 'sine';
      
      const startTime = this.ctx.currentTime + i * 0.1;
      gain.gain.setValueAtTime(this.volume * 0.3, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.2);
      
      osc.start(startTime);
      osc.stop(startTime + 0.2);
    });
  },

  playVictory(){
    const notes = [523, 659, 784, 1047]; // C, E, G, C
    
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.frequency.value = freq;
      osc.type = 'sine';
      
      const startTime = this.ctx.currentTime + i * 0.15;
      gain.gain.setValueAtTime(this.volume * 0.35, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
      
      osc.start(startTime);
      osc.stop(startTime + 0.3);
    });
  },

  playDefeat(){
    const notes = [400, 350, 300, 250];
    
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.frequency.value = freq;
      osc.type = 'sawtooth';
      
      const startTime = this.ctx.currentTime + i * 0.2;
      gain.gain.setValueAtTime(this.volume * 0.3, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
      
      osc.start(startTime);
      osc.stop(startTime + 0.3);
    });
  },

  playClick(){
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.frequency.value = 800;
    osc.type = 'sine';
    
    gain.gain.setValueAtTime(this.volume * 0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);
    
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + 0.05);
  },

  playSummon(){
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.frequency.setValueAtTime(200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1000, this.ctx.currentTime + 0.5);
    osc.type = 'sine';
    
    gain.gain.setValueAtTime(this.volume * 0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
    
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + 0.5);
  },

  toggle(){
    this.enabled = !this.enabled;
    saveGame(true);
    return this.enabled;
  },

  setVolume(vol){
    this.volume = clamp(vol, 0, 1);
    saveGame(true);
  }
};