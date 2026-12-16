/* ============================================================
   SINERGI TEAM - bonus ikut gabungan elemen hero dalam team.
   - 3 elemen sama   : ATK +15%
   - 2 elemen sama   : ATK +6%
   - 3 elemen berbeza: HP +10%, DEF +8%
   Dikira dalam Team Power dan dalam semua battle.
   ============================================================ */
const Synergy = {
  RULES: [
    { id:'pure3',  icon:'🔱', name:'Pure Element',  desc:'3 hero elemen sama',   fx:{ atk:.15 } },
    { id:'pair',   icon:'🤝', name:'Elemen Berpasangan', desc:'2 hero elemen sama', fx:{ atk:.06 } },
    { id:'mix3',   icon:'🌈', name:'Balanced Team', desc:'3 elemen berbeza',     fx:{ hp:.10, def:.08 } }
  ],

  /* uids -> synergy aktif ({rule, fx}) atau null */
  active(uids = game.team){
    const els = (uids || []).filter(Boolean).map(u => { const h = getHero(u); return h ? heroTpl(h).element : null; }).filter(Boolean);
    if(els.length < 2) return null;
    const counts = {}; els.forEach(e => counts[e] = (counts[e]||0) + 1);
    const max = Math.max(...Object.values(counts)), kinds = Object.keys(counts).length;
    let id = null;
    if(els.length >= 3 && max >= 3) id = 'pure3';
    else if(els.length >= 3 && kinds === els.length) id = 'mix3';
    else if(max >= 2) id = 'pair';
    const rule = this.RULES.find(r => r.id === id);
    return rule ? { rule, fx:{ hp:0, atk:0, def:0, ...rule.fx } } : null;
  },

  mult(uids){ const a = this.active(uids); return a ? a.fx : { hp:0, atk:0, def:0 }; },

  /* guna pada objek stat {hp,atk,def} */
  apply(s, uids = game.team){
    const f = this.mult(uids);
    return { ...s, hp: Math.floor(s.hp*(1+f.hp)), atk: Math.floor(s.atk*(1+f.atk)), def: Math.floor(s.def*(1+f.def)) };
  },

  fxText(fx){ return [fx.hp?`HP +${Math.round(fx.hp*100)}%`:'', fx.atk?`ATK +${Math.round(fx.atk*100)}%`:'', fx.def?`DEF +${Math.round(fx.def*100)}%`:''].filter(Boolean).join(' · '); },

  render(){
    const box = $('#synergyBox'); if(!box) return;
    const a = this.active();
    const filled = game.team.filter(Boolean).length;
    box.innerHTML = a
      ? `<div class="syn on"><span class="syn-i">${a.rule.icon}</span><span><b>${a.rule.name}</b><br><small>${this.fxText(a.fx)}</small></span></div>`
      : `<div class="syn"><span class="syn-i">🧩</span><span><b>Tiada sinergi</b><br><small>${filled<2?'Pilih sekurang-kurangnya 2 hero':'Padankan elemen hero'}</small></span></div>`;
    box.innerHTML += `<div class="tiny" style="text-align:center;margin-top:4px">${this.RULES.map(r=>`${r.icon} ${r.desc}: ${this.fxText({hp:0,atk:0,def:0,...r.fx})}`).join('<br>')}</div>`;
  }
};
