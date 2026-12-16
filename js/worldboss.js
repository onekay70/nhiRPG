/* ============================================================
   WORLD BOSS - boss mingguan
   - Boss bertukar setiap minggu (Isnin). 3 percubaan sehari.
   - Setiap percubaan: maksimum ROUNDS pusingan (atau sampai team tumbang).
   - Damage terkumpul sepanjang minggu -> buka milestone ganjaran.
   ============================================================ */
const WorldBoss = {
  ROUNDS: 12,
  DAILY_ATTEMPTS: 3,
  BOSSES: [
    { id:'wyrm',   name:'Inferno Wyrm',   icon:'🐉', element:'fire'  },
    { id:'tyrant', name:'Void Tyrant',    icon:'👹', element:'earth' },
    { id:'lich',   name:'Frost Lich King',icon:'👑', element:'water' },
    { id:'abyss',  name:'Abyss Devourer', icon:'😈', element:'wind'  }
  ],
  // milestone = kali ganda HP stage rujukan (diukur ikut progress pemain)
  MILESTONES: [
    { id:'m1', at:15,  gems:30,  goldX:6 },
    { id:'m2', at:40,  shards:80, goldX:10 },
    { id:'m3', at:80,  gear:2,    gems:40 },
    { id:'m4', at:130, gems:100,  shards:150 },
    { id:'m5', at:200, gems:200,  shards:300, gear:3 }
  ],

  boss(){
    const wk = game.worldboss.week || getWeekKey();
    let h = 0; for(const c of String(wk)) h = (h*31 + c.charCodeAt(0)) >>> 0;
    return this.BOSSES[h % this.BOSSES.length];
  },
  refStage(){ return Math.max(1, game.campaign.stage); },

  /* reset mingguan / harian */
  check(){
    const w = game.worldboss, wk = getWeekKey(), today = todayKey();
    if(w.week !== wk){
      w.week = wk; w.damage = 0; w.best = 0; w.claimed = []; w.ref = this.refStage(); w.attempts = this.DAILY_ATTEMPTS; w.day = today;
    }
    if(w.day !== today){ w.day = today; w.attempts = this.DAILY_ATTEMPTS; }
    if(!w.ref) w.ref = this.refStage();
  },
  unit(){ return getStage(game.worldboss.ref).hp; },
  target(m){ return Math.floor(this.unit() * m.at); },

  makeEnemy(){
    this.check();
    const b = this.boss(), s = getStage(this.refStage());
    return { stage: this.refStage(), isBoss:true, element:b.element, name:b.name, icon:b.icon,
      hp:1e9, maxHp:1e9, atk:Math.floor(s.atk*1.3), def:Math.floor(s.def*1.0) };
  },

  fight(){
    this.check();
    if(game.worldboss.attempts <= 0) return toast('Percubaan hari ini habis. Datang esok!');
    if(!game.team.filter(Boolean).length) return alertModal('👥 Team Kosong','Pilih hero dulu di tab Team.');
    Battle.start('worldboss');
  },

  /* dipanggil bila had pusingan tercapai / team tumbang / (mustahil) boss mati */
  finish(){
    if(Battle.mode !== 'worldboss' || !Battle.enemy) return;
    const e = Battle.enemy, dmg = Math.max(0, Math.floor(e.maxHp - e.hp));
    Battle.active = false; Battle.clearTimers(); Battle.stopAuto(false);
    const w = game.worldboss, prevBest = w.best;
    w.attempts = Math.max(0, w.attempts - 1);
    w.damage += dmg; w.best = Math.max(w.best, dmg);
    const gold = Math.floor(dmg * 0.05);
    if(gold) addGold(gold);
    game.stats.worldBossRuns = (game.stats.worldBossRuns || 0) + 1;
    Audio.play(dmg >= prevBest && dmg > 0 ? 'victory' : 'ok'); Music.set('menu');
    saveGame(true);
    UI.showResult(true, { mode:'worldboss', stage:e.stage, damage:dmg, gold, weekly:w.damage, record: dmg > prevBest && dmg > 0, rounds:Math.min(Battle.turn, this.ROUNDS), drops:[] });
  },

  claim(id){
    this.check();
    const w = game.worldboss, m = this.MILESTONES.find(x=>x.id===id);
    if(!m || w.claimed.includes(id) || w.damage < this.target(m)) return;
    const s = getStage(w.ref), parts = [];
    if(m.gems){ game.player.gems += m.gems; parts.push(`${m.gems}💎`); }
    if(m.shards){ game.player.shards += m.shards; parts.push(`${m.shards}✨`); }
    if(m.goldX){ const g = s.gold * m.goldX; addGold(g); parts.push(`${fmt(g)}💰`); }
    if(m.gear){ for(let i=0;i<m.gear;i++) rollEquip(w.ref, true); parts.push(`${m.gear}× gear`); }
    w.claimed.push(id); Audio.play('coin'); toast('🎁 World Boss: ' + parts.join(' '));
    saveGame(true); UI.renderAll();
  },

  claimable(){
    this.check(); const w = game.worldboss;
    return this.MILESTONES.some(m => !w.claimed.includes(m.id) && w.damage >= this.target(m));
  },

  render(){
    const box = $('#wbBox'); if(!box) return;
    this.check();
    const w = game.worldboss, b = this.boss(), E = ELEMENTS[b.element];
    const last = this.MILESTONES[this.MILESTONES.length-1], maxT = this.target(last);
    const art = (typeof Art !== 'undefined' && Art.enemy(b.icon, b.element, true)) || b.icon;
    const rw = m => [m.gems?`${m.gems}💎`:'', m.shards?`${m.shards}✨`:'', m.goldX?'💰':'', m.gear?`${m.gear}🛡️`:''].filter(Boolean).join(' ');
    box.innerHTML = `
      <div class="wb">
        <div class="wb-head">
          <div class="wb-art"><div class="char-sprite char-${b.element} char-N char-huge"><div class="char-body"></div><div class="char-face art">${art}</div></div></div>
          <div class="wb-info">
            <div class="wb-title">🌍 WORLD BOSS</div>
            <b>${b.name}</b> <span class="tiny">${E.icon} ${b.element}</span>
            <div class="tiny">Maks ${this.ROUNDS} pusingan / percubaan. Damage terkumpul sepanjang minggu.</div>
            <div class="tiny">Terbaik: <b>${fmt(w.best)}</b> · Minggu ini: <b>${fmt(w.damage)}</b></div>
          </div>
        </div>
        <div class="wb-track"><div class="wb-fill" style="width:${Math.min(100, w.damage/maxT*100)}%"></div>
          ${this.MILESTONES.map(m=>`<i style="left:${Math.min(100,this.target(m)/maxT*100)}%" class="${w.damage>=this.target(m)?'hit':''}"></i>`).join('')}</div>
        <div class="wb-ms">
          ${this.MILESTONES.map(m=>{
            const ok = w.damage >= this.target(m), got = w.claimed.includes(m.id);
            return `<div class="wb-m${got?' got':''}${ok&&!got?' ready':''}">
              <span>${fmt(this.target(m))} DMG</span><small>${rw(m)}</small>
              <button class="btn small" ${ok&&!got?'':'disabled'} onclick="WorldBoss.claim('${m.id}')">${got?'✔':ok?'Tuntut':'🔒'}</button></div>`;
          }).join('')}
        </div>
        <button class="btn primary" ${w.attempts>0?'':'disabled'} onclick="WorldBoss.fight()">⚔️ LAWAN BOSS (${w.attempts}/${this.DAILY_ATTEMPTS})</button>
        <p class="hint">Boss bertukar setiap Isnin. Percubaan reset setiap hari.</p>
      </div>`;
  }
};
