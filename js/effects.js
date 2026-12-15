/* ============================================================
   VISUAL EFFECTS SYSTEM - Particles (canvas), Shake, Slash, Rings
   Canvas disaiz semula bila arena kelihatan (dulu 0×0 sebab tab tersembunyi)
   ============================================================ */
const Effects = {
  particles: [],
  canvas: null,
  ctx: null,
  dpr: 1,
  running: false,
  _shake: null,

  COLORS: { fire:'#ff5a1f', water:'#27c4ff', wind:'#7dff9a', earth:'#e0a63a', neutral:'#ffffff' },

  init(){
    const arena = $('#arena');
    if(!arena) return;
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'particleCanvas';
    this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:15;';
    arena.style.position = 'relative';
    arena.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    if('ResizeObserver' in window) new ResizeObserver(() => this.resize()).observe(arena);
  },

  resize(){
    if(!this.canvas) return;
    const arena = $('#arena');
    if(!arena || !arena.offsetWidth) return;              // tab tersembunyi — cuba lagi nanti
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width  = Math.round(arena.offsetWidth  * this.dpr);
    this.canvas.height = Math.round(arena.offsetHeight * this.dpr);
  },

  /* Loop hanya berjalan bila ada partikel (jimat bateri) */
  kick(){
    if(this.running || !this.ctx) return;
    this.running = true;
    requestAnimationFrame(() => this.loop());
  },

  add(list){ this.particles.push(...list); if(this.particles.length > 600) this.particles.splice(0, this.particles.length-600); this.kick(); },

  loop(){
    const ctx = this.ctx;
    if(!ctx) { this.running = false; return; }
    if(this.canvas.width === 0) this.resize();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.scale(this.dpr, this.dpr);
    ctx.globalCompositeOperation = 'lighter';

    this.particles = this.particles.filter(p => {
      p.life--;
      if(p.life <= 0) return false;
      p.x += p.vx; p.y += p.vy;
      p.vy += p.gravity || 0;
      p.vx *= p.drag || 1; p.vy *= p.drag || 1;
      p.size *= p.decay || 0.98;
      if(p.spin) p.rot = (p.rot||0) + p.spin;

      const k = p.life / p.maxLife;
      ctx.globalAlpha = Math.max(0, Math.min(1, k * (p.alpha ?? 1)));
      ctx.fillStyle = ctx.strokeStyle = p.color;

      switch(p.type){
        case 'ring':
          p.size += p.grow || 3;
          ctx.lineWidth = Math.max(1, 4 * k);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI*2); ctx.stroke();
          break;
        case 'star': this.drawStar(p.x, p.y, p.size, p.rot||0); break;
        case 'spark': {
          ctx.lineWidth = Math.max(1, p.size*0.5);
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx*2.2, p.y - p.vy*2.2); ctx.stroke();
          break;
        }
        case 'confetti':
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot||0);
          ctx.fillRect(-p.size, -p.size*0.5, p.size*2, p.size); ctx.restore();
          break;
        default: {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, Math.max(0.5, p.size*1.8));
          g.addColorStop(0, p.color); g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.5, p.size*1.8), 0, Math.PI*2); ctx.fill();
        }
      }
      return true;
    });

    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if(this.particles.length) requestAnimationFrame(() => this.loop());
    else { this.running = false; ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,this.canvas.width,this.canvas.height); }
  },

  drawStar(x, y, size, rot=0){
    const ctx = this.ctx;
    ctx.beginPath();
    for(let i = 0; i < 5; i++){
      const a = (i * 4 * Math.PI) / 5 - Math.PI / 2 + rot;
      const px = x + Math.cos(a) * size, py = y + Math.sin(a) * size;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  },

  /* ---------- emitters ---------- */
  burst(x, y, count, make){ const l=[]; for(let i=0;i<count;i++) l.push({ x, y, ...make(i, count) }); this.add(l); },

  emitFire(x, y, count = 20){
    this.burst(x, y, count, () => ({
      vx:(Math.random()-.5)*3.2, vy:-Math.random()*4-1.5, size:Math.random()*5+3,
      color:pick(['#ff4500','#ff7a2f','#ffa500','#ffe14d']), life:Math.random()*28+22, maxLife:50, type:'circle', decay:.96, gravity:-.08 }));
    this.ring(x, y, '#ff5a1f');
  },
  emitIce(x, y, count = 25){
    this.burst(x, y, count, () => ({
      vx:(Math.random()-.5)*5, vy:(Math.random()-.5)*5, size:Math.random()*4+2.5,
      color:pick(['#00bfff','#87ceeb','#e0ffff','#ffffff']), life:Math.random()*40+30, maxLife:70, type:'star', decay:.97, spin:.1, rot:Math.random()*6 }));
    this.ring(x, y, '#27c4ff');
  },
  emitLightning(x, y, count = 30){
    this.burst(x, y, count, () => ({
      vx:(Math.random()-.5)*10, vy:(Math.random()-.5)*10, size:Math.random()*3+2,
      color:pick(['#7dff9a','#c6ffd2','#ffffff','#4ade80']), life:Math.random()*18+14, maxLife:32, type:'spark', drag:.94 }));
    this.ring(x, y, '#7dff9a');
  },
  emitHoly(x, y, count = 20){
    this.burst(x, y, count, (i,n) => { const a = i/n*Math.PI*2; return {
      vx:Math.cos(a)*2.2, vy:Math.sin(a)*2.2 - .4, size:Math.random()*4+3,
      color:pick(['#ffd700','#ffec8b','#fff8dc','#ffffff']), life:Math.random()*40+30, maxLife:70, type:'star', decay:.96, spin:.05 }; });
  },
  emitImpact(x, y, count = 15){
    this.burst(x, y, count, (i,n) => { const a = i/n*Math.PI*2 + Math.random()*.4; const sp = 3+Math.random()*3; return {
      vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, size:Math.random()*3+1.5,
      color:'#ffffff', life:Math.random()*14+12, maxLife:26, type:'spark', drag:.92 }; });
  },
  ring(x, y, color='#ffffff', size=6){
    this.add([{ x, y, vx:0, vy:0, size, grow:3.2, color, life:16, maxLife:16, type:'ring', alpha:.9 }]);
  },
  /* Letupan kematian musuh */
  emitDeath(x, y, color='#ff2e88', count=40){
    this.burst(x, y, count, () => { const a = Math.random()*Math.PI*2, sp = 1+Math.random()*6; return {
      vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - 1, size:Math.random()*5+2, gravity:.12,
      color:pick([color,'#ffffff','#ffcc00']), life:Math.random()*30+30, maxLife:60, type:'circle', decay:.97 }; });
    this.ring(x, y, color, 10); this.ring(x, y, '#ffffff', 4);
  },
  /* Confetti kemenangan */
  confetti(count=70){
    const arena = $('#arena'); if(!arena) return;
    const w = arena.offsetWidth;
    this.burst(w/2, -10, count, () => ({
      x:Math.random()*w - w/2, // diimbangi oleh x asal
      vx:(Math.random()-.5)*3, vy:Math.random()*2+1.5, gravity:.05, drag:.995, size:Math.random()*3+2,
      color:pick(['#00ffcc','#ff2e88','#ffcc00','#a855f7','#ffffff']), life:90+Math.random()*50, maxLife:140,
      type:'confetti', rot:Math.random()*6, spin:(Math.random()-.5)*.3, decay:1 }));
    // betulkan posisi x (burst() menambah x asal)
    this.particles.slice(-count).forEach(p => { p.x = Math.random()*w; });
  },

  /* ---------- screen shake (satu instans sahaja) ---------- */
  shake(intensity = 10, duration = 300){
    const arena = $('#arena');
    if(!arena) return;
    if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cancelAnimationFrame(this._shake);
    const t0 = performance.now();
    const step = (t) => {
      const k = (t - t0) / duration;
      if(k >= 1){ arena.style.transform = ''; return; }
      const m = intensity * (1 - k);
      arena.style.transform = `translate(${(Math.random()-.5)*m}px, ${(Math.random()-.5)*m}px)`;
      this._shake = requestAnimationFrame(step);
    };
    this._shake = requestAnimationFrame(step);
  },

  /* ---------- DOM effects ---------- */
  slash(x, y, angle = 0){
    const arena = $('#arena'); if(!arena) return;
    const el = document.createElement('div');
    el.className = 'slash-effect';
    el.style.left = x + 'px'; el.style.top = y + 'px';
    el.style.setProperty('--angle', angle + 'deg');
    arena.appendChild(el);
    setTimeout(() => el.remove(), 420);
  },

  magicCircle(x, y, color = '#a855f7'){
    const arena = $('#arena'); if(!arena) return;
    const el = document.createElement('div');
    el.className = 'magic-circle';
    el.style.cssText = `left:${x-45}px;top:${y-45}px;border-color:${color};box-shadow:0 0 22px ${color}, inset 0 0 22px ${color};`;
    arena.appendChild(el);
    setTimeout(() => el.remove(), 850);
  },

  flash(color = '#ffffff', duration = 200){
    const arena = $('#arena'); if(!arena) return;
    const el = document.createElement('div');
    el.className = 'fx-flash';
    el.style.background = color;
    el.style.animationDuration = duration + 'ms';
    arena.appendChild(el);
    setTimeout(() => el.remove(), duration);
  },

  aura(elementId, element){
    const el = document.getElementById(elementId);
    if(!el) return;
    el.style.filter = `drop-shadow(0 0 14px ${this.COLORS[element] || '#fff'}) brightness(1.25)`;
    clearTimeout(el._auraT);
    el._auraT = setTimeout(() => { el.style.filter = ''; }, 500);
  },

  criticalHit(x, y){
    this.emitImpact(x, y, 24);
    this.ring(x, y, '#ffcc00', 8);
    this.shake(14, 380);
    this.flash('#ffcc00', 160);
  },

  skillCast(x, y, element){
    const fx = { fire:()=>this.emitFire(x,y,30), water:()=>this.emitIce(x,y,30),
      wind:()=>this.emitLightning(x,y,32), earth:()=>this.emitHoly(x,y,30), neutral:()=>this.emitHoly(x,y,25) };
    this.magicCircle(x, y, this.COLORS[element] || '#fff');
    (fx[element] || fx.neutral)();
    this.shake(7, 280);
  }
};
