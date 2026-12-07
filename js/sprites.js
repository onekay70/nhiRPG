/* ============================================================
   SPRITE SYSTEM - Ready for actual image assets
   Currently uses CSS characters, can swap to images later
   ============================================================ */
const Sprites = {
  basePath: 'assets/sprites/',  // Change this when you have real assets
  useImages: false,              // Set to true when you add images
  
  // Hero sprite mapping (add image paths when available)
  heroSprites: {
    1:  { img: 'heroes/rookie.png',      emoji: '🤖' },
    2:  { img: 'heroes/scout.png',       emoji: '🏃' },
    3:  { img: 'heroes/medic.png',       emoji: '⚕️' },
    4:  { img: 'heroes/knight.png',      emoji: '🛡️' },
    5:  { img: 'heroes/mage.png',        emoji: '🧙' },
    6:  { img: 'heroes/assassin.png',    emoji: '🗡️' },
    7:  { img: 'heroes/dragon_knight.png',emoji: '🐉' },
    8:  { img: 'heroes/ice_queen.png',   emoji: '❄️' },
    9:  { img: 'heroes/shadow_ninja.png',emoji: '🥷' },
    10: { img: 'heroes/phoenix_lord.png',emoji: '🔥' },
    11: { img: 'heroes/titan_guard.png', emoji: '🗿' },
    12: { img: 'heroes/celestial_god.png',emoji: '⭐' },
    // Add more heroes here...
  },
  
  // Enemy sprite mapping
  enemySprites: {
    '👾': { img: 'enemies/glitch.png',    emoji: '👾' },
    '🦇': { img: 'enemies/bat.png',       emoji: '🦇' },
    '🐺': { img: 'enemies/wolf.png',      emoji: '🐺' },
    '🗿': { img: 'enemies/golem.png',     emoji: '🗿' },
    '👻': { img: 'enemies/ghost.png',     emoji: '👻' },
    '👹': { img: 'enemies/boss_demon.png',emoji: '👹' },
    '🐉': { img: 'enemies/boss_dragon.png',emoji: '🐉' },
    '😈': { img: 'enemies/boss_devil.png',emoji: '😈' },
    '👑': { img: 'enemies/boss_king.png', emoji: '👑' },
  },
  
  // Get sprite HTML (image or CSS character)
  getHeroSprite(heroId, element, rarity, size='normal'){
    const sprite = this.heroSprites[heroId];
    if(!sprite) return `<div class="char-sprite char-${element} char-${rarity}" data-icon="❓"></div>`;
    
    if(this.useImages && sprite.img){
      const sizeClass = {small:'48px',normal:'64px',large:'80px',huge:'100px'}[size] || '64px';
      return `<img src="${this.basePath}${sprite.img}" 
        style="width:${sizeClass};height:${sizeClass};border-radius:50%;object-fit:cover;"
        class="char-${element} char-${rarity}"
        onerror="this.outerHTML='<div class=\\'char-sprite char-${element} char-${rarity}\\' data-icon=\\'${sprite.emoji}\\'></div>'">`;
    }
    
    const sizeClass = {small:'48px',normal:'64px',large:'80px',huge:'100px'}[size] || '64px';
    return `<div class="char-sprite char-${element} char-${rarity}" data-icon="${sprite.emoji}" style="width:${sizeClass};height:${sizeClass}"></div>`;
  },
  
  getEnemySprite(icon, isBoss=false){
    const sprite = this.enemySprites[icon];
    if(!sprite) return `<div class="char-sprite" data-icon="${icon}"></div>`;
    
    if(this.useImages && sprite.img){
      const size = isBoss ? '120px' : '100px';
      return `<img src="${this.basePath}${sprite.img}" 
        style="width:${size};height:${size};border-radius:50%;object-fit:cover;"
        onerror="this.outerHTML='<div class=\\'char-sprite\\' data-icon=\\'${sprite.emoji}\\'></div>'">`;
    }
    
    return `<div class="char-sprite" data-icon="${sprite.emoji}"></div>`;
  }
};