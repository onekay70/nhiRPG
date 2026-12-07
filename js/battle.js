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
    // Add background particles
    this.addBackgroundParticles();

    // Tower mode: use buffed stats
    if(mode === 'tower'){
      this.team = game.team.filter(Boolean).map(u=>{
        const h = getHero(u), t = heroTpl(h);
        const s = Tower.getBuffedStats(h);
        return { uid:u, name:t.name, icon:t.icon, element:t.element, skill:t.skill,
                hp:s.hp, maxHp:s.hp, atk:s.atk, def:s.def, cd:0, alive:true,
                crit:s.crit, eleMult:s.eleMult, cdReduce:s.cdReduce, lifesteal:s.lifesteal, dodge:s.dodge };
      });
    } else {
      this.team = game.team.filter(Boolean).map(u=>{
        const h = getHero(u), t = heroTpl(h), s = heroStats(h);
        return { uid:u, name:t.name, icon:t.icon, element:t.element, skill:t.skill,
                hp:s.hp, maxHp:s.hp, atk:s.atk, def:s.def, cd:0, alive:true };
      });
    }

    this.team = game.team.filter(Boolean).map(u=>{
      const h = getHero(u), t = heroTpl(h), s = heroStats(h);
      return { uid:u, name:t.name, icon:t.icon, element:t.element, skill:t.skill,
              hp:s.hp, maxHp:s.hp, atk:s.atk, def:s.def, cd:0, alive:true };
    });

    this.turn = 0; this.active = true; this.token++;
    const tk = this.token;
    UI.hideResult(); UI.buildBattleFrame(); UI.updateHud(); clearLog();
    log(`⚔️ ${mode==='arena' ? 'ARENA: '+enemy.name : mode==='dungeon' ? DUNGEONS.find(d=>d.id===dungeonId).name : 'Stage '+stage} bermula!`, 'sys');
    this.later(()=>this.round(tk), 500);
  },

  addBackgroundParticles(){
    const arena = $('#arena');
    if(!arena) return;
    
    // Remove old particles
    arena.querySelectorAll('.bg-particle').forEach(p => p.remove());
    
    // Add new particles
    for(let i = 0; i < 15; i++){
      const particle = document.createElement('div');
      particle.className = 'bg-particle';
      particle.style.left = Math.random() * 100 + '%';
      particle.style.animationDelay = Math.random() * 8 + 's';
      particle.style.animationDuration = (Math.random() * 4 + 6) + 's';
      arena.appendChild(particle);
    }
  },

  makeEnemy(stage, mode, dungeonId){
    const s = getStage(stage);
    const isD = mode==='dungeon';
    const d = isD ? DUNGEONS.find(x=>x.id===dungeonId) : null;
    const hp = Math.floor(s.hp * (isD ? d.hpMult : 1) * (isD?1.5:1));
    return {
      stage, isBoss: isD || s.isBoss, element: pick(Object.keys(ELEMENTS)),
      name: isD ? d.name.toUpperCase() : (s.isBoss ? `BOSS Lv.${s.level}` : `Glitch Lv.${s.level}`),
      icon: isD ? d.icon : (s.isBoss ? pick(['👹','🐉','😈','👑']) : pick(['👾','🦇','🐺','🗿','👻'])),
      hp, maxHp:hp, atk:Math.floor(s.atk*(isD?1.2:1)), def:s.def
    };
  },

  round(tk){
    if(!this.guard(tk)) return;
    this.turn++;
    let delay = 0;
    this.team.forEach(h=>{
      if(!h.alive) return;
      this.later(()=>{ if(this.guard(tk) && this.enemy.hp>0) this.heroTurn(h, tk); }, delay);
      delay += 520;
    });
    this.later(()=>{
      if(!this.guard(tk)) return;
      if(this.enemy.hp<=0) return this.victory();
      this.enemyTurn(tk);
    }, delay + 260);
  },

  heroTurn(h, tk){
    if(h.cd>0) h.cd--;
    const useSkill = h.cd===0 && chance(.55);

    // HEAL
    if(useSkill && h.skill.heal){
      const amount = Math.floor(h.maxHp * h.skill.heal);
      const target = this.team.filter(x=>x.alive).sort((a,b)=>a.hp/a.maxHp - b.hp/b.maxHp)[0] || h;
      target.hp = Math.min(target.maxHp, target.hp + amount);
      h.cd = h.skill.cd;
      
      UI.anim('bh-'+h.uid, 'skill', 600);
      Effects.emitHoly(...UI.getElementCenter('bh-'+target.uid));
      UI.dmg(amount, 'heal', 'bh-'+target.uid);
      log(`${h.icon} ${h.skill.name} → ${target.icon} +${amount} HP`, 'you');
      UI.updateHud(); return;
    }

    let raw = h.atk, type = 'normal';
    const targetPos = UI.getElementCenter('enemySprite');
    
    if(useSkill){
      raw *= h.skill.mult;
      type='skill';
      h.cd=h.skill.cd;
      UI.anim('bh-'+h.uid,'skill',600);
      
      // Skill effect
      Effects.skillCast(targetPos.x, targetPos.y, h.element);
    } else {
      UI.anim('bh-'+h.uid, 'attacking', 400);
      
      // Slash effect
      const heroPos = UI.getElementCenter('bh-'+h.uid);
      Effects.slash(targetPos.x, targetPos.y, Math.atan2(targetPos.y - heroPos.y, targetPos.x - heroPos.x) * 180 / Math.PI);
    }
    
    if(chance(.15)){
      raw *= 2;
      if(type==='normal') type='crit';
    }
    
    let ele = false;
    if(STRONG[h.element] === this.enemy.element){
      raw *= 1.25;
      ele = true;
      type='ele';
    }

    const dmg = Math.max(1, Math.floor(raw - this.enemy.def*0.5));
    this.enemy.hp -= dmg;
    
    this.later(()=>{
      UI.anim('enemySprite','hit',400);
      Effects.emitImpact(targetPos.x, targetPos.y, 15);
      Effects.aura('enemySprite', h.element);
      
      if(type === 'crit'){
        Effects.criticalHit(targetPos.x, targetPos.y);
      }
      
      UI.dmg(dmg, type, 'enemySprite');
    }, 160);
    
    // Update combo counter
    if(!this.combo) this.combo = 0;
    this.combo++;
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
    
    UI.anim('enemySprite','attacking',500);
    Effects.slash(targetPos.x, targetPos.y, 90);
    
    this.later(()=>{
      if(!this.guard(tk)) return;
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
    
    if(this.mode === 'tower'){
      Tower.victory();
      return;
    }

    this.active = false; this.clearTimers();
    const e = this.enemy, s = getStage(e.stage);
    let gold=0, exp=0, shards=0, gems=0, drops=[], ups=0;
    let arenaCoins=0, arenaPoints=0;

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
        if(!game.campaign.cleared.includes(e.stage)) game.campaign.cleared.push(e.stage);
        game.campaign.stage++;
        game.campaign.selected = game.campaign.stage;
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
    if(this.mode !== 'dungeon'){
      const prevCleared = game.campaign.cleared.length;
      // ... existing stage clear logic ...
      if(game.campaign.cleared.length > prevCleared){
        updateQuestProgress('stage', game.campaign.cleared.length - prevCleared);
      }
    }
    if(this.mode === 'dungeon') updateQuestProgress('dungeon');

    game.stats.battlesWon++;
    addGold(gold);
    game.player.gems += gems;
    game.player.shards += shards;
    game.team.filter(Boolean).forEach(u=>{ const h=getHero(u); if(h) ups += addExp(h, exp); });

    if(ups) flash();
    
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
    
    if(game.settings.autoContinue && this.mode !== 'arena') this.autoCountdown();
  },

  defeat(){
    if(!this.active) return;
    this.active = false; this.clearTimers(); this.stopAuto(false);
    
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
    setTimeout(()=>this.start('campaign'), 200);
  }
};