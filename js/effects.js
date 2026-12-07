/* ============================================================
   VISUAL EFFECTS SYSTEM - Particles, Shakes, Slashes
   ============================================================ */
const Effects = {
  particles: [],
  canvas: null,
  ctx: null,
  
  init(){
    // Create particle canvas overlay
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'particleCanvas';
    this.canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:15;';
    
    const arena = $('#arena');
    if(arena){
      arena.style.position = 'relative';
      arena.appendChild(this.canvas);
      this.ctx = this.canvas.getContext('2d');
      this.resize();
      this.loop();
    }
  },
  
  resize(){
    if(!this.canvas) return;
    const arena = $('#arena');
    if(arena){
      this.canvas.width = arena.offsetWidth;
      this.canvas.height = arena.offsetHeight;
    }
  },
  
  loop(){
    if(!this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Update & draw particles
    this.particles = this.particles.filter(p => {
      p.life--;
      if(p.life <= 0) return false;
      
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity || 0;
      p.size *= p.decay || 0.98;
      
      const alpha = p.life / p.maxLife;
      this.ctx.globalAlpha = alpha;
      this.ctx.fillStyle = p.color;
      
      if(p.type === 'circle'){
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      } else if(p.type === 'star'){
        this.drawStar(p.x, p.y, p.size);
      } else if(p.type === 'spark'){
        this.ctx.fillRect(p.x, p.y, p.size, p.size * 2);
      }
      
      return true;
    });
    
    this.ctx.globalAlpha = 1;
    requestAnimationFrame(() => this.loop());
  },
  
  drawStar(x, y, size){
    this.ctx.beginPath();
    for(let i = 0; i < 5; i++){
      const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const px = x + Math.cos(angle) * size;
      const py = y + Math.sin(angle) * size;
      if(i === 0) this.ctx.moveTo(px, py);
      else this.ctx.lineTo(px, py);
    }
    this.ctx.closePath();
    this.ctx.fill();
  },
  
  // Particle emitters
  emitFire(x, y, count = 20){
    for(let i = 0; i < count; i++){
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 3,
        vy: -Math.random() * 4 - 2,
        size: Math.random() * 6 + 3,
        color: pick(['#ff4500', '#ff6347', '#ffa500', '#ffff00']),
        life: Math.random() * 30 + 20,
        maxLife: 50,
        type: 'circle',
        decay: 0.96,
        gravity: -0.1
      });
    }
  },
  
  emitIce(x, y, count = 25){
    for(let i = 0; i < count; i++){
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        size: Math.random() * 5 + 2,
        color: pick(['#00bfff', '#87ceeb', '#e0ffff', '#ffffff']),
        life: Math.random() * 40 + 30,
        maxLife: 70,
        type: 'star',
        decay: 0.97
      });
    }
  },
  
  emitLightning(x, y, count = 30){
    for(let i = 0; i < count; i++){
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        size: Math.random() * 4 + 2,
        color: pick(['#ffff00', '#ffd700', '#fffacd', '#ffffff']),
        life: Math.random() * 20 + 15,
        maxLife: 35,
        type: 'spark',
        decay: 0.95
      });
    }
  },
  
  emitHoly(x, y, count = 20){
    for(let i = 0; i < count; i++){
      const angle = (i / count) * Math.PI * 2;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * 2,
        vy: Math.sin(angle) * 2,
        size: Math.random() * 5 + 3,
        color: pick(['#ffd700', '#ffec8b', '#fff8dc', '#ffffff']),
        life: Math.random() * 40 + 30,
        maxLife: 70,
        type: 'star',
        decay: 0.96
      });
    }
  },
  
  emitImpact(x, y, count = 15){
    for(let i = 0; i < count; i++){
      const angle = (i / count) * Math.PI * 2;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * 4,
        vy: Math.sin(angle) * 4,
        size: Math.random() * 4 + 2,
        color: '#ffffff',
        life: Math.random() * 20 + 15,
        maxLife: 35,
        type: 'circle',
        decay: 0.94
      });
    }
  },
  
  // Screen shake
  shake(intensity = 10, duration = 300){
    const arena = $('#arena');
    if(!arena) return;
    
    const startTime = Date.now();
    const shakeInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      if(elapsed >= duration){
        arena.style.transform = '';
        clearInterval(shakeInterval);
        return;
      }
      
      const progress = elapsed / duration;
      const currentIntensity = intensity * (1 - progress);
      const x = (Math.random() - 0.5) * currentIntensity;
      const y = (Math.random() - 0.5) * currentIntensity;
      arena.style.transform = `translate(${x}px, ${y}px)`;
    }, 16);
  },
  
  // Slash effect
  slash(x, y, angle = 0){
    const arena = $('#arena');
    if(!arena) return;
    
    const slash = document.createElement('div');
    slash.className = 'slash-effect';
    slash.style.cssText = `
      position:absolute;
      left:${x}px;
      top:${y}px;
      width:120px;
      height:8px;
      background:linear-gradient(90deg, transparent, #ffffff, transparent);
      transform:rotate(${angle}deg);
      pointer-events:none;
      z-index:14;
      animation:slashAnim 0.4s ease-out forwards;
    `;
    arena.appendChild(slash);
    setTimeout(() => slash.remove(), 400);
  },
  
  // Magic circle
  magicCircle(x, y, color = '#a855f7'){
    const arena = $('#arena');
    if(!arena) return;
    
    const circle = document.createElement('div');
    circle.className = 'magic-circle';
    circle.style.cssText = `
      position:absolute;
      left:${x - 40}px;
      top:${y - 40}px;
      width:80px;
      height:80px;
      border:3px solid ${color};
      border-radius:50%;
      pointer-events:none;
      z-index:13;
      animation:magicCircleAnim 0.8s ease-out forwards;
      box-shadow:0 0 20px ${color}, inset 0 0 20px ${color};
    `;
    arena.appendChild(circle);
    setTimeout(() => circle.remove(), 800);
  },
  
  // Screen flash
  flash(color = '#ffffff', duration = 200){
    const arena = $('#arena');
    if(!arena) return;
    
    const flash = document.createElement('div');
    flash.style.cssText = `
      position:absolute;
      inset:0;
      background:${color};
      opacity:0.6;
      pointer-events:none;
      z-index:20;
      animation:flashAnim ${duration}ms ease-out forwards;
    `;
    arena.appendChild(flash);
    setTimeout(() => flash.remove(), duration);
  },
  
  // Elemental aura
  aura(elementId, element){
    const el = document.getElementById(elementId);
    if(!el) return;
    
    const colors = {
      fire: '#ff4500',
      water: '#00bfff',
      wind: '#90ee90',
      earth: '#daa520',
      neutral: '#ffffff'
    };
    
    el.style.filter = `drop-shadow(0 0 12px ${colors[element]})`;
    setTimeout(() => {
      el.style.filter = '';
    }, 600);
  },
  
  // Critical hit effect
  criticalHit(x, y){
    this.emitImpact(x, y, 25);
    this.shake(15, 400);
    this.flash('#ffcc00', 150);
  },
  
  // Skill cast effect
  skillCast(x, y, element){
    const effects = {
      fire: () => this.emitFire(x, y, 30),
      water: () => this.emitIce(x, y, 30),
      wind: () => this.emitLightning(x, y, 30),
      earth: () => this.emitHoly(x, y, 30),
      neutral: () => this.emitHoly(x, y, 25)
    };
    
    this.magicCircle(x, y, {
      fire: '#ff4500',
      water: '#00bfff',
      wind: '#90ee90',
      earth: '#daa520',
      neutral: '#ffffff'
    }[element]);
    
    effects[element]();
    this.shake(8, 300);
  }
};

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
  @keyframes slashAnim {
    0% { transform: rotate(var(--angle)) scaleX(0); opacity: 1; }
    100% { transform: rotate(var(--angle)) scaleX(1.5); opacity: 0; }
  }
  @keyframes magicCircleAnim {
    0% { transform: scale(0) rotate(0deg); opacity: 1; }
    50% { transform: scale(1.2) rotate(180deg); opacity: 0.8; }
    100% { transform: scale(1.5) rotate(360deg); opacity: 0; }
  }
  @keyframes flashAnim {
    0% { opacity: 0.6; }
    100% { opacity: 0; }
  }
`;
document.head.appendChild(style);