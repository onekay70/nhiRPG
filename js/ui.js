const UI = {
  page: 0,

  /* ---------- navigation ---------- */
  switchTab(name){
    $$('.tab').forEach(t=>t.classList.toggle('active', t.dataset.tab===name));
    $$('.panel').forEach(p=>p.classList.toggle('active', p.id==='tab-'+name));
    this.renderAll();
    Polish.keepTabVisible();
    if(name === 'battle') Effects.resize();
    else if(!Battle.active) Music.set('menu');
  },
  setAuto(v){ game.settings.autoContinue = v; $('#chkAuto').checked = v; saveGame(true); },
  cycleSpeed(){
    game.settings.speed = game.settings.speed>=3 ? 1 : game.settings.speed+1;
    $('#btnSpeed').textContent = '×'+game.settings.speed; saveGame(true);
  },
  pageStage(d){
    const max = Math.floor((CAMPAIGN_MAX - 1) / CONFIG.stagesPerPage);
    this.page = clamp(this.page + d, 0, max);
    this.renderCampaign();
  },

  /* ---------- master render ---------- */
  renderAll(){
    Polish.setWallet('wPower',  teamPower());
    Polish.setWallet('wGold',   game.player.gold);
    Polish.setWallet('wGems',   game.player.gems);
    Polish.setWallet('wShards', game.player.shards);

    $('#chkAuto').checked     = game.settings.autoContinue;
    $('#btnSpeed').textContent= '×'+game.settings.speed;
    this.renderTeam(); this.renderHeroes(); this.renderInventory();
    this.renderSummon(); this.renderCampaign(); this.renderDungeons();
    this.renderAchievements(); WorldBoss.render(); if(!Spin.spinning) Spin.render(); Event.render(); this.renderStats(); this.renderAfk();
    this.renderQuests();
    this.renderLogin();
    this.renderArena();
    this.renderTower();
    if(this.renderPets) this.renderPets();
    Polish.badges();
  },

  renderQuests(){
    const box = $('#questList');
    if(!box) return;
    
    const quests = game.quests.list;
    if(!quests.length){
      box.innerHTML = '<p class="hint">Tiada quest hari ini.</p>';
      return;
    }
    
    box.innerHTML = quests.map(q=>{
      const progress = game.quests.progress[q.uid] || 0;
      const done = progress >= q.target;
      const claimed = game.quests.claimed.includes(q.uid);
      const rw = [q.reward.gold?fmt(q.reward.gold)+'💰':'', q.reward.gems?fmt(q.reward.gems)+'💎':'', q.reward.shards?fmt(q.reward.shards)+'✨':''].filter(Boolean).join(' ');
      
      return `<div class="quest${claimed?' claimed':''}">
        <div class="qi">📋</div>
        <div style="flex:1">
          <div class="qn">${q.desc}</div>
          <div class="qd">${fmt(Math.min(progress,q.target))}/${fmt(q.target)} · <span style="color:var(--gold)">${rw}</span></div>
          <div class="bar" style="margin-top:4px"><div class="fill" style="width:${Math.min(100,progress/q.target*100)}%"></div></div>
        </div>
        ${claimed?'<span>✅</span>':done?`<button class="btn gold" onclick="claimQuest('${q.uid}')">CLAIM</button>`:''}
      </div>`;
    }).join('');
  },

  renderLogin(){
    const box = $('#loginList');
    if(!box) return;
    
    box.innerHTML = LOGIN_REWARDS.map(r=>{
      const claimed = game.login.claimed.includes(r.day);
      const current = r.day === game.login.lastDay + 1 && canClaimLoginToday();
      const locked = !claimed && !current;
      
      return `<div class="login-day${claimed?' claimed':''}${current?' current':''}${locked?' locked':''}">
        <div class="ld-icon">${r.icon}</div>
        <div class="ld-day">Day ${r.day}</div>
        <div class="ld-reward">${r.label}</div>
        ${claimed?'<div class="ld-status">✅</div>':current?'<button class="btn small gold" onclick="claimLoginReward()">CLAIM</button>':'<div class="ld-status">🔒</div>'}
      </div>`;
    }).join('');
  },

  // Update renderTeam
  renderTeam(){
    const box = $('#teamSlots'); box.innerHTML = '';
    for(let i=0;i<CONFIG.teamSize;i++){
      const u = game.team[i], h = u && getHero(u);
      const d = document.createElement('div');
      d.className = 'slot' + (h?' filled':'');
      if(h){
        const t = heroTpl(h);
        d.innerHTML = `
          ${this.createCharSprite(t.icon, t.element, t.rarity, 'char-normal', {hero:t.id})}
          <div>${t.name}</div>
          <div class="tiny">Lv.${h.level} · ${'★'.repeat(h.stars)}</div>
          <div class="tiny">${fmt(heroPower(h))} PWR</div>`;
        d.onclick = ()=>{ game.team[i]=null; saveGame(true); this.renderAll(); };
      } else {
        d.textContent = '+ PICK';
        d.onclick = ()=>this.pickHero(i);
      }
      box.appendChild(d);
    }
    const tp = $('#teamPower'); if(tp) tp.textContent = fmt(teamPower());
    Synergy.render();
  },

  // Update pickHero
  pickHero(slotIndex){
    const free = game.heroes.filter(h=>!game.team.includes(h.uid));
    if(!free.length) return alertModal('🦸 Tiada Hero','Semua hero dah dalam team, atau summon hero baru.');
    const rows = free.sort((a,b)=>heroPower(b)-heroPower(a)).map(h=>{
      const t = heroTpl(h);
      return `<div class="pick r-${t.rarity}" onclick="UI.setTeam(${slotIndex},'${h.uid}')">
        <span style="display:inline-flex;align-items:center;gap:8px">
          ${this.createCharSprite(t.icon, t.element, t.rarity, 'char-small', {hero:t.id})}
          <span><b>${t.name}</b> <small class="dim">${t.rarity} Lv.${h.level} ${'★'.repeat(h.stars)}</small></span>
        </span>
        <b>${fmt(heroPower(h))}</b></div>`;
    }).join('');
    openModal(`<h2>Pilih Hero</h2>${rows}<button class="btn mt" onclick="closeModal()">Batal</button>`);
  },
  setTeam(i, u){ game.team[i]=u; saveGame(true); closeModal(); this.renderAll(); },

  // Helper function untuk create character sprite
  // art: {hero:id} | {enemy:true, boss:bool} | undefined -> emoji fallback
  createCharSprite(icon, element, rarity, sizeClass='char-normal', art){
    let svg = null;
    try{
      if(typeof Art!=='undefined' && art){
        if(art.hero) svg = Art.hero(art.hero);
        else if(art.enemy) svg = Art.enemy(icon, element, !!art.boss);
      }
    }catch(err){ svg = null; }
    return `
      <div class="char-sprite char-${element} char-${rarity} ${sizeClass}">
        <div class="char-body"></div>
        <div class="char-face${svg?' art':''}">${svg||icon}</div>
      </div>
    `;
  },

  // Update renderHeroes
  renderHeroes(){
    const order = {UR:0,SSR:1,SR:2,R:3,N:4};
    const v = this.heroView();
    const sorters = {
      rarity:(a,b)=>order[heroTpl(a).rarity]-order[heroTpl(b).rarity] || b.level-a.level,
      level:(a,b)=>b.level-a.level || order[heroTpl(a).rarity]-order[heroTpl(b).rarity],
      power:(a,b)=>heroPower(b)-heroPower(a),
      stars:(a,b)=>b.stars-a.stars || b.level-a.level
    };
    let list = game.heroes.filter(h=>{
      const t = heroTpl(h);
      return (v.el==='all'||t.element===v.el) && (v.rar==='all'||t.rarity===v.rar);
    }).sort(sorters[v.sort]||sorters.rarity);

    const chip = (kind, val, label) => `<button class="chip${v[kind]===val?' on':''}" onclick="UI.setHeroView('${kind}','${val}')">${label}</button>`;
    const bar = `<div class="hv-bar">
      <div class="hv-row"><span class="dim">Susun</span>${[['rarity','Rarity'],['level','Level'],['power','Power'],['stars','★']].map(([k,l])=>chip('sort',k,l)).join('')}</div>
      <div class="hv-row"><span class="dim">Elemen</span>${chip('el','all','Semua')}${Object.keys(ELEMENTS).map(k=>chip('el',k,ELEMENTS[k].icon)).join('')}</div>
      <div class="hv-row"><span class="dim">Rarity</span>${chip('rar','all','Semua')}${['UR','SSR','SR','R','N'].map(k=>chip('rar',k,k)).join('')}</div>
      <div class="tiny dim">${list.length} / ${game.heroes.length} hero</div>
    </div>`;
    const bx = $('#heroFilter'); if(bx) bx.innerHTML = bar;

    $('#heroesGrid').innerHTML = list.length ? list.map(h=>{
      const t = heroTpl(h);
      return `<div class="card r-${t.rarity}" onclick="UI.heroDetail('${h.uid}')">
        <div class="el">${ELEMENTS[t.element].icon}</div>
        ${game.team.includes(h.uid)?'<div class="tag">TEAM</div>':''}
        ${this.createCharSprite(t.icon, t.element, t.rarity, 'char-small', {hero:t.id})}
        <div class="nm">${t.name}</div>
        <div class="lv">Lv.${h.level}</div>
        <div class="st">${'★'.repeat(h.stars)}</div>
      </div>`;
    }).join('') : '<p class="hint" style="grid-column:1/-1">Tiada hero padan dengan penapis.</p>';
  },

  heroView(){
    const v = (game.settings.heroView = game.settings.heroView || {});
    return { sort:v.sort||'rarity', el:v.el||'all', rar:v.rar||'all' };
  },
  setHeroView(kind, val){
    const v = (game.settings.heroView = game.settings.heroView || {});
    v[kind] = val; saveGame(true); this.renderHeroes();
  },

  /* ---- Team helpers ---- */
  autoTeam(){
    // cari kombinasi terbaik (termasuk sinergi) daripada 12 hero teratas
    const pool = [...game.heroes].sort((a,b)=>heroPower(b)-heroPower(a)).slice(0, 12);
    const n = Math.min(CONFIG.teamSize, pool.length);
    let best = pool.slice(0, n), bestScore = -1;
    const combos = (start, cur) => {
      if(cur.length === n){
        const f = Synergy.mult(cur.map(h=>h.uid));
        const sc = cur.reduce((a,h)=>{ const st = heroStats(h); return a + st.atk*(1+f.atk)*4 + st.hp*(1+f.hp)*0.6 + st.def*(1+f.def)*3; }, 0);
        if(sc > bestScore){ bestScore = sc; best = [...cur]; }
        return;
      }
      for(let i=start;i<pool.length;i++){ cur.push(pool[i]); combos(i+1, cur); cur.pop(); }
    };
    if(n > 0) combos(0, []);
    game.team = Array.from({length:CONFIG.teamSize}, (_,i)=>best[i]?best[i].uid:null);
    saveGame(true); this.renderAll(); toast('⚡ Team terbaik dipilih ikut power');
  },
  clearTeam(){ game.team = Array(CONFIG.teamSize).fill(null); saveGame(true); this.renderAll(); },

  /* ---- Forge ---- */
  forgeMenu(){
    const rows = FORGE_TIERS.slice(0,-1).map(r=>{
      const n = forgeCandidates(r).length, cost = forgeCost(r), next = FORGE_TIERS[FORGE_TIERS.indexOf(r)+1];
      const ok = n >= FORGE_NEED && game.player.gold >= cost;
      return `<div class="inv r-${r}"><span><b style="color:${GEAR_RARITY[r].color}">${r}</b> ×${FORGE_NEED} → <b style="color:${GEAR_RARITY[next].color}">${next}</b><br>
        <small class="dim">Ada ${n} · kos ${fmt(cost)} 💰</small></span>
        <button class="btn small" ${ok?'':'disabled'} onclick="forgeItems('${r}')">🔨 Tempa</button></div>`;
    }).join('');
    openModal(`<h2>🔨 FORGE</h2><p class="hint" style="margin-top:0">Gabung ${FORGE_NEED} equipment rarity sama (tak dipakai, tanpa enhance) jadi 1 rarity lebih tinggi. ${Math.round(FORGE_BONUS*100)}% peluang naik 1 tier lagi.</p>${rows}<button class="btn mt" onclick="closeModal()">Tutup</button>`);
  },

  /* ---- Inventory helpers ---- */
  bulkSell(maxRarity){
    const rank = {common:0,uncommon:1,rare:2,epic:3,legendary:4};
    const items = game.inventory.filter(i=>!i.equippedBy && rank[gearTpl(i).rarity] <= rank[maxRarity] && !(i.enhance>0));
    if(!items.length) return toast('Tiada item untuk dijual');
    const gold = items.reduce((a,i)=>a+sellValue(i),0);
    openModal(`<h2>🗑️ Jual Banyak</h2>
      <p>Jual <b>${items.length}</b> item (${maxRarity} ke bawah, tidak dipakai, tanpa enhance) untuk <b>${fmt(gold)} 💰</b>?</p>
      <div class="row mt"><button class="btn danger" onclick="UI.doBulkSell('${maxRarity}')">Jual</button><button class="btn" onclick="closeModal()">Batal</button></div>`);
  },
  doBulkSell(maxRarity){
    const rank = {common:0,uncommon:1,rare:2,epic:3,legendary:4};
    const items = game.inventory.filter(i=>!i.equippedBy && rank[gearTpl(i).rarity] <= rank[maxRarity] && !(i.enhance>0));
    const ids = new Set(items.map(i=>i.uid)), gold = items.reduce((a,i)=>a+sellValue(i),0);
    game.inventory = game.inventory.filter(i=>!ids.has(i.uid));
    addGold(gold); toast(`💰 ${items.length} item dijual +${fmt(gold)}`);
    saveGame(true); closeModal(); this.renderAll();
  },

  heroDetail(u){
    const h = getHero(u); if(!h) return;
    const t = heroTpl(h), s = heroStats(h), cost = starCost(h);
    const rc = HERO_RARITY[t.rarity].color;
    const gear = SLOTS.map(slot=>{
      const it = h.slots[slot] && getItem(h.slots[slot]);
      if(it){ const g = gearTpl(it);
        return `<div class="eslot r-${g.rarity}" onclick="UI.itemMenu('${u}','${it.uid}')">
          <div class="tiny">${slot}</div><div class="ei">${g.icon}</div>
          <div class="plus">+${it.enhance}</div></div>`; }
      return `<div class="eslot" onclick="UI.pickGear('${u}','${slot}')">
        <div class="tiny">${slot}</div><div class="ei" style="opacity:.3">${SLOT_ICON[slot]}</div>
        <div class="tiny">empty</div></div>`;
    }).join('');

    const sets = s.activeSets.length ? `
      <h3 class="mt">🎯 ACTIVE SET BONUSES</h3>
      <div class="set-bonuses">
        ${s.activeSets.map(set => `<div class="set-bonus"><span class="set-icon">${set.icon}</span>
          <span class="set-name">${set.name} (${set.pieces}-piece)</span></div>`).join('')}
      </div>` : '';

    const need = expNeed(h);
    const pct = (v, max) => Math.min(100, Math.round(Math.sqrt(v / max) * 100));   // skala sqrt supaya hero level rendah tetap nampak
    const maxHp = 4000, maxAtk = 600, maxDef = 300;      // skala visual bar sahaja
    const statBar = (label, val, max, cls) => `
      <div class="hd-stat"><span class="dim">${label}</span><b>${fmt(val)}</b>
        <div class="bar"><div class="fill ${cls}" style="width:${Math.max(4, pct(val,max))}%"></div></div></div>`;

    openModal(`
      <div class="hd-hero" style="--rc:${rc}">
        <div class="hd-rays"></div>
        ${this.createCharSprite(t.icon, t.element, t.rarity, 'char-huge', {hero:t.id})}
        <h2>${t.name}</h2>
        <div class="hd-chips">
          <span class="chip" style="color:${rc};border-color:${rc}">${t.rarity}</span>
          <span class="chip">${t.role}</span>
          <span class="chip">${ELEMENTS[t.element].icon} ${t.element}</span>
          <span class="chip gold">${'★'.repeat(h.stars)}</span>
        </div>
      </div>
      <div class="hd-stats mt">
        ${statBar('❤️ HP', s.hp, maxHp, 'hp-fill')}
        ${statBar('⚔️ ATK', s.atk, maxAtk, 'atk-fill')}
        ${statBar('🛡️ DEF', s.def, maxDef, 'def-fill')}
      </div>
      <div class="statrow"><span class="dim">POWER</span><b>${fmt(heroPower(h))}</b></div>
      ${s.crit>0.15||s.lifesteal>0 ? `<div class="statrow"><span class="dim">CRIT / LIFESTEAL</span><b>${Math.round(s.crit*100)}% / ${Math.round(s.lifesteal*100)}%</b></div>` : ''}
      <div class="statrow"><span class="dim">Level ${h.level}</span><b>${h.exp}/${need} EXP</b></div>
      <div class="bar"><div class="fill exp-fill" style="width:${pct(h.exp, need)}%"></div></div>
      ${cost!=null
        ? `<button class="btn gold" onclick="starUp('${u}')" ${game.player.shards<cost?'disabled':''}>⭐ STAR UP — ${fmt(cost)} ✨</button>`
        : `<p class="hint">👑 MAX STARS</p>`}
      <h3 class="mt">✨ SKILL</h3>
      <div class="hd-skill"><b>${t.skill.name}</b>
        <span>${t.skill.heal?`Heal ${Math.round(t.skill.heal*100)}%`:`${t.skill.mult}× ATK`} · CD ${t.skill.cd}</span></div>
      <h3 class="mt">🛡️ EQUIPMENT</h3>
      <div class="equip-grid">${gear}</div>
      ${sets}
      <div class="row mt">
        <button class="btn primary small" onclick="autoEquipHero('${h.uid}');UI.heroDetail('${h.uid}')">⚡ AUTO EQUIP</button>
        <button class="btn small" onclick="autoEquipAll();UI.heroDetail('${h.uid}')">⚡ AUTO ALL</button>
      </div>
      <button class="btn mt" onclick="closeModal()">Tutup</button>`);
  },

  pickGear(heroUid, slot){
    const pool = game.inventory.filter(i=>gearTpl(i).slot===slot);
    if(!pool.length) return alertModal('🎒 Kosong', `Tiada ${slot}. Farm stage / Forge Depths dungeon.`);
    const rows = pool.map(i=>{
      const g = gearTpl(i), b = itemStats(i);
      const stat = [b.atk?`ATK+${b.atk}`:'', b.hp?`HP+${b.hp}`:'', b.def?`DEF+${b.def}`:''].filter(Boolean).join(' ');
      return `<div class="pick r-${g.rarity}" onclick="equipItem('${heroUid}','${i.uid}')">
        <span>${g.icon} <b>${g.name} +${i.enhance}</b><br><small class="dim">${stat}</small></span>
        <small>${i.equippedBy?'🔒 dipakai':'FREE'}</small></div>`;
    }).join('');
    openModal(`<h2>Pilih ${slot}</h2>${rows}<button class="btn mt" onclick="UI.heroDetail('${heroUid}')">Kembali</button>`);
  },

  itemMenu(heroUid, itemUid){
    const it = getItem(itemUid); if(!it) return;
    const g = gearTpl(it), b = itemStats(it), cost = enhanceCost(it);
    openModal(`<h2>${g.icon} ${g.name} +${it.enhance}</h2>
      <p class="center tiny">${g.rarity} · ${g.slot}</p>
      <div class="mt">
        <div class="statrow"><span class="dim">ATK</span><b>+${b.atk}</b></div>
        <div class="statrow"><span class="dim">HP</span><b>+${b.hp}</b></div>
        <div class="statrow"><span class="dim">DEF</span><b>+${b.def}</b></div>
      </div>
      ${it.enhance<CONFIG.maxEnhance
        ? `<button class="btn gold" onclick="enhanceItem('${itemUid}','${heroUid}')" ${game.player.gold<cost?'disabled':''}>
             ⬆️ ENHANCE — ${fmt(cost)} 💰 (${enhanceRate(it)}% berjaya)</button>`
        : `<p class="hint">MAX +15</p>`}
      <button class="btn" onclick="unequipItem('${heroUid}','${g.slot}')">Unequip</button>
      <button class="btn danger" onclick="sellItem('${itemUid}')">Jual +${fmt(sellValue(it))} 💰</button>
      <button class="btn mt" onclick="UI.heroDetail('${heroUid}')">Kembali</button>`);
  },

  renderInventory(){
    const box = $('#invList');
    if(!game.inventory.length){
      box.innerHTML = `
        <p class="hint">Inventory kosong — lawan stage untuk drop.</p>
        <button class="btn primary" onclick="autoEquipAll()">⚡ AUTO EQUIP ALL HEROES</button>
      `;
      return;
    }
    const order = {legendary:0,epic:1,rare:2,uncommon:3,common:4};
    const bulk = `<div class="row" style="margin-bottom:8px">
        <button class="btn small" onclick="UI.bulkSell('common')">🗑️ Jual Common</button>
        <button class="btn small" onclick="UI.bulkSell('uncommon')">🗑️ Jual ≤ Uncommon</button>
        <button class="btn small primary" onclick="UI.forgeMenu()">🔨 Forge</button></div>`;
    box.innerHTML = bulk + [...game.inventory].sort((a,b)=>order[gearTpl(a).rarity]-order[gearTpl(b).rarity] || b.enhance-a.enhance)
      .map(i=>{
        const g = gearTpl(i), b = itemStats(i);
        const stat = [b.atk?`A+${b.atk}`:'', b.hp?`H+${b.hp}`:'', b.def?`D+${b.def}`:''].filter(Boolean).join(' ');
        const owner = i.equippedBy && getHero(i.equippedBy);
        return `<div class="inv r-${g.rarity}">
          <span>${g.icon} <b>${g.name} +${i.enhance}</b><br><small class="dim">${stat}${owner?` · 🔒 ${heroTpl(owner).name}`:''}</small></span>
          <button class="btn small danger" onclick="sellItem('${i.uid}')">Jual ${fmt(sellValue(i))}</button></div>`;
      }).join('');

    // Add auto equip button at top
    box.innerHTML = `
      <button class="btn primary" onclick="autoEquipAll()" style="margin-bottom:10px">⚡ AUTO EQUIP ALL HEROES</button>
    ` + box.innerHTML;
  },

  renderSummon(){
    const box = $('#summonBox');
    if(!box) return;

    let html = '';
    const banner = getActiveBanner();

    // ===== Featured Banner =====
    if(banner){
      const endDate = new Date(banner.endDate + 'T23:59:59');
      const now = new Date();
      const msLeft = endDate - now;
      const daysLeft = Math.max(0, Math.ceil(msLeft / (1000*60*60*24)));
      const hoursLeft = Math.max(0, Math.floor((msLeft % (1000*60*60*24)) / (1000*60*60)));
      const featuredHero = HEROES.find(h => h.id === banner.heroId);

      html += `
        <div class="featured-banner" style="border-color:${banner.color}">
          <div class="banner-header">
            <div class="banner-title" style="color:${banner.color}">${banner.name}</div>
            <div class="banner-timer">⏰ ${daysLeft}d ${hoursLeft}h</div>
          </div>
          <div class="banner-hero">
            <div class="banner-icon" style="color:${banner.color}">${featuredHero.icon}</div>
            <div class="banner-info">
              <div class="banner-name">${featuredHero.name}</div>
              <div class="banner-rarity" style="color:${HERO_RARITY[featuredHero.rarity].color}">
                ${featuredHero.rarity} · ${featuredHero.role} · ${ELEMENTS[featuredHero.element].icon}
              </div>
              <div class="banner-desc tiny">${banner.description}</div>
            </div>
          </div>
          <div class="banner-rates">
            <div class="rate-item">
              <span class="dim">Featured Rate</span>
              <span style="color:${banner.color};font-weight:bold">${(banner.rateUp*100).toFixed(1)}%</span>
              <span class="tiny dim">(Normal ${featuredHero.rarity}: ${(HERO_RARITY[featuredHero.rarity].rate*100).toFixed(1)}%)</span>
            </div>
          </div>
        </div>
      `;
    } else {
      // Preview next upcoming banner
      const upcoming = FEATURED_BANNERS
        .filter(b => new Date(b.startDate+'T00:00:00') > new Date())
        .sort((a,b) => new Date(a.startDate) - new Date(b.startDate))[0];

      html += `<div class="featured-banner" style="border-color:#555;opacity:.7">
        <div class="banner-header">
          <div class="banner-title" style="color:#888">🔒 TIADA BANNER AKTIF</div>
        </div>
        ${upcoming ? `
          <div class="banner-hero">
            <div class="banner-icon" style="color:#888">${HEROES.find(h=>h.id===upcoming.heroId).icon}</div>
            <div class="banner-info">
              <div class="banner-name" style="color:#aaa">Next: ${upcoming.name}</div>
              <div class="banner-desc tiny">Bermula ${upcoming.startDate}</div>
            </div>
          </div>
        ` : '<p class="hint">Tiada banner akan datang</p>'}
      </div>`;
    }

    // ===== Normal Summon Area =====
    html += `
      <div class="banner">
        <div class="banner-title">🎲 HERO SUMMON</div>
        <p class="hint" id="rateText"></p>
        <div class="row">
          <button class="btn purple" onclick="Gacha.summon(1)">1× Pull<br><small>💎 100</small></button>
          <button class="btn purple" onclick="Gacha.summon(10)">10× Pull<br><small>💎 900</small></button>
        </div>
        <p class="hint mt" id="summonPity"></p>
      </div>
    `;

    // ===== Schedule Preview =====
    html += `
      <h3 class="mt">📅 BANNER SCHEDULE</h3>
      <div class="schedule-list">
        ${getAllBanners().map(b => {
          const hero = HEROES.find(h => h.id === b.heroId);
          const statusLabel = {active:'🟢 ACTIVE', upcoming:'🔜 UPCOMING', ended:'⚫ ENDED'}[b.status];
          return `<div class="schedule-item ${b.status}">
            <div class="sch-icon">${hero.icon}</div>
            <div class="sch-info">
              <div class="sch-name">${b.name}</div>
              <div class="sch-date tiny">${b.startDate} → ${b.endDate}</div>
            </div>
            <div class="sch-status">${statusLabel}</div>
          </div>`;
        }).join('')}
      </div>
    `;

    box.innerHTML = html;

    $('#rateText').innerHTML = Object.entries(HERO_RARITY)
      .map(([k,v])=>`${k} ${(v.rate*100).toFixed(1)}%`).join(' · ');
    $('#summonPity').textContent = `Pity: ${game.player.pity}/${CONFIG.pityAt} (jaminan SSR/UR) · Duplicate → ✨ shards`;
  },

  summonResult(list){
    const featured = list.find(r => r.isFeatured);
    const banner = getActiveBanner();
    const best = featured || list.reduce((a,b)=>HERO_RARITY[b.tpl.rarity].rate<HERO_RARITY[a.tpl.rarity].rate?b:a);
    const bannerColor = banner?.color || '#ffcc00';
    const bestColor = HERO_RARITY[best.tpl.rarity].color;
    const rare = best.tpl.rarity === 'SSR' || best.tpl.rarity === 'UR';

    const cards = list.map((r,i)=>{
      const isFeat = r.isFeatured;
      return `<div class="flip" style="--d:${0.9 + i*0.11}s">
        <div class="card flip-in r-${r.tpl.rarity}" ${isFeat?`style="box-shadow:0 0 18px ${bannerColor};border-color:${bannerColor}"`:''}>
          <div class="icon">${r.tpl.icon}</div>
          <div class="nm">${r.tpl.rarity}</div>
          <div class="lv">${r.isNew?'NEW':'+'+r.shards+'✨'}</div>
          ${isFeat?`<div style="color:${bannerColor};font-size:8px;font-weight:bold">⭐ FEATURED</div>`:''}
        </div></div>`;
    }).join('');

    openModal(`<h2>🎲 HASIL SUMMON</h2>
      <div class="summon-stage" style="--rc:${bestColor}">
        <div class="portal"></div>
        <div class="summon-hero ${rare?'rare':''}">${best.tpl.icon}</div>
        ${rare?'<div class="summon-rays"></div>':''}
      </div>
      <p class="center summon-name" style="color:${bestColor}">
        <b>${best.tpl.name}</b> (${best.tpl.rarity})
        ${best.isFeatured?`<br><span style="color:${bannerColor}">⭐ FEATURED HERO!</span>`:''}
      </p>
      <div class="summon-grid">${cards}</div>
      <button class="btn primary mt" onclick="closeModal()">OK</button>`);

    // Bunyi + letupan zarah ikut rarity
    setTimeout(() => Audio.play(rare ? 'rare' : 'ok'), 650);
    if(rare && !Polish.reduced) this.sparkleModal(bestColor);
  },

  /* Zarah emas ringkas di belakang modal (DOM, tanpa canvas) */
  sparkleModal(color){
    const m = $('#modal'); if(!m) return;
    for(let i=0;i<18;i++){
      const s = document.createElement('i');
      s.className = 'spark-dot';
      s.style.cssText = `--x:${(Math.random()-.5)*300}px;--y:${-40-Math.random()*220}px;left:50%;top:150px;background:${color};animation-delay:${0.6+Math.random()*0.5}s`;
      m.appendChild(s); setTimeout(()=>s.remove(), 2200);
    }
  },

  renderCampaign(){
    const per = CONFIG.stagesPerPage;
    const start = this.page * per + 1;
    const end = Math.min(start + per - 1, CAMPAIGN_MAX);
    const chapter = getChapter(start);

    $('#stageTitle').textContent =
      `${chapter.icon} ${chapter.name} — Stage ${start}–${end} / ${CAMPAIGN_MAX}`;

    let html = '';

    for(let n=start; n<=end; n++){
      const s = getStage(n);
      const cleared = game.campaign.cleared.includes(n);
      const locked = n > game.campaign.stage;
      const current = n === game.campaign.selected;

      html += `
        <div class="stage${cleared?' cleared':''}${s.isBoss?' boss':''}${locked?' locked':''}${current?' current':''}"
          ${locked?'':`onclick="UI.selectStage(${n})"`}>
          <b>${n}</b>
          <small>${s.isBoss?'BOSS':'Lv.'+s.level}</small>
          <small>${fmt(s.gold)}💰</small>
        </div>
      `;
    }

    $('#stageGrid').innerHTML = html;
  },

  selectStage(n){
    game.campaign.selected = n;
    saveGame(true);
    this.renderCampaign();
    toast(`Stage ${n} dipilih`);
    this.switchTab('battle');
  },

  renderDungeons(){
    $('#dungeonList').innerHTML = DUNGEONS.map(d=>{
      const open = game.campaign.stage >= d.unlock, done = game.dungeons.done[d.id];
      const rw = {gold:'💰',exp:'⭐ EXP',gear:'🛡️ Gear',shards:'✨ Shards'}[d.reward];
      return `<div class="dungeon${open&&!done?'':' locked'}" ${open&&!done?`onclick="Battle.start('dungeon','${d.id}')"`:''}>
        <div class="di">${d.icon}</div>
        <div><div class="dn">${d.name}</div><div class="tiny">${d.desc}</div>
        <div class="tiny" style="color:var(--gold)">Reward: ${d.amount} ${rw}</div>
        <div class="tiny">${!open?`🔒 Unlock stage ${d.unlock}`:done?'✅ Clear hari ini':'▶️ Boleh masuk'}</div></div></div>`;
    }).join('');
  },

  renderAchievements(){
    const m = metrics();
    $('#achieveList').innerHTML = ACHIEVEMENTS.map(a=>{
      const p = Math.min(m[a.metric]||0, a.target), done = p>=a.target, claimed = game.claimed.includes(a.id);
      const rw = [a.reward.gold?fmt(a.reward.gold)+'💰':'', a.reward.gems?fmt(a.reward.gems)+'💎':''].filter(Boolean).join(' ');
      return `<div class="ach${done?' done':''}${claimed?' claimed':''}">
        <div class="ai">${a.icon}</div>
        <div style="flex:1"><div class="an">${a.name}</div><div class="ad">${a.desc}</div>
          <div class="ad">${fmt(p)}/${fmt(a.target)} · <span style="color:var(--gold)">${rw}</span></div></div>
        ${claimed?'<span>✅</span>':done?`<button class="btn gold" onclick="UI.claimAch('${a.id}')">CLAIM</button>`:''}</div>`;
    }).join('');
  },
  claimAch(id){
    const a = ACHIEVEMENTS.find(x=>x.id===id);
    if(!a || game.claimed.includes(id)) return;
    if(a.reward.gold) addGold(a.reward.gold);
    if(a.reward.gems) game.player.gems += a.reward.gems;
    game.claimed.push(id);
    toast(`🏆 ${a.name} claimed!`); saveGame(true); this.renderAll();
  },

  renderArena(){
    const box = $('#arenaBox');
    if(!box) return;
    
    checkArenaDailyReset();
    
    const rank = getArenaRank();
    const nextRank = ARENA_RANKS.find(r => r.min > game.arena.points);
    const canFight = canFightArena();
    
    let html = `
      <div class="arena-header">
        <div class="arena-rank">
          <div class="rank-icon">${rank.icon}</div>
          <div>
            <div class="rank-name" style="color:${rank.color}">${rank.name}</div>
            <div class="tiny">${game.arena.points} pts</div>
          </div>
        </div>
        <div class="arena-stats">
          <div>🪙 ${game.arena.coins}</div>
          <div class="tiny">W/L: ${game.arena.wins}/${game.arena.losses}</div>
          <div class="tiny">Attempts: ${game.arena.attempts}</div>
        </div>
      </div>
    `;
    
    if(nextRank){
      html += `<div class="arena-progress">
        <div class="tiny">Next: ${nextRank.icon} ${nextRank.name} (${nextRank.min} pts)</div>
        <div class="bar"><div class="fill" style="width:${(game.arena.points-rank.min)/(nextRank.min-rank.min)*100}%"></div></div>
      </div>`;
    }
    
    // Rank milestone reward
    if(!game.arena.claimedRanks.includes(rank.name)){
      html += `<button class="btn gold" onclick="claimArenaRankReward()">🏆 Claim ${rank.name} Reward (+${rank.reward}🪙)</button>`;
    }
    
    // Opponents
    html += `<h3 class="mt">🎯 OPPONENTS</h3>`;
    
    if(game.arena.attempts <= 0){
      html += `<p class="hint">🎫 Tiada attempts lagi. Reset esok!</p>`;
    }
    
    html += `<div class="arena-opponents">`;
    game.arena.opponents.forEach(opp => {
      const tierColor = {easy:'#22c55e',medium:'#3b82f6',hard:'#ef4444'}[opp.tier];
      html += `
        <div class="arena-opp">
          <div class="opp-header">
            <div class="opp-name">${opp.name}</div>
            <div class="opp-power" style="color:${tierColor}">${fmt(opp.power)} PWR</div>
          </div>
          <div class="opp-team">
            ${opp.team.map(h => {
              const t = HEROES.find(x => x.id === h.id);
              return `<div class="opp-hero">${t.icon}<div class="tiny">Lv.${h.level}</div></div>`;
            }).join('')}
          </div>
          <div class="opp-reward tiny">
            Reward: +${opp.reward.coins}🪙 +${opp.reward.pts}pts
          </div>
          <button class="btn small" onclick="UI.fightArena('${opp.uid}')" ${!canFight?'disabled':''}>
            ${!canFight ? 'NO TICKETS' : '⚔️ FIGHT'}
          </button>
        </div>
      `;
    });
    html += `</div>`;
    
    // Refresh button
    html += `<button class="btn" onclick="refreshArenaOpponents();UI.renderArena()">🔄 Refresh Opponents (Free)</button>`;
    
    // Shop
    html += `<h3 class="mt">🛒 ARENA SHOP</h3><div class="arena-shop">`;
    ARENA_SHOP.forEach(item => {
      html += `
        <div class="shop-item">
          <div class="shop-icon">${item.icon}</div>
          <div class="shop-name">${item.name}</div>
          <button class="btn small" onclick="buyArenaShopItem('${item.id}')" ${game.arena.coins<item.cost?'disabled':''}>
            ${item.cost}🪙
          </button>
        </div>
      `;
    });
    html += `</div>`;
    
    box.innerHTML = html;
  },

  fightArena(oppUid){
    const opp = game.arena.opponents.find(o => o.uid === oppUid);
    if(!opp) return;
    if(!canFightArena()) return toast('Tak boleh fight sekarang!');
    
    Battle.start('arena', null, opp);
  },

  /* ---------- battle view ---------- */
  // Update buildBattleFrame
  buildBattleFrame(){
    $('#battleTeam').innerHTML = Battle.team.map(h=>`
      <div class="bhero" id="bh-${h.uid}">
        ${this.createCharSprite(h.icon, h.element, heroTpl(getHero(h.uid)).rarity, 'char-large', {hero:heroTpl(getHero(h.uid)).id})}
        <div class="bar"><div class="ghost" id="hpg-${h.uid}" style="width:100%"></div><div class="fill" id="hp-${h.uid}"></div></div>
        <div class="cd" id="cd-${h.uid}"></div>
      </div>`).join('');
    
    const e = Battle.enemy;

    // Calculate enemy power
    const enemyPower = Math.floor((Battle.mode==='worldboss' ? 0 : e.hp * 0.5) + e.atk * 4 + e.def * 3);

    const enemyDiv = document.createElement('div');
    enemyDiv.className = 'enemy-sprite spawn' + (e.isBoss?' boss':'');
    setTimeout(()=>enemyDiv.classList.remove('spawn'), 700);
    enemyDiv.id = 'enemySprite';
    enemyDiv.innerHTML = this.createCharSprite(e.icon, e.element, 'N', e.isBoss?'char-boss':'char-huge', e.heroId?{hero:e.heroId}:{enemy:true, boss:e.isBoss});
    
    $('#enemySprite')?.replaceWith(enemyDiv);
    $('#enemyName').textContent = `${ELEMENTS[e.element].icon} ${e.name}`;

    // Add power comparison
    const myPower = teamPower();
    const powerDiff = myPower - enemyPower;
    const powerColor = powerDiff > 0 ? '#00ffcc' : powerDiff < -500 ? '#ff007f' : '#ffcc00';
    
    $('#battleStage').innerHTML = `
      <span>${this.battleTitle()}</span>
      <span style="font-size:10px;color:${powerColor}">
        ⚔️ ${fmt(myPower)} vs ${fmt(enemyPower)} ${powerDiff > 0 ? '▲' : powerDiff < 0 ? '▼' : '='}
      </span>
    `;
  },
  battleTitle(){
    const e = Battle.enemy;
    if(Battle.mode==='dungeon') return `🏰 ${DUNGEONS.find(d=>d.id===Battle.dungeonId).name}`;
    if(Battle.mode==='worldboss') return `🌍 ${e.name} · Ronda ${Math.min(Battle.turn||0, WorldBoss.ROUNDS)}/${WorldBoss.ROUNDS}`;
    if(Battle.mode==='arena')   return `🏟️ ARENA · ${e.name}`;
    if(Battle.mode==='tower')   return `🗼 Floor ${e.stage}${e.isBoss?' · BOSS':''}`;
    return `🗺️ Stage ${e.stage}${e.isBoss?' · BOSS':''}`;
  },
  updateHud(){
    const hpClass = pct => pct < 25 ? 'low' : pct < 55 ? 'mid' : '';
    Battle.team.forEach(h=>{
      const bar = $('#hp-'+h.uid), ghost = $('#hpg-'+h.uid), node = $('#bh-'+h.uid), cd = $('#cd-'+h.uid);
      const pct = Math.max(0, h.hp/h.maxHp*100);
      if(bar){ bar.style.width = pct+'%'; bar.classList.toggle('low', pct<25); bar.classList.toggle('mid', pct>=25 && pct<55); }
      if(ghost) ghost.style.width = pct+'%';
      if(node){
        const was = node.classList.contains('dead');
        node.classList.toggle('dead', !h.alive);
        node.classList.toggle('buffed', h.buffTurns > 0);
        if(!h.alive && !was) node.classList.add('just-died');
      }
      if(cd){
        cd.textContent = h.alive ? (h.cd>0 ? '⏳ '+h.cd : '✦ READY') : '';
        cd.classList.toggle('ready', h.alive && h.cd === 0);
      }
    });
    const e = Battle.enemy; if(!e) return;
    if(Battle.mode==='worldboss'){
      const dmg = Math.max(0, e.maxHp - e.hp), ep = Math.min(100, (Battle.turn||0)/WorldBoss.ROUNDS*100);
      $('#enemyBar').style.width = (100-ep)+'%'; const g = $('#enemyGhost'); if(g) g.style.width = (100-ep)+'%';
      $('#enemyHp').textContent = `💥 ${fmt(dmg)} DMG · Ronda ${Math.min(Battle.turn||0, WorldBoss.ROUNDS)}/${WorldBoss.ROUNDS}`;
      const bt = $('#battleStage span'); if(bt) bt.textContent = this.battleTitle();
      return;
    }
    const ep = Math.max(0, e.hp/e.maxHp*100);
    $('#enemyBar').style.width = ep+'%';
    const eg = $('#enemyGhost'); if(eg) eg.style.width = ep+'%';
    $('#enemyHp').textContent = `${fmt(Math.max(0,e.hp))} / ${fmt(e.maxHp)}`;
  },
  anim(id, cls, ms){
    const el = document.getElementById(id); if(!el) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    setTimeout(()=>el.classList.remove(cls), ms);
  },
  dmg(value, type, targetId){
    const t = document.getElementById(targetId), arena = $('#arena');
    if(!t || !arena) return;
    const r = t.getBoundingClientRect(), a = arena.getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'dmg '+type;
    d.textContent = typeof value === 'string' ? value : (type==='heal'?'+':'−')+fmt(value);
    d.style.left = (r.left-a.left + r.width/2 - 16 + ri(-8,8))+'px';
    d.style.top  = (r.top-a.top)+'px';
    arena.appendChild(d); setTimeout(()=>d.remove(), 1100);
  },
  showResult(win, r){
    $('#resultTitle').className = 'result-title '+(win?'win':'lose');
    $('#resultTitle').textContent = r.mode==='worldboss' ? '💥 WORLD BOSS' : win?'🎉 VICTORY':'💀 DEFEAT';
    let html = '';
    if(r.mode==='worldboss'){
      html += `<div><span class="dim">Damage</span><b>${fmt(r.damage)} 💥</b></div>`;
      if(r.record) html += `<div><span class="dim">Rekod baru!</span><b>🏆</b></div>`;
      html += `<div><span class="dim">Pusingan</span><b>${r.rounds}/${WorldBoss.ROUNDS}</b></div>`;
      html += `<div><span class="dim">Jumlah minggu ini</span><b>${fmt(r.weekly)}</b></div>`;
      if(r.gold) html += `<div><span class="dim">Gold</span><b>+${fmt(r.gold)} 💰</b></div>`;
    } else if(win){
      if(r.mode==='arena'){
        html += `<div><span class="dim">Arena</span><b>MENANG</b></div>`;
        html += `<div><span class="dim">Arena coins</span><b>+${r.arenaCoins} 🪙</b></div>`;
        html += `<div><span class="dim">Points</span><b>+${r.arenaPoints} 🏅</b></div>`;
      } else {
        html += `<div><span class="dim">${r.mode==='dungeon'?'Dungeon':'Stage'}</span><b>${r.stage}</b></div>`;
      }
      if(r.gold)  html += `<div><span class="dim">Gold</span><b>+${fmt(r.gold)} 💰</b></div>`;
      if(r.exp)   html += `<div><span class="dim">EXP / hero</span><b>+${fmt(r.exp)} ⭐</b></div>`;
      if(r.gems)  html += `<div><span class="dim">Boss bonus</span><b>+${r.gems} 💎</b></div>`;
      if(r.shards)html += `<div><span class="dim">Shards</span><b>+${fmt(r.shards)} ✨</b></div>`;
      if(r.ups)   html += `<div><span class="dim">Level up</span><b>${r.ups}× 🎉</b></div>`;
      r.drops.forEach(it=>{ const g=gearTpl(it);
        html += `<div><span class="dim">Drop</span><b style="color:${GEAR_RARITY[g.rarity].color}">${g.icon} ${g.name}</b></div>`; });
    } else {
      html = `<div style="display:block;text-align:center" class="tiny">
        Team kau tumbang di stage ${r.stage}.<br><br>
        💡 Star up hero · enhance gear · farm dungeon · atau turunkan stage.</div>`;
    }
    $('#resultBody').innerHTML = html;
    $('#btnNext').textContent = win ? (r.mode==='dungeon'||r.mode==='arena'||r.mode==='worldboss'?'SELESAI ▶':'NEXT ▶') : (r.mode==='dungeon'||r.mode==='arena'?'KEMBALI ◀':'CUBA LAGI ↻');
    $('#resultOverlay').classList.add('show');
  },
  hideResult(){ $('#resultOverlay').classList.remove('show'); },

  /* ---------- AFK / stats / save ---------- */
  renderAfk(){
    const el = Math.min(Date.now()-game.afk.lastClaim, CONFIG.afkMaxHours*3600e3);
    const h = el/3600e3, rate = afkRates();
    $('#afkTimer').textContent = hhmmss(el);
    $('#afkInfo').innerHTML = `Kadar: ${fmt(rate.gold)}💰 / ${rate.gems}💎 / ${fmt(rate.exp)}⭐ per jam<br>
      Pending: <b>${fmt(h*rate.gold)}💰 · ${Math.floor(h*rate.gems)}💎 · ${fmt(h*rate.exp)}⭐</b> (max ${CONFIG.afkMaxHours}j)`;
  },
  claimAfk(){
    const el = Math.min(Date.now()-game.afk.lastClaim, CONFIG.afkMaxHours*3600e3);
    if(el < 60e3) return toast('Tunggu sekurang-kurangnya 1 minit');
    const h = el/3600e3, rate = afkRates();
    const gold = Math.floor(h*rate.gold), gems = Math.floor(h*rate.gems), exp = Math.floor(h*rate.exp);
    addGold(gold); game.player.gems += gems;
    let ups = 0; game.team.filter(Boolean).forEach(u=>{const x=getHero(u); if(x) ups+=addExp(x,exp);});
    game.afk.lastClaim = Date.now();
    saveGame(true); this.renderAll();
    alertModal('📦 AFK CLAIMED', `+${fmt(gold)} 💰<br>+${gems} 💎<br>+${fmt(exp)} ⭐ setiap hero${ups?`<br>${ups}× LEVEL UP!`:''}`);
  },
  renderStats(){
    const m = metrics();
    const rows = [
      ['Account Level', accountLevel()], ['Stage tertinggi', game.campaign.stage],
      ['Battle menang', m.battlesWon], ['Boss dibunuh', m.bossKills],
      ['Dungeon clear', m.dungeons], ['Hero dimiliki', m.heroes+'/'+HEROES.length],
      ['Equipment', m.equips], ['Summons', m.summons], ['Total gold', fmt(m.totalGold)],
      ['World Boss runs', m.wbRuns], ['Equipment ditempa', m.forged], ['Tower tertinggi', m.towerBest],
      ['Team power', fmt(teamPower())]
    ];
    $('#statsList').innerHTML = rows.map(([k,v])=>`<div class="statrow"><span class="dim">${k}</span><b>${v}</b></div>`).join('');
    $('#devBox').innerHTML = CONFIG.devMode ? `
      <h3 class="mt">🧪 DEV TOOLS</h3>
      <button class="btn small" onclick="UI.devGrant()">+10k💰 +5k💎 +2k✨</button>
      <button class="btn small" onclick="UI.devSkipBanner()">⏭️ Skip to Next Banner</button>
      <button class="btn small" onclick="UI.devShowSchedule()">📅 Show Banner Schedule</button>
    ` : '';
  },
  devGrant(){
    addGold(10000); game.player.gems += 5000; game.player.shards += 2000;
    saveGame(true); this.renderAll(); toast('🧪 Dev resources added');
  },
  exportSave(){ saveGame(true); $('#saveBox').value = btoa(unescape(encodeURIComponent(JSON.stringify(game)))); toast('Copy kod dalam kotak tu'); },
  importSave(){
    try{
      const raw = $('#saveBox').value.trim();
      let txt; try{ txt = decodeURIComponent(escape(atob(raw))); }catch(_){ txt = atob(raw); }   // sokong save lama
      const s = JSON.parse(txt);
      if(!s || typeof s !== 'object' || !Array.isArray(s.heroes)) throw new Error('bad save');
      Battle.stop();
      localStorage.setItem(CONFIG.saveKey, JSON.stringify(s));
      if(!loadGame()) throw new Error('load failed');
      this.page = Math.floor((game.campaign.stage-1)/CONFIG.stagesPerPage);
      this.renderAll(); toast('✅ Save diimport');
    }catch(e){ toast('⚠️ Kod save tidak valid'); }
  },
  hardReset(){
    if(!confirm('Padam SEMUA progress? Tak boleh undo!')) return;
    Battle.stop(); resetGame(); this.page=0; this.renderAll(); toast('🔄 Game direset');
  },

  devSkipBanner(){
    // Force system clock forward to next banner start date
    const now = new Date();
    const upcoming = FEATURED_BANNERS
      .filter(b => new Date(b.endDate+'T23:59:59') > now)
      .sort((a,b) => new Date(a.startDate) - new Date(b.startDate));

    if(upcoming.length < 2){
      return toast('Tiada banner seterusnya untuk skip');
    }

    const next = upcoming[1]; // Skip current, go to next
    const targetDate = new Date(next.startDate + 'T12:00:00');

    // Trick: override Date.now via a fake clock stored in game state
    game._fakeClock = targetDate.getTime();
    saveGame(true);

    toast(`⏭️ Skip ke: ${next.name}`);
    this.renderAll();
  },

  devShowSchedule(){
    const list = getAllBanners().map(b => {
      const hero = HEROES.find(h => h.id === b.heroId);
      const status = {active:'🟢', upcoming:'🔜', ended:'⚫'}[b.status];
      return `${status} <b>${b.name}</b><br>
        <small class="dim">${hero.icon} ${hero.name} · ${b.startDate} → ${b.endDate} · ${(b.rateUp*100).toFixed(1)}%</small>`;
    }).join('<br><br>');

    openModal(`<h2>📅 BANNER SCHEDULE</h2>
      <div style="text-align:left;font-size:12px;line-height:1.6">${list}</div>
      <button class="btn mt" onclick="closeModal()">Tutup</button>`);
  },

  renderTower(){
    const box = $('#towerBox');
    if(!box) return;
    
    checkTowerDailyReset();
    
    const run = game.tower.currentRun;
    const inRun = run !== null;
    
    let html = `
      <div class="tower-header">
        <div class="tower-stats">
          <div class="tower-record">🏆 Highest: Floor ${game.tower.highest}</div>
          <div class="tower-coins">🪙 ${game.tower.coins}</div>
          <div class="tower-attempts">🎫 Attempts: ${game.tower.attempts}</div>
        </div>
      </div>
    `;
    
    if(inRun){
      html += `
        <div class="tower-run">
          <div class="tower-floor">🗼 Floor ${run.floor}</div>
          <div class="tower-lives">${'❤️'.repeat(run.lives)}${'🖤'.repeat(3-run.lives)}</div>
          <div class="tower-buffs">
            ${run.buffs.length ? run.buffs.map(b => `<span class="buff-tag">${b.icon} ${b.name}</span>`).join('') : '<span class="dim">No buffs yet</span>'}
          </div>
          ${Tower.active
            ? `<p class="hint">Run sedang berjalan…</p>`
            : `<button class="btn primary" onclick="Tower.resume()">▶ SAMBUNG RUN</button>`}
          <button class="btn danger" onclick="Tower.leave()">🚪 LEAVE TOWER</button>
        </div>
      `;
    } else {
      html += `
        <div class="tower-start">
          <p class="hint">Endless tower dengan roguelite buffs!<br>Pilih buff setiap 5 floors untuk power up team!</p>
          <button class="btn primary" onclick="Tower.start()" ${game.tower.attempts<=0?'disabled':''}>
            ${game.tower.attempts<=0 ? '🎫 NO ATTEMPTS' : '🗼 ENTER TOWER'}
          </button>
        </div>
      `;
    }
    
    // Tower shop
    html += `
      <h3 class="mt">🛒 TOWER SHOP</h3>
      <div class="tower-shop">
        ${TOWER_SHOP.map(item => `
          <div class="shop-item">
            <div class="shop-icon">${item.icon}</div>
            <div class="shop-name">${item.name}</div>
            <button class="btn small" onclick="buyTowerShopItem('${item.id}')" ${game.tower.coins<item.cost?'disabled':''}>
              ${item.cost}🪙
            </button>
          </div>
        `).join('')}
      </div>
    `;
    
    // Titles
    if(game.tower.titles.length){
      html += `
        <h3 class="mt">🏅 TITLES</h3>
        <div class="tower-titles">
          ${game.tower.titles.map(t => `<span class="title-tag">🏆 ${t}</span>`).join('')}
        </div>
      `;
    }
    
    box.innerHTML = html;
  },

  showBuffModal(options, callback){
    const html = `
      <h2>✨ CHOOSE A BUFF</h2>
      <p class="hint">Floor ${Tower.floor} cleared! Pick one buff:</p>
      <div class="buff-options">
        ${options.map(b => `
          <div class="buff-option r-${b.rarity}" onclick="UI.selectBuffOption('${b.id}')">
            <div class="buff-icon">${b.icon}</div>
            <div class="buff-name">${b.name}</div>
            <div class="buff-rarity tiny">${b.rarity}</div>
          </div>
        `).join('')}
      </div>
      ${Tower.rerolls > 0 ? `<button class="btn" onclick="UI.rerollBuffs()">🔄 Reroll (${Tower.rerolls} left)</button>` : ''}
    `;
    openModal(html);
    UI._buffCallback = callback;
    UI._buffOptions = options;
  },

  selectBuffOption(buffId){
    const buff = TOWER_BUFFS.find(b => b.id === buffId);
    if(!buff) return;
    closeModal();
    if(UI._buffCallback) UI._buffCallback(buff);
  },

  rerollBuffs(){
    if(Tower.rerolls <= 0) return;
    Tower.rerolls--;
    closeModal();
    Tower.showBuffSelection();
  },

  showTowerGameOver(floor){
    openModal(`
      <h2>💀 TOWER RUN ENDED</h2>
      <p class="center" style="font-size:48px">🗼</p>
      <p class="center">You reached <b style="color:var(--gold)">Floor ${floor}</b></p>
      <p class="center tiny">Highest record: Floor ${game.tower.highest}</p>
      <p class="center tiny">Attempts remaining: ${game.tower.attempts}</p>
      <button class="btn primary mt" onclick="closeModal()">OK</button>
    `);
  },

  getElementCenter(elementId){
    const el = document.getElementById(elementId);
    const arena = $('#arena');
    if(!el || !arena) return { x: 0, y: 0 };
    
    const rect = el.getBoundingClientRect();
    const arenaRect = arena.getBoundingClientRect();
    
    return {
      x: rect.left - arenaRect.left + rect.width / 2,
      y: rect.top - arenaRect.top + rect.height / 2
    };
  }
};