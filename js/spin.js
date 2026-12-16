/* ============================================================
   LUCKY SPIN - roda harian. 1 percuma sehari, tambahan guna gems.
   Hadiah ditentukan & disimpan DULU, animasi hanya hiasan (selamat dari reload).
   ============================================================ */
const Spin = {
  EXTRA_COST: 50,
  MAX_EXTRA: 3,
  spinning: false,
  angle: 0,
  PRIZES: [
    { id:'gold1', w:25, icon:'💰', label:'Gold',    color:'#f5b942' },
    { id:'gems1', w:20, icon:'💎', label:'20 Gems', color:'#38bdf8' },
    { id:'shard', w:15, icon:'✨', label:'30 Shard',color:'#a78bfa' },
    { id:'gold2', w:12, icon:'💰', label:'Gold+',   color:'#f59e0b' },
    { id:'gear',  w:12, icon:'🛡️', label:'Gear',    color:'#34d399' },
    { id:'gems2', w:8,  icon:'💎', label:'60 Gems', color:'#0ea5e9' },
    { id:'ess',   w:7,  icon:'🧬', label:'Essence', color:'#f472b6' },
    { id:'jack',  w:1,  icon:'🌟', label:'JACKPOT', color:'#ff3d8b' }
  ],

  check(){
    const s = game.spin, t = todayKey();
    if(s.day !== t){ s.day = t; s.used = 0; }
  },
  freeLeft(){ this.check(); return game.spin.used < 1 ? 1 : 0; },
  extraUsed(){ return Math.max(0, game.spin.used - 1); },
  canSpin(){
    this.check();
    if(this.spinning) return false;
    if(game.spin.used < 1) return true;
    return this.extraUsed() < this.MAX_EXTRA && game.player.gems >= this.EXTRA_COST;
  },

  roll(){
    const total = this.PRIZES.reduce((a,p)=>a+p.w,0);
    let r = Math.random()*total;
    for(let i=0;i<this.PRIZES.length;i++){ r -= this.PRIZES[i].w; if(r<=0) return i; }
    return 0;
  },

  grant(p){
    const s = getStage(Math.max(1, game.campaign.stage));
    switch(p.id){
      case 'gold1': { const g = s.gold*8;  addGold(g); return `+${fmt(g)} 💰`; }
      case 'gold2': { const g = s.gold*25; addGold(g); return `+${fmt(g)} 💰`; }
      case 'gems1': game.player.gems += 20;  return '+20 💎';
      case 'gems2': game.player.gems += 60;  return '+60 💎';
      case 'shard': game.player.shards += 30; return '+30 ✨';
      case 'ess':   game.pets.essence += 5;   return '+5 🧬 Pet Essence';
      case 'gear':  { const it = rollEquip(Math.max(1,game.campaign.stage), true); const g = gearTpl(it); return `${g.icon} ${g.name}`; }
      case 'jack':  game.player.gems += 200; game.player.shards += 100; return '+200 💎 +100 ✨';
    }
    return '';
  },

  go(){
    if(!this.canSpin()) return;
    const paid = game.spin.used >= 1;
    if(paid) game.player.gems -= this.EXTRA_COST;
    game.spin.used++;
    const idx = this.roll(), p = this.PRIZES[idx];
    const text = this.grant(p);
    game.stats.spins = (game.stats.spins||0) + 1;
    saveGame(true);
    this.spinning = true;

    const n = this.PRIZES.length, seg = 360/n;
    const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dur = reduced ? 600 : 4200;
    const target = 360*5 + (360 - (idx*seg + seg/2)) + (Math.random()*seg*0.6 - seg*0.3);
    this.angle = Math.ceil(this.angle/360)*360 + target;
    const wheel = $('#spinWheel');
    if(wheel){ wheel.style.transition = `transform ${dur}ms cubic-bezier(.12,.6,.1,1)`; wheel.style.transform = `rotate(${this.angle}deg)`; }
    Audio.play('summon');
    const btn = $('#spinBtn'); if(btn) btn.disabled = true;
    setTimeout(()=>{
      this.spinning = false;
      Audio.play(p.id==='jack' || p.id==='gear' || p.id==='gems2' ? 'rare' : 'coin');
      if(p.id==='jack') Effects.confetti();
      toast(`🎡 ${p.icon} ${text}`);
      UI.renderAll();
      const res = $('#spinResult'); if(res) res.innerHTML = `<b>${p.icon} ${p.label}</b> — ${text}`;
    }, dur + 150);
  },

  render(){
    const box = $('#spinBox'); if(!box) return;
    this.check();
    const n = this.PRIZES.length, seg = 360/n;
    const stops = this.PRIZES.map((p,i)=>`${p.color} ${i*seg}deg ${(i+1)*seg}deg`).join(',');
    const labels = this.PRIZES.map((p,i)=>`<div class="sw-lbl" style="transform:rotate(${i*seg+seg/2}deg)"><span style="transform:rotate(0deg)">${p.icon}</span></div>`).join('');
    const free = this.freeLeft(), extra = this.extraUsed();
    let label;
    if(this.spinning) label = 'Berputar…';
    else if(free) label = '🎡 PUSING PERCUMA';
    else if(extra < this.MAX_EXTRA) label = `🎡 PUSING LAGI — ${this.EXTRA_COST} 💎 (${this.MAX_EXTRA-extra} baki)`;
    else label = 'Esok lagi!';
    // kekalkan sudut roda semasa re-render
    box.innerHTML = `
      <div class="sw-wrap">
        <div class="sw-pointer">▼</div>
        <div class="sw-wheel" id="spinWheel" style="background:conic-gradient(${stops});transform:rotate(${this.angle}deg)">${labels}<div class="sw-hub">★</div></div>
      </div>
      <div class="tiny" id="spinResult" style="text-align:center;min-height:16px;margin:6px 0"></div>
      <button class="btn ${free?'gold':'primary'}" id="spinBtn" onclick="Spin.go()" ${this.canSpin()?'':'disabled'}>${label}</button>
      <p class="hint">1 pusingan percuma sehari. Hadiah: gold, gems, shards, gear, essence dan JACKPOT!</p>`;
  }
};
