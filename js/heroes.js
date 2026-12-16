const heroTpl = h => HEROES.find(t=>t.id===h.id);
const gearTpl = it => GEAR.find(t=>t.id===it.id);
const getHero = u => game.heroes.find(h=>h.uid===u);
const getItem = u => game.inventory.find(i=>i.uid===u);

function itemStats(it){
  const t = gearTpl(it), m = 1 + it.enhance*0.12;
  return { atk:Math.floor((t.atk||0)*m), hp:Math.floor((t.hp||0)*m), def:Math.floor((t.def||0)*m) };
}

function heroStats(h){
  const t = heroTpl(h);
  const star = 1 + (h.stars - 1) * 0.22;

  let hp  = (t.hp  + (h.level-1)*11) * star;
  let atk = (t.atk + (h.level-1)*2.4) * star;
  let def = (t.def + (h.level-1)*1.1) * star;

  let crit = 0.15;
  let lifesteal = 0;
  let healBonus = 0;
  let fireDmg = 0, waterDmg = 0, windDmg = 0, earthDmg = 0;
  let activeSets = [];

  // Equipment stats
  for(const s of SLOTS){
    const it = h.slots[s] && getItem(h.slots[s]);
    if(!it) continue;
    const b = itemStats(it);
    hp += b.hp;
    atk += b.atk;
    def += b.def;
  }

  // Set bonuses
  if(typeof getSetBonuses === 'function'){
    const set = getSetBonuses(h);
    const b = set.bonuses || {};
    hp += b.hp || 0;
    atk += b.atk || 0;
    def += b.def || 0;
    crit += b.crit || 0;
    lifesteal += b.lifesteal || 0;
    fireDmg += b.fireDmg || 0;
    waterDmg += b.waterDmg || 0;
    windDmg += b.windDmg || 0;
    earthDmg += b.earthDmg || 0;
    activeSets = set.activeSets || [];
  }

  // Pet bonuses
  const pet = (typeof getPetBonuses === 'function')
    ? getPetBonuses()
    : {};

  hp  = (hp  + (pet.hp  || 0)) * (1 + (pet.hpPct  || 0));
  atk = (atk + (pet.atk || 0)) * (1 + (pet.atkPct || 0));
  def = (def + (pet.def || 0)) * (1 + (pet.defPct || 0));

  crit += pet.crit || 0;
  lifesteal += pet.lifesteal || 0;
  healBonus += pet.healBonus || 0;
  fireDmg += pet.fireDmg || 0;
  waterDmg += pet.waterDmg || 0;
  windDmg += pet.windDmg || 0;
  earthDmg += pet.earthDmg || 0;

  return {
    hp: Math.floor(hp),
    atk: Math.floor(atk),
    def: Math.floor(def),
    crit,
    lifesteal,
    healBonus,
    fireDmg,
    waterDmg,
    windDmg,
    earthDmg,
    activeSets
  };
}
const heroPower = h => { const s=heroStats(h); return Math.floor(s.atk*4 + s.hp*0.6 + s.def*3); };
const teamPower = () => {
  const f = (typeof Synergy !== 'undefined') ? Synergy.mult(game.team) : {hp:0,atk:0,def:0};
  return game.team.filter(Boolean).reduce((a,u)=>{
    const h = getHero(u); if(!h) return a;
    const s = heroStats(h);
    return a + Math.floor(s.atk*(1+f.atk)*4 + s.hp*(1+f.hp)*0.6 + s.def*(1+f.def)*3);
  },0);
};

function addExp(h, n){
  h.exp += n; let ups = 0;
  while(h.exp >= expNeed(h)){ h.exp -= expNeed(h); h.level++; ups++; }
  return ups;
}

function starUp(u){
  const h = getHero(u), cost = starCost(h);
  if(cost == null) return toast('Sudah MAX stars');
  if(game.player.shards < cost) return toast('Shards tak cukup');
  game.player.shards -= cost; h.stars++;
  updateQuestProgress('star');
  toast(`⭐ ${heroTpl(h).name} → ${h.stars}★`);
  saveGame(true); UI.renderAll(); UI.heroDetail(u);
}

function equipItem(heroUid, itemUid){
  const h = getHero(heroUid), it = getItem(itemUid);
  if(!h || !it) return;
  const slot = gearTpl(it).slot;
  if(it.equippedBy && it.equippedBy !== heroUid){       // hero lain pakai → cabut dulu
    const other = getHero(it.equippedBy);
    if(other) other.slots[slot] = null;
  }
  h.slots[slot] = it.uid; it.equippedBy = heroUid;      // item KEKAL dalam inventory
  saveGame(true); UI.renderAll(); UI.heroDetail(heroUid);
}

function unequipItem(heroUid, slot){
  const h = getHero(heroUid), it = h.slots[slot] && getItem(h.slots[slot]);
  if(it) it.equippedBy = null;
  h.slots[slot] = null;
  saveGame(true); UI.renderAll(); UI.heroDetail(heroUid);
}

function enhanceItem(itemUid, heroUid){
  const it = getItem(itemUid);
  if(!it) return;
  if(it.enhance >= CONFIG.maxEnhance) return toast('Sudah +15 (MAX)');
  const cost = enhanceCost(it);
  if(game.player.gold < cost) return toast(`Perlukan ${fmt(cost)} gold`);
  game.player.gold -= cost;
  const ok = chance(enhanceRate(it)/100);
  if(ok){ 
    it.enhance++; 
    updateQuestProgress('enhance');
    toast(`✅ ${gearTpl(it).name} +${it.enhance}`); 
  } else {
    toast('❌ Enhance gagal (item selamat)');
  }
  saveGame(true); UI.renderAll();
  if(heroUid) UI.itemMenu(heroUid, it.uid);
}

function sellItem(itemUid, confirmed){
  const it = getItem(itemUid); if(!it) return;
  if(!confirmed && (it.equippedBy || it.enhance>0 || ['epic','legendary'].includes(gearTpl(it).rarity))){
    return openModal(`<h2>⚠️ Jual item ini?</h2><p>${gearTpl(it).icon} <b>${gearTpl(it).name} +${it.enhance}</b>${it.equippedBy?' sedang dipakai hero':''}. Jual untuk ${fmt(sellValue(it))} 💰?</p>
      <div class="row mt"><button class="btn danger" onclick="sellItem('${itemUid}',true)">Jual</button><button class="btn" onclick="closeModal()">Batal</button></div>`);
  }
  if(it.equippedBy){ const h=getHero(it.equippedBy); if(h) h.slots[gearTpl(it).slot]=null; }
  const gold = sellValue(it);
  game.inventory = game.inventory.filter(i=>i.uid!==itemUid);
  addGold(gold); toast(`💰 Dijual +${fmt(gold)}`);
  saveGame(true); UI.renderAll(); closeModal();
}

/* Roll equipment ikut stage; boss/lucky naikkan rarity */
function rollEquip(stage, lucky){
  const boost = 1 + stage*0.03 + (lucky?1.2:0);
  const entries = Object.entries(GEAR_RARITY).map(([k,v])=>[k, v.w * (k==='common'?1:boost)]);
  const total = entries.reduce((a,[,w])=>a+w,0);
  let r = Math.random()*total, rarity = 'common';
  for(const [k,w] of entries){ r -= w; if(r<=0){ rarity=k; break; } }
  let pool = GEAR.filter(g=>g.rarity===rarity);
  if(!pool.length) pool = GEAR;
  updateQuestProgress('collect');
  return addItem(pick(pool).id, 0);
}

/* ============================================================
   AUTO EQUIP SYSTEM
   ============================================================ */

function autoEquipHero(heroUid){
  const h = getHero(heroUid);
  if(!h) return;
  
  let equipped = 0;
  
  // For each slot, find best available item
  for(const slot of SLOTS){
    const currentItem = h.slots[slot] && getItem(h.slots[slot]);
    
    // Get all available items for this slot (not equipped by others)
    const available = game.inventory.filter(item => {
      const tpl = gearTpl(item);
      if(tpl.slot !== slot) return false;
      if(item.equippedBy && item.equippedBy !== heroUid) return false;
      return true;
    });
    
    if(available.length === 0) continue;
    
    // Score each item
    const scored = available.map(item => {
      const stats = itemStats(item);
      const score = (stats.atk || 0) * 2 + (stats.hp || 0) * 0.5 + (stats.def || 0) * 1.5;
      return { item, score };
    });
    
    // Sort by score descending
    scored.sort((a, b) => b.score - a.score);
    const best = scored[0];
    
    // Check if better than current
    if(!currentItem || best.score > scoreItem(currentItem)){
      // Unequip current if exists
      if(currentItem){
        currentItem.equippedBy = null;
      }
      
      // Equip best
      if(best.item.equippedBy && best.item.equippedBy !== heroUid){
        const other = getHero(best.item.equippedBy);
        if(other) other.slots[slot] = null;
      }
      
      h.slots[slot] = best.item.uid;
      best.item.equippedBy = heroUid;
      equipped++;
    }
  }
  
  if(equipped > 0){
    toast(`✅ Auto-equipped ${equipped} items for ${heroTpl(h).name}`);
    saveGame(true);
    UI.renderAll();
  } else {
    toast('ℹ️ No better equipment available');
  }
}

function scoreItem(item){
  const stats = itemStats(item);
  return (stats.atk || 0) * 2 + (stats.hp || 0) * 0.5 + (stats.def || 0) * 1.5;
}

function autoEquipAll(){
  let totalEquipped = 0;
  
  game.heroes.forEach(h => {
    const before = Object.values(h.slots).filter(Boolean).length;
    autoEquipHero(h.uid);
    const after = Object.values(h.slots).filter(Boolean).length;
    totalEquipped += (after - before);
  });
  
  if(totalEquipped > 0){
    toast(`✅ Auto-equipped all heroes!`);
  } else {
    toast('ℹ️ No better equipment available');
  }
}
/* ============================================================
   FORGE - tempa 3 equipment (rarity sama, tak dipakai, tanpa enhance)
   jadi 1 equipment rarity seterusnya. Kos gold; 8% peluang naik 1 tier lagi.
   ============================================================ */
const FORGE_TIERS = ['common','uncommon','rare','epic','legendary'];
const FORGE_NEED = 3, FORGE_BONUS = 0.08;
function forgeCandidates(rarity){
  return game.inventory.filter(i => !i.equippedBy && !(i.enhance>0) && gearTpl(i).rarity === rarity);
}
function forgeCost(rarity){ const n = FORGE_TIERS[FORGE_TIERS.indexOf(rarity)+1]; return n ? GEAR_RARITY[n].value : 0; }
function forgeItems(rarity){
  const idx = FORGE_TIERS.indexOf(rarity);
  if(idx < 0 || idx >= FORGE_TIERS.length-1) return;
  const cands = forgeCandidates(rarity), cost = forgeCost(rarity);
  if(cands.length < FORGE_NEED) return toast(`Perlukan ${FORGE_NEED} item ${rarity}`);
  if(game.player.gold < cost) return toast('Gold tak cukup!');
  const used = new Set(cands.slice(0, FORGE_NEED).map(i=>i.uid));
  game.inventory = game.inventory.filter(i=>!used.has(i.uid));
  game.player.gold -= cost;
  let tier = idx + 1, bonus = false;
  if(tier < FORGE_TIERS.length-1 && Math.random() < FORGE_BONUS){ tier++; bonus = true; }
  let pool = GEAR.filter(g => g.rarity === FORGE_TIERS[tier]); if(!pool.length) pool = GEAR;
  const it = addItem(pick(pool).id, 0);
  game.stats.forged = (game.stats.forged||0) + 1;
  updateQuestProgress('collect');
  Audio.play(tier >= 3 ? 'rare' : 'ok'); saveGame(true);
  const g = gearTpl(it), st = itemStats(it);
  const stat = [st.atk?`A+${st.atk}`:'', st.hp?`H+${st.hp}`:'', st.def?`D+${st.def}`:''].filter(Boolean).join(' ');
  UI.renderAll();
  openModal(`<h2>🔨 Tempaan Berjaya!</h2>
    <div class="inv r-${g.rarity}" style="justify-content:center;text-align:center;margin:10px 0">
      <span style="font-size:34px">${g.icon}</span></div>
    <p style="text-align:center"><b style="color:${GEAR_RARITY[g.rarity].color}">${g.name}</b> <small class="dim">(${g.rarity})</small><br><small class="dim">${stat}</small>
    ${bonus?'<br>✨ <b>BONUS!</b> Naik 1 tier lagi!':''}</p>
    <div class="row mt"><button class="btn primary" onclick="UI.forgeMenu()">Tempa Lagi</button><button class="btn" onclick="closeModal()">Tutup</button></div>`);
}
