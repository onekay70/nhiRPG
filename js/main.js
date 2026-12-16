function boot(){
  const loaded = loadGame();
  if(!loaded) newGame();
  
  // NEW: Check daily reset
  checkDailyReset();

  // NEW: Check arena daily reset
  checkArenaDailyReset();

  checkTowerDailyReset();

  Audio.init();
  Event.check();
  Music.set('menu');
  Effects.init();
  window.addEventListener('resize', () => Effects.resize());

  // event binding (tak guna inline onclick untuk tabs)
  $('#tabs').addEventListener('click', e=>{
    const b = e.target.closest('.tab'); if(b) UI.switchTab(b.dataset.tab);
  });
  $('#modalWrap').addEventListener('click', e=>{ if(e.target.id==='modalWrap') closeModal(); });

  UI.page = Math.floor((game.campaign.stage-1)/CONFIG.stagesPerPage);
  UI.renderAll();

  if(loaded){
    const away = Date.now() - (game.lastSeen||Date.now());
    if(away > 5*60e3) toast(`👋 Welcome back! AFK ${hhmmss(away)}`, 2600);
    log('💾 Save dimuatkan. Selamat kembali!', 'sys');
  } else {
    log('🆕 Game baru. Team starter: Rookie, Scout, Medic.', 'sys');
    log('💡 Tips: hantar Medic heal, tank di depan, farm stage 5 untuk boss.', 'sys');
  }

  setInterval(()=>saveGame(true), CONFIG.autosaveMs);
  setInterval(()=>{ UI.renderAfk(); }, 1000);
  setInterval(()=>{                                   // daily reset check (lintas tengah malam)
    if(game.dungeons.day !== todayKey()){
      game.dungeons.day = todayKey(); game.dungeons.done = {};
      checkDailyReset(); checkArenaDailyReset(); checkTowerDailyReset();
      saveGame(true); UI.renderAll(); toast('🌅 Hari baru! Quest, dungeon, arena & tower direset.');
    }
  }, 30000);

  document.addEventListener('visibilitychange', ()=>{ if(document.hidden) saveGame(true); });
  window.addEventListener('beforeunload', ()=>saveGame(true));

  // Add click sounds to all buttons
  document.addEventListener('click', (e) => {
    if(e.target.closest('.btn, .tab, .card')){
      Audio.play('click');
    }
  });

  // "Apa baru" sekali sahaja untuk pemain sedia ada
  if(game.tutorialCompleted && !game.settings.seenNews1){
    setTimeout(() => {
      openModal(`<h2>✨ Apa Baru</h2>
        <div class="statrow"><span>🎨 Sprite & art</span><b>Hero, monster, pet</b></div>
        <div class="statrow"><span>🎵 Muzik latar</span><b>Tab More</b></div>
        <div class="statrow"><span>🌍 World Boss</span><b>Tab Dungeon</b></div>
        <div class="statrow"><span>🔨 Forge</span><b>Heroes › Inventory</b></div>
        <div class="statrow"><span>🦸 Susun & tapis hero</span><b>Tab Heroes</b></div>
        <div class="statrow"><span>⚡ Auto Team</span><b>Tab Team</b></div>
        <button class="btn primary mt" onclick="closeModal()">Jom!</button>`);
      game.settings.seenNews1 = true; saveGame(true);
    }, 1200);
  }

  // Init tutorial for new players
  if(!game.tutorialCompleted){
    setTimeout(() => Tutorial.init(), 1000);
  }
}
boot();