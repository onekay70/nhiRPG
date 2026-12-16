/* ============================================================
   EVENT BERMUSIM - Neon Xmas
   Menang battle -> token. Tukar token di kedai event. Salji hiasan semasa event aktif.
   Tambah event baharu dengan menambah entri dalam Event.LIST (id mesti unik).
   ============================================================ */
const Event = {
  LIST: [
    { id:'xmas26', name:'NEON XMAS', icon:'🎄', token:'🎄', start:'2026-12-16', end:'2027-01-02', snow:true,
      shop:[
        { id:'x_gems',  icon:'💎', name:'50 Gems',        cost:8,  limit:5,  give:{gems:50} },
        { id:'x_gold',  icon:'💰', name:'Gold Bonus',     cost:5,  limit:10, give:{goldStageX:30} },
        { id:'x_shard', icon:'✨', name:'100 Shards',     cost:12, limit:5,  give:{shards:100} },
        { id:'x_ess',   icon:'🧬', name:'10 Pet Essence', cost:10, limit:3,  give:{essence:10} },
        { id:'x_gear',  icon:'🎁', name:'Gear Kejutan',   cost:20, limit:3,  give:{gear:1} },
        { id:'x_mega',  icon:'🌟', name:'Hadiah Utama',   cost:60, limit:1,  give:{gems:300, shards:300} }
      ] }
  ],

  _snowOn: false,

  /* event aktif hari ini (tanggal tempatan, inklusif) */
  current(){
    const t = todayKey();
    return this.LIST.find(e => t >= e.start && t <= e.end) || null;
  },
  daysLeft(ev){
    const ms = new Date(ev.end + 'T23:59:59') - new Date();
    return Math.max(0, Math.ceil(ms / 86400000));
  },

  check(){
    const ev = this.current();
    if(!game.event) game.event = { id:'', tokens:0, bought:{} };
    if(ev && game.event.id !== ev.id) game.event = { id:ev.id, tokens:0, bought:{} };
    this.snow(!!(ev && ev.snow));
    return ev;
  },

  /* dipanggil bila menang battle */
  earn(mode, isBoss){
    const ev = this.check(); if(!ev) return;
    let n = 1 + (isBoss ? 2 : 0) + (mode === 'arena' ? 1 : 0);
    game.event.tokens += n;
    toast(`${ev.token} +${n} token ${ev.name}`);
  },

  canBuy(it){
    const ev = this.current(); if(!ev) return false;
    return game.event.tokens >= it.cost && (game.event.bought[it.id]||0) < it.limit;
  },
  buy(id){
    const ev = this.check(); if(!ev) return toast('Event dah tamat');
    const it = ev.shop.find(x => x.id === id); if(!it || !this.canBuy(it)) return;
    game.event.tokens -= it.cost;
    game.event.bought[id] = (game.event.bought[id]||0) + 1;
    const g = it.give, st = getStage(Math.max(1, game.campaign.stage)), parts = [];
    if(g.gems){ game.player.gems += g.gems; parts.push(`${g.gems}💎`); }
    if(g.shards){ game.player.shards += g.shards; parts.push(`${g.shards}✨`); }
    if(g.essence){ game.pets.essence += g.essence; parts.push(`${g.essence}🧬`); }
    if(g.goldStageX){ const v = st.gold * g.goldStageX; addGold(v); parts.push(`${fmt(v)}💰`); }
    if(g.gear){ const item = rollEquip(Math.max(1, game.campaign.stage), true); const t = gearTpl(item); parts.push(`${t.icon} ${t.name}`); }
    Audio.play('coin'); toast('🎁 ' + parts.join(' '));
    saveGame(true); UI.renderAll();
  },

  render(){
    const box = $('#eventBox'); if(!box) return;
    const ev = this.check();
    if(!ev){ box.innerHTML = ''; return; }
    const left = this.daysLeft(ev);
    box.innerHTML = `
      <div class="ev">
        <div class="ev-head"><span class="ev-i">${ev.icon}</span>
          <div><b>${ev.name}</b><div class="tiny">Menang battle untuk token (boss +2, arena +1). Tamat dalam ${left} hari.</div></div>
          <div class="ev-tok">${ev.token} <b>${fmt(game.event.tokens)}</b></div></div>
        <div class="ev-shop">
          ${ev.shop.map(it => {
            const n = game.event.bought[it.id]||0, soldOut = n >= it.limit, ok = this.canBuy(it);
            return `<div class="ev-item${soldOut?' out':''}"><span class="ev-ii">${it.icon}</span><b>${it.name}</b>
              <small>${n}/${it.limit}</small>
              <button class="btn small" ${ok?'':'disabled'} onclick="Event.buy('${it.id}')">${soldOut?'Habis':it.cost+' '+ev.token}</button></div>`;
          }).join('')}
        </div>
      </div>`;
  },

  /* salji hiasan (DOM ringan, hormati reduced-motion) */
  snow(on){
    if(on === this._snowOn) return;
    this._snowOn = on;
    let el = document.getElementById('snowLayer');
    if(!on){ if(el) el.remove(); return; }
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el = document.createElement('div'); el.id = 'snowLayer'; el.setAttribute('aria-hidden','true');
    const n = innerWidth < 600 ? 22 : 40;
    el.innerHTML = Array.from({length:n}, () => {
      const s = (4 + Math.random()*7).toFixed(1), l = (Math.random()*100).toFixed(1), d = (8 + Math.random()*10).toFixed(1), dl = (-Math.random()*18).toFixed(1), dr = (Math.random()*40-20).toFixed(0);
      return `<i style="left:${l}%;width:${s}px;height:${s}px;animation-duration:${d}s;animation-delay:${dl}s;--dx:${dr}px"></i>`;
    }).join('');
    document.body.appendChild(el);
  }
};
