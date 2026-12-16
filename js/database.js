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
  devMode: false           // ← true hanya masa testing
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
// Elemen A kuat terhadap B → damage ×1.25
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

  // ========== PREVIOUS NEW HEROES (13-32) ==========
  {id:13,name:'Neon Striker',  icon:'⚡', rarity:'N',  element:'neutral', role:'Warrior', hp:105, atk:11, def:5,  skill:{name:'Volt Slash',   mult:1.7, cd:3}},
  {id:14,name:'Pixel Archer',  icon:'🎯', rarity:'N',  element:'wind',    role:'Archer',  hp:82,  atk:14, def:3,  skill:{name:'Piercing Arrow',mult:2.0, cd:4}},
  {id:15,name:'Glitch Healer', icon:'💚', rarity:'N',  element:'water',   role:'Support', hp:98,  atk:6,  def:5,  skill:{name:'Restore',      heal:.30, cd:4}},
  {id:16,name:'Cyber Monk',    icon:'🧘', rarity:'N',  element:'earth',   role:'Tank',    hp:145, atk:9,  def:10, skill:{name:'Iron Fist',    mult:1.4, cd:4}},
  {id:17,name:'Spark Mage',    icon:'✨', rarity:'N',  element:'fire',    role:'Mage',    hp:72,  atk:16, def:3,  skill:{name:'Spark Bolt',   mult:1.9, cd:4}},
  {id:18,name:'Wind Runner',   icon:'💨', rarity:'N',  element:'wind',    role:'Assassin',hp:85,  atk:18, def:4,  skill:{name:'Gale Strike',  mult:2.2, cd:5}},
  {id:19,name:'Flame Dancer',  icon:'💃', rarity:'R',  element:'fire',    role:'Warrior', hp:135, atk:20, def:8,  skill:{name:'Inferno Spin', mult:2.3, cd:5}},
  {id:20,name:'Aqua Sentinel', icon:'🌊', rarity:'R',  element:'water',   role:'Tank',    hp:175, atk:13, def:13, skill:{name:'Tidal Shield', mult:1.6, cd:4}},
  {id:21,name:'Storm Caller',  icon:'⛈️', rarity:'R',  element:'wind',    role:'Mage',    hp:85,  atk:24, def:4,  skill:{name:'Thunder Storm',mult:2.5, cd:6}},
  {id:22,name:'Stone Guardian',icon:'🪨', rarity:'R',  element:'earth',   role:'Tank',    hp:190, atk:11, def:15, skill:{name:'Rock Slam',    mult:1.7, cd:5}},
  {id:23,name:'Void Walker',   icon:'🌀', rarity:'R',  element:'neutral', role:'Assassin',hp:92,  atk:26, def:5,  skill:{name:'Void Strike',  mult:2.8, cd:6}},
  {id:24,name:'Life Weaver',   icon:'🌿', rarity:'R',  element:'water',   role:'Support', hp:110, atk:8,  def:6,  skill:{name:'Nature Heal',  heal:.40, cd:5}},
  {id:25,name:'Blaze Commander',icon:'🔥',rarity:'SR', element:'fire',    role:'Warrior', hp:210, atk:28, def:14, skill:{name:'Meteor Strike',mult:2.8, cd:6}},
  {id:26,name:'Frost Warden',  icon:'🧊', rarity:'SR', element:'water',   role:'Tank',    hp:240, atk:16, def:20, skill:{name:'Ice Wall',     mult:1.9, cd:5}},
  {id:27,name:'Tempest Lord',  icon:'🌪️', rarity:'SR', element:'wind',    role:'Mage',    hp:125, atk:36, def:8,  skill:{name:'Cyclone Blast',mult:3.0, cd:7}},
  {id:28,name:'Crystal Sage',  icon:'💎', rarity:'SR', element:'earth',   role:'Mage',    hp:115, atk:32, def:9,  skill:{name:'Crystal Shard',mult:2.9, cd:6}},
  {id:29,name:'Phantom Blade', icon:'👻', rarity:'SR', element:'neutral', role:'Assassin',hp:130, atk:38, def:8,  skill:{name:'Phantom Cut',  mult:3.3, cd:7}},
  {id:30,name:'Inferno King',  icon:'👑', rarity:'SSR',element:'fire',    role:'Warrior', hp:250, atk:48, def:16, skill:{name:'Hellfire Wave',mult:3.8, cd:8}},
  {id:31,name:'Ocean Deity',   icon:'🌊', rarity:'SSR',element:'water',   role:'Support', hp:180, atk:22, def:14, skill:{name:'Tsunami Heal', heal:.55, cd:6}},
  {id:32,name:'Void Emperor',  icon:'🕳️', rarity:'UR', element:'neutral', role:'Mage',    hp:280, atk:60, def:18, skill:{name:'Void Collapse',mult:4.5, cd:10}},

  // ========== NEW BATCH 2 HEROES (33-50) ==========
  
  // --- NORMAL (N) - 6 heroes ---
  {id:33,name:'Ember Knight',   icon:'🔥', rarity:'N',  element:'fire',    role:'Warrior', hp:108, atk:12, def:6,  skill:{name:'Flame Slash',   mult:1.8, cd:3}},
  {id:34,name:'Tidal Archer',   icon:'🏹', rarity:'N',  element:'water',   role:'Archer',  hp:84,  atk:15, def:3,  skill:{name:'Aqua Arrow',    mult:2.1, cd:4}},
  {id:35,name:'Gale Dancer',    icon:'💨', rarity:'N',  element:'wind',    role:'Assassin',hp:86,  atk:19, def:4,  skill:{name:'Wind Blade',    mult:2.3, cd:5}},
  {id:36,name:'Rock Fist',      icon:'👊', rarity:'N',  element:'earth',   role:'Tank',    hp:148, atk:10, def:11, skill:{name:'Stone Punch',   mult:1.5, cd:4}},
  {id:37,name:'Star Healer',    icon:'⭐', rarity:'N',  element:'neutral', role:'Support', hp:100, atk:7,  def:5,  skill:{name:'Starlight',     heal:.32, cd:4}},
  {id:38,name:'Bolt Striker',   icon:'⚡', rarity:'N',  element:'wind',    role:'Warrior', hp:102, atk:13, def:5,  skill:{name:'Lightning Jab', mult:1.9, cd:3}},

  // --- RARE (R) - 6 heroes ---
  {id:39,name:'Pyro Mage',      icon:'🔥', rarity:'R',  element:'fire',    role:'Mage',    hp:78,  atk:25, def:4,  skill:{name:'Inferno Bolt',  mult:2.6, cd:6}},
  {id:40,name:'Coral Guardian', icon:'🐚', rarity:'R',  element:'water',   role:'Tank',    hp:180, atk:14, def:14, skill:{name:'Reef Shield',   mult:1.7, cd:4}},
  {id:41,name:'Zephyr Blade',   icon:'🌪️', rarity:'R',  element:'wind',    role:'Assassin',hp:90,  atk:27, def:5,  skill:{name:'Cyclone Cut',   mult:2.9, cd:6}},
  {id:42,name:'Terra Knight',   icon:'🏔️', rarity:'R',  element:'earth',   role:'Warrior', hp:140, atk:21, def:9,  skill:{name:'Mountain Slam', mult:2.4, cd:5}},
  {id:43,name:'Lunar Priestess',icon:'🌙', rarity:'R',  element:'neutral', role:'Support', hp:115, atk:9,  def:7,  skill:{name:'Moonlight Heal',heal:.42, cd:5}},
  {id:44,name:'Thunder Fist',   icon:'⚡', rarity:'R',  element:'wind',    role:'Warrior', hp:138, atk:22, def:8,  skill:{name:'Thunder Punch', mult:2.5, cd:5}},

  // --- SUPER RARE (SR) - 4 heroes ---
  {id:45,name:'Inferno Archer', icon:'🏹', rarity:'SR', element:'fire',    role:'Archer',  hp:120, atk:35, def:7,  skill:{name:'Flame Arrow',   mult:3.2, cd:7}},
  {id:46,name:'Abyssal Lord',   icon:'🌊', rarity:'SR', element:'water',   role:'Mage',    hp:130, atk:38, def:9,  skill:{name:'Abyss Wave',    mult:3.4, cd:7}},
  {id:47,name:'Storm Emperor',  icon:'⛈️', rarity:'SR', element:'wind',    role:'Mage',    hp:128, atk:40, def:8,  skill:{name:'Thunder Storm', mult:3.5, cd:8}},
  {id:48,name:'Mountain King',  icon:'🏔️', rarity:'SR', element:'earth',   role:'Tank',    hp:260, atk:18, def:22, skill:{name:'Avalanche',     mult:2.1, cd:6}},

  // --- SSR - 2 heroes ---
  {id:49,name:'Solar Deity',    icon:'☀️', rarity:'SSR',element:'fire',    role:'Mage',    hp:160, atk:50, def:12, skill:{name:'Solar Flare',   mult:4.0, cd:9}},
  {id:50,name:'Cosmic Guardian',icon:'🌌', rarity:'SSR',element:'neutral', role:'Tank',    hp:290, atk:24, def:28, skill:{name:'Cosmic Shield', mult:2.4, cd:7}}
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
  {id:'a12',icon:'👑', name:'Legend',          desc:'Hero 6 bintang',         metric:'maxStars',   target:6,   reward:{gems:1000}},
  {id:'a13',icon:'🌍', name:'Boss Raider',     desc:'Lawan World Boss 3 kali',  metric:'wbRuns',    target:3,   reward:{gems:150}},
  {id:'a14',icon:'💥', name:'Raid Veteran',    desc:'Lawan World Boss 20 kali', metric:'wbRuns',    target:20,  reward:{gems:500}},
  {id:'a15',icon:'🔨', name:'Forgemaster',     desc:'Tempa 5 equipment',        metric:'forged',    target:5,   reward:{gold:4000}},
  {id:'a16',icon:'⚒️', name:'Master Smith',    desc:'Tempa 25 equipment',       metric:'forged',    target:25,  reward:{gems:400}},
  {id:'a17',icon:'🗼', name:'Tower Climber',   desc:'Capai Tower floor 10',     metric:'towerBest', target:10,  reward:{gems:300}}
];

/* ---------- FORMULA ---------- */
const STAR_COST = [0, 120, 300, 800, 2000, 5000];   // index = stars sekarang
const expNeed   = h => h.level * 100;
const starCost  = h => STAR_COST[h.stars] ?? null;
const enhanceCost = it => Math.floor((it.enhance + 1) * 250 * GEAR_RARITY[gearTpl(it).rarity].mult);
const enhanceRate = it => Math.max(35, 100 - it.enhance * 6);
const sellValue   = it => Math.floor(GEAR_RARITY[gearTpl(it).rarity].value * (1 + it.enhance * .5));

const CAMPAIGN_MAX = 100;

const CHAPTERS = [
  {
    id: 1,
    name: 'Neon Outskirts',
    icon: '🌃',
    from: 1,
    to: 20,
    theme: 'neon',
    enemies: ['👾','🦇','🐺','🤖'],
    bosses: ['👹','👑'],
    hpMult: 1.00,
    atkMult: 1.00,
    rewardMult: 1.00
  },
  {
    id: 2,
    name: 'Cyber Jungle',
    icon: '🌴',
    from: 21,
    to: 40,
    theme: 'jungle',
    enemies: ['🐍','🕷️','🦂','🐗'],
    bosses: ['🐉','🦖'],
    hpMult: 1.25,
    atkMult: 1.18,
    rewardMult: 1.25
  },
  {
    id: 3,
    name: 'Frozen Datacore',
    icon: '❄️',
    from: 41,
    to: 60,
    theme: 'ice',
    enemies: ['🧊','🐧','🦉','👻'],
    bosses: ['❄️','🧙'],
    hpMult: 1.55,
    atkMult: 1.35,
    rewardMult: 1.55
  },
  {
    id: 4,
    name: 'Inferno Reactor',
    icon: '🔥',
    from: 61,
    to: 80,
    theme: 'fire',
    enemies: ['🔥','😈','🦎','💀'],
    bosses: ['👑','🐉'],
    hpMult: 1.95,
    atkMult: 1.55,
    rewardMult: 1.90
  },
  {
    id: 5,
    name: 'Void Citadel',
    icon: '🌌',
    from: 81,
    to: 100,
    theme: 'void',
    enemies: ['🕳️','👁️','👻','💀'],
    bosses: ['🌌','👁️','🕳️'],
    hpMult: 2.45,
    atkMult: 1.80,
    rewardMult: 2.40
  }
];

function getChapter(stage){
  return CHAPTERS.find(c => stage >= c.from && stage <= c.to) || CHAPTERS[CHAPTERS.length-1];
}

/* Replace getStage lama dengan ni */
function getStage(n){
  n = Math.max(1, Math.floor(n));
  const c = getChapter(n);
  const local = n - c.from + 1;
  const boss = n % 5 === 0 || n === c.to;

  const baseHp = 50 + n*28 + Math.pow(n,1.58)*5;
  const baseAtk = 7 + n*2.8 + Math.pow(n,1.18)*0.8;
  const baseDef = Math.floor(n*1.25);

  return {
    stage: n,
    chapter: c.id,
    chapterName: c.name,
    chapterIcon: c.icon,
    theme: c.theme,
    isBoss: boss,
    level: n*2,
    icon: boss ? pick(c.bosses) : pick(c.enemies),
    hp: Math.floor(baseHp * c.hpMult * (boss ? 2.25 : 1)),
    atk: Math.floor(baseAtk * c.atkMult * (boss ? 1.35 : 1)),
    def: Math.floor(baseDef * c.hpMult),
    gold: Math.floor((45 + n*24) * c.rewardMult * (boss ? 3 : 1)),
    exp: Math.floor((35 + n*18) * c.rewardMult * (boss ? 2.5 : 1))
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
  },
  // NEW: Feature new heroes
  {
    id: 'solar_deity',
    name: '☀️ SOLAR DEITY RISE',
    heroId: 49,
    rateUp: 0.025,
    startDate: '2027-02-01',
    endDate: '2027-02-15',
    color: '#ffaa00',
    description: 'Solar Deity — SSR Mage dengan Solar Flare (4.0× damage!)'
  },
  {
    id: 'cosmic_guardian',
    name: '🌌 COSMIC GUARDIAN RISE',
    heroId: 50,
    rateUp: 0.03,
    startDate: '2027-02-16',
    endDate: '2027-03-01',
    color: '#9370db',
    description: 'Cosmic Guardian — SSR Tank dengan Cosmic Shield (2.4× damage + tanky!)'
  }  
];

/* Auto-pick banner yang aktif sekarang.
   Kalau tarikh dah lepas senarai terakhir, banner berputar semula setiap 14 hari. */
function getActiveBanner(){
  const now = new Date();
  const hit = FEATURED_BANNERS.find(b => {
    const s = new Date(b.startDate + 'T00:00:00');
    const e = new Date(b.endDate   + 'T23:59:59');
    return now >= s && now <= e;
  });
  if(hit) return hit;

  const last = FEATURED_BANNERS[FEATURED_BANNERS.length-1];
  if(!last) return null;
  const lastEnd = new Date(last.endDate + 'T23:59:59');
  if(now <= lastEnd) return null;                       // jurang antara banner
  const cycle = 14*24*3600e3;
  const n = Math.floor((now - lastEnd) / cycle);
  const tpl = FEATURED_BANNERS[n % FEATURED_BANNERS.length];
  const start = new Date(lastEnd.getTime() + n*cycle + 1000);
  const end   = new Date(start.getTime() + cycle - 2000);
  const ymd = d => d.toLocaleDateString('en-CA');
  return { ...tpl, id: tpl.id+'_r'+n, startDate: ymd(start), endDate: ymd(end) };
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
  { id:'heal',   name:'Regen 6% HP/turn',   icon:'💖', effect:{regen:0.06},   rarity:'rare' },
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
  { id:'revive',   name:'Extra Attempt',    icon:'🎫', cost:500,  reward:{lives:1} },
  { id:'buff_reroll',name:'Buff Reroll',    icon:'🔄', cost:300,  reward:{reroll:1} },
  { id:'gear_epic',name:'Epic Equipment',   icon:'🛡️', cost:800,  reward:{gear:'epic'} },
  { id:'gear_leg', name:'Legendary Equip',  icon:'⚔️', cost:2000, reward:{gear:'legendary'} },
  { id:'gold_pack',name:'Gold Pack',        icon:'💰', cost:400,  reward:{gold:10000} },
  { id:'gem_pack', name:'Gem Pack',         icon:'💎', cost:1000, reward:{gems:500} }
];

/* ============================================================
   EQUIPMENT SET BONUSES
   ============================================================ */
const EQUIPMENT_SETS = {
  fire_set: {
    name: 'Inferno Set',
    icon: '🔥',
    pieces: [7, 11, 15],  // Equipment IDs
    bonuses: {
      2: { atk: 15, desc: '+15 ATK' },
      4: { atk: 40, fireDmg: 0.3, desc: '+40 ATK, +30% Fire Damage' }
    }
  },
  ice_set: {
    name: 'Frost Set',
    icon: '❄️',
    pieces: [8, 12, 16],
    bonuses: {
      2: { hp: 50, desc: '+50 HP' },
      4: { hp: 150, waterDmg: 0.3, desc: '+150 HP, +30% Water Damage' }
    }
  },
  storm_set: {
    name: 'Tempest Set',
    icon: '⚡',
    pieces: [9, 13, 17],
    bonuses: {
      2: { def: 10, desc: '+10 DEF' },
      4: { def: 30, windDmg: 0.3, desc: '+30 DEF, +30% Wind Damage' }
    }
  },
  earth_set: {
    name: 'Guardian Set',
    icon: '🌍',
    pieces: [10, 14, 18],
    bonuses: {
      2: { hp: 80, def: 5, desc: '+80 HP, +5 DEF' },
      4: { hp: 200, def: 20, earthDmg: 0.3, desc: '+200 HP, +20 DEF, +30% Earth Damage' }
    }
  },
  shadow_set: {
    name: 'Shadow Set',
    icon: '🌑',
    pieces: [15, 16, 17, 18],
    bonuses: {
      2: { crit: 0.1, desc: '+10% Crit Rate' },
      4: { crit: 0.25, lifesteal: 0.15, desc: '+25% Crit Rate, +15% Lifesteal' }
    }
  }
};

// Helper function untuk get set bonuses
function getSetBonuses(hero){
  const equipped = Object.values(hero.slots).filter(Boolean).map(uid => getItem(uid));
  const setCounts = {};
  
  equipped.forEach(item => {
    for(const [setId, setData] of Object.entries(EQUIPMENT_SETS)){
      if(setData.pieces.includes(item.id)){
        setCounts[setId] = (setCounts[setId] || 0) + 1;
      }
    }
  });
  
  const bonuses = { hp:0, atk:0, def:0, crit:0, lifesteal:0, fireDmg:0, waterDmg:0, windDmg:0, earthDmg:0 };
  const activeSets = [];
  
  for(const [setId, count] of Object.entries(setCounts)){
    const setData = EQUIPMENT_SETS[setId];
    
    // Check 2-piece bonus
    if(count >= 2 && setData.bonuses[2]){
      const bonus = setData.bonuses[2];
      for(const [stat, value] of Object.entries(bonus)){
        if(stat !== 'desc' && bonuses[stat] !== undefined){
          bonuses[stat] += value;
        }
      }
      activeSets.push({ name: setData.name, icon: setData.icon, pieces: 2 });
    }
    
    // Check 4-piece bonus
    if(count >= 4 && setData.bonuses[4]){
      const bonus = setData.bonuses[4];
      for(const [stat, value] of Object.entries(bonus)){
        if(stat !== 'desc' && bonuses[stat] !== undefined){
          bonuses[stat] += value;
        }
      }
      activeSets.push({ name: setData.name, icon: setData.icon, pieces: 4 });
    }
  }
  
  return { bonuses, activeSets };
}

const PET_MAX_LEVEL = 20;

const PETS = [
  {
    id:'neon_fox',
    name:'Neon Fox',
    icon:'🦊',
    rarity:'R',
    element:'wind',
    desc:'Crit damage ringan dan ATK team.',
    base:{ atkPct:.04, crit:.02 },
    perLevel:{ atkPct:.006, crit:.001 },
    // NEW: Active Skill
    actionType: 'attack', 
    actionMult: 1.8, // 1.8x Pet ATK damage
    actionCd: 3      // Cooldown 3 turns
  },
  {
    id:'aqua_slime',
    name:'Aqua Slime',
    icon:'💧',
    rarity:'R',
    element:'water',
    desc:'HP dan DEF untuk survive lama.',
    base:{ hpPct:.06, defPct:.03 },
    perLevel:{ hpPct:.008, defPct:.003 },
    // NEW: Active Skill (Heal)
    actionType: 'heal',
    actionMult: 0.25, // Heal 25% Max HP
    actionThreshold: 0.4, // Hanya heal jika hero < 40% HP
    actionCd: 4
  },
  {
    id:'ember_drake',
    name:'Ember Drake',
    icon:'🐲',
    rarity:'SR',
    element:'fire',
    desc:'Pet api agresif untuk burst damage.',
    base:{ atkPct:.08, fireDmg:.08 },
    perLevel:{ atkPct:.01, fireDmg:.006 },
    // NEW: Active Skill (Strong Attack)
    actionType: 'attack',
    actionMult: 2.5,
    actionCd: 4
  },
  {
    id:'stone_turtle',
    name:'Stone Turtle',
    icon:'🐢',
    rarity:'SR',
    element:'earth',
    desc:'Tank pet. Team jadi keras.',
    base:{ hpPct:.10, defPct:.08 },
    perLevel:{ hpPct:.012, defPct:.008 },
    // NEW: Active Skill (Buff DEF)
    actionType: 'buff_def',
    actionMult: 0.3, // +30% DEF for 3 turns
    actionCd: 5
  },
  {
    id:'star_fairy',
    name:'Star Fairy',
    icon:'🧚',
    rarity:'SSR',
    element:'neutral',
    desc:'Support pet dengan heal bonus dan HP.',
    base:{ hpPct:.08, healBonus:.08 },
    perLevel:{ hpPct:.01, healBonus:.006 },
    // NEW: Active Skill (Heal)
    actionType: 'heal',
    actionMult: 0.35,
    actionThreshold: 0.5, // Heal jika hero < 50% HP
    actionCd: 3
  },
  {
    id:'void_cat',
    name:'Void Cat',
    icon:'🐈‍⬛',
    rarity:'SSR',
    element:'neutral',
    desc:'Rare pet. ATK, crit dan lifesteal.',
    base:{ atkPct:.10, crit:.05, lifesteal:.03 },
    perLevel:{ atkPct:.012, crit:.002, lifesteal:.002 },
    // NEW: Active Skill (Burst Attack)
    actionType: 'attack',
    actionMult: 3.0,
    actionCd: 5
  }
];

const PET_RARITY = {
  R:   { weight:55, essence:40,  color:'#22c55e', levelMult:1.0 },
  SR:  { weight:32, essence:120, color:'#3b82f6', levelMult:1.5 },
  SSR: { weight:13, essence:400, color:'#a855f7', levelMult:2.2 }
};