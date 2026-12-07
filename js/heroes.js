const heroTpl = h => HEROES.find(t=>t.id===h.id);
const gearTpl = it => GEAR.find(t=>t.id===it.id);
const getHero = u => game.heroes.find(h=>h.uid===u);
const getItem = u => game.inventory.find(i=>i.uid===u);

function itemStats(it){
  const t = gearTpl(it), m = 1 + it.enhance*0.12;
  return { atk:Math.floor((t.atk||0)*m), hp:Math.floor((t.hp||0)*m), def:Math.floor((t.def||0)*m) };
}

function heroStats(h){
  const t = heroTpl(h), star = 1 + (h.stars-1)*0.22;
  let hp  = (t.hp  + (h.level-1)*11) * star;
  let atk = (t.atk + (h.level-1)*2.4) * star;
  let def = (t.def + (h.level-1)*1.1) * star;
  for(const s of SLOTS){
    const it = h.slots[s] && getItem(h.slots[s]);
    if(!it) continue;
    const b = itemStats(it); hp += b.hp; atk += b.atk; def += b.def;
  }
  return { hp:Math.floor(hp), atk:Math.floor(atk), def:Math.floor(def) };
}
const heroPower = h => { const s=heroStats(h); return Math.floor(s.atk*4 + s.hp*0.6 + s.def*3); };
const teamPower = () => game.team.filter(Boolean).reduce((a,u)=>{const h=getHero(u);return a+(h?heroPower(h):0);},0);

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
  }
  if(ok){ it.enhance++; toast(`✅ ${gearTpl(it).name} +${it.enhance}`); }
  else  { toast('❌ Enhance gagal (item selamat)'); }
  saveGame(true); UI.renderAll();
  if(heroUid) UI.itemMenu(heroUid, it.uid);
}

function sellItem(itemUid){
  const it = getItem(itemUid); if(!it) return;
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