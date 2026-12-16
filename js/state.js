let game = null;

function defaultState(){
  return {
    version: CONFIG.version,
    lastSeen: Date.now(),
    player: { gold:1500, gems:1000, shards:0, pity:0 },
    heroes: [],
    inventory: [],
    team: Array(CONFIG.teamSize).fill(null),
    campaign: { stage:1, selected:1, cleared:[] },
    dungeons: { day: todayKey(), done:{} },
    stats: { battlesWon:0, bossKills:0, dungeonClears:0, summons:0, totalGold:0 },
    claimed: [],
    afk: { lastClaim: Date.now() },
    settings: { speed:1, autoContinue:true },
    
    // NEW: Daily quests & login
    quests: { day: todayKey(), list:[], progress:{}, claimed:[] },
    login: { week: getWeekKey(), lastDay:0, claimed:[] },

    // NEW: Arena
    arena: {
      coins: 0,
      points: 0,
      wins: 0,
      losses: 0,
      lastFight: 0,
      attempts: 5,
      day: todayKey(),
      opponents: [],
      claimedRanks: []
    },

    // NEW: Tower
    tower: {
      coins: 0,
      highest: 0,
      currentRun: null,
      attempts: 3,
      day: todayKey(),
      titles: []
    },

    worldboss: { week:'', day:'', attempts:3, damage:0, best:0, claimed:[], ref:0 },

    spin: { day:'', used:0 },
    event: { id:'', tokens:0, bought:{} },

    pets: {
      owned: [],
      equipped: null,
      essence: 0
    },

    _fakeClock: null,   // NEW: for dev banner testing
    
    tutorialCompleted: false  // NEW
  };
}

function addHero(id){
  const h = { uid:uid('h'), id, level:1, exp:0, stars:1,
    slots:{weapon:null,armor:null,boots:null,helmet:null,ring:null,amulet:null} };
  game.heroes.push(h); return h;
}
function addItem(id, enhance=0){
  const it = { uid:uid('i'), id, enhance, equippedBy:null };
  game.inventory.push(it); return it;
}
function addGold(n){ game.player.gold += n; game.stats.totalGold += n; }

function newGame(){
  game = defaultState();
  [1,2,3].forEach((id,i)=>{ game.team[i] = addHero(id).uid; });
  addItem(1); addItem(2);
  saveGame(true);
}

function saveGame(silent){
  try{
    game.lastSeen = Date.now();
    localStorage.setItem(CONFIG.saveKey, JSON.stringify(game));
    if(!silent) toast('💾 Saved');
  }catch(e){ if(!silent) toast('⚠️ Save gagal'); }
}

function loadGame(){
  try{
    const raw = localStorage.getItem(CONFIG.saveKey);
    if(!raw) return false;
    const s = JSON.parse(raw);
    const base = defaultState();
    game = { ...base, ...s };
    for(const k of ['player','campaign','dungeons','stats','afk','settings','pets','quests','login','arena','tower','worldboss','spin','event'])
      game[k] = { ...base[k], ...(s[k]||{}) };
    game.heroes    = Array.isArray(s.heroes)    ? s.heroes    : [];
    game.inventory = Array.isArray(s.inventory) ? s.inventory : [];
    game.claimed   = Array.isArray(s.claimed)   ? s.claimed   : [];
    game.version   = CONFIG.version;
    repair();
    return true;
  }catch(e){ console.warn('Load failed', e); return false; }
}

/* Buang reference rosak + sync equippedBy + daily reset */
function repair(){
  game.heroes = game.heroes.filter(h => HEROES.some(t=>t.id===h.id));
  game.inventory = game.inventory.filter(i => GEAR.some(t=>t.id===i.id));
  game.inventory.forEach(i => { i.enhance = i.enhance|0; i.equippedBy = null; });

  const items = new Map(game.inventory.map(i=>[i.uid,i]));
  game.heroes.forEach(h=>{
    h.slots = {weapon:null,armor:null,boots:null,helmet:null,ring:null,amulet:null, ...(h.slots||{})};
    h.level = Math.max(1, h.level|0); h.stars = clamp(h.stars|0||1, 1, CONFIG.maxStars);
    for(const s of SLOTS){
      const it = items.get(h.slots[s]);
      if(!it || gearTpl(it).slot !== s){ h.slots[s] = null; continue; }
      if(it.equippedBy && it.equippedBy !== h.uid){ h.slots[s] = null; continue; }
      it.equippedBy = h.uid;
    }
  });

  const heroUids = new Set(game.heroes.map(h=>h.uid));
  game.team = (game.team||[]).slice(0, CONFIG.teamSize);
  while(game.team.length < CONFIG.teamSize) game.team.push(null);
  game.team = game.team.map(u => heroUids.has(u) ? u : null);

  game.campaign.stage = Math.max(1, game.campaign.stage|0);
  game.campaign.selected = clamp(game.campaign.selected|0||1, 1, game.campaign.stage);
  if(!Array.isArray(game.campaign.cleared)) game.campaign.cleared = [];

  if(game.dungeons.day !== todayKey()){ game.dungeons.day = todayKey(); game.dungeons.done = {}; }
  game.settings.speed = clamp(game.settings.speed|0||1, 1, 3);

  // Cleanup fake clock kalau ada
  if(game._fakeClock){
    const banner = getActiveBanner();
    if(!banner) game._fakeClock = null; // Reset kalau clock dah outdated
  }

  if(!Array.isArray(game.quests.list)) game.quests.list = [];
  game.quests.progress = game.quests.progress || {};
  game.quests.claimed = Array.isArray(game.quests.claimed) ? game.quests.claimed : [];
  game.login.claimed = Array.isArray(game.login.claimed) ? game.login.claimed : [];
  game.arena.opponents = Array.isArray(game.arena.opponents) ? game.arena.opponents : [];
  game.arena.claimedRanks = Array.isArray(game.arena.claimedRanks) ? game.arena.claimedRanks : [];
  game.tower.titles = Array.isArray(game.tower.titles) ? game.tower.titles : [];
  game.settings.volume = clamp(game.settings.volume ?? 0.5, 0, 1);
  if(typeof game.settings.sound !== 'boolean') game.settings.sound = true;

  game.pets = { owned:[], equipped:null, essence:0, ...(game.pets || {}) };
  if(!Array.isArray(game.pets.owned)) game.pets.owned = [];

  game.pets.owned = game.pets.owned.filter(p => PETS.some(t => t.id === p.id));
  game.pets.owned.forEach(p => {
    p.level = clamp(p.level|0 || 1, 1, PET_MAX_LEVEL);
  });

  if(game.pets.equipped && !game.pets.owned.some(p => p.uid === game.pets.equipped)){
    game.pets.equipped = null;
  }
}

function resetGame(){ localStorage.removeItem(CONFIG.saveKey); newGame(); }

/* Progress achievement dikira dari state (tak perlu counter manual) */
function metrics(){
  return {
    battlesWon: game.stats.battlesWon,
    stages:     game.campaign.cleared.length,
    heroes:     game.heroes.length,
    equips:     game.inventory.length,
    maxStars:   Math.max(1, ...game.heroes.map(h=>h.stars)),
    bossKills:  game.stats.bossKills,
    dungeons:   game.stats.dungeonClears,
    maxEnhance: Math.max(0, ...game.inventory.map(i=>i.enhance)),
    summons:    game.stats.summons,
    totalGold:  game.stats.totalGold,
    wbRuns:     game.stats.worldBossRuns || 0,
    forged:     game.stats.forged || 0,
    towerBest:  game.tower.highest || 0
  };
}
const accountLevel = () => 1 + Math.floor(game.stats.battlesWon/5);

// Tambah helper function:

function getWeekKey(){
  const d = new Date();
  const mondayOffset = (d.getDay() + 6) % 7;            // Isnin = 0
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - mondayOffset);
  return 'w' + m.toLocaleDateString('en-CA');
}

function generateDailyQuests(){
  const pool = [...QUEST_TEMPLATES];
  const selected = [];
  const types = new Set();
  
  // Pick 3 quests dengan type berbeza
  while(selected.length < 3 && pool.length > 0){
    const idx = Math.floor(Math.random() * pool.length);
    const q = pool.splice(idx, 1)[0];
    if(!types.has(q.type) || selected.length >= 2){
      selected.push({
        ...q,
        uid: uid('q'),
        desc: q.desc.replace('{n}', q.target)
      });
      types.add(q.type);
    }
  }
  return selected;
}

function checkDailyReset(){
  const today = todayKey();
  
  // Reset quests
  if(game.quests.day !== today || !game.quests.list.length){
    game.quests = {
      day: today,
      list: generateDailyQuests(),
      progress: {},
      claimed: []
    };
  }
  
  // Reset login weekly
  const week = getWeekKey();
  if(game.login.week !== week){
    game.login = { week, lastDay:0, claimed:[], lastClaimDay:null };
  }
}

function updateQuestProgress(type, amount=1){
  game.quests.list.forEach(q=>{
    if(q.type === type && !game.quests.claimed.includes(q.uid)){
      game.quests.progress[q.uid] = (game.quests.progress[q.uid] || 0) + amount;
    }
  });
}

function claimQuest(qUid){
  const q = game.quests.list.find(x=>x.uid===qUid);
  if(!q || game.quests.claimed.includes(qUid)) return;
  
  const progress = game.quests.progress[q.uid] || 0;
  if(progress < q.target) return;
  
  // Give rewards
  if(q.reward.gold)   addGold(q.reward.gold);
  if(q.reward.gems)   game.player.gems += q.reward.gems;
  if(q.reward.shards) game.player.shards += q.reward.shards;
  
  game.quests.claimed.push(qUid);
  saveGame(true);
  UI.renderAll();
  
  const rw = [q.reward.gold?fmt(q.reward.gold)+'💰':'', q.reward.gems?fmt(q.reward.gems)+'💎':'', q.reward.shards?fmt(q.reward.shards)+'✨':''].filter(Boolean).join(' ');
  toast(`📋 Quest claimed! +${rw}`);
}

function canClaimLoginToday(){
  return game.login.lastClaimDay !== todayKey() && game.login.lastDay < 7;
}

function claimLoginReward(){
  if(game.login.lastClaimDay === todayKey()) return toast('Dah claim hari ni — datang balik esok! 🌙');
  const nextDay = game.login.lastDay + 1;
  if(nextDay > 7) return toast('Minggu ni dah claim semua!');
  
  const reward = LOGIN_REWARDS[nextDay - 1];
  if(game.login.claimed.includes(nextDay)) return;
  
  // Give rewards
  if(reward.reward.gold)   addGold(reward.reward.gold);
  if(reward.reward.gems)   game.player.gems += reward.reward.gems;
  if(reward.reward.shards) game.player.shards += reward.reward.shards;
  
  game.login.lastDay = nextDay;
  game.login.lastClaimDay = todayKey();
  game.login.claimed.push(nextDay);
  saveGame(true);
  UI.renderAll();
  
  toast(`🎁 Day ${nextDay} claimed! +${reward.label}`);
}

function getArenaRank(){
  const pts = game.arena.points;
  return ARENA_RANKS.find(r => pts >= r.min && pts <= r.max) || ARENA_RANKS[ARENA_RANKS.length-1];
}

function generateArenaOpponents(){
  const myPower = teamPower();
  const opponents = [];
  
  ARENA_OPPONENTS.forEach(opp => {
    const targetPower = Math.floor(myPower * opp.powerMult);
    const team = [];
    let currentPower = 0;
    
    // Generate team dengan power target
    const available = [...HEROES];
    while(team.length < 3 && available.length > 0){
      const idx = Math.floor(Math.random() * available.length);
      const hero = available.splice(idx, 1)[0];
      const heroPower = (hero.hp + hero.atk*4 + hero.def*3) * (1 + Math.random()*0.3);
      
      if(currentPower + heroPower <= targetPower * 1.1 || team.length === 0){
        team.push({
          id: hero.id,
          level: Math.max(1, Math.floor(game.campaign.stage * 0.8 + Math.random()*5)),
          stars: Math.min(6, Math.floor(1 + Math.random()*3))
        });
        currentPower += heroPower;
      }
    }
    
    // Fill remaining slots
    while(team.length < 3){
      const hero = pick(HEROES);
      team.push({
        id: hero.id,
        level: Math.max(1, Math.floor(game.campaign.stage * 0.6)),
        stars: 1
      });
    }
    
    const prefix = pick(opp.namePrefix);
    const names = ['Slayer','Hunter','Warrior','Mage','Knight','Assassin'];
    const name = `${prefix} ${pick(names)}`;
    
    opponents.push({
      uid: uid('opp'),
      name,
      tier: opp.tier,
      team,
      power: Math.floor(currentPower),
      reward: opp.reward
    });
  });
  
  return opponents;
}

function refreshArenaOpponents(){
  game.arena.opponents = generateArenaOpponents();
  saveGame(true);
}

function checkArenaDailyReset(){
  const today = todayKey();
  if(game.arena.day !== today){
    game.arena.day = today;
    game.arena.attempts = 5;
    refreshArenaOpponents();
  } else if(!game.arena.opponents.length && game.heroes.length){
    refreshArenaOpponents();          // pemain baru: jana lawan pertama kali
  }
}

function canFightArena(){
  return game.arena.attempts > 0;
}

function buyArenaShopItem(itemId){
  const item = ARENA_SHOP.find(i => i.id === itemId);
  if(!item) return;
  if(game.arena.coins < item.cost) return toast('Arena coins tak cukup!');
  
  game.arena.coins -= item.cost;
  
  if(item.reward.shards) game.player.shards += item.reward.shards;
  if(item.reward.gold) addGold(item.reward.gold);
  if(item.reward.gems) game.player.gems += item.reward.gems;
  if(item.reward.gear){
    const pool = GEAR.filter(g => g.rarity === item.reward.gear);
    if(pool.length) addItem(pick(pool).id, 0);
  }
  
  saveGame(true);
  UI.renderAll();
  toast(`🛒 Bought ${item.name}!`);
}

function claimArenaRankReward(){
  const rank = getArenaRank();
  if(game.arena.claimedRanks.includes(rank.name)) return toast('Dah claim rank ni!');
  
  game.arena.coins += rank.reward;
  game.arena.claimedRanks.push(rank.name);
  saveGame(true);
  UI.renderAll();
  toast(`🏆 ${rank.name} reward claimed! +${rank.reward} coins`);
}

function checkTowerDailyReset(){
  const today = todayKey();
  if(game.tower.day !== today){
    game.tower.day = today;
    game.tower.attempts = 3;
  }
}

function buyTowerShopItem(itemId){
  const item = TOWER_SHOP.find(i => i.id === itemId);
  if(!item) return;
  if(game.tower.coins < item.cost) return toast('Tower coins tak cukup!');
  
  game.tower.coins -= item.cost;
  
  if(item.reward.lives) game.tower.attempts += item.reward.lives;
  if(item.reward.reroll) {
    if(game.tower.currentRun){
      game.tower.currentRun.rerolls = (game.tower.currentRun.rerolls || 0) + item.reward.reroll;
    }
  }
  if(item.reward.gold) addGold(item.reward.gold);
  if(item.reward.gems) game.player.gems += item.reward.gems;
  if(item.reward.gear){
    const pool = GEAR.filter(g => g.rarity === item.reward.gear);
    if(pool.length) addItem(pick(pool).id, 0);
  }
  
  saveGame(true);
  UI.renderAll();
  toast(`🛒 Bought ${item.name}!`);
}