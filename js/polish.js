/* ============================================================
   POLISH — lapisan UX & animasi tambahan (dimuat selepas ui.js)
   - ripple butang, count-up wallet, badge tab, toast/modal lebih kemas
   - skill banner, enemy death, summon reveal helper
   ============================================================ */
const Polish = {
  reduced: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches,
  _wallet: {},

  init(){
    // Ripple pada butang
    document.addEventListener('pointerdown', e => {
      const b = e.target.closest('.btn:not(:disabled)');
      if(!b || this.reduced) return;
      const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 1.6;
      const el = document.createElement('span');
      el.className = 'ripple';
      el.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d/2}px;top:${e.clientY - r.top - d/2}px`;
      b.appendChild(el);
      setTimeout(() => el.remove(), 600);
    }, { passive:true });

    // ESC tutup modal
    document.addEventListener('keydown', e => {
      if(e.key === 'Escape' && $('#modalWrap').classList.contains('show')) closeModal();
    });
  },

  /* Count-up nombor wallet dengan kilauan naik/turun */
  setWallet(id, value){
    const el = document.getElementById(id); if(!el) return;
    const to = Math.floor(value || 0), from = this._wallet[id] ?? to;
    this._wallet[id] = to;
    if(from === to){ el.textContent = fmt(to); return; }
    const pill = el.parentElement;
    pill.classList.remove('up','down'); void pill.offsetWidth;
    pill.classList.add(to > from ? 'up' : 'down');
    setTimeout(() => pill.classList.remove('up','down'), 700);
    if(this.reduced){ el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = Math.min(700, 250 + Math.abs(to-from) / Math.max(1,from) * 400);
    cancelAnimationFrame(el._raf);
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1-k, 3);
      el.textContent = fmt(from + (to - from) * e);
      if(k < 1) el._raf = requestAnimationFrame(step); else el.textContent = fmt(to);
    };
    el._raf = requestAnimationFrame(step);
  },

  /* Titik notifikasi pada tab */
  badges(){
    const claimableQuest = game.quests.list.some(q => !game.quests.claimed.includes(q.uid) && (game.quests.progress[q.uid]||0) >= q.target);
    const m = metrics();
    const claimableAch = ACHIEVEMENTS.some(a => !game.claimed.includes(a.id) && (m[a.metric]||0) >= a.target);
    const afkMs = Math.min(Date.now() - game.afk.lastClaim, CONFIG.afkMaxHours*3600e3);
    const dungeonOpen = DUNGEONS.some(d => game.campaign.stage >= d.unlock && !game.dungeons.done[d.id]);
    const flags = {
      daily:   claimableQuest || canClaimLoginToday() || Spin.freeLeft() > 0,
      achieve: claimableAch,
      more:    afkMs >= 30*60e3,
      dungeon: dungeonOpen || (game.worldboss.attempts > 0) || WorldBoss.claimable(),
      arena:   game.arena.attempts > 0,
      tower:   game.tower.attempts > 0 || !!game.tower.currentRun,
      summon:  game.player.gems >= 100 && game.player.pity >= CONFIG.pityAt - 5
    };
    $$('.tab').forEach(t => t.classList.toggle('has-dot', !!flags[t.dataset.tab]));
  },

  keepTabVisible(){
    const a = $('.tab.active'); if(!a) return;
    const box = $('#tabs');
    const left = a.offsetLeft - (box.clientWidth - a.offsetWidth)/2;
    box.scrollTo({ left, behavior: this.reduced ? 'auto' : 'smooth' });
  }
};

/* ---------- UI helpers baru ---------- */
Object.assign(UI, {
  /* Banner nama skill melintas arena */
  skillBanner(name, element){
    const arena = $('#arena'); if(!arena) return;
    arena.querySelector('.skill-banner')?.remove();
    const el = document.createElement('div');
    el.className = 'skill-banner el-' + (element || 'neutral');
    el.textContent = '✦ ' + name + ' ✦';
    arena.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  },

  /* Musuh pecah bila tewas */
  enemyDeath(){
    const el = document.getElementById('enemySprite'); if(!el) return;
    const p = this.getElementCenter('enemySprite');
    const color = Effects.COLORS[Battle.enemy?.element] || '#ff2e88';
    el.classList.add('dying');
    Effects.emitDeath(p.x, p.y, color, Battle.enemy?.isBoss ? 70 : 40);
    Effects.shake(Battle.enemy?.isBoss ? 16 : 9, 380);
    if(Battle.enemy?.isBoss) Effects.flash('#ffffff', 260);
  },

  /* Notifikasi Level-up pada hero dalam battle */
  levelBadge(){
    const arena = $('#arena'); if(!arena) return;
    const el = document.createElement('div');
    el.className = 'levelup-badge'; el.textContent = '⬆ LEVEL UP!';
    arena.appendChild(el); setTimeout(() => el.remove(), 1600);
  }
});

Polish.init();
