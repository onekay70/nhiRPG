/* ============================================================
   SEMUA DATA & FORMULA DI SINI.
   Nak balancing? Ubah fail ni sahaja.
   ============================================================ */
const CONFIG = {
  version: 4,
  saveKey: 'neonHeroes_v4',
  teamSize: 3,
  maxStars: 6,
  maxEnhance: 15,
  afkMaxHours: 8,
  autosaveMs: 10000,
  pityAt: 50,
  stagesPerPage: 20,
  devMode: true            // ← set false bila release
};

const HERO_RARITY = {
  N:   { rate:.50, color:'#9ca3af', shards:10   },
  R:   { rate:.30, color:'#22c55e', shards:30   },
  SR:  { rate:.15, color:'#3b82f6', shards:100  },
  SSR: { rate:.045,color:'#a855f7', shards:500  },
  UR:  { rate:.005,color:'#ffcc00', shards:2000 }
};

const GEAR_RARITY = {
  common:    { w:50, mult:1.0, value:20,   color:'#9ca3af' },
  uncommon:  { w:28, mult:1.6, value:60,   color:'#22c55e' },
  rare:      { w:15, mult:2.4, value:180,  color:'#3b82f6' },
  epic:      { w:6,  mult:3.6, value:600,  color:'#a855f7' },
  legendary: { w:1,  mult:5.5, value:2000, color:'#ffcc00' }
};

const ELEMENTS = {
  neutral:{icon:'⚪'}, fire:{icon:'🔥'}, water:{icon:'💧'}, wind:{icon:'🌪️'}, earth:{icon:'🌍'}
};
// A强 terhadap B → damage ×1.25
const STRONG = { fire:'wind', wind:'earth', earth:'water', water:'fire' };

const SLOTS = ['weapon','armor','boots','helmet','ring','amulet'];
const SLOT_ICON = {weapon:'⚔️',armor:'🛡️',boots:'👢',helmet:'⛑️',ring:'💍',amulet:'📿'};

const HEROES = [
  // ========== ORIGINAL HEROES (1-12) ==========
  {id:1, name:'Rookie',        icon:'🤖', rarity:'N',  element:'neutral', role:'Warrior', hp:100, atk:10, def:5,  skill:{name:'Power Strike', mult:1.6, cd:3}},
  {id:2, name:'Scout',         icon:'🏃', rarity:'N',  element:'wind',    role:'Archer',  hp:80,  atk:13, def:3,  skill:{name:'Quick Shot',   mult:1.9, cd:4}},
  {id:3, name:'Medic',         icon:'⚕️', rarity:'N',  element:'neutral', role:'Support', hp:95,  atk:7,  def:4,  skill:{name:'Heal',         heal:.35, cd:4}},
  {id:4, name:'Knight',        icon:'🛡️', rarity:'R',  element:'earth',   role:'Tank',    hp:160, atk:12, def:11, skill:{name:'Shield Bash',  mult:1.5, cd:4}},
  {id:5, name:'Mage',          icon:'🧙', rarity:'R',  element:'fire',    role:'Mage',    hp:75,  atk:19, def:3,  skill:{name:'Fireball',     mult:2.2, cd:5}},
  {id:6, name:'Assassin',      icon:'🗡️', rarity:'R',  element:'wind',    role:'Assassin',hp:88,  atk:21, def:4,  skill:{name:'Backstab',     mult:2.6, cd:6}},
  {id:7, name:'Dragon Knight', icon:'🐉', rarity:'SR', element:'fire',    role:'Warrior', hp:190, atk:24, def:13, skill:{name:'Dragon Breath',mult:2.4, cd:5}},
  {id:8, name:'Ice Queen',     icon:'❄️', rarity:'SR', element:'water',   role:'Mage',    hp:105, atk:30, def:6,  skill:{name:'Blizzard',     mult:2.7, cd:6}},
  {id:9, name:'Shadow Ninja',  icon:'🥷', rarity:'SR', element:'wind',    role:'Assassin',hp:115, atk:34, def:7,  skill:{name:'Shadow Strike',mult:3.1, cd:7}},
  {id:10,name:'Phoenix Lord',  icon:'🔥', rarity:'SSR',element:'fire',    role:'Mage',    hp:150, atk:44, def:10, skill:{name:'Phoenix Flame',mult:3.6, cd:8}},
  {id:11,name:'Titan Guard',   icon:'🗿', rarity:'SSR',element:'earth',   role:'Tank',    hp:270, atk:20, def:27, skill:{name:'Earthquake',   mult:2.2, cd:6}},
  {id:12,name:'Celestial God', icon:'⭐', rarity:'UR', element:'neutral', role:'Warrior', hp:320, atk:55, def:22, skill:{name:'Divine Wrath', mult:4.2, cd:9}},

  // ========== NEW HEROES (13-32) ==========
  
  // --- NORMAL (N) ---
  {id:13,name:'Neon Striker',  icon:'⚡', rarity:'N',  element:'neutral', role:'Warrior', hp:105, atk:11, def:5,  skill:{name:'Volt Slash',   mult:1.7, cd:3}},
  {id:14,name:'Pixel Archer',  icon:'🎯', rarity:'N',  element:'wind',    role:'Archer',  hp:82,  atk:14, def:3,  skill:{name:'Piercing Arrow',mult:2.0, cd:4}},
  {id:15,name:'Glitch Healer', icon:'💚', rarity:'N',  element:'water',   role:'Support', hp:98,  atk:6,  def:5,  skill:{name:'Restore',      heal:.30, cd:4}},
  {id:16,name:'Cyber Monk',    icon:'🧘', rarity:'N',  element:'earth',   role:'Tank',    hp:145, atk:9,  def:10, skill:{name:'Iron Fist',    mult:1.4, cd:4}},
  {id:17,name:'Spark Mage',    icon:'✨', rarity:'N',  element:'fire',    role:'Mage',    hp:72,  atk:16, def:3,  skill:{name:'Spark Bolt',   mult:1.9, cd:4}},
  {id:18,name:'Wind Runner',   icon:'💨', rarity:'N',  element:'wind',    role:'Assassin',hp:85,  atk:18, def:4,  skill:{name:'Gale Strike',  mult:2.2, cd:5}},

  // --- RARE (R) ---
  {id:19,name:'Flame Dancer',  icon:'💃', rarity:'R',  element:'fire',    role:'Warrior', hp:135, atk:20, def:8,  skill:{name:'Inferno Spin', mult:2.3, cd:5}},
  {id:20,name:'Aqua Sentinel', icon:'🌊', rarity:'R',  element:'water',   role:'Tank',    hp:175, atk:13, def:13, skill:{name:'Tidal Shield', mult:1.6, cd:4}},
  {id:21,name:'Storm Caller',  icon:'⛈️', rarity:'R',  element:'wind',    role:'Mage',    hp:85,  atk:24, def:4,  skill:{name:'Thunder Storm',mult:2.5, cd:6}},
  {id:22,name:'Stone Guardian',icon:'🪨', rarity:'R',  element:'earth',   role:'Tank',    hp:190, atk:11, def:15, skill:{name:'Rock Slam',    mult:1.7, cd:5}},
  {id:23,name:'Void Walker',   icon:'🌀', rarity:'R',  element:'neutral', role:'Assassin',hp:92,  atk:26, def:5,  skill:{name:'Void Strike',  mult:2.8, cd:6}},
  {id:24,name:'Life Weaver',   icon:'🌿', rarity:'R',  element:'water',   role:'Support', hp:110, atk:8,  def:6,  skill:{name:'Nature Heal',  heal:.40, cd:5}},

  // --- SUPER RARE (SR) ---
  {id:25,name:'Blaze Commander',icon:'🔥',rarity:'SR', element:'fire',    role:'Warrior', hp:210, atk:28, def:14, skill:{name:'Meteor Strike',mult:2.8, cd:6}},
  {id:26,name:'Frost Warden',  icon:'🧊', rarity:'SR', element:'water',   role:'Tank',    hp:240, atk:16, def:20, skill:{name:'Ice Wall',     mult:1.9, cd:5}},
  {id:27,name:'Tempest Lord',  icon:'🌪️', rarity:'SR', element:'wind',    role:'Mage',    hp:125, atk:36, def:8,  skill:{name:'Cyclone Blast',mult:3.0, cd:7}},
  {id:28,name:'Crystal Sage',  icon:'💎', rarity:'SR', element:'earth',   role:'Mage',    hp:115, atk:32, def:9,  skill:{name:'Crystal Shard',mult:2.9, cd:6}},
  {id:29,name:'Phantom Blade', icon:'👻', rarity:'SR', element:'neutral', role:'Assassin',hp:130, atk:38, def:8,  skill:{name:'Phantom Cut',  mult:3.3, cd:7}},

  // --- SSR ---
  {id:30,name:'Inferno King',  icon:'👑', rarity:'SSR',element:'fire',    role:'Warrior', hp:250, atk:48, def:16, skill:{name:'Hellfire Wave',mult:3.8, cd:8}},
  {id:31,name:'Ocean Deity',   icon:'🌊', rarity:'SSR',element:'water',   role:'Support', hp:180, atk:22, def:14, skill:{name:'Tsunami Heal', heal:.55, cd:6}},

  // --- UR ---
  {id:32,name:'Void Emperor',  icon:'🕳️', rarity:'UR', element:'neutral', role:'Mage',    hp:280, atk:60, def:18, skill:{name:'Void Collapse',mult:4.5, cd:10}}
];

const GEAR = [
  {id:1, name:'Rusty Sword',    icon:'🗡️', slot:'weapon', rarity:'common',    atk:6},
  {id:2, name:'Iron Armor',     icon:'🛡️', slot:'armor',  rarity:'common',    hp:24, def:3},
  {id:3, name:'Leather Boots',  icon:'👢', slot:'boots',  rarity:'common',    hp:12, def:2},
  {id:4, name:'Steel Helm',     icon:'⛑️', slot:'helmet', rarity:'common',    hp:16, def:2},
  {id:5, name:'Bronze Ring',    icon:'💍', slot:'ring',   rarity:'common',    atk:3, hp:10},
  {id:6, name:'Simple Amulet',  icon:'📿', slot:'amulet', rarity:'common',    atk:2, def:2},
  {id:7, name:'Fine Blade',     icon:'⚔️', slot:'weapon', rarity:'uncommon',  atk:14},
  {id:8, name:'Chain Mail',     icon:'🛡️', slot:'armor',  rarity:'uncommon',  hp:46, def:7},
  {id:9, name:'Swift Boots',    icon:'👢', slot:'boots',  rarity:'uncommon',  hp:22, def:4},
  {id:10,name:'Knight Helm',    icon:'⛑️', slot:'helmet', rarity:'uncommon',  hp:30, def:5},
  {id:11,name:'Enchanted Ring', icon:'💍', slot:'ring',   rarity:'rare',      atk:10, hp:28},
  {id:12,name:'Dragon Sword',   icon:'🗡️', slot:'weapon', rarity:'rare',      atk:28},
  {id:13,name:'Mythril Armor',  icon:'🛡️', slot:'armor',  rarity:'epic',      hp:95, def:14},
  {id:14,name:'Phoenix Amulet', icon:'📿', slot:'amulet', rarity:'epic',      atk:18, hp:55},
  {id:15,name:'Celestial Blade',icon:'⚔️', slot:'weapon', rarity:'legendary', atk:60, hp:40},
  {id:16,name:'Void Crown',     icon:'👑', slot:'helmet', rarity:'legendary', hp:120, def:18}
];

const DUNGEONS = [
  {id:'gold',  name:'Gold Vault',    icon:'💰', desc:'Farm gold banyak',      unlock:5,  reward:'gold',   amount:1500, hpMult:1.4},
  {id:'exp',   name:'Training Hall', icon:'⭐', desc:'Farm EXP untuk team',   unlock:8,  reward:'exp',    amount:900,  hpMult:1.6},
  {id:'gear',  name:'Forge Depths',  icon:'🛡️', desc:'Drop 2 equipment rare', unlock:12, reward:'gear',   amount:2,    hpMult:1.9},
  {id:'shard', name:'Soul Rift',     icon:'✨', desc:'Farm shards star-up',   unlock:16, reward:'shards', amount:250,  hpMult:2.2}
];

const ACHIEVEMENTS = [
  {id:'a1', icon:'⚔️', name:'First Blood',     desc:'Menang 1 battle',        metric:'battlesWon', target:1,   reward:{gold:500}},
  {id:'a2', icon:'🗺️', name:'Pathfinder',      desc:'Clear 10 stage',         metric:'stages',     target:10,  reward:{gems:150}},
  {id:'a3', icon:'🦸', name:'Collector',       desc:'Miliki 6 hero',          metric:'heroes',     target:6,   reward:{gems:200}},
  {id:'a4', icon:'🎒', name:'Hoarder',         desc:'Kumpul 15 equipment',    metric:'equips',     target:15,  reward:{gold:3000}},
  {id:'a5', icon:'⭐', name:'Star Rise',       desc:'Hero 3 bintang',         metric:'maxStars',   target:3,   reward:{gems:250}},
  {id:'a6', icon:'👹', name:'Boss Slayer',     desc:'Kalahkan 5 boss',        metric:'bossKills',  target:5,   reward:{gold:5000}},
  {id:'a7', icon:'🏰', name:'Dungeon Runner',  desc:'Clear 5 dungeon',        metric:'dungeons',   target:5,   reward:{gems:200}},
  {id:'a8', icon:'⬆️', name:'Blacksmith',      desc:'Enhance ke +5',          metric:'maxEnhance', target:5,   reward:{gold:6000}},
  {id:'a9', icon:'🎲', name:'Gambler',         desc:'Summon 20 kali',         metric:'summons',    target:20,  reward:{gems:300}},
  {id:'a10',icon:'💰', name:'Millionaire',     desc:'Kutip 50k gold',         metric:'totalGold',  target:50000,reward:{gems:400}},
  {id:'a11',icon:'🔥', name:'Veteran',         desc:'Menang 100 battle',      metric:'battlesWon', target:100, reward:{gems:600}},
  {id:'a12',icon:'👑', name:'Legend',          desc:'Hero 6 bintang',         metric:'maxStars',   target:6,   reward:{gems:1000}}
];

/* ---------- FORMULA ---------- */
const STAR_COST = [0, 120, 300, 800, 2000, 5000];   // index = stars sekarang
const expNeed   = h => h.level * 100;
const starCost  = h => STAR_COST[h.stars] ?? null;
const enhanceCost = it => Math.floor((it.enhance + 1) * 250 * GEAR_RARITY[gearTpl(it).rarity].mult);
const enhanceRate = it => Math.max(35, 100 - it.enhance * 6);
const sellValue   = it => Math.floor(GEAR_RARITY[gearTpl(it).rarity].value * (1 + it.enhance * .5));

function getStage(n){
  const boss = n % 5 === 0;
  return {
    stage:n, isBoss:boss, level:n*2,
    hp:  Math.floor((50 + n*26 + Math.pow(n,1.55)*4) * (boss?2:1)),
    atk: Math.floor((7 + n*2.6) * (boss?1.35:1)),
    def: Math.floor(n*1.1),
    gold:Math.floor((40 + n*22) * (boss?3:1)),
    exp: Math.floor((30 + n*16) * (boss?2.5:1))
  };
}
function afkRates(){
  const s = game.campaign.stage;
  return { gold: 120 + s*60, gems: 4 + Math.floor(s/4), exp: 60 + s*30 };
}
// Tambah kat hujung fail, sebelum closing bracket

const QUEST_TEMPLATES = [
  { id:'q1', type:'battle',   desc:'Menang {n} battle',        target:5,  reward:{gold:800}  },
  { id:'q2', type:'battle',   desc:'Menang {n} battle',        target:10, reward:{gems:80}   },
  { id:'q3', type:'boss',     desc:'Kalahkan {n} boss',        target:2,  reward:{gems:100}  },
  { id:'q4', type:'stage',    desc:'Clear {n} stage baru',     target:3,  reward:{gold:1200} },
  { id:'q5', type:'stage',    desc:'Clear {n} stage baru',     target:5,  reward:{gems:120}  },
  { id:'q6', type:'summon',   desc:'Summon {n} kali',          target:3,  reward:{shards:150}},
  { id:'q7', type:'summon',   desc:'Summon {n} kali',          target:5,  reward:{gems:60}   },
  { id:'q8', type:'enhance',  desc:'Enhance {n} equipment',    target:2,  reward:{gold:1000} },
  { id:'q9', type:'dungeon',  desc:'Clear {n} dungeon',        target:1,  reward:{shards:200}},
  { id:'q10',type:'dungeon',  desc:'Clear {n} dungeon',        target:2,  reward:{gems:80}   },
  { id:'q11',type:'collect',  desc:'Kumpul {n} equipment baru',target:3,  reward:{gold:600}  },
  { id:'q12',type:'star',     desc:'Star up {n} hero',         target:1,  reward:{gems:150}  }
];

const LOGIN_REWARDS = [
  { day:1, reward:{gold:500},       icon:'💰', label:'500 Gold' },
  { day:2, reward:{gems:50},        icon:'💎', label:'50 Gems' },
  { day:3, reward:{gold:1000},      icon:'💰', label:'1000 Gold' },
  { day:4, reward:{gems:100},       icon:'💎', label:'100 Gems' },
  { day:5, reward:{shards:200},     icon:'✨', label:'200 Shards' },
  { day:6, reward:{gems:200},       icon:'💎', label:'200 Gems' },
  { day:7, reward:{shards:1000},    icon:'👑', label:'1000 Shards' }
];

// Tambah kat hujung fail

const ARENA_RANKS = [
  { name:'Bronze',   icon:'🥉', min:0,    max:999,   color:'#cd7f32', reward:100 },
  { name:'Silver',   icon:'🥈', min:1000, max:2499,  color:'#c0c0c0', reward:200 },
  { name:'Gold',     icon:'🥇', min:2500, max:4999,  color:'#ffd700', reward:400 },
  { name:'Diamond',  icon:'💎', min:5000, max:99999, color:'#b9f2ff', reward:1000 }
];

const ARENA_OPPONENTS = [
  { tier:'easy',   namePrefix:['Noob','Rookie','Beginner','Casual'],     powerMult:0.8,  reward:{coins:30,  pts:15}  },
  { tier:'medium', namePrefix:['Veteran','Skilled','Experienced','Pro'], powerMult:1.0,  reward:{coins:50,  pts:25}  },
  { tier:'hard',   namePrefix:['Elite','Master','Champion','Legend'],    powerMult:1.25, reward:{coins:80,  pts:40}  }
];

const ARENA_SHOP = [
  { id:'shard_sr',  name:'SR Hero Shard',    icon:'🔷', cost:300,  reward:{shards:150} },
  { id:'shard_ssr', name:'SSR Hero Shard',   icon:'🔮', cost:800,  reward:{shards:500} },
  { id:'gear_epic', name:'Epic Equipment',   icon:'🛡️', cost:500,  reward:{gear:'epic'} },
  { id:'gear_leg',  name:'Legendary Equipment',icon:'⚔️', cost:1500,reward:{gear:'legendary'} },
  { id:'gold_pack', name:'Gold Pack',        icon:'💰', cost:200,  reward:{gold:5000} },
  { id:'gem_pack',  name:'Gem Pack',         icon:'💎', cost:400,  reward:{gems:300} }
];

// Tambah kat hujung fail, sebelum closing

// Replace FEATURED_BANNER dengan ni:

/* ============================================================
   FEATURED BANNER SYSTEM - AUTO ROTATE
   Tambah/edit banner baru di sini. System auto-pick by date.
   ============================================================ */
const FEATURED_BANNERS = [
  {
    id: 'void_emperor',
    name: '🕳️ VOID EMPEROR RISE',
    heroId: 32,
    rateUp: 0.02,              // 2% (normal UR 0.5%)
    startDate: '2026-12-01',
    endDate:   '2026-12-15',
    color: '#b9f2ff',
    description: 'Void Emperor — UR Mage dengan Void Collapse (4.5× damage!)'
  },
  {
    id: 'inferno_king',
    name: '👑 INFERNO KING RISE',
    heroId: 30,
    rateUp: 0.025,             // 2.5%
    startDate: '2026-12-16',
    endDate:   '2026-12-31',
    color: '#ff6b6b',
    description: 'Inferno King — SSR Warrior dengan Hellfire Wave (3.8× damage!)'
  },
  {
    id: 'ocean_deity',
    name: '🌊 OCEAN DEITY RISE',
    heroId: 31,
    rateUp: 0.03,              // 3%
    startDate: '2027-01-01',
    endDate:   '2027-01-15',
    color: '#4ecdc4',
    description: 'Ocean Deity — SSR Support dengan Tsunami Heal (55% HP restore!)'
  },
  {
    id: 'phoenix_lord',
    name: '🔥 PHOENIX LORD RISE',
    heroId: 10,
    rateUp: 0.04,              // 4%
    startDate: '2027-01-16',
    endDate:   '2027-01-31',
    color: '#ff9500',
    description: 'Phoenix Lord — SSR Mage dengan Phoenix Flame (3.6× damage!)'
  }
];

/* Auto-pick banner yang aktif sekarang */
function getActiveBanner(){
  const now = new Date();
  return FEATURED_BANNERS.find(b => {
    const s = new Date(b.startDate + 'T00:00:00');
    const e = new Date(b.endDate   + 'T23:59:59');
    return now >= s && now <= e;
  }) || null;
}

/* List semua banner untuk preview (dev tool) */
function getAllBanners(){
  return FEATURED_BANNERS.map(b => ({
    ...b,
    status: getActiveBanner()?.id === b.id ? 'active' :
            new Date() < new Date(b.startDate+'T00:00:00') ? 'upcoming' : 'ended'
  }));
}

/* ============================================================
   TOWER ENDLESS MODE
   ============================================================ */
const TOWER_BUFFS = [
  { id:'atk1',   name:'+20% ATK',           icon:'⚔️', effect:{atkMult:0.20}, rarity:'common' },
  { id:'def1',   name:'+25% DEF',           icon:'🛡️', effect:{defMult:0.25}, rarity:'common' },
  { id:'hp1',    name:'+30% HP',            icon:'💚', effect:{hpMult:0.30},  rarity:'common' },
  { id:'heal',   name:'Heal 50% HP',        icon:'💖', effect:{heal:0.50},    rarity:'rare' },
  { id:'cd1',    name:'Skill CD -1',        icon:'⚡', effect:{cdReduce:1},   rarity:'rare' },
  { id:'crit1',  name:'+10% Crit Rate',     icon:'💥', effect:{critAdd:0.10}, rarity:'rare' },
  { id:'ele1',   name:'+15% Elemental Dmg', icon:'🌟', effect:{eleMult:0.15}, rarity:'epic' },
  { id:'lifesteal',name:'10% Lifesteal',    icon:'🩸', effect:{lifesteal:0.10},rarity:'epic' },
  { id:'dodge',  name:'+8% Dodge',          icon:'💨', effect:{dodge:0.08},   rarity:'epic' },
  { id:'mega',   name:'+50% All Stats',     icon:'🔥', effect:{atkMult:0.50,defMult:0.50,hpMult:0.50}, rarity:'legendary' }
];

const TOWER_REWARDS = {
  perFloor: { coins:10, exp:50 },
  milestone10: { coins:200, gear:'rare' },
  milestone25: { coins:500, shards:300 },
  milestone50: { coins:1500, gems:500, title:'Tower Master' },
  milestone100:{ coins:5000, gems:2000, title:'Tower Legend' }
};

const TOWER_SCALING = floor => {
  const mult = 1 + (floor - 1) * 0.08;
  return {
    hpMult: mult,
    atkMult: mult * 0.9,
    defMult: mult * 0.7
  };
};

const TOWER_SHOP = [
  { id:'revive',   name:'Extra Life',       icon:'❤️', cost:500,  reward:{lives:1} },
  { id:'buff_reroll',name:'Buff Reroll',    icon:'🔄', cost:300,  reward:{reroll:1} },
  { id:'gear_epic',name:'Epic Equipment',   icon:'🛡️', cost:800,  reward:{gear:'epic'} },
  { id:'gear_leg', name:'Legendary Equip',  icon:'⚔️', cost:2000, reward:{gear:'legendary'} },
  { id:'gold_pack',name:'Gold Pack',        icon:'💰', cost:400,  reward:{gold:10000} },
  { id:'gem_pack', name:'Gem Pack',         icon:'💎', cost:1000, reward:{gems:500} }
];