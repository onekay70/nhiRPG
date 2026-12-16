/* ============================================================
   TUTORIAL SYSTEM - First-time player guide
   ============================================================ */
const Tutorial = {
  steps: [
    {
      id: 'welcome',
      title: '🎮 Selamat Datang ke Neon Heroes!',
      message: 'Saya akan guide kau melalui basics game ni. Tekan NEXT untuk mula!',
      highlight: null,
      action: null
    },
    {
      id: 'summon',
      title: '🎲 Summon Heroes',
      message: 'Pertama, mari summon hero baru! Pergi ke tab SUMMON dan tekan 1× Pull.',
      highlight: '[data-tab="summon"]',
      action: 'switchTab',
      actionParam: 'summon'
    },
    {
      id: 'summon_done',
      title: '✅ Hero Baru!',
      message: 'Great! Kau dapat hero baru. Heroes duplicate akan jadi shards untuk star up.',
      highlight: null,
      action: null
    },
    {
      id: 'team',
      title: '👥 Setup Team',
      message: 'Sekarang pergi ke tab TEAM dan setup battle team kau. Pilih 3 heroes terbaik!',
      highlight: '[data-tab="team"]',
      action: 'switchTab',
      actionParam: 'team'
    },
    {
      id: 'team_done',
      title: '✅ Team Ready!',
      message: 'Perfect! Team kau dah ready. Sekarang mari fight!',
      highlight: null,
      action: null
    },
    {
      id: 'battle',
      title: '⚔️ First Battle',
      message: 'Tekan START BATTLE untuk fight stage 1. Heroes akan auto-attack!',
      highlight: '#tab-team .btn.primary',
      action: 'startBattle'
    },
    {
      id: 'battle_done',
      title: '🎉 Victory!',
      message: 'Excellent! Kau menang battle pertama! Dapat gold, EXP, dan mungkin equipment.',
      highlight: null,
      action: null
    },
    {
      id: 'heroes',
      title: '🦸 Hero Collection',
      message: 'Pergi ke tab HEROES untuk tengok semua heroes kau. Tekan hero untuk lihat details.',
      highlight: '[data-tab="heroes"]',
      action: 'switchTab',
      actionParam: 'heroes'
    },
    {
      id: 'equip',
      title: '🛡️ Equipment',
      message: 'Tekan hero untuk buka details, lepas tu equip gear untuk boost stats!',
      highlight: '#heroesGrid .card',
      action: 'openHeroDetail'
    },
    {
      id: 'complete',
      title: '🎊 Tutorial Complete!',
      message: 'Tahniah! Kau dah belajar basics. Sekarang explore game modes lain: Tower, Arena, Dungeons, World Boss mingguan (tab Dungeon) dan Forge equipment (tab Heroes)!',
      highlight: null,
      action: null
    }
  ],

  currentStep: 0,
  active: false,

  init(){
    // Check if tutorial already completed
    if(game.tutorialCompleted) return;
    
    this.active = true;
    this.currentStep = 0;
    this.showStep();
  },

  showStep(){
    if(this.currentStep >= this.steps.length){
      this.complete();
      return;
    }

    const step = this.steps[this.currentStep];
    
    // Remove old highlights
    $$('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));
    $$('.tutorial-arrow').forEach(el => el.remove());

    // Show dialog
    this.showDialog(step);

    // Highlight element if needed
    if(step.highlight){
      const el = $(step.highlight);
      if(el){
        el.classList.add('tutorial-highlight');
        this.showArrow(el);
      }
    }

    // Execute action if needed
    if(step.action){
      setTimeout(() => this.executeAction(step), 500);
    }
  },

  showDialog(step){
    const dialog = document.createElement('div');
    dialog.className = 'tutorial-dialog';
    dialog.innerHTML = `
      <div class="tutorial-title">${step.title}</div>
      <div class="tutorial-message">${step.message}</div>
      <div class="tutorial-buttons">
        <button class="btn small" onclick="Tutorial.skip()">SKIP TUTORIAL</button>
        <button class="btn primary small" onclick="Tutorial.next()">NEXT ▶</button>
      </div>
    `;
    
    // Remove old dialog
    $('.tutorial-dialog')?.remove();
    document.body.appendChild(dialog);
  },

  showArrow(targetEl){
    const arrow = document.createElement('div');
    arrow.className = 'tutorial-arrow';
    
    const rect = targetEl.getBoundingClientRect();
    arrow.style.left = (rect.left + rect.width / 2 - 10) + 'px';
    arrow.style.top = (rect.top - 30) + 'px';
    
    document.body.appendChild(arrow);
  },

  executeAction(step){
    switch(step.action){
      case 'switchTab':
        UI.switchTab(step.actionParam);
        break;
      case 'startBattle':
        Battle.start('campaign');
        break;
      case 'openHeroDetail':
        if(game.heroes.length > 0){
          UI.heroDetail(game.heroes[0].uid);
        }
        break;
    }
  },

  next(){
    // Remove dialog
    $('.tutorial-dialog')?.remove();
    $$('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));
    $$('.tutorial-arrow').forEach(el => el.remove());

    this.currentStep++;
    
    // Check if need to wait for user action
    const nextStep = this.steps[this.currentStep];
    if(nextStep && (nextStep.id === 'summon_done' || nextStep.id === 'team_done' || nextStep.id === 'battle_done')){
      // Wait for user to complete action
      this.waitForAction(nextStep.id);
    } else {
      this.showStep();
    }
  },

  waitForAction(stepId){
    // Show "waiting" message
    const dialog = document.createElement('div');
    dialog.className = 'tutorial-dialog waiting';
    dialog.innerHTML = `
      <div class="tutorial-message">⏳ Complete the action above, then press CONTINUE</div>
      <button class="btn primary small" onclick="Tutorial.continueAfterAction()">CONTINUE ▶</button>
    `;
    document.body.appendChild(dialog);
  },

  continueAfterAction(){
    $('.tutorial-dialog')?.remove();
    this.currentStep++;
    this.showStep();
  },

  skip(){
    if(confirm('Skip tutorial? Kau boleh learn by yourself!')){
      this.complete();
    }
  },

  complete(){
    try{ game.settings.seenNews1 = true; }catch(e){}
    this.active = false;
    game.tutorialCompleted = true;
    saveGame(true);
    
    // Cleanup
    $('.tutorial-dialog')?.remove();
    $$('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));
    $$('.tutorial-arrow').forEach(el => el.remove());
    
    toast('🎓 Tutorial complete! Enjoy the game!');
  }
};