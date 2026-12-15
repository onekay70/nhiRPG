const Gacha = {
  cost(n){ return n===10 ? 900 : 100; },

  rollRarity(){
    let r = Math.random(), acc = 0;
    for(const [k,v] of Object.entries(HERO_RARITY)){ acc += v.rate; if(r<=acc) return k; }
    return 'N';
  },

  checkFeatured(){
    const banner = getActiveBanner();
    if(!banner) return null;
    if(Math.random() < banner.rateUp){
      return HEROES.find(h => h.id === banner.heroId);
    }
    return null;
  },

  summon(n){
    const cost = this.cost(n);
    if(game.player.gems < cost) return alertModal('💎 Tak Cukup', `Perlukan ${cost} gems. Claim AFK / achievement dulu!`);
    game.player.gems -= cost;

    // NEW: Update quest progress
    updateQuestProgress('summon', n);

    const out = [];
    const activeBanner = getActiveBanner();

    for(let i=0;i<n;i++){
      game.player.pity++;

      let featured = this.checkFeatured();
      let rarity, tpl, isFeatured = false;

      if(featured){
        tpl = featured;
        rarity = featured.rarity;
        isFeatured = true;
        game.player.pity = 0;
      } else {
        if(game.player.pity >= CONFIG.pityAt){
          rarity = chance(.1)?'UR':'SSR';
          game.player.pity = 0;
        } else {
          rarity = this.rollRarity();
        }
        if(rarity==='SSR'||rarity==='UR') game.player.pity = 0;
        const pool = HEROES.filter(h=>h.rarity===rarity);
        tpl = pool.length ? pick(pool) : pick(HEROES);
        rarity = tpl.rarity;
      }

      const owned = game.heroes.find(h=>h.id===tpl.id);
      let shards = 0;
      if(owned){ shards = HERO_RARITY[rarity].shards; game.player.shards += shards; }
      else addHero(tpl.id);
      out.push({ tpl, isNew:!owned, shards, isFeatured, bannerId: activeBanner?.id });
      game.stats.summons++;
    }
    Audio.play('summon');
    saveGame(true); UI.renderAll(); UI.summonResult(out);
  }
};