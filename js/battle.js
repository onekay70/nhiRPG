/* Combat engine. Runtime state sahaja — TIDAK di-save. */
const Battle = {
  active:false, token:0, timers:[], mode:'campaign', dungeonId:null,
  enemy:null, team:[], turn:0, autoTimer:null, autoLeft:0,

  spd(){ return game.settings.speed || 1; },
  later(fn, ms){ const t = setTimeout(fn, ms/this.spd()); this.timers.push(t); return t; },
  clearTimers(){ this.timers.forEach(clearTimeout); this.timers = []; },
  guard(tk){ return this.active && tk === this.token; },

  stop(){ this.active=false; this.token++; this.clearTimers(); this.stopAuto(false); },

  stopAuto(hide=true){
    if(this.autoTimer){ clearInterval(this.autoTimer); this.autoTimer=null; }
    $('#autoCount').textContent = '';
    if(hide){ game.settings.autoContinue = false; UI.setAuto(false); toast('⏸️ Auto dimatikan'); }
  },

  start(mode='campaign', dungeonId=null, arenaOpponent=null, towerFloor=null){
    if(!game.team.filter(Boolean).length) return alertModal('👥 Team Kosong','Pilih hero dulu di tab Team.');
    this.stop();
    UI.switchTab('battle');
    this.mode = mode; 
    this.dungeonId = dungeonId;
    this.arenaOpponent = arenaOpponent;
    this.towerFloor = towerFloor;

    let stage, enemy;
    
    // Add background particles
    this.addBackgroundParticles();

    if(mode === 'tower'){
      // Tower mode
      const scaling = TOWER_SCALING(towerFloor);
      const baseStage = getStage(Math.min(towerFloor, 50));
      
      const mainHero = pick(HEROES);
      enemy = {
        stage: towerFloor,
        isBoss: towerFloor % 10 === 0,
        element: pick(Object.keys(ELEMENTS)),
        name: towerFloor % 10 === 0 ? `TOWER BOSS Lv.${towerFloor}` : `Tower Enemy Lv.${towerFloor}`,
        icon: towerFloor % 10 === 0 ? pick(['👹','🐉','😈','👑']) : pick(['👾','🦇','🐺','🗿','👻']),
        hp: Math.floor(baseStage.hp * scaling.hpMult * 1.5),
        maxHp: Math.floor(baseStage.hp * scaling.hpMult * 1.5),
        atk: Math.floor(baseStage.atk * scaling.atkMult),
        def: Math.floor(baseStage.def * scaling.defMult)
      };
    } else if(mode === 'worldboss'){
      enemy = WorldBoss.makeEnemy();
      stage = enemy.stage;
    } else if(mode === 'arena'){
      // Arena mode - guna opponent team
      const opp = arenaOpponent;
      stage = Math.max(1, game.campaign.stage);
      
      // Generate enemy dari opponent team
      const mainHero = HEROES.find(h => h.id === opp.team[0].id);
      enemy = {
        stage,
        isBoss: false,
        element: pick(Object.keys(ELEMENTS)),
        name: opp.name,
        icon: mainHero.icon,
        heroId: mainHero.id,
        hp: Math.floor(opp.power * 2.5),
        maxHp: Math.floor(opp.power * 2.5),
        atk: Math.floor(opp.power * 0.4),
        def: Math.floor(opp.power * 0.15)
      };
    } else {
      stage = mode==='dungeon' ? DUNGEONS.find(d=>d.id===dungeonId).unlock : game.campaign.selected;
      enemy = this.makeEnemy(stage, mode, dungeonId);
    }
    
    this.enemy = enemy;
    Music.set(enemy.isBoss ? 'boss' : 'battle');

    // Bina team (tower guna stat + buff roguelite; mode lain guna heroStats biasa)
    this.team = game.team.filter(Boolean).map(u=>{
      const h = getHero(u), t = heroTpl(h);
      const s0 = mode === 'tower' ? Tower.getBuffedStats(h) : heroStats(h);
      const s = { ...s0, ...Synergy.apply(s0, game.team) };
      return { uid:u, name:t.name, icon:t.icon, element:t.element, skill:t.skill, rarity:t.rarity,
        hp:s.hp, maxHp:s.hp, atk:s.atk, def:s.def, cd:0, alive:true,
        crit: s.crit ?? 0.15, lifesteal: s.lifesteal || 0, healBonus: s.healBonus || 0,
        eleMult: s.eleMult || 1, cdReduce: s.cdReduce || 0, dodge: s.dodge || 0, regen: s.regen || 0,
        dmgBonus:{ fire:s.fireDmg||0, water:s.waterDmg||0, wind:s.windDmg||0, earth:s.earthDmg||0 },
        buffTurns:0, buffDef:0 };
    });

    this.turn = 0; this.active = true; this.token++;
    this.combo = 0; clearTimeout(this.comboTimeout); $('#arena .combo-counter')?.remove();
    this.petCd = 0; // Reset pet cooldown
    
    const tk = this.token;
    UI.hideResult(); UI.buildBattleFrame(); UI.updateHud(); clearLog();
    Effects.resize();
    renderBattlePet(); // <--- TAMBAH NI
    log(`⚔️ ${UI.battleTitle()} bermula!`, 'sys');
    this.later(()=>this.round(tk), 500);
  },

  addBackgroundParticles(){
    // Set theme based on stage
    const arena = $('#arena');
    if(arena){
      // Remove old themes
      arena.classList.remove('theme-neon','theme-jungle','theme-ice','theme-fire','theme-void');
      
      // Add new theme
      if(this.mode === 'campaign' || this.mode === 'tower'){
        const stage = this.mode === 'tower' ? this.towerFloor : game.campaign.selected;
        const chapter = getChapter(stage);
        arena.classList.add(`theme-${chapter.theme}`);
        
        // Add chapter indicator
        let indicator = arena.querySelector('.chapter-indicator');
        if(!indicator){
          indicator = document.createElement('div');
          indicator.className = 'chapter-indicator';
          arena.appendChild(indicator);
        }
        indicator.textContent = `${chapter.icon} ${chapter.name}`;
      } else {
        // Remove indicator for non-campaign modes
        arena.querySelector('.chapter-indicator')?.remove();
      }
    }
  },

  makeEnemy(stage, mode, dungeonId){
    const s = getStage(stage);
    const isD = mode === 'dungeon';
    const d = isD ? DUNGEONS.find(x=>x.id===dungeonId) : null;
    const hp = Math.floor(s.hp * (isD ? d.hpMult : 1) * (isD ? 1.5 : 1));

    return {
      stage,
      chapter: s.chapter,
      chapterName: s.chapterName,
      theme: s.theme,
      isBoss: isD || s.isBoss,
      element: pick(Object.keys(ELEMENTS)),
      name: isD ? d.name.toUpperCase() : `${s.chapterIcon} ${s.chapterName} ${s.isBoss ? 'BOSS' : 'Enemy'} Lv.${s.level}`,
      icon: isD ? d.icon : s.icon,
      hp,
      maxHp: hp,
      atk: Math.floor(s.atk * (isD ? 1.2 : 1)),
      def: s.def
    };
  },

  round(tk){
    if(!this.guard(tk)) return;
    if(this.mode === 'worldboss' && this.turn >= WorldBoss.ROUNDS) return WorldBoss.finish();
    this.turn++;
    this.tickStatus();
    let delay = 0;
    this.team.forEach(h=>{
      if(!h.alive) return;
      this.later(()=>{ if(this.guard(tk) && this.enemy.hp>0) this.heroTurn(h, tk); }, delay);
      delay += 520;
    });
    this.later(()=>{
      if(!this.guard(tk)) return;
      if(this.enemy.hp<=0) return this.victory();
      
      // NEW: Pet Action Phase
      this.petAction(tk);
      
      this.later(()=>{
        if(!this.guard(tk)) return;
        if(this.enemy.hp<=0) return this.victory();
        this.enemyTurn(tk);
      }, 600); // Delay sikit lepas pet action
    }, delay + 260);
  },

  /* Regen (tower buff) + tamat buff sementara */
  tickStatus(){
    this.team.forEach(h=>{
      if(!h.alive) return;
      if(h.regen > 0 && h.hp < h.maxHp){
        const amt = Math.max(1, Math.floor(h.maxHp * h.regen));
        h.hp = Math.min(h.maxHp, h.hp + amt);
        UI.dmg(amt, 'heal', 'bh-'+h.uid);
      }
      if(h.buffTurns > 0){
        h.buffTurns--;
        if(h.buffTurns === 0 && h.buffDef){ h.def = Math.max(0, h.def - h.buffDef); h.buffDef = 0; }
      }
    });
    UI.updateHud();
  },

  heroTurn(h, tk){
    if(h.cd>0) h.cd--;
    const useSkill = h.cd===0 && chance(.55);
    const skillCd = () => Math.max(1, h.skill.cd - (h.cdReduce||0));

    // HEAL
    if(useSkill && h.skill.heal){
      const amount = Math.floor(h.maxHp * h.skill.heal * (1 + (h.healBonus||0)));
      const target = this.team.filter(x=>x.alive).sort((a,b)=>a.hp/a.maxHp - b.hp/b.maxHp)[0] || h;
      target.hp = Math.min(target.maxHp, target.hp + amount);
      h.cd = skillCd();

      UI.anim('bh-'+h.uid, 'skill', 600);
      UI.skillBanner(h.skill.name, h.element);
      const tp = UI.getElementCenter('bh-'+target.uid);
      Effects.emitHoly(tp.x, tp.y);
      Audio.play('heal');
      UI.dmg(amount, 'heal', 'bh-'+target.uid);
      log(`${h.icon} ${h.skill.name} → ${target.icon} +${amount} HP`, 'you');
      UI.updateHud(); return;
    }

    let raw = h.atk, type = 'normal';
    const targetPos = UI.getElementCenter('enemySprite');

    if(useSkill){
      raw *= h.skill.mult;
      type='skill';
      h.cd = skillCd();
      UI.anim('bh-'+h.uid,'skill',600);
      UI.skillBanner(h.skill.name, h.element);
      Effects.skillCast(targetPos.x, targetPos.y, h.element);
      Audio.play('skill');
    } else {
      UI.anim('bh-'+h.uid, 'attacking', 400);
      const heroPos = UI.getElementCenter('bh-'+h.uid);
      Effects.slash(targetPos.x, targetPos.y, Math.atan2(targetPos.y - heroPos.y, targetPos.x - heroPos.x) * 180 / Math.PI);
    }

    if(chance(h.crit)){
      raw *= 2;
      if(type==='normal') type='crit';
    }

    let ele = false;
    if(STRONG[h.element] === this.enemy.element){
      raw *= 1.25 * h.eleMult;
      ele = true;
      if(type==='normal') type='ele';
    }
    // bonus damage ikut element hero (set bonus / pet)
    raw *= 1 + (h.dmgBonus[h.element] || 0);

    // Pet visual attack (20% chance, visual only)
    if(chance(0.2)){
      const petCompanion = $('#battle-pet-container');
      if(petCompanion){
        petCompanion.classList.add('attacking');
        setTimeout(() => petCompanion.classList.remove('attacking'), 500);
      }
    }

    const dmg = Math.max(1, Math.floor(raw - this.enemy.def*0.5));
    this.enemy.hp -= dmg;

    if(h.lifesteal > 0){
      const heal = Math.max(1, Math.floor(dmg * h.lifesteal));
      h.hp = Math.min(h.maxHp, h.hp + heal);
      this.later(()=>UI.dmg(heal, 'heal', 'bh-'+h.uid), 260);
    }

    this.later(()=>{
      UI.anim('enemySprite','hit',400);
      Effects.emitImpact(targetPos.x, targetPos.y, 15);
      Audio.play(type === 'crit' ? 'crit' : 'hit');
      Effects.aura('enemySprite', h.element);

      if(type === 'crit') Effects.criticalHit(targetPos.x, targetPos.y);

      UI.dmg(dmg, type, 'enemySprite');
    }, 160);

    this.combo = (this.combo || 0) + 1;
    this.updateComboCounter();

    log(`${h.icon} ${useSkill?h.skill.name:'attack'} −${dmg}${type==='crit'?' 💥CRIT':''}${ele?' 🌟ELE':''}`, 'you');
    UI.updateHud();
    if(this.enemy.hp<=0) this.later(()=>{ if(this.guard(tk)) this.victory(); }, 420);
  },

  updateComboCounter(){
    const arena = $('#arena');
    if(!arena) return;
    
    let counter = arena.querySelector('.combo-counter');
    if(!counter){
      counter = document.createElement('div');
      counter.className = 'combo-counter';
      arena.appendChild(counter);
    }
    
    counter.textContent = `${this.combo} COMBO!`;
    counter.style.animation = 'none';
    setTimeout(() => counter.style.animation = 'comboPop 0.3s ease-out', 10);
    
    // Reset combo after 3 seconds
    clearTimeout(this.comboTimeout);
    this.comboTimeout = setTimeout(() => {
      this.combo = 0;
      counter.remove();
    }, 3000);
  },

  enemyTurn(tk){
    const alive = this.team.filter(h=>h.alive);
    if(!alive.length) return this.defeat();
    const target = pick(alive);
    let raw = this.enemy.atk;
    if(STRONG[this.enemy.element] === target.element) raw *= 1.25;
    const dmg = Math.max(1, Math.floor(raw - target.def*0.6));
    
    const targetPos = UI.getElementCenter('bh-'+target.uid);
    const dodged = chance(target.dodge || 0);

    UI.anim('enemySprite','attacking',500);
    Effects.slash(targetPos.x, targetPos.y, 90);

    this.later(()=>{
      if(!this.guard(tk)) return;
      if(dodged){
        UI.dmg('DODGE', 'dodge', 'bh-'+target.uid);
        log(`${target.icon} mengelak serangan ${this.enemy.icon}!`, 'you');
        this.later(()=>this.round(tk), 700);
        return;
      }
      target.hp -= dmg;
      UI.anim('bh-'+target.uid, 'hit', 300);
      Effects.emitImpact(targetPos.x, targetPos.y, 12);
      Effects.aura('bh-'+target.uid, this.enemy.element);
      UI.dmg(dmg, 'normal', 'bh-'+target.uid);
      log(`${this.enemy.icon} hentam ${target.icon} −${dmg}`, 'foe');
      if(target.hp<=0){ target.hp=0; target.alive=false; log(`💀 ${target.name} tumbang!`, 'sys'); }
      UI.updateHud();
      if(this.team.every(h=>!h.alive)) this.later(()=>{ if(this.guard(tk)) this.defeat(); }, 400);
      else this.later(()=>this.round(tk), 700);
    }, 260);
  },

  victory(){
    if(!this.active) return;
    this.active = false; this.clearTimers();
    
    if(this.mode === 'worldboss'){ this.active = true; return WorldBoss.finish(); }
    Audio.play('victory');
    Music.set('menu');
    Event.earn(this.mode, this.enemy && this.enemy.isBoss);
    UI.enemyDeath();
    if(this.mode !== 'tower') setTimeout(()=>Effects.confetti(), 250);

    if(this.mode === 'tower'){
      Tower.victory();
      return;
    }

    const e = this.enemy, s = getStage(e.stage);
    let gold=0, exp=0, shards=0, gems=0, drops=[], ups=0;
    let arenaCoins=0, arenaPoints=0, newStageCleared=false;

    if(this.mode==='arena'){
      // Arena victory
      const opp = this.arenaOpponent;
      arenaCoins = opp.reward.coins;
      arenaPoints = opp.reward.pts;
      game.arena.coins += arenaCoins;
      game.arena.points += arenaPoints;
      game.arena.wins++;
      game.arena.attempts--;
      game.arena.lastFight = Date.now();
      
      gold = Math.floor(s.gold * 0.5);
      exp = Math.floor(s.exp * 0.5);
    } else if(this.mode==='dungeon'){
      const d = DUNGEONS.find(x=>x.id===this.dungeonId);
      game.dungeons.done[d.id] = true;
      game.stats.dungeonClears++;
      const scale = 1 + Math.floor(game.campaign.stage/10);
      if(d.reward==='gold')   gold = d.amount*scale;
      if(d.reward==='exp')    exp  = d.amount*scale;
      if(d.reward==='shards') shards = d.amount*scale;
      if(d.reward==='gear')   for(let i=0;i<d.amount;i++) drops.push(rollEquip(game.campaign.stage, true));
      gold += Math.floor(s.gold*.5); exp += Math.floor(s.exp*.5);
    } else {
      gold = s.gold; exp = s.exp;
      if(chance(e.isBoss?.85:.30)) drops.push(rollEquip(e.stage, e.isBoss));
      if(e.isBoss){ game.stats.bossKills++; gems = 15; }
      if(e.stage === game.campaign.stage){
        if(!game.campaign.cleared.includes(e.stage)){ game.campaign.cleared.push(e.stage); newStageCleared = true; }
        if(game.campaign.stage < CAMPAIGN_MAX){
          game.campaign.stage++;
        }
        game.campaign.selected = Math.min(game.campaign.stage, CAMPAIGN_MAX);
      }
    }

    // Victory overlay
    const arena = $('#arena');
    if(arena){
      const overlay = document.createElement('div');
      overlay.className = 'victory-overlay';
      arena.appendChild(overlay);
      setTimeout(() => overlay.remove(), 1500);
    }

    // NEW: Update quest progress
    updateQuestProgress('battle');
    if(this.enemy.isBoss) updateQuestProgress('boss');
    if(newStageCleared) updateQuestProgress('stage', 1);
    if(this.mode === 'dungeon') updateQuestProgress('dungeon');

    game.stats.battlesWon++;
    addGold(gold);
    game.player.gems += gems;
    game.player.shards += shards;
    game.team.filter(Boolean).forEach(u=>{ const h=getHero(u); if(h) ups += addExp(h, exp); });

    if(ups){ flash(); UI.levelBadge(); setTimeout(()=>Audio.play('levelUp'), 500); }
    
    let logMsg = `🎉 MENANG!`;
    if(this.mode === 'arena'){
      logMsg += ` +${arenaCoins}🪙 +${arenaPoints}pts`;
    } else {
      logMsg += ` +${fmt(gold)}💰 +${fmt(exp)} EXP${ups?` · ${ups} LEVEL UP!`:''}`;
    }
    log(logMsg, 'sys');
    
    saveGame(true); UI.renderAll();
    UI.showResult(true, { 
      stage:e.stage, gold, exp, gems, shards, drops, ups, 
      mode:this.mode, 
      arenaCoins, arenaPoints 
    });
    
    if(game.settings.autoContinue && this.mode === 'campaign') this.autoCountdown();
  },

  defeat(){
    if(!this.active) return;
    this.active = false; this.clearTimers(); this.stopAuto(false);
    if(this.mode === 'worldboss'){ this.active = true; return WorldBoss.finish(); }
    Audio.play('defeat');
    Music.set('menu');

    if(this.mode === 'tower'){
      Tower.defeat();
      return;
    }
    
    if(this.mode === 'arena'){
      game.arena.losses++;
      game.arena.attempts--;
      game.arena.lastFight = Date.now();
      game.arena.points = Math.max(0, game.arena.points - 10);
      saveGame(true);
    }

    // Defeat overlay
    const arena = $('#arena');
    if(arena){
      const overlay = document.createElement('div');
      overlay.className = 'defeat-overlay';
      arena.appendChild(overlay);
      setTimeout(() => overlay.remove(), 1500);
    }
    
    log('💀 TEWAS. Naik taraf hero / equipment dulu!', 'sys');
    UI.showResult(false, { stage:this.enemy.stage, mode:this.mode });
  },

  autoCountdown(){
    this.autoLeft = 3;
    $('#autoCount').textContent = `Auto next dalam ${this.autoLeft}s…`;
    this.autoTimer = setInterval(()=>{
      this.autoLeft--;
      if(this.autoLeft<=0){ clearInterval(this.autoTimer); this.autoTimer=null; this.next(); }
      else $('#autoCount').textContent = `Auto next dalam ${this.autoLeft}s…`;
    }, 1000);
  },

  next(){
    this.stopAuto(false);
    $('#autoCount').textContent = '';
    UI.hideResult();
    if(this.mode==='dungeon'){ UI.switchTab('dungeon'); return; }
    if(this.mode==='arena'){ UI.switchTab('arena'); return; }
    if(this.mode==='worldboss'){ UI.switchTab('dungeon'); return; }
    setTimeout(()=>this.start('campaign'), 200);
  },

  petAction(tk){
    const pet = (typeof getEquippedPet === 'function') ? getEquippedPet() : null;
    if(!pet) return;
    
    const tpl = petTpl(pet);
    const petAtk = getPetBattleAtk(pet);
    
    // Cooldown check
    if(this.petCd > 0){
      this.petCd--;
      return;
    }
    
    // Reset CD
    this.petCd = tpl.actionCd || 3;
    
    // Animate pet
    const petEl = document.getElementById('battle-pet-container');
    if(petEl) {
      petEl.classList.add('attacking');
      setTimeout(() => petEl.classList.remove('attacking'), 500);
    }
    
    // Smart Action Logic
    const lowestHero = this.team.filter(h=>h.alive).reduce((prev, curr) => 
      (prev.hp/prev.maxHp < curr.hp/curr.maxHp) ? prev : curr, this.team[0]);
    
    const shouldHeal = lowestHero && (lowestHero.hp/lowestHero.maxHp) < (tpl.actionThreshold || 0.4);
    
    if(tpl.actionType === 'heal' && shouldHeal){
      // HEAL ACTION
      const healAmt = Math.floor(lowestHero.maxHp * tpl.actionMult);
      lowestHero.hp = Math.min(lowestHero.maxHp, lowestHero.hp + healAmt);
      
      UI.dmg(healAmt, 'heal', 'bh-'+lowestHero.uid);
      log(`🐾 ${tpl.name} heal ${lowestHero.name} +${healAmt} HP!`, 'you');
      
    } else if(tpl.actionType === 'buff_def'){
      // BUFF ACTION
      applyPetBuff('buff_def', tpl.actionMult, 3);
      log(`🐾 ${tpl.name} buff team DEF +${Math.round(tpl.actionMult*100)}%!`, 'you');
      toast(`🛡️ ${tpl.name} DEF Buff!`);
      
    } else {
      // ATTACK ACTION (Default)
      const dmg = Math.max(1, Math.floor(petAtk * tpl.actionMult));
      this.enemy.hp -= dmg;
      
      const targetPos = UI.getElementCenter('enemySprite');
      Effects.emitImpact(targetPos.x, targetPos.y, 10);
      UI.dmg(dmg, 'skill', 'enemySprite'); // Guna style 'skill' (purple)
      log(`🐾 ${tpl.name} attack! -${dmg} DMG`, 'you');
      
      if(this.enemy.hp <= 0){
        this.later(()=>{ if(this.guard(tk)) this.victory(); }, 400);
      }
    }
    
    UI.updateHud();
  }
};

function renderBattlePet() {
  // Buang pet lama kalau ada
  const oldPet = document.getElementById('battle-pet-container');
  if (oldPet) oldPet.remove();

  // Check kalau player ada equip pet
  const pet = (typeof getEquippedPet === 'function') ? getEquippedPet() : null;
  if (!pet) return;

  const tpl = PETS.find(p => p.id === pet.id);
  if (!tpl) return;

  // Create element pet
  const container = document.createElement('div');
  container.id = 'battle-pet-container';
  container.className = 'battle-pet-companion';
  container.innerHTML = `
    <div class="battle-pet-icon">${petArt(tpl)}</div>
    <div class="battle-pet-name">${tpl.name} Lv.${pet.level}</div>
  `;

  // Masukkan dalam arena
  const arena = document.getElementById('arena');
  if (arena) {
    arena.appendChild(container);
  }
}