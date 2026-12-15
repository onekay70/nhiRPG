const Tower = {
  active: false,
  floor: 0,
  lives: 3,
  buffs: [],
  rerolls: 0,
  token: 0,

  start(){
    if(game.tower.attempts <= 0) return alertModal('🎫 Tiada Attempts', 'Attempts reset esok!');
    
    this.active = true;
    this.floor = 1;
    this.lives = 3;
    this.buffs = [];
    this.rerolls = 0;
    this.token++;
    
    game.tower.currentRun = {
      floor: 1,
      lives: 3,
      buffs: [],
      rerolls: 0
    };
    
    UI.switchTab('tower');
    UI.renderTower();
    this.nextFloor();
  },

  /* Sambung run selepas reload page */
  resume(){
    const run = game.tower.currentRun;
    if(!run) return;
    this.active = true;
    this.floor = run.floor || 1;
    this.lives = run.lives ?? 3;
    this.buffs = Array.isArray(run.buffs) ? run.buffs : [];
    this.rerolls = run.rerolls || 0;
    this.token++;
    UI.switchTab('tower');
    this.nextFloor();
  },

  /* Keluar dari run: guna 1 attempt supaya tak boleh abuse */
  leave(){
    if(!confirm('Keluar dari Tower? Attempt hari ni akan ditolak.')) return;
    Battle.stop();
    this.active = false;
    game.tower.attempts = Math.max(0, game.tower.attempts - 1);
    game.tower.currentRun = null;
    saveGame(true);
    UI.renderTower();
    toast('🚪 Keluar dari Tower');
  },

  nextFloor(){
    if(!this.active) return;
    
    game.tower.currentRun.floor = this.floor;
    game.tower.currentRun.lives = this.lives;
    game.tower.currentRun.buffs = this.buffs;
    game.tower.currentRun.rerolls = this.rerolls;
    
    // Start battle (pilihan buff berlaku SELEPAS floor kelipatan 5 dimenangi)
    Battle.start('tower', null, null, this.floor);
  },

  victory(){
    if(!this.active) return;
    
    // Rewards
    const coins = TOWER_REWARDS.perFloor.coins * this.floor;
    const exp = TOWER_REWARDS.perFloor.exp * this.floor;
    game.tower.coins += coins;
    
    // Milestone rewards
    let milestoneReward = null;
    if(this.floor % 10 === 0){
        milestoneReward = { coins: TOWER_REWARDS.milestone10.coins };
        game.tower.coins += milestoneReward.coins;
        const pool = GEAR.filter(g => g.rarity === TOWER_REWARDS.milestone10.gear);
        if(pool.length) addItem(pick(pool).id, 0);
    }
    if(this.floor % 25 === 0){
        milestoneReward = { coins: TOWER_REWARDS.milestone25.coins, shards: TOWER_REWARDS.milestone25.shards };
        game.tower.coins += milestoneReward.coins;
        game.player.shards += milestoneReward.shards;
    }
    if(this.floor % 50 === 0){
        milestoneReward = { coins: TOWER_REWARDS.milestone50.coins, gems: TOWER_REWARDS.milestone50.gems };
        game.tower.coins += milestoneReward.coins;
        game.player.gems += milestoneReward.gems;
        if(!game.tower.titles.includes(TOWER_REWARDS.milestone50.title)){
        game.tower.titles.push(TOWER_REWARDS.milestone50.title);
        }
    }
    if(this.floor % 100 === 0){
        milestoneReward = { coins: TOWER_REWARDS.milestone100.coins, gems: TOWER_REWARDS.milestone100.gems };
        game.tower.coins += milestoneReward.coins;
        game.player.gems += milestoneReward.gems;
        if(!game.tower.titles.includes(TOWER_REWARDS.milestone100.title)){
        game.tower.titles.push(TOWER_REWARDS.milestone100.title);
        }
    }
    
    // EXP to team
    game.team.filter(Boolean).forEach(u => {
        const h = getHero(u);
        if(h) addExp(h, exp);
    });
    
    // Update highest
    if(this.floor > game.tower.highest){
        game.tower.highest = this.floor;
    }
    
    toast(`🗼 Floor ${this.floor} clear! +${coins}🪙`);
    
    // NEW: Check if need buff BEFORE increment
    if(this.floor % 5 === 0 && this.floor > 1){
        saveGame(true);
        UI.renderTower();
        this.showBuffSelection();
        return;  // Don't increment yet, wait for buff selection
    }
    
    // Increment floor
    this.floor++;
    saveGame(true);
    UI.renderTower();
    
    setTimeout(() => this.nextFloor(), 1500);
  },

  defeat(){
    if(!this.active) return;
    
    this.lives--;
    game.tower.currentRun.lives = this.lives;
    
    if(this.lives <= 0){
      // Game over
      this.active = false;
      game.tower.attempts--;
      game.tower.currentRun = null;
      
      const reached = Math.max(0, this.floor - 1);
      toast(`💀 Tower run ended at floor ${reached}`);
      saveGame(true);
      UI.renderTower();
      UI.showTowerGameOver(reached);
    } else {
      // Continue with less lives
      toast(`💔 Lost a life! ${this.lives} lives remaining`);
      UI.renderTower();
      setTimeout(() => this.nextFloor(), 1500);
    }
  },

  showBuffSelection(){
    const pool = [...TOWER_BUFFS];
    const options = [];
    
    // Pick 3 random buffs
    for(let i = 0; i < 3 && pool.length > 0; i++){
      const idx = Math.floor(Math.random() * pool.length);
      options.push(pool.splice(idx, 1)[0]);
    }
    
    UI.showBuffModal(options, (buff) => this.selectBuff(buff));
  },

  selectBuff(buff){
    this.buffs.push(buff);
    game.tower.currentRun.buffs = this.buffs;
    
    toast(`✨ Buff acquired: ${buff.name}`);
    
    // NEW: Increment floor AFTER buff selection
    this.floor++;
    saveGame(true);
    UI.renderTower();
    
    this.nextFloor();
  },

  getBuffedStats(hero){
    const base = heroStats(hero);
    let hp = base.hp, atk = base.atk, def = base.def;
    let crit = base.crit, eleMult = 1, cdReduce = 0, lifesteal = base.lifesteal || 0, dodge = 0, regen = 0;

    this.buffs.forEach(b => {
      const e = b.effect;
      if(e.hpMult) hp *= (1 + e.hpMult);
      if(e.atkMult) atk *= (1 + e.atkMult);
      if(e.defMult) def *= (1 + e.defMult);
      if(e.critAdd) crit += e.critAdd;
      if(e.eleMult) eleMult += e.eleMult;
      if(e.cdReduce) cdReduce += e.cdReduce;
      if(e.lifesteal) lifesteal += e.lifesteal;
      if(e.dodge) dodge += e.dodge;
      if(e.regen) regen += e.regen;
    });

    return { ...base, hp:Math.floor(hp), atk:Math.floor(atk), def:Math.floor(def),
      crit, eleMult, cdReduce, lifesteal, dodge, regen };
  }
};
