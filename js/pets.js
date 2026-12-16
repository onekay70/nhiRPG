/* ============================================================
   PET SYSTEM
   ============================================================ */

function petTpl(p){
  return PETS.find(x => x.id === p.id);
}

function getPet(uid){
  return game.pets.owned.find(p => p.uid === uid);
}

function getEquippedPet(){
  return game.pets.equipped ? getPet(game.pets.equipped) : null;
}

function petStats(p){
  const t = petTpl(p);
  const out = {
    hp:0, atk:0, def:0,
    hpPct:0, atkPct:0, defPct:0,
    crit:0, lifesteal:0, healBonus:0,
    fireDmg:0, waterDmg:0, windDmg:0, earthDmg:0
  };

  const add = (obj, mult=1) => {
    for(const [k,v] of Object.entries(obj || {})){
      if(out[k] !== undefined) out[k] += v * mult;
    }
  };

  add(t.base, 1);
  add(t.perLevel, p.level - 1);
  return out;
}

/* Dipanggil oleh heroStats() */
function getPetBonuses(){
  const p = getEquippedPet();
  if(!p) return {
    hp:0, atk:0, def:0,
    hpPct:0, atkPct:0, defPct:0,
    crit:0, lifesteal:0, healBonus:0,
    fireDmg:0, waterDmg:0, windDmg:0, earthDmg:0
  };
  return petStats(p);
}

function rollPet(){
  const total = Object.values(PET_RARITY).reduce((a,r)=>a+r.weight,0);
  let roll = Math.random() * total;
  let rarity = 'R';

  for(const [k,v] of Object.entries(PET_RARITY)){
    roll -= v.weight;
    if(roll <= 0){
      rarity = k;
      break;
    }
  }

  return pick(PETS.filter(p => p.rarity === rarity));
}

function adoptPet(){
  const cost = 300;
  if(game.player.gems < cost) return toast('💎 Gems tak cukup');

  game.player.gems -= cost;
  const tpl = rollPet();
  const owned = game.pets.owned.find(p => p.id === tpl.id);

  if(owned){
    const essence = PET_RARITY[tpl.rarity].essence;
    game.pets.essence += essence;
    toast(`Duplicate ${tpl.icon} ${tpl.name} → +${essence} Pet Essence`);
  }else{
    const p = { uid:uid('pet'), id:tpl.id, level:1 };
    game.pets.owned.push(p);
    if(!game.pets.equipped) game.pets.equipped = p.uid;
    toast(`🐾 New Pet: ${tpl.icon} ${tpl.name}`);
  }

  saveGame(true);
  UI.renderAll();
}

function equipPet(uid){
  const p = getPet(uid);
  if(!p) return;
  game.pets.equipped = uid;
  toast(`Equipped ${petTpl(p).icon} ${petTpl(p).name}`);
  saveGame(true);
  UI.renderAll();
}

function unequipPet(){
  game.pets.equipped = null;
  saveGame(true);
  UI.renderAll();
}

function petLevelCost(p){
  const t = petTpl(p);
  return Math.floor(700 * p.level * PET_RARITY[t.rarity].levelMult);
}

function levelUpPet(uid){
  const p = getPet(uid);
  if(!p) return;
  if(p.level >= PET_MAX_LEVEL) return toast('Pet sudah MAX level');

  const cost = petLevelCost(p);
  if(game.player.gold < cost) return toast(`Perlukan ${fmt(cost)} gold`);

  game.player.gold -= cost;
  p.level++;

  toast(`⬆️ ${petTpl(p).name} Lv.${p.level}`);
  saveGame(true);
  UI.renderAll();
}

/* Extend UI object */
Object.assign(UI, {
  renderPets(){
    const box = $('#petBox');
    if(!box) return;

    const equipped = getEquippedPet();
    const bonus = getPetBonuses();

    let html = `
      <div class="pet-header">
        <div>
          <div class="tiny">Pet Essence</div>
          <b style="color:var(--gold)">🧬 ${fmt(game.pets.essence)}</b>
        </div>
        <div>
          <div class="tiny">Equipped</div>
          <b>${equipped ? `${petTpl(equipped).icon} ${petTpl(equipped).name}` : 'None'}</b>
        </div>
      </div>

      <button class="btn purple" onclick="adoptPet()">🐾 ADOPT PET — 💎 300</button>

      <div class="pet-bonus-box mt">
        <div class="tiny">Current Team Bonus</div>
        ${equipped ? `
          <div>ATK +${Math.round((bonus.atkPct||0)*100)}% · HP +${Math.round((bonus.hpPct||0)*100)}% · DEF +${Math.round((bonus.defPct||0)*100)}%</div>
          <div>Crit +${Math.round((bonus.crit||0)*100)}% · Lifesteal +${Math.round((bonus.lifesteal||0)*100)}%</div>
        ` : `<div class="dim">Equip pet untuk aktifkan bonus team.</div>`}
      </div>

      <h3 class="mt">🐾 PET COLLECTION</h3>
      <div class="pet-grid">
    `;

    if(!game.pets.owned.length){
      html += `<p class="hint">Belum ada pet. Tekan Adopt Pet.</p>`;
    }else{
      html += game.pets.owned.map(p=>{
        const t = petTpl(p);
        const active = game.pets.equipped === p.uid;
        const cost = petLevelCost(p);
        return `
          <div class="pet-card r-${t.rarity}${active?' active':''}">
            <div class="pet-icon">${petArt(t)}</div>
            <div class="pet-name">${t.name}</div>
            <div class="tiny">${t.rarity} · Lv.${p.level}/${PET_MAX_LEVEL}</div>
            <div class="tiny">${t.desc}</div>
            <div class="row mt">
              ${active
                ? `<button class="btn small danger" onclick="unequipPet()">Unequip</button>`
                : `<button class="btn small" onclick="equipPet('${p.uid}')">Equip</button>`}
              <button class="btn small gold" onclick="levelUpPet('${p.uid}')" ${p.level>=PET_MAX_LEVEL?'disabled':''}>
                ${p.level>=PET_MAX_LEVEL?'MAX':`Lv+ ${fmt(cost)}💰`}
              </button>
            </div>
          </div>
        `;
      }).join('');
    }

    html += `</div>`;
    box.innerHTML = html;
  }
});

/* Kira base damage pet untuk battle */
function getPetBattleAtk(pet){
  if(!pet) return 0;
  const t = petTpl(pet);
  // Base damage scale dengan level dan rarity
  const baseDmg = 10 + (pet.level * 5);
  const rarityMult = PET_RARITY[t.rarity].levelMult;
  return Math.floor(baseDmg * rarityMult);
}

/* Apply temporary buff ke team (tak stack; refresh tempoh sahaja) */
function applyPetBuff(buffType, mult, duration){
  Battle.team.forEach(h => {
    if(!h.alive) return;
    if(buffType === 'buff_def'){
      if(!(h.buffTurns > 0)){
        h.buffDef = Math.floor(h.def * mult);
        h.def += h.buffDef;
      }
      h.buffTurns = duration;
    }
  });
  UI.updateHud();
}

// Ilustrasi pet (SVG) dengan fallback emoji
function petArt(t){ try{ const a = typeof Art!=='undefined' && Art.pet(t.id); if(a) return `<span class="pet-art">${a}</span>`; }catch(e){} return t.icon; }
