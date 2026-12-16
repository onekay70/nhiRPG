/* ============================================================
   ART — ilustrasi SVG prosedural (tiada fail gambar diperlukan)
   Hero: karakter chibi dijana dari spec (kind/kulit/rambut/gear/senjata)
         + element, role & rarity. Musuh: monster SVG ikut icon asal.
   Semua SVG viewBox 0 0 100 100, dilukis dalam bingkai bulat .char-sprite
   ============================================================ */
const Art = {
  _n: 0,
  OL: '#0b0b18',                                    // warna outline

  ELE: {
    fire:   { p:'#d8431f', s:'#ffa23c', d:'#4a120b', glow:'#ff6a2a', soft:'#ffd0a0' },
    water:  { p:'#1f7fd6', s:'#7fe6ff', d:'#0a2a4d', glow:'#2ccbff', soft:'#c4f3ff' },
    wind:   { p:'#27a862', s:'#a6ffc0', d:'#0c3b2a', glow:'#7dff9a', soft:'#d4ffe0' },
    earth:  { p:'#a8742a', s:'#f2c466', d:'#3f2911', glow:'#e8ac3c', soft:'#ffe3a8' },
    neutral:{ p:'#6a70bd', s:'#e2e6ff', d:'#24274d', glow:'#c9d1ff', soft:'#f3f4ff' }
  },

  /* warna kulit */
  SK: { a:'#ffe1ca', b:'#f4c096', c:'#d29566', d:'#94623f', ice:'#e3efff', vio:'#c2b3ff', fire:'#ff9d7c', stone:'#a9b4c4', pale:'#f3f0ff' },

  /* ---------- SPEC HERO (id → rupa) ----------
     k: kind (human|robot|golem|spirit|void|dragon)   sk: kulit   h: warna rambut
     st: gaya rambut (spiky|bob|long|pony|mohawk|bald|side|flame|wave|none)
     g: gear kepala (none|headband|helm|plume|goggles|visor|hat|circlet|hood|ninja|mask|halo|crown|horns|cap|nurse|antenna|leaf|haloCrown)
     w: senjata (sword|great|shield|staff|spear|trident|axe|dagger|bow|orb|tome|fist|none)     */
  HERO: {
    1:{k:'robot', sk:'#cfd6e6', h:'#8892a8', st:'none',  g:'antenna', w:'sword'},
    2:{k:'human', sk:'b', h:'#6b4a2b', st:'side',  g:'cap',     w:'bow'},
    3:{k:'human', sk:'a', h:'#ff9fc4', st:'bob',   g:'nurse',   w:'staff'},
    4:{k:'human', sk:'b', h:'#5b3a22', st:'side',  g:'helm',    w:'shield'},
    5:{k:'human', sk:'a', h:'#e03a2a', st:'long',  g:'hat',     w:'staff'},
    6:{k:'human', sk:'b', h:'#23232f', st:'side',  g:'mask',    w:'dagger'},
    7:{k:'dragon',sk:'fire', h:'#b0182a', st:'spiky', g:'horns', w:'great'},
    8:{k:'human', sk:'ice', h:'#e8f6ff', st:'long',  g:'crown',  w:'staff'},
    9:{k:'human', sk:'b', h:'#23232f', st:'none',  g:'ninja',   w:'dagger'},
    10:{k:'human',sk:'fire', h:'#ff8a1f', st:'flame', g:'circlet', w:'staff'},
    11:{k:'golem',sk:'stone', h:'#7a6a55', st:'none', g:'helm',  w:'shield'},
    12:{k:'human',sk:'pale', h:'#ffe9a0', st:'long',  g:'haloCrown', w:'great'},
    13:{k:'human',sk:'c', h:'#27e0e8', st:'spiky', g:'goggles', w:'sword'},
    14:{k:'human',sk:'b', h:'#ff4fb0', st:'pony',  g:'visor',   w:'bow'},
    15:{k:'human',sk:'a', h:'#7affc8', st:'bob',   g:'antenna', w:'orb'},
    16:{k:'human',sk:'c', h:'#222',    st:'bald',  g:'circlet', w:'fist'},
    17:{k:'human',sk:'a', h:'#ffd23a', st:'spiky', g:'hat',     w:'staff'},
    18:{k:'human',sk:'b', h:'#d8ffe8', st:'pony',  g:'headband',w:'dagger'},
    19:{k:'human',sk:'b', h:'#ff7a1f', st:'long',  g:'circlet', w:'dagger'},
    20:{k:'human',sk:'c', h:'#2c6cff', st:'bob',   g:'helm',    w:'spear'},
    21:{k:'human',sk:'a', h:'#cfd8ee', st:'wave',  g:'hat',     w:'staff'},
    22:{k:'golem',sk:'stone', h:'#6f6a60', st:'none', g:'none',  w:'shield'},
    23:{k:'void', sk:'a', h:'#2a1448', st:'none',  g:'none',    w:'dagger'},
    24:{k:'human',sk:'a', h:'#46c96e', st:'long',  g:'leaf',    w:'staff'},
    25:{k:'human',sk:'c', h:'#e8301f', st:'mohawk',g:'plume',   w:'great'},
    26:{k:'human',sk:'ice', h:'#f2fbff', st:'side', g:'helm',   w:'shield'},
    27:{k:'human',sk:'b', h:'#18c6b0', st:'wave',  g:'crown',   w:'staff'},
    28:{k:'human',sk:'vio', h:'#c08bff', st:'long', g:'circlet',w:'orb'},
    29:{k:'spirit',sk:'#cfe0ff', h:'#7a84c8', st:'none', g:'hood', w:'sword'},
    30:{k:'human',sk:'fire', h:'#ff6a1a', st:'flame', g:'crown', w:'great'},
    31:{k:'human',sk:'a', h:'#3fe0e0', st:'long',  g:'crown',   w:'trident'},
    32:{k:'void', sk:'a', h:'#1a0b33', st:'none',  g:'crown',   w:'orb'},
    33:{k:'human',sk:'b', h:'#c83a1c', st:'side',  g:'helm',    w:'sword'},
    34:{k:'human',sk:'b', h:'#3d7bff', st:'pony',  g:'cap',     w:'bow'},
    35:{k:'human',sk:'a', h:'#8affc2', st:'wave',  g:'headband',w:'dagger'},
    36:{k:'human',sk:'d', h:'#2a1b12', st:'bald',  g:'headband',w:'fist'},
    37:{k:'human',sk:'a', h:'#ffe070', st:'bob',   g:'halo',    w:'staff'},
    38:{k:'human',sk:'c', h:'#ffe83a', st:'spiky', g:'goggles', w:'fist'},
    39:{k:'human',sk:'b', h:'#b8182e', st:'side',  g:'hat',     w:'tome'},
    40:{k:'human',sk:'c', h:'#ff7a6a', st:'bob',   g:'helm',    w:'shield'},
    41:{k:'human',sk:'a', h:'#b6ff3a', st:'pony',  g:'mask',    w:'sword'},
    42:{k:'human',sk:'d', h:'#5a3a1e', st:'side',  g:'helm',    w:'axe'},
    43:{k:'human',sk:'a', h:'#e4e8ff', st:'long',  g:'halo',    w:'staff'},
    44:{k:'human',sk:'c', h:'#f4f4ff', st:'spiky', g:'headband',w:'fist'},
    45:{k:'human',sk:'b', h:'#ff8a2a', st:'pony',  g:'visor',   w:'bow'},
    46:{k:'human',sk:'vio', h:'#16306a', st:'long', g:'horns',  w:'staff'},
    47:{k:'human',sk:'a', h:'#7a8bff', st:'wave',  g:'crown',   w:'spear'},
    48:{k:'human',sk:'d', h:'#9aa0a8', st:'mohawk',g:'crown',   w:'axe'},
    49:{k:'human',sk:'fire', h:'#ffd23a', st:'flame', g:'halo', w:'staff'},
    50:{k:'spirit',sk:'#b8c4ff', h:'#5a64c0', st:'none', g:'helm', w:'shield'}
  },

  uid(){ return 'ar' + (++this._n); },
  skin(v){ return this.SK[v] || v || this.SK.a; },
  shade(hex, amt){                                   // gelap(-)/cerah(+) warna hex
    const n = parseInt(hex.slice(1), 16);
    const f = c => Math.max(0, Math.min(255, Math.round(c + amt*255)));
    const r=f(n>>16), g=f((n>>8)&255), b=f(n&255);
    return '#' + [r,g,b].map(x=>x.toString(16).padStart(2,'0')).join('');
  },
  wrap(inner, defs='', cls=''){
    return `<svg class="art ${cls}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defs}</defs>${inner}</svg>`;
  },
  /* path bergaris tepi (outline) */
  P(d, fill, o={}){
    const sw = o.sw ?? 1.4;
    return `<path d="${d}" fill="${fill}" ${sw?`stroke="${o.stroke||this.OL}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`:''}${o.op?` opacity="${o.op}"`:''}${o.extra?' '+o.extra:''}/>`;
  },

  /* ============================================================
     HERO
     ============================================================ */
  hero(id, tpl){
    tpl = tpl || (typeof HEROES!=='undefined' && HEROES.find(h=>h.id===id)) || {element:'neutral',role:'Warrior',rarity:'N'};
    const sp = this.HERO[id] || { k:'human', sk:'a', h:'#444', st:'side', g:'none', w:'none' };
    const E = this.ELE[tpl.element] || this.ELE.neutral;
    const u = this.uid();
    const R = tpl.rarity, role = tpl.role;
    const rank = {N:0,R:1,SR:2,SSR:3,UR:4}[R] ?? 0;
    const skin = this.skin(sp.sk);
    const OL = this.OL;
    const eye = rank >= 2 ? E.glow : E.s;

    const defs = `
      <linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${this.shade(skin,.07)}"/><stop offset="1" stop-color="${this.shade(skin,-.12)}"/></linearGradient>
      <linearGradient id="${u}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${E.p}"/><stop offset="1" stop-color="${E.d}"/></linearGradient>
      <linearGradient id="${u}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${this.shade(sp.h,.18)}"/><stop offset=".6" stop-color="${sp.h}"/><stop offset="1" stop-color="${this.shade(sp.h,-.15)}"/></linearGradient>
      <linearGradient id="${u}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7ff"/><stop offset=".5" stop-color="#aab6cc"/><stop offset="1" stop-color="#5d6a85"/></linearGradient>
      <linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset=".5" stop-color="#ffcc33"/><stop offset="1" stop-color="#b47a10"/></linearGradient>
      <radialGradient id="${u}r" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${E.glow}"/><stop offset="1" stop-color="${E.glow}" stop-opacity="0"/></radialGradient>`;

    const ctx = { u, E, sp, skin, eye, rank, role, R, OL };
    let out = '';
    out += this.wings(ctx);
    out += this.backHair(ctx);
    out += this.cape(ctx);
    out += this.weaponBack(ctx);
    out += this.body(ctx);
    out += this.weaponFront(ctx);
    out += this.head(ctx);
    out += this.frontHair(ctx);
    out += this.gear(ctx);
    out += this.sparkles(ctx);

    return this.wrap(`<g class="art-char" transform="translate(0,5) scale(.95) translate(2.6,0)">${out}</g>`, defs, 'art-hero');
  },

  /* ---------- sayap (SSR/UR) ---------- */
  wings({u,E,rank,sp}){
    if(rank < 3) return '';
    const big = rank >= 4;
    const fill = `url(#${u}r)`;
    const feather = (sx) => {
      const m = sx; // 1 kanan, -1 kiri
      const X = x => 50 + m*x;
      let s = '';
      const n = big ? 4 : 3;
      for(let i=0;i<n;i++){
        const y = 58 - i*(big?10:9), len = (big?44:34) - i*5;
        s += `<path d="M${X(16)} ${y} Q${X(16+len*.7)} ${y-12-i*2} ${X(16+len)} ${y-6-i*6} Q${X(16+len*.6)} ${y+4} ${X(14)} ${y+8}Z"
          fill="${i%2?E.s:E.glow}" fill-opacity=".85" stroke="${E.soft}" stroke-width="1" stroke-linejoin="round"/>`;
      }
      return s;
    };
    return `<g opacity=".95">${feather(1)}${feather(-1)}</g>
            <circle cx="50" cy="46" r="40" fill="${fill}" opacity=".35"/>`;
  },

  /* ---------- rambut belakang ---------- */
  backHair({u,sp,rank}){
    const f = `url(#${u}h)`, st = sp.st, P = (d,o)=>this.P(d,f,o);
    if(sp.k !== 'human' && sp.k !== 'dragon') return '';
    switch(st){
      case 'long': return P('M25 44 Q17 78 27 97 L73 97 Q83 78 75 44Z');
      case 'bob':  return P('M26 46 Q22 68 32 71 L68 71 Q78 68 74 46Z');
      case 'wave': return P('M25 46 Q18 62 26 72 Q30 78 36 70 L64 70 Q70 78 74 72 Q82 62 75 46Z');
      case 'flame':return P('M27 44 Q16 62 24 90 Q28 70 34 66 Q36 82 42 92 Q46 76 50 70 Q54 76 58 92 Q64 82 66 66 Q72 70 76 90 Q84 62 73 44Z');
      default: return '';
    }
  },

  /* ---------- jubah (UR) ---------- */
  cape({u,E,rank}){
    if(rank < 4) return '';
    return this.P('M20 72 Q8 96 14 106 L86 106 Q92 96 80 72Z', E.d, {sw:1.2}) +
           `<path d="M20 72 Q8 96 14 106" stroke="${E.glow}" stroke-width="1.5" fill="none" opacity=".8"/>`;
  },

  /* ---------- badan ---------- */
  body({u,E,sp,role,rank,skin}){
    const OL = this.OL;
    let s = '';
    const oc = `url(#${u}o)`;
    const armor = (role==='Warrior'||role==='Tank');
    // leher
    s += `<rect x="43" y="60" width="14" height="14" rx="4" fill="${this.shade(skin,-.1)}" stroke="${OL}" stroke-width="1.2"/>`;
    if(sp.k === 'robot'){
      s += this.P('M20 100 L20 82 Q20 70 34 70 L66 70 Q80 70 80 82 L80 100Z', `url(#${u}m)`);
      s += `<rect x="38" y="78" width="24" height="14" rx="3" fill="${E.d}" stroke="${OL}" stroke-width="1.2"/><circle cx="50" cy="85" r="4" fill="${E.glow}"/>`;
      return s;
    }
    if(sp.k === 'golem'){
      s += this.P('M14 100 L16 78 Q20 66 36 66 L64 66 Q80 66 84 78 L86 100Z', '#8b8578');
      s += `<path d="M30 80 L38 76 L36 90M62 78 L70 84 L66 96" stroke="${OL}" stroke-width="1.3" fill="none"/>
            <circle cx="50" cy="84" r="5" fill="${E.glow}" stroke="${OL}" stroke-width="1"/>`;
      s += this.P('M10 84 Q8 68 24 70 L28 90 Q16 96 10 84Z', '#9b9588') + this.P('M90 84 Q92 68 76 70 L72 90 Q84 96 90 84Z', '#9b9588');
      return s;
    }
    if(sp.k === 'void' || sp.k === 'spirit'){
      const c = sp.k==='void' ? '#17082e' : 'rgba(150,170,255,.55)';
      s += this.P('M16 100 Q16 70 50 68 Q84 70 84 100Z', c, {stroke: sp.k==='void'?E.glow:'#e8eeff', sw:1.4});
      s += `<path d="M30 92 Q34 84 38 92 M46 96 Q50 86 54 96 M62 92 Q66 84 70 92" stroke="${E.glow}" stroke-width="1.4" fill="none" opacity=".8"/>`;
      return s;
    }
    // badan manusia ikut role
    if(role === 'Mage'){
      s += this.P('M14 100 Q14 72 36 68 L64 68 Q86 72 86 100Z', oc);
      s += this.P('M38 68 L50 90 L62 68Z', this.shade(skin,-.04), {sw:1});
      s += this.P('M14 100 Q16 86 24 80 L30 100Z', E.s, {sw:1}) + this.P('M86 100 Q84 86 76 80 L70 100Z', E.s, {sw:1});
      s += `<path d="M36 68 L50 92 L64 68" stroke="${E.s}" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`;
    } else if(role === 'Assassin'){
      s += this.P('M18 100 Q18 72 36 68 L64 68 Q82 72 82 100Z', E.d);
      s += this.P('M34 68 L50 80 L66 68 L62 62 Q50 70 38 62Z', E.p, {sw:1.2});
      s += `<path d="M24 84 L42 100 M76 84 L58 100" stroke="${E.glow}" stroke-width="1.8" opacity=".7"/>`;
    } else if(role === 'Archer'){
      s += this.P('M16 100 Q16 72 36 68 L64 68 Q84 72 84 100Z', '#7a5a38');
      s += this.P('M34 68 L50 86 L66 68 Z', this.shade(skin,-.04), {sw:1});
      s += `<path d="M28 70 L72 100" stroke="${E.s}" stroke-width="5" opacity=".95"/><path d="M28 70 L72 100" stroke="${OL}" stroke-width=".8" opacity=".6"/>`;
      s += this.P('M24 76 Q16 70 26 66 L38 70Z', E.p, {sw:1.1}) + this.P('M76 76 Q84 70 74 66 L62 70Z', E.p, {sw:1.1});
    } else if(role === 'Support'){
      s += this.P('M14 100 Q14 72 36 68 L64 68 Q86 72 86 100Z', '#f1f4ff');
      s += this.P('M38 68 L50 84 L62 68Z', this.shade(skin,-.04), {sw:1});
      s += `<path d="M36 68 L50 86 L64 68" stroke="${E.p}" stroke-width="3" fill="none" stroke-linejoin="round"/>
            <circle cx="50" cy="92" r="6" fill="${E.p}" stroke="${OL}" stroke-width="1"/><path d="M50 88.5 V95.5 M46.5 92 H53.5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`;
    } else {                                              // Warrior / Tank
      s += this.P('M12 100 Q12 72 34 68 L66 68 Q88 72 88 100Z', oc);
      s += this.P('M38 68 L50 82 L62 68Z', this.shade(skin,-.04), {sw:1});
      s += `<path d="M20 100 L38 74 M80 100 L62 74" stroke="${E.s}" stroke-width="2" opacity=".6"/>`;
      s += `<circle cx="50" cy="92" r="5" fill="${E.s}" stroke="${OL}" stroke-width="1"/><circle cx="50" cy="92" r="2" fill="${E.p}"/>`;
    }
    if(armor){                                            // pauldron
      const pr = role==='Tank' ? 12 : 9;
      s += `<ellipse cx="22" cy="74" rx="${pr}" ry="${pr*.8}" fill="url(#${u}m)" stroke="${OL}" stroke-width="1.3"/>
            <ellipse cx="78" cy="74" rx="${pr}" ry="${pr*.8}" fill="url(#${u}m)" stroke="${OL}" stroke-width="1.3"/>
            <path d="M${22-pr*.6} 72 Q22 ${74-pr*.7} ${22+pr*.6} 72" stroke="${E.glow}" stroke-width="1.6" fill="none"/>
            <path d="M${78-pr*.6} 72 Q78 ${74-pr*.7} ${78+pr*.6} 72" stroke="${E.glow}" stroke-width="1.6" fill="none"/>`;
    }
    if(rank >= 2) s += `<circle cx="50" cy="72" r="2.6" fill="${E.glow}" stroke="${OL}" stroke-width=".8"/>`;
    return s;
  },

  /* ---------- kepala & muka ---------- */
  head({u,E,sp,skin,eye,rank,role}){
    const OL = this.OL, K = sp.k;
    let s = '';
    if(K === 'robot'){
      s += this.P('M26 42 Q26 24 50 24 Q74 24 74 42 L74 56 Q74 66 62 66 L38 66 Q26 66 26 56Z', `url(#${u}m)`);
      s += `<rect x="31" y="35" width="38" height="22" rx="7" fill="#0f1426" stroke="${OL}" stroke-width="1.2"/>`;
      s += `<g class="eyes"><rect x="36" y="41" width="9" height="9" rx="2.5" fill="${E.glow}"/><rect x="55" y="41" width="9" height="9" rx="2.5" fill="${E.glow}"/>
            <rect x="38" y="43" width="3" height="3" rx="1" fill="#fff"/><rect x="57" y="43" width="3" height="3" rx="1" fill="#fff"/></g>`;
      s += `<path d="M42 60 H58 M45 62.5 H55" stroke="${OL}" stroke-width="1.4"/>`;
      s += `<circle cx="26" cy="46" r="4" fill="#8892a8" stroke="${OL}" stroke-width="1.2"/><circle cx="74" cy="46" r="4" fill="#8892a8" stroke="${OL}" stroke-width="1.2"/>`;
      return s;
    }
    if(K === 'golem'){
      s += this.P('M27 42 L33 26 L48 21 L67 25 L74 42 L72 58 L60 67 L40 67 L29 58Z', '#968f80');
      s += `<path d="M44 21 L40 34 L46 40 M66 26 L60 36 M30 56 L38 50 L36 62" stroke="${OL}" stroke-width="1.2" fill="none" opacity=".7"/>`;
      s += `<path d="M34 44 L45 47 L43 52 L34 49Z M66 44 L55 47 L57 52 L66 49Z" fill="${E.glow}" stroke="${OL}" stroke-width="1"/>`;
      s += `<path d="M42 60 H58" stroke="${OL}" stroke-width="2"/>`;
      s += `<circle cx="36" cy="30" r="2.4" fill="#5d9a52"/><circle cx="62" cy="62" r="2" fill="#5d9a52"/>`;
      return s;
    }
    if(K === 'void'){
      s += this.P('M22 56 Q18 22 50 18 Q82 22 78 56 Q74 70 50 72 Q26 70 22 56Z', '#1a0b33', {stroke:E.glow});
      s += `<ellipse cx="50" cy="46" rx="21" ry="19" fill="#05010d"/>`;
      s += `<g fill="${E.soft}"><circle cx="38" cy="38" r=".9"/><circle cx="62" cy="55" r=".9"/><circle cx="52" cy="60" r=".7"/><circle cx="66" cy="40" r=".7"/><circle cx="34" cy="55" r=".7"/></g>`;
      s += `<g class="eyes"><ellipse cx="41" cy="47" rx="4.2" ry="2.6" fill="${E.glow}"/><ellipse cx="59" cy="47" rx="4.2" ry="2.6" fill="${E.glow}"/><circle cx="41" cy="47" r="1.2" fill="#fff"/><circle cx="59" cy="47" r="1.2" fill="#fff"/></g>`;
      return s;
    }
    if(K === 'spirit'){
      s += this.P('M26 44 Q26 22 50 22 Q74 22 74 44 L74 56 Q70 66 62 62 L56 68 L50 62 L44 68 L38 62 Q30 66 26 56Z', 'rgba(205,220,255,.9)', {stroke:'#eef2ff'});
      s += `<g class="eyes"><ellipse cx="40" cy="45" rx="4.5" ry="6" fill="#0c1030"/><ellipse cx="60" cy="45" rx="4.5" ry="6" fill="#0c1030"/>
            <ellipse cx="40" cy="45" rx="2.6" ry="4" fill="${E.glow}"/><ellipse cx="60" cy="45" rx="2.6" ry="4" fill="${E.glow}"/>
            <circle cx="41" cy="43" r="1.1" fill="#fff"/><circle cx="61" cy="43" r="1.1" fill="#fff"/></g>`;
      s += `<path d="M46 56 Q50 58 54 56" stroke="#5f6aa8" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
      return s;
    }
    // human / dragon
    if(K === 'dragon'){                                    // telinga runcing
      s += this.P('M29 44 L16 38 L29 52Z', skin) + this.P('M71 44 L84 38 L71 52Z', skin);
    } else {
      s += this.P('M29 46 Q24 46 25 52 Q27 56 30 54Z', skin, {sw:1.1}) + this.P('M71 46 Q76 46 75 52 Q73 56 70 54Z', skin, {sw:1.1});
    }
    s += this.P('M28 44 Q28 24 50 24 Q72 24 72 44 Q72 62 62 64 Q50 70 38 64 Q28 62 28 44Z', `url(#${u}s)`);
    if(K === 'dragon'){
      s += `<g fill="${E.s}" opacity=".85"><path d="M30 52 l3 -2 l3 2 l-3 2z M33 57 l3 -2 l3 2 l-3 2z M64 52 l3 -2 l3 2 l-3 2z M61 57 l3 -2 l3 2 l-3 2z"/></g>`;
    }
    // pipi
    s += `<ellipse cx="36" cy="55" rx="4.2" ry="2.6" fill="#ff6f8a" opacity=".38"/><ellipse cx="64" cy="55" rx="4.2" ry="2.6" fill="#ff6f8a" opacity=".38"/>`;
    // mata
    const iris = K==='dragon' ? '#ffd23a' : eye;
    const eyeG = (cx) => `
      <ellipse cx="${cx}" cy="47" rx="4.6" ry="5.8" fill="#161426"/>
      <ellipse cx="${cx}" cy="48" rx="3.5" ry="4.8" fill="${iris}"/>
      <ellipse cx="${cx}" cy="50" rx="3.2" ry="2.4" fill="${this.shade(iris,-.18)}" opacity=".7"/>
      ${K==='dragon'?`<rect x="${cx-.7}" y="43.5" width="1.4" height="9" rx=".7" fill="#161426"/>`:`<ellipse cx="${cx}" cy="48" rx="1.7" ry="2.6" fill="#161426"/>`}
      <circle cx="${cx+1.5}" cy="45" r="1.6" fill="#fff"/><circle cx="${cx-1.4}" cy="50.5" r=".8" fill="#fff" opacity=".85"/>`;
    s += `<g class="eyes">${eyeG(41)}${eyeG(59)}</g>`;
    s += `<path d="M35.5 42.5 Q41 38.5 46.5 41.5 M53.5 41.5 Q59 38.5 64.5 42.5" stroke="${OL}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`;
    // kening
    const bw = this.shade(sp.h, -.12);
    s += `<path d="M36 37.5 Q41 35 46 37 M54 37 Q59 35 64 37.5" stroke="${role==='Tank'||role==='Warrior'?bw:'none'}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    // mulut
    const m = (role==='Mage'||role==='Support') ? `<path d="M45.5 57 Q50 61 54.5 57" stroke="#7a3328" stroke-width="1.5" fill="none" stroke-linecap="round"/>`
      : (role==='Assassin' ? `<path d="M46 58 L54 57" stroke="#7a3328" stroke-width="1.5" stroke-linecap="round"/>`
      : `<path d="M45 57 Q50 62 55 57 Q50 59 45 57Z" fill="#a8362c" stroke="#7a3328" stroke-width="1"/>`);
    s += m;
    if(K==='dragon') s += `<path d="M46.5 58.5 l1 2 l1-2 M51.5 58.5 l1 2 l1-2" fill="#fff" stroke="#fff" stroke-width=".8"/>`;
    s += `<path d="M48 51 L50 53 L52 51" stroke="${this.shade(skin,-.22)}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
    return s;
  },

  /* ---------- rambut depan ---------- */
  frontHair({u,sp,rank,E}){
    if(sp.k !== 'human' && sp.k !== 'dragon') return '';
    const f = `url(#${u}h)`, P = (d,o)=>this.P(d,f,o), st = sp.st;
    const cap = 'M28 46 Q26 20 50 21 Q74 20 72 46 Q70 34 62 33 Q50 38 38 33 Q30 34 28 46Z';
    switch(st){
      case 'spiky':  return P('M27 46 L22 26 L33 33 L34 14 L43 28 L50 10 L57 28 L66 14 L67 33 L78 26 L73 46 Q70 35 62 34 Q50 40 38 34 Q30 35 27 46Z');
      case 'mohawk': return P('M40 32 L38 12 L46 20 L50 4 L54 20 L62 12 L60 32Z') + P('M29 44 Q29 28 40 27 L60 27 Q71 28 71 44 Q68 36 62 35 L38 35 Q32 36 29 44Z', {}).replace(f, this.shade(sp.h,-.25));
      case 'bald':   return `<path d="M36 28 Q44 22 54 25" stroke="#fff" stroke-width="2.2" fill="none" opacity=".35" stroke-linecap="round"/>`;
      case 'bob':    return P('M27 48 Q24 20 50 21 Q76 20 73 48 L69 40 Q60 32 50 36 Q40 32 31 40Z');
      case 'long':   return P('M27 50 Q24 20 50 21 Q76 20 73 50 L68 38 Q60 30 52 34 Q42 40 32 40Z');
      case 'pony':   return P('M28 46 Q26 20 50 21 Q74 20 72 46 Q68 34 58 33 Q48 40 36 34 Q30 36 28 46Z') +
                            P('M70 36 Q94 30 90 62 Q92 76 84 78 Q86 56 74 50Z') + `<circle cx="71" cy="38" r="3" fill="${E.glow}" stroke="${this.OL}" stroke-width="1"/>`;
      case 'side':   return P('M28 48 Q24 20 52 21 Q78 22 72 46 Q66 34 46 38 Q36 42 30 54Z');
      case 'flame':  return P('M27 46 L20 22 L33 32 L32 8 L44 26 L50 4 L56 26 L68 8 L67 32 L80 22 L73 46 Q70 35 62 34 Q50 40 38 34 Q30 35 27 46Z', {}).replace(f, `url(#${u}r)`).replace('<path', `<path fill-opacity="1"`) +
                            P('M32 40 L28 26 L38 34 L42 18 L48 32 L52 14 L58 32 L66 18 L66 34 L74 26 L70 40 Q62 34 50 38 Q40 34 32 40Z', {sw:0}).replace(f, E.s);
      case 'wave':   return P('M27 48 Q23 20 50 21 Q77 20 73 48 Q70 36 62 36 Q56 42 50 36 Q44 42 38 36 Q30 36 27 48Z');
      default: return '';
    }
  },

  /* ---------- gear kepala ---------- */
  gear({u,E,sp,rank,role}){
    const OL = this.OL, g = sp.g, m = `url(#${u}m)`, gold = `url(#${u}g)`;
    const crownColor = sp.k==='void' ? '#7a3fd0' : (E === this.ELE.water ? '#bfeaff' : gold);
    switch(g){
      case 'headband':
        return `<path d="M28 37 Q50 30 72 37 L72 43 Q50 36 28 43Z" fill="${E.p}" stroke="${OL}" stroke-width="1.2"/><path d="M70 39 L87 46 L78 50 L84 56" fill="none" stroke="${E.p}" stroke-width="4" stroke-linejoin="round"/><path d="M70 39 L87 46 L78 50 L84 56" fill="none" stroke="${OL}" stroke-width=".7"/><circle cx="50" cy="37.5" r="2.4" fill="${E.s}" stroke="${OL}" stroke-width=".8"/>`;
      case 'helm': case 'plume': {
        let s = this.P('M25 48 Q23 18 50 17 Q77 18 75 48 L68 48 Q68 33 50 32 Q32 33 32 48Z', m) +
                `<path d="M50 17 L50 32" stroke="${OL}" stroke-width="1.2"/><rect x="46" y="29" width="8" height="6" rx="2" fill="${E.s}" stroke="${OL}" stroke-width="1"/>` +
                this.P('M25 48 L25 62 Q28 66 33 62 L33 48Z', m, {sw:1.2}) + this.P('M75 48 L75 62 Q72 66 67 62 L67 48Z', m, {sw:1.2});
        if(g==='plume') s = this.P('M48 17 Q60 -2 84 6 Q68 10 62 26Z', E.p) + s;
        else s += `<path d="M50 14 Q50 8 54 6" stroke="${E.glow}" stroke-width="2" fill="none"/>`;
        return s;
      }
      case 'goggles':
        return `<path d="M27 38 Q50 30 73 38" stroke="#2a2f45" stroke-width="3.4" fill="none"/>
          <circle cx="38" cy="34" r="7" fill="#2a2f45" stroke="${OL}" stroke-width="1.2"/><circle cx="62" cy="34" r="7" fill="#2a2f45" stroke="${OL}" stroke-width="1.2"/>
          <circle cx="38" cy="34" r="4.8" fill="${E.glow}"/><circle cx="62" cy="34" r="4.8" fill="${E.glow}"/><circle cx="36.5" cy="32.5" r="1.5" fill="#fff"/><circle cx="60.5" cy="32.5" r="1.5" fill="#fff"/>`;
      case 'visor':
        return `<path d="M27 40 Q50 32 73 40" stroke="#2a2f45" stroke-width="3" fill="none"/>
          <rect x="53" y="40" width="20" height="12" rx="4" fill="${E.glow}" fill-opacity=".55" stroke="${OL}" stroke-width="1.2"/><path d="M56 43 L68 43" stroke="#fff" stroke-width="1.5" opacity=".8" stroke-linecap="round"/>`;
      case 'hat':
        return this.P('M17 33 Q50 20 83 33 Q50 40 17 33Z', E.d) +
          this.P('M29 31 Q34 8 56 -2 Q70 -4 76 4 Q58 8 62 30Z', E.p) +
          `<path d="M29 31 Q50 36 70 30" stroke="${E.s}" stroke-width="4" fill="none"/><path d="M29 31 Q50 36 70 30" stroke="${OL}" stroke-width=".7" fill="none"/>
           <path d="M50 22 l1.6 3.4 l3.6 .5 l-2.6 2.5 l.6 3.6 l-3.2-1.8 l-3.2 1.8 l.6-3.6 l-2.6-2.5 l3.6-.5z" fill="${gold}" stroke="${OL}" stroke-width=".6"/>`;
      case 'circlet':
        return `<path d="M29 36 Q50 28 71 36" stroke="${gold}" stroke-width="3.4" fill="none"/><path d="M29 36 Q50 28 71 36" stroke="${OL}" stroke-width=".6" fill="none"/>
          <path d="M50 27 L54 33 L50 39 L46 33Z" fill="${E.glow}" stroke="${OL}" stroke-width="1"/><circle cx="49" cy="31" r="1.2" fill="#fff"/>`;
      case 'hood':
        return this.P('M22 56 Q18 14 50 12 Q82 14 78 56 Q74 34 50 30 Q26 34 22 56Z', E.d) + `<path d="M24 54 Q22 20 50 16" stroke="${E.glow}" stroke-width="1.4" fill="none" opacity=".7"/>`;
      case 'ninja':
        return this.P('M22 52 Q20 16 50 14 Q80 16 78 52 Q74 38 50 36 Q26 38 22 52Z', '#20202e') +
          this.P('M27 56 Q50 66 73 56 L73 64 Q50 78 27 64Z', '#20202e') +
          `<rect x="30" y="35" width="40" height="6" rx="2" fill="${E.p}" stroke="${OL}" stroke-width="1"/><rect x="45" y="34.4" width="10" height="7.2" rx="1.6" fill="${m}" stroke="${OL}" stroke-width=".8"/>`;
      case 'mask':
        return this.P('M27 55 Q50 66 73 55 L73 65 Q50 80 27 65Z', E.d) + `<path d="M30 58 Q50 69 70 58" stroke="${E.glow}" stroke-width="1.2" fill="none" opacity=".8"/>`;
      case 'halo':
        return `<ellipse cx="50" cy="12" rx="19" ry="5.5" fill="none" stroke="${gold}" stroke-width="3.4"/><ellipse cx="50" cy="12" rx="19" ry="5.5" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/>`;
      case 'haloCrown':
        return `<ellipse cx="50" cy="10" rx="22" ry="6" fill="none" stroke="${gold}" stroke-width="3.4"/><ellipse cx="50" cy="10" rx="22" ry="6" fill="none" stroke="#fff" stroke-width="1" opacity=".8"/>` +
          this.P('M33 30 L35 17 L43 25 L50 12 L57 25 L65 17 L67 30Z', gold);
      case 'crown':
        return this.P('M31 32 L33 14 L42 24 L50 9 L58 24 L67 14 L69 32Z', crownColor) +
          `<circle cx="50" cy="22" r="3" fill="${E.glow}" stroke="${OL}" stroke-width=".9"/><circle cx="37" cy="27" r="1.8" fill="${E.s}"/><circle cx="63" cy="27" r="1.8" fill="${E.s}"/>`;
      case 'horns':
        return this.P('M31 34 Q14 28 18 6 Q30 16 38 28Z', '#ece6d6') + this.P('M69 34 Q86 28 82 6 Q70 16 62 28Z', '#ece6d6');
      case 'cap':
        return this.P('M29 42 Q29 20 50 20 Q71 20 71 42 Q50 34 29 42Z', E.p) +
          this.P('M24 42 Q50 32 76 42 L76 46 Q50 38 24 46Z', E.d, {sw:1.2}) +
          this.P('M66 24 Q86 6 90 18 Q78 16 70 30Z', E.s, {sw:1});
      case 'nurse':
        return this.P('M29 42 Q29 22 50 22 Q71 22 71 42 Q50 34 29 42Z', '#f7f9ff') +
          `<circle cx="50" cy="31" r="5" fill="#e23b55" stroke="${OL}" stroke-width=".8"/><path d="M50 28 V34 M47 31 H53" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`;
      case 'antenna':
        return `<path d="M42 26 Q38 12 34 8 M58 26 Q62 12 66 8" stroke="${this.OL}" stroke-width="3" fill="none"/><path d="M42 26 Q38 12 34 8 M58 26 Q62 12 66 8" stroke="#8892a8" stroke-width="1.4" fill="none"/>
          <circle cx="33" cy="7" r="3.4" fill="${E.glow}" stroke="${OL}" stroke-width="1"/><circle cx="67" cy="7" r="3.4" fill="${E.glow}" stroke="${OL}" stroke-width="1"/>`;
      case 'leaf':
        return this.P('M34 34 Q22 22 30 10 Q44 14 40 32Z', '#4cd36e') + this.P('M66 34 Q78 22 70 10 Q56 14 60 32Z', '#4cd36e') +
          `<path d="M31 14 Q36 22 38 30 M69 14 Q64 22 62 30" stroke="#1d7a3a" stroke-width="1" fill="none"/>`;
      default: return '';
    }
  },

  /* ---------- senjata (di belakang badan) ---------- */
  weaponBack({sp,E,u}){
    const OL = this.OL, m = `url(#${u}m)`;
    const pole = (x) => `<rect x="${x-1.8}" y="14" width="3.6" height="88" rx="1.6" fill="#7a5230" stroke="${OL}" stroke-width="1"/>`;
    switch(sp.w){
      case 'staff':
        return pole(86) + `<circle cx="86" cy="14" r="8" fill="url(#${u}r)"/><circle cx="86" cy="14" r="4.4" fill="${E.glow}" stroke="${OL}" stroke-width="1.1"/><circle cx="84.6" cy="12.6" r="1.4" fill="#fff"/>
          <path d="M79 16 Q80 6 86 6 Q92 6 93 16" stroke="${OL}" stroke-width="3" fill="none"/><path d="M79 16 Q80 6 86 6 Q92 6 93 16" stroke="${E.s}" stroke-width="1.4" fill="none"/>`;
      case 'spear':
        return pole(86) + this.P('M86 -2 L92 18 L86 15 L80 18Z', m);
      case 'trident':
        return pole(86) + this.P('M86 -2 L89 14 M80 4 Q80 16 86 17 Q92 16 92 4 M80 4 L80 -2 M92 4 L92 -2', 'none', {sw:2.6, stroke:E.s}) + `<path d="M80 4 Q80 16 86 17 Q92 16 92 4" stroke="${OL}" stroke-width=".7" fill="none"/>`;
      case 'axe':
        return pole(86) + this.P('M86 8 Q106 6 104 30 Q94 26 86 28Z', m) + `<path d="M90 12 Q98 12 99 24" stroke="${E.glow}" stroke-width="1.4" fill="none"/>`;
      case 'sword':
        return `<g transform="rotate(14 86 70)">` + this.P('M86 22 L91 32 L91 78 L81 78 L81 32Z', m) + `<path d="M86 28 V76" stroke="${E.glow}" stroke-width="1.6" opacity=".9"/>` +
          this.P('M76 78 H96 V83 H76Z', `url(#${u}g)`, {sw:1.1}) + this.P('M83 83 H89 V94 H83Z', '#5a3a20', {sw:1}) + `</g>`;
      case 'great':
        return `<g transform="rotate(12 86 72)">` + this.P('M86 2 L94 16 L94 80 L78 80 L78 16Z', m) + `<path d="M86 10 V78" stroke="${E.glow}" stroke-width="2.4"/><path d="M82 20 V76 M90 20 V76" stroke="#fff" stroke-width=".6" opacity=".6"/>` +
          this.P('M70 80 H102 V86 H70Z', `url(#${u}g)`, {sw:1.2}) + this.P('M82 86 H90 V100 H82Z', '#5a3a20', {sw:1}) + `</g>`;
      case 'dagger':
        return `<g transform="rotate(-18 82 80)">` + this.P('M82 52 L86 60 L86 84 L78 84 L78 60Z', m) + `<path d="M82 58 V82" stroke="${E.glow}" stroke-width="1.3"/>` + this.P('M74 84 H90 V88 H74Z', `url(#${u}g)`, {sw:1}) + this.P('M80 88 H84 V97 H80Z', '#5a3a20', {sw:1}) + `</g>`;
      case 'bow':
        return `<path d="M13 22 Q-6 58 13 96" stroke="${OL}" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="M13 22 Q-6 58 13 96" stroke="#9a6a3a" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <path d="M13 22 L13 96" stroke="${E.soft}" stroke-width="1.1"/><path d="M13 59 L40 59" stroke="${OL}" stroke-width="2.2"/><path d="M13 59 L38 59" stroke="${E.glow}" stroke-width="1"/><path d="M38 56 L44 59 L38 62Z" fill="${E.s}" stroke="${OL}" stroke-width=".8"/>`;
      default: return '';
    }
  },

  /* ---------- senjata (di hadapan badan) ---------- */
  weaponFront({sp,E,u,skin}){
    const OL = this.OL, m = `url(#${u}m)`;
    const hand = (x,y) => `<circle cx="${x}" cy="${y}" r="5" fill="${skin}" stroke="${OL}" stroke-width="1.2"/>`;
    switch(sp.w){
      case 'shield':
        return this.P('M3 62 H36 V84 Q36 98 19.5 106 Q3 98 3 84Z', E.p) + this.P('M7 66 H32 V84 Q32 94 19.5 100 Q7 94 7 84Z', m, {sw:1}) +
          `<path d="M19.5 69 V96 M9 80 H30" stroke="${E.p}" stroke-width="3"/><circle cx="19.5" cy="80" r="4.5" fill="${E.glow}" stroke="${OL}" stroke-width="1.1"/>`;
      case 'orb':
        return `<circle cx="84" cy="68" r="15" fill="url(#${u}r)"/><circle cx="84" cy="68" r="8.5" fill="${E.glow}" stroke="${OL}" stroke-width="1.3"/><circle cx="84" cy="68" r="8.5" fill="url(#${u}r)"/>
          <circle cx="81.5" cy="65.4" r="2.2" fill="#fff"/><ellipse cx="84" cy="68" rx="13" ry="3.6" fill="none" stroke="${E.soft}" stroke-width="1" transform="rotate(-24 84 68)"/>`;
      case 'tome':
        return `<g transform="rotate(-14 80 82)">` + this.P('M66 70 H94 V98 H66Z', E.d) + this.P('M69 73 H91 V95 H69Z', '#f6ecd2', {sw:.8}) +
          `<path d="M72 80 H88 M72 84 H88 M72 88 H84" stroke="#9a8a6a" stroke-width="1"/><circle cx="80" cy="78" r="3" fill="${E.glow}"/></g>`;
      case 'fist':
        return [[15,93],[85,93]].map(([x,y]) =>
          `<circle cx="${x}" cy="${y}" r="10" fill="${m}" stroke="${OL}" stroke-width="1.4"/><path d="M${x-7} ${y-3} H${x+7}" stroke="${E.glow}" stroke-width="2.4"/>
           <path d="M${x-6} ${y-9} v-3 M${x-2} ${y-10} v-3 M${x+2} ${y-10} v-3 M${x+6} ${y-9} v-3" stroke="${OL}" stroke-width="2" stroke-linecap="round"/>`).join('');
      case 'sword': case 'great': case 'staff': case 'spear': case 'trident': case 'axe':
        return hand(86, sp.w==='great'||sp.w==='sword' ? 86 : 78);
      case 'dagger':
        return hand(82, 86);
      case 'bow':
        return hand(13, 59);
      default: return '';
    }
  },

  /* ---------- kilauan (UR) ---------- */
  sparkles({E,rank}){
    if(rank < 4) return '';
    const st = (x,y,s) => `<path d="M${x} ${y-s} L${x+s*.3} ${y-s*.3} L${x+s} ${y} L${x+s*.3} ${y+s*.3} L${x} ${y+s} L${x-s*.3} ${y+s*.3} L${x-s} ${y} L${x-s*.3} ${y-s*.3}Z" fill="#fff" class="twinkle"/>`;
    return `<g opacity=".95">${st(14,22,5)}${st(88,34,4)}${st(80,8,3.2)}${st(8,56,3.4)}</g>`;
  },

  /* ============================================================
     MUSUH
     ============================================================ */
  enemy(icon, element, isBoss){
    const E = this.ELE[element] || this.ELE.neutral;
    const u = this.uid(), OL = this.OL;
    const body = this.shade(E.d, .06), rim = E.glow;
    const defs = `
      <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${this.shade(E.p,-.18)}"/><stop offset="1" stop-color="${this.shade(E.d,-.02)}"/></linearGradient>
      <linearGradient id="${u}k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b6478"/><stop offset="1" stop-color="#2d2a36"/></linearGradient>
      <radialGradient id="${u}r" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="${rim}"/><stop offset="1" stop-color="${rim}" stop-opacity="0"/></radialGradient>`;
    const B = `url(#${u}b)`, K = `url(#${u}k)`;
    const P = (d, f, o) => this.P(d, f, o);
    const eyes = (pts, r=3.2, c=rim) => pts.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="${r+2}" fill="url(#${u}r)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${OL}" stroke-width=".9"/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${r*.32}" fill="#fff"/>`).join('');
    const angryEyes = (xl, xr, y, w=9) => `<path d="M${xl-w/2} ${y-3} L${xl+w/2} ${y+1} L${xl+w/2-1} ${y+4} L${xl-w/2} ${y+3}Z" fill="${rim}" stroke="${OL}" stroke-width="1"/><path d="M${xr+w/2} ${y-3} L${xr-w/2} ${y+1} L${xr-w/2+1} ${y+4} L${xr+w/2} ${y+3}Z" fill="${rim}" stroke="${OL}" stroke-width="1"/>`;
    const teeth = (x0, x1, y, n, h=5) => { let s=''; const w=(x1-x0)/n; for(let i=0;i<n;i++) s += `<path d="M${x0+i*w} ${y} l${w/2} ${h} l${w/2} ${-h}Z" fill="#fff" stroke="${OL}" stroke-width=".6"/>`; return s; };
    let g = '';

    switch(icon){
      case '👾': {                                       // glitch invader (pixel)
        const map = ['..x.....x..','...x...x...','..xxxxxxx..','.xx.xxx.xx.','xxxxxxxxxxx','x.xxxxxxx.x','x.x.....x.x','...xx.xx...'];
        const px = 7.4, ox = 50-5.5*px, oy = 26;
        map.forEach((row,j)=>[...row].forEach((c,i)=>{ if(c==='x') g += `<rect x="${ox+i*px}" y="${oy+j*px}" width="${px+.3}" height="${px+.3}" fill="${rim}" stroke="${OL}" stroke-width=".5"/>`; }));
        g += `<rect x="${ox+3*px}" y="${oy+3*px}" width="${px}" height="${px}" fill="#0d0d18"/><rect x="${ox+7*px}" y="${oy+3*px}" width="${px}" height="${px}" fill="#0d0d18"/>`;
        g += `<rect x="12" y="34" width="22" height="3" fill="${E.s}" opacity=".6"/><rect x="62" y="58" width="26" height="3" fill="${E.s}" opacity=".6"/>`;
        break; }
      case '🦇':
        g += P('M50 38 Q38 14 4 22 Q14 34 10 52 Q22 44 28 56 Q36 46 44 62Z', B) + P('M50 38 Q62 14 96 22 Q86 34 90 52 Q78 44 72 56 Q64 46 56 62Z', B);
        g += P('M36 36 L38 18 L46 30Z', B) + P('M64 36 L62 18 L54 30Z', B);
        g += P('M50 28 Q64 28 64 44 Q64 62 50 66 Q36 62 36 44 Q36 28 50 28Z', K);
        g += eyes([[43,43],[57,43]], 3.2, '#ff4b4b') + teeth(43,57,56,3,5);
        break;
      case '🐺':
        g += P('M20 60 L12 22 L34 34 L50 28 L66 34 L88 22 L80 60 Q66 84 50 86 Q34 84 20 60Z', K);
        g += P('M34 52 Q50 44 66 52 Q66 78 50 82 Q34 78 34 52Z', '#cfc9d8') + P('M44 62 L50 68 L56 62 Q50 58 44 62Z', '#16121c');
        g += angryEyes(38, 62, 44, 11) + teeth(42,58,72,4,6);
        g += `<path d="M24 30 L30 40 M76 30 L70 40" stroke="${rim}" stroke-width="2.4" opacity=".8"/>`;
        break;
      case '🤖':
        g += `<path d="M50 18 V28" stroke="${OL}" stroke-width="3"/><circle cx="50" cy="16" r="4" fill="${rim}" stroke="${OL}" stroke-width="1"/>`;
        g += P('M22 36 Q22 26 34 26 L66 26 Q78 26 78 36 L78 62 Q78 72 66 72 L34 72 Q22 72 22 62Z', K);
        g += `<rect x="28" y="36" width="44" height="22" rx="8" fill="#0b0d16" stroke="${OL}" stroke-width="1.2"/>`;
        g += `<circle cx="50" cy="47" r="9" fill="url(#${u}r)"/><circle cx="50" cy="47" r="6" fill="#ff3b3b" stroke="${OL}" stroke-width="1"/><circle cx="48" cy="45" r="1.8" fill="#fff"/>`;
        g += `<path d="M36 64 H64 M38 68 H62" stroke="${OL}" stroke-width="1.6"/>` + P('M10 44 H22 V58 H10Z', K) + P('M78 44 H90 V58 H78Z', K);
        g += P('M34 72 L30 90 H44 L42 72Z', K) + P('M66 72 L70 90 H56 L58 72Z', K);
        break;
      case '🐍':
        g += P('M30 92 Q10 80 30 70 Q50 62 70 70 Q90 80 70 92Z', B);
        g += P('M50 70 Q36 66 34 50 Q16 40 22 24 Q50 4 78 24 Q84 40 66 50 Q64 66 50 70Z', B);
        g += `<path d="M30 30 Q50 22 70 30" stroke="${E.s}" stroke-width="2" fill="none" opacity=".7"/>`;
        g += P('M42 36 Q50 30 58 36 Q60 50 50 54 Q40 50 42 36Z', '#c8d56a', {sw:1.1});
        g += eyes([[43,42],[57,42]], 2.8, '#ffe14a') + `<path d="M50 54 V64 M50 64 l-3 4 M50 64 l3 4" stroke="#ff3b5c" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
        break;
      case '🕷️':
        g += [-1,1].map(m => [[-18,-14],[-30,0],[-28,14],[-20,26]].map(([dx,dy],i) =>
          `<path d="M${50+m*8} ${50+dy*.3} Q${50+m*(-dx)*.9} ${28+dy*1.1-10} ${50+m*(-dx)*1.5} ${50+dy*1.4+6}" stroke="${OL}" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M${50+m*8} ${50+dy*.3} Q${50+m*(-dx)*.9} ${28+dy*1.1-10} ${50+m*(-dx)*1.5} ${50+dy*1.4+6}" stroke="${this.shade(E.p,-.1)}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('')).join('');
        g += `<ellipse cx="50" cy="66" rx="20" ry="18" fill="${B}" stroke="${OL}" stroke-width="1.4"/><path d="M50 52 V80 M40 60 Q50 66 60 60" stroke="${rim}" stroke-width="1.6" fill="none" opacity=".8"/>`;
        g += `<circle cx="50" cy="44" r="13" fill="${K}" stroke="${OL}" stroke-width="1.4"/>` + eyes([[44,41],[56,41]], 2.8, '#ff3b3b') + eyes([[47,47],[53,47]], 1.6, '#ff3b3b') + `<path d="M45 52 l-2 6 M55 52 l2 6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
        break;
      case '🦂':
        g += P('M50 80 Q8 84 12 44 Q14 28 30 26 Q22 38 26 52 Q30 70 50 66Z', B);
        g += P('M50 80 Q92 84 88 44 Q86 28 70 26 Q78 38 74 52 Q70 70 50 66Z', B).replace('<path', '<path opacity="0"');
        g += P('M38 60 Q50 54 62 60 L66 82 Q50 90 34 82Z', B);
        g += P('M34 26 Q10 22 12 44 L28 40 Q26 30 34 26Z', K) + P('M66 26 Q90 22 88 44 L72 40 Q74 30 66 26Z', K);
        g += P('M60 64 Q92 62 84 30 Q80 12 66 10 L62 18 Q74 20 74 34 Q76 52 58 54Z', B) + P('M62 6 L72 10 L64 20Z', '#ff5a5a');
        g += eyes([[44,68],[56,68]], 2.6, '#ff3b3b');
        break;
      case '🐗':
        g += P('M22 40 Q16 16 34 22 L44 30 L56 30 L66 22 Q84 16 78 40 Q86 64 66 80 Q50 90 34 80 Q14 64 22 40Z', K);
        g += P('M36 56 Q50 48 64 56 Q66 76 50 80 Q34 76 36 56Z', '#c99b78') + `<ellipse cx="44" cy="66" rx="2.6" ry="3.4" fill="#2a1410"/><ellipse cx="56" cy="66" rx="2.6" ry="3.4" fill="#2a1410"/>`;
        g += P('M30 70 Q20 62 14 46 Q26 54 34 62Z', '#f1ead8') + P('M70 70 Q80 62 86 46 Q74 54 66 62Z', '#f1ead8');
        g += angryEyes(38, 62, 44, 10);
        break;
      case '🐉': case '🦖': {
        const rex = icon === '🦖';
        g += P('M18 54 L8 18 L30 34 L36 24 L50 28 L64 24 L70 34 L92 18 L82 54 Q76 82 50 88 Q24 82 18 54Z', rex ? '#4f7a3a' : B);
        g += `<path d="M30 34 L26 22 M50 28 L50 14 M70 34 L74 22" stroke="${rim}" stroke-width="3" stroke-linecap="round"/>`;
        g += P('M28 56 Q50 46 72 56 Q76 78 50 84 Q24 78 28 56Z', rex ? '#b6d08a' : '#d8a35a');
        g += angryEyes(36, 64, 42, 12);
        g += `<ellipse cx="43" cy="62" rx="2" ry="2.8" fill="#2a1410"/><ellipse cx="57" cy="62" rx="2" ry="2.8" fill="#2a1410"/>`;
        g += teeth(32, 68, 74, 6, 6);
        if(!rex) g += `<path d="M30 80 Q26 92 38 96 M70 80 Q74 92 62 96" stroke="${rim}" stroke-width="2.4" fill="none" opacity=".8"/>`;
        break; }
      case '🧊':
        g += P('M20 36 L50 20 L80 36 L80 70 L50 86 L20 70Z', `url(#${u}b)`, {stroke:E.soft}) + P('M20 36 L50 52 L80 36 M50 52 V86', 'none', {stroke:E.soft, sw:1.2});
        g += P('M20 36 L50 20 L80 36 L50 52Z', E.s, {sw:1, op:.35});
        g += angryEyes(36, 64, 60, 10) + `<path d="M40 74 H60" stroke="${OL}" stroke-width="2"/>`;
        g += `<path d="M14 54 L6 44 L20 46Z M86 54 L94 44 L80 46Z" fill="${E.soft}" stroke="${OL}" stroke-width="1"/>`;
        break;
      case '🐧':
        g += P('M50 12 Q80 14 80 50 Q82 82 50 90 Q18 82 20 50 Q20 14 50 12Z', '#1c2336');
        g += P('M50 38 Q70 40 70 62 Q70 82 50 86 Q30 82 30 62 Q30 40 50 38Z', '#e9f3ff');
        g += angryEyes(40, 60, 34, 9) + P('M42 44 L58 44 L50 54Z', '#ff9d2e', {sw:1.1});
        g += P('M20 52 L8 68 L26 70Z', '#1c2336') + P('M80 52 L92 68 L74 70Z', '#1c2336');
        g += `<path d="M30 14 L26 2 M50 12 L50 -2 M70 14 L74 2" stroke="${E.s}" stroke-width="4" stroke-linecap="round"/>`;
        break;
      case '🦉':
        g += P('M10 50 Q4 28 24 30 L32 62 Q14 74 10 50Z', K) + P('M90 50 Q96 28 76 30 L68 62 Q86 74 90 50Z', K);
        g += P('M50 16 Q76 14 74 46 Q76 82 50 90 Q24 82 26 46 Q24 14 50 16Z', '#6a5a78');
        g += P('M28 22 L24 6 L38 18Z', '#6a5a78') + P('M72 22 L76 6 L62 18Z', '#6a5a78');
        g += `<circle cx="38" cy="44" r="12" fill="#f6efd0" stroke="${OL}" stroke-width="1.3"/><circle cx="62" cy="44" r="12" fill="#f6efd0" stroke="${OL}" stroke-width="1.3"/>`;
        g += eyes([[38,44],[62,44]], 5.6, '#ffcf3a') + `<circle cx="38" cy="44" r="2.4" fill="#111"/><circle cx="62" cy="44" r="2.4" fill="#111"/>`;
        g += P('M46 56 L54 56 L50 66Z', '#ff9d2e', {sw:1.1}) + `<path d="M34 74 l4 6 l4 -6 M46 78 l4 6 l4 -6 M58 74 l4 6 l4 -6" stroke="${E.soft}" stroke-width="1.4" fill="none" opacity=".6"/>`;
        break;
      case '👻':
        g += P('M20 50 Q18 14 50 12 Q82 14 80 50 L80 88 L70 80 L60 90 L50 80 L40 90 L30 80 L20 88Z', 'rgba(220,235,255,.92)', {stroke:E.soft});
        g += `<ellipse cx="38" cy="44" rx="7" ry="9" fill="#0b0f26"/><ellipse cx="62" cy="44" rx="7" ry="9" fill="#0b0f26"/>` + eyes([[38,46],[62,46]], 2.4, rim);
        g += `<ellipse cx="50" cy="66" rx="9" ry="7" fill="#0b0f26"/><path d="M12 56 Q4 62 8 74 M88 56 Q96 62 92 74" stroke="${E.soft}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`;
        break;
      case '❄️': {
        let arms = '';
        for(let a=0;a<6;a++){ arms += `<g transform="rotate(${a*60} 50 50)"><path d="M50 50 V8" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M50 50 V8 M50 22 L40 12 M50 22 L60 12 M50 34 L42 26 M50 34 L58 26" stroke="${E.soft}" stroke-width="3.4" stroke-linecap="round" fill="none"/></g>`; }
        g += arms + `<circle cx="50" cy="50" r="17" fill="url(#${u}b)" stroke="${E.soft}" stroke-width="2"/>` + angryEyes(43, 57, 48, 7) + `<path d="M44 58 Q50 54 56 58" stroke="${OL}" stroke-width="1.6" fill="none"/>`;
        break; }
      case '🧙':
        g += P('M12 98 Q14 54 50 46 Q86 54 88 98Z', E.d) + P('M20 52 Q50 -4 80 52 Q50 34 20 52Z', E.p);
        g += P('M30 54 Q50 36 70 54 L66 68 Q50 76 34 68Z', '#0b0814') + eyes([[42,57],[58,57]], 3.2, '#ff5af0');
        g += `<rect x="86" y="24" width="4" height="74" rx="2" fill="#7a5230" stroke="${OL}" stroke-width="1"/><circle cx="88" cy="20" r="8" fill="url(#${u}r)"/><circle cx="88" cy="20" r="4.4" fill="${rim}" stroke="${OL}" stroke-width="1"/>`;
        g += `<path d="M34 76 Q50 84 66 76" stroke="${rim}" stroke-width="1.6" fill="none" opacity=".8"/>`;
        break;
      case '🔥':
        g += `<path d="M50 4 Q74 24 66 40 Q86 34 80 62 Q84 88 50 94 Q16 88 20 62 Q14 34 34 40 Q26 24 50 4Z" fill="${E.p}" stroke="${OL}" stroke-width="1.4"/>`;
        g += `<path d="M50 24 Q66 42 60 54 Q74 56 68 72 Q64 86 50 86 Q36 86 32 72 Q26 56 40 54 Q34 42 50 24Z" fill="${E.s}"/><path d="M50 46 Q58 58 54 66 Q60 70 56 78 Q50 82 44 78 Q40 70 46 66 Q42 58 50 46Z" fill="#fff6c8"/>`;
        g += angryEyes(40, 60, 62, 9);
        break;
      case '😈':
        g += P('M14 38 Q6 12 28 8 Q28 24 36 32Z', '#f1ead8') + P('M86 38 Q94 12 72 8 Q72 24 64 32Z', '#f1ead8');
        g += P('M18 46 Q18 22 50 22 Q82 22 82 46 Q82 82 50 88 Q18 82 18 46Z', '#7a2fb8');
        g += `<path d="M24 36 Q50 26 76 36" stroke="#4a1a78" stroke-width="3" fill="none"/>` + angryEyes(36, 64, 46, 12) + `<circle cx="36" cy="48" r="2" fill="#ffd23a"/><circle cx="64" cy="48" r="2" fill="#ffd23a"/>`;
        g += `<path d="M28 62 Q50 84 72 62 Q50 72 28 62Z" fill="#2a0a1a" stroke="${OL}" stroke-width="1.2"/>` + teeth(33,67,66,6,5);
        break;
      case '🦎':
        g += P('M10 52 L18 24 L30 38 L40 20 L50 34 L60 20 L70 38 L82 24 L90 52 Q86 82 50 88 Q14 82 10 52Z', '#3d8f4a');
        g += P('M26 56 Q50 46 74 56 Q72 78 50 80 Q28 78 26 56Z', '#bde07a');
        g += `<circle cx="34" cy="42" r="9" fill="#ffe14a" stroke="${OL}" stroke-width="1.3"/><circle cx="66" cy="42" r="9" fill="#ffe14a" stroke="${OL}" stroke-width="1.3"/><rect x="33" y="35" width="2.6" height="14" rx="1.3" fill="#111"/><rect x="65.4" y="35" width="2.6" height="14" rx="1.3" fill="#111"/>`;
        g += `<path d="M34 68 Q50 76 66 68" stroke="${OL}" stroke-width="1.8" fill="none"/><path d="M44 74 Q50 84 56 74" fill="#ff5a7a" stroke="${OL}" stroke-width="1"/>`;
        break;
      case '💀':
        g += P('M20 48 Q18 12 50 12 Q82 12 80 48 Q80 62 70 66 L70 80 L30 80 L30 66 Q20 62 20 48Z', '#ece6d6');
        g += `<path d="M30 80 V70 M40 80 V70 M50 80 V70 M60 80 V70 M70 80 V70" stroke="${OL}" stroke-width="1.4"/>`;
        g += `<ellipse cx="38" cy="46" rx="9.5" ry="11" fill="#0b0b14" stroke="${OL}" stroke-width="1.2"/><ellipse cx="62" cy="46" rx="9.5" ry="11" fill="#0b0b14" stroke="${OL}" stroke-width="1.2"/>` + eyes([[38,48],[62,48]], 3, rim);
        g += P('M46 58 L54 58 L50 66Z', '#0b0b14', {sw:1}) + `<path d="M26 28 L36 34 M74 28 L64 34 M34 20 L40 30" stroke="#a89f88" stroke-width="1.3" fill="none"/>`;
        break;
      case '👑':
        g += P('M10 100 Q12 64 50 60 Q88 64 90 100Z', E.d) + `<path d="M24 100 Q30 76 50 72 Q70 76 76 100" stroke="${rim}" stroke-width="1.6" fill="none" opacity=".7"/>`;
        g += P('M18 40 Q10 14 30 8 Q30 24 36 32Z', '#1c1428') + P('M82 40 Q90 14 70 8 Q70 24 64 32Z', '#1c1428');
        g += P('M22 50 Q22 28 50 28 Q78 28 78 50 Q78 74 50 80 Q22 74 22 50Z', '#4a3f66');
        g += angryEyes(38, 62, 52, 11) + `<path d="M40 68 Q50 74 60 68" stroke="${OL}" stroke-width="2" fill="none"/>` + teeth(42,58,68,4,4);
        g += P('M28 30 L30 10 L40 22 L50 4 L60 22 L70 10 L72 30Z', `#ffcc33`) + `<circle cx="50" cy="20" r="3" fill="${rim}" stroke="${OL}" stroke-width=".9"/>`;
        break;
      case '🕳️':
        g += `<circle cx="50" cy="50" r="42" fill="url(#${u}r)" opacity=".5"/>`;
        for(let i=0;i<4;i++) g += `<ellipse cx="50" cy="50" rx="${40-i*8}" ry="${18-i*3}" fill="none" stroke="${i%2?E.s:rim}" stroke-width="${3.4-i*.5}" opacity="${.9-i*.12}" transform="rotate(${-25+i*38} 50 50)"/>`;
        g += `<circle cx="50" cy="50" r="15" fill="#05010d" stroke="${OL}" stroke-width="1.4"/>` + `<ellipse cx="50" cy="50" rx="8" ry="5" fill="${rim}"/><ellipse cx="50" cy="50" rx="2.4" ry="5" fill="#05010d"/>`;
        break;
      case '👁️':
        g += [[18,82],[50,92],[82,82]].map(([x,y],i)=>`<path d="M${x} ${y} Q${x+(i-1)*-10} ${y-22} ${50+(i-1)*14} 62" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${x} ${y} Q${x+(i-1)*-10} ${y-22} ${50+(i-1)*14} 62" stroke="${this.shade(E.p,-.1)}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('');
        g += P('M6 50 Q50 6 94 50 Q50 94 6 50Z', '#f6f0f0') + `<path d="M14 46 Q24 40 30 44 M80 56 Q72 62 66 58 M34 66 Q42 62 44 66" stroke="#d9435a" stroke-width="1.2" fill="none" opacity=".8"/>`;
        g += `<circle cx="50" cy="50" r="21" fill="url(#${u}r)"/><circle cx="50" cy="50" r="17" fill="${rim}" stroke="${OL}" stroke-width="1.4"/><ellipse cx="50" cy="50" rx="5" ry="14" fill="#0b0814"/><circle cx="44" cy="43" r="3.6" fill="#fff"/>`;
        break;
      case '🌌':
        g += `<circle cx="50" cy="50" r="42" fill="#0c0a24" stroke="${rim}" stroke-width="2"/><circle cx="50" cy="50" r="42" fill="url(#${u}r)" opacity=".35"/>`;
        g += `<ellipse cx="50" cy="50" rx="36" ry="10" fill="none" stroke="${E.s}" stroke-width="2.4" opacity=".85" transform="rotate(-30 50 50)"/><ellipse cx="50" cy="50" rx="30" ry="7" fill="none" stroke="${rim}" stroke-width="2" opacity=".8" transform="rotate(35 50 50)"/>`;
        g += `<g fill="#fff"><circle cx="24" cy="30" r="1.4"/><circle cx="74" cy="24" r="1.2"/><circle cx="80" cy="66" r="1.5"/><circle cx="30" cy="74" r="1.1"/><circle cx="60" cy="82" r="1"/><circle cx="40" cy="20" r="1"/></g>`;
        g += angryEyes(40, 60, 48, 11) + `<circle cx="50" cy="66" r="5" fill="${rim}" opacity=".8"/>`;
        break;
      case '👹':
        g += P('M12 42 Q4 14 24 6 Q26 24 34 32Z', '#f1ead8') + P('M88 42 Q96 14 76 6 Q74 24 66 32Z', '#f1ead8');
        g += P('M14 48 Q14 20 50 20 Q86 20 86 48 Q86 84 50 90 Q14 84 14 48Z', '#c8302a');
        g += `<path d="M22 34 Q50 24 78 34" stroke="#7a1410" stroke-width="3" fill="none"/>` + angryEyes(34, 66, 46, 14) + `<circle cx="34" cy="49" r="2.4" fill="#ffd23a"/><circle cx="66" cy="49" r="2.4" fill="#ffd23a"/>`;
        g += `<path d="M26 66 Q50 90 74 66 Q50 74 26 66Z" fill="#2a0a0a" stroke="${OL}" stroke-width="1.3"/>` + teeth(32,68,70,6,5) + P('M30 70 L26 86 L38 74Z', '#fff', {sw:1}) + P('M70 70 L74 86 L62 74Z', '#fff', {sw:1});
        break;
      case '🗿':
        g += P('M20 28 Q20 14 34 14 L66 14 Q80 14 80 28 L84 70 Q84 90 66 90 L34 90 Q16 90 16 70Z', '#8d887b');
        g += `<path d="M30 20 L36 34 L30 44 M70 22 L64 36 L72 48" stroke="${OL}" stroke-width="1.3" fill="none" opacity=".6"/>`;
        g += P('M26 40 L44 44 L42 54 L26 50Z', '#1a1812') + P('M74 40 L56 44 L58 54 L74 50Z', '#1a1812') + eyes([[34,48],[66,48]], 2.8, rim);
        g += P('M42 56 L58 56 L56 70 L44 70Z', '#6f6a5e') + `<path d="M40 80 H60" stroke="${OL}" stroke-width="2.4"/><circle cx="30" cy="80" r="2.6" fill="#5d9a52"/>`;
        break;
      default:
        return null;
    }
    const scale = isBoss ? 1 : 1;
    return this.wrap(`<g class="art-char" transform="translate(0,2)">${g}</g>`, defs, 'art-enemy');
  }
};

/* ============================================================
   PET - 6 pet (neon_fox, aqua_slime, ember_drake, stone_turtle, star_fairy, void_cat)
   ============================================================ */
Art.pet = function(id){
  const OL = this.OL, u = this.uid(), sh = (c,a)=>this.shade(c,a);
  const P = (d,f,o)=>this.P(d,f,o);
  const grad = (k,c)=>`<linearGradient id="${u}${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sh(c,.12)}"/><stop offset="1" stop-color="${sh(c,-.14)}"/></linearGradient>`;
  const eye = (x,y,r=3,c='#111',hl=true)=>`<g class="eyes"><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>${hl?`<circle cx="${x-r*.3}" cy="${y-r*.35}" r="${r*.38}" fill="#fff"/>`:''}</g>`;
  let defs = '', g = '';
  switch(id){
    case 'neon_fox': {
      const c = '#ff9a3c', w = '#fff3e0', n = '#38f0ff';
      defs = grad('b',c)+grad('t','#ff7a1c');
      g += P('M70 70 Q98 62 92 34 Q84 52 66 56Z', `url(#${u}t)`) + P('M90 38 Q92 48 86 54 Q80 50 84 44Z', w,{sw:.8});
      g += P('M24 66 Q22 90 50 90 Q78 90 76 66 Q74 50 50 50 Q26 50 24 66Z', `url(#${u}b)`);
      g += P('M40 74 Q50 92 60 74 Q50 66 40 74Z', w,{sw:.8});
      g += P('M16 42 L22 12 L40 30Z', `url(#${u}b)`) + P('M84 42 L78 12 L60 30Z', `url(#${u}b)`);
      g += P('M22 30 L24 20 L32 28Z', '#2a1a2e',{sw:0}) + P('M78 30 L76 20 L68 28Z', '#2a1a2e',{sw:0});
      g += P('M12 50 Q12 28 50 28 Q88 28 88 50 Q88 70 50 72 Q12 70 12 50Z', `url(#${u}b)`);
      g += P('M12 52 Q30 50 40 62 Q50 72 60 62 Q70 50 88 52 Q86 70 50 72 Q14 70 12 52Z', w,{sw:0});
      g += eye(34,50,3.4)+eye(66,50,3.4);
      g += `<ellipse cx="50" cy="60" rx="3.2" ry="2.4" fill="#2a1a2e"/>`;
      g += `<path d="M44 40 L50 34 L56 40" stroke="${n}" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="50" cy="34" r="2" fill="${n}"/>`;
      break; }
    case 'aqua_slime': {
      const c = '#3aa8ff';
      defs = `<radialGradient id="${u}b" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#9be3ff"/><stop offset=".6" stop-color="${c}"/><stop offset="1" stop-color="#1a54c0"/></radialGradient>`;
      g += P('M50 20 Q56 12 50 8 Q44 12 50 20Z', '#9be3ff',{sw:.9});
      g += `<g opacity=".92">` + P('M14 74 Q10 46 36 32 Q50 24 64 32 Q90 46 86 74 Q88 90 50 90 Q12 90 14 74Z', `url(#${u}b)`) + `</g>`;
      g += `<ellipse cx="34" cy="42" rx="9" ry="5" fill="#fff" opacity=".5" transform="rotate(-25 34 42)"/><circle cx="26" cy="56" r="2.2" fill="#fff" opacity=".45"/>`;
      g += eye(36,64,4.2,'#10204a')+eye(64,64,4.2,'#10204a');
      g += `<path d="M44 74 Q50 80 56 74" stroke="#10204a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      g += `<circle cx="28" cy="72" r="3.4" fill="#ff8fb0" opacity=".55"/><circle cx="72" cy="72" r="3.4" fill="#ff8fb0" opacity=".55"/>`;
      break; }
    case 'ember_drake': {
      const c = '#e8452c', b = '#ffd27a';
      defs = grad('b',c)+grad('w','#8a1f1a');
      g += P('M24 56 Q2 40 8 16 Q26 24 40 44Z', `url(#${u}w)`) + P('M76 56 Q98 40 92 16 Q74 24 60 44Z', `url(#${u}w)`);
      g += P('M72 78 Q96 84 90 62 Q86 72 74 70Z', `url(#${u}b)`) + `<path d="M90 64 Q96 56 94 52 Q90 58 88 62Z" fill="#ffb02e"/>`;
      g += P('M26 70 Q22 92 50 92 Q78 92 74 70 Q70 54 50 54 Q30 54 26 70Z', `url(#${u}b)`);
      g += P('M40 70 Q50 90 60 70 Q50 62 40 70Z', b,{sw:.8});
      g += P('M22 40 L14 14 L38 28Z', b) + P('M78 40 L86 14 L62 28Z', b);
      g += P('M14 48 Q14 26 50 26 Q86 26 86 48 Q86 68 50 70 Q14 68 14 48Z', `url(#${u}b)`);
      g += P('M34 56 Q50 70 66 56 Q50 62 34 56Z', b,{sw:0});
      g += eye(34,46,3.6,'#2a0d0d') + eye(66,46,3.6,'#2a0d0d');
      g += `<ellipse cx="44" cy="58" rx="1.5" ry="1" fill="#2a0d0d"/><ellipse cx="56" cy="58" rx="1.5" ry="1" fill="#2a0d0d"/>`;
      g += `<path d="M30 34 L36 38 M70 34 L64 38" stroke="#2a0d0d" stroke-width="2" stroke-linecap="round"/>`;
      g += `<path d="M62 62 Q70 68 66 56Z" fill="#ffb02e" opacity=".0"/>`;
      break; }
    case 'stone_turtle': {
      const c = '#6fae5a';
      defs = grad('b',c)+grad('s','#8d8a7e');
      g += P('M18 82 L28 88 L34 76Z', `url(#${u}b)`) + P('M82 82 L72 88 L66 76Z', `url(#${u}b)`);
      g += P('M6 54 Q6 40 24 44 L26 62 Q8 66 6 54Z', `url(#${u}b)`);
      g += P('M10 50 Q4 44 12 42', '#000',{sw:0});
      g += P('M16 72 Q10 30 50 24 Q90 30 84 72 Q84 86 50 86 Q16 86 16 72Z', `url(#${u}s)`);
      g += `<path d="M50 24 V86 M30 36 L34 62 L50 52 L66 62 L70 36 M34 62 L30 82 M66 62 L70 82 M50 52 L50 40" stroke="${OL}" stroke-width="1.4" fill="none" opacity=".7"/>`;
      g += `<circle cx="38" cy="44" r="2" fill="#5d9a52"/><circle cx="64" cy="70" r="2.6" fill="#5d9a52"/><path d="M58 32 q4 -6 8 0" stroke="#5d9a52" stroke-width="2" fill="none"/>`;
      g += P('M4 58 Q2 46 16 48 Q26 54 18 64 Q8 68 4 58Z', `url(#${u}b)`,{sw:0});
      g += P('M6 60 Q4 46 18 46 Q30 50 26 64 Q14 72 6 60Z', `url(#${u}b)`);
      g += eye(15,53,2.8) + `<path d="M12 62 Q18 65 22 61" stroke="${OL}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
      break; }
    case 'star_fairy': {
      const c = '#ffe27a';
      defs = `<radialGradient id="${u}b" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
      g += `<g opacity=".85">` + P('M50 54 Q12 20 10 52 Q12 70 46 62Z', '#bdeaff',{sw:1}) + P('M50 54 Q88 20 90 52 Q88 70 54 62Z', '#bdeaff',{sw:1}) + P('M48 62 Q22 82 30 90 Q46 86 50 64Z', '#d6c8ff',{sw:1}) + P('M52 62 Q78 82 70 90 Q54 86 50 64Z', '#d6c8ff',{sw:1}) + `</g>`;
      g += P('M50 8 L58 26 L78 28 L63 41 L68 60 L50 50 L32 60 L37 41 L22 28 L42 26Z', `url(#${u}b)`);
      g += eye(43,36,2.6,'#5a3a10') + eye(57,36,2.6,'#5a3a10');
      g += `<path d="M46 43 Q50 47 54 43" stroke="#5a3a10" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
      g += `<circle cx="40" cy="42" r="2.4" fill="#ff8fb0" opacity=".6"/><circle cx="60" cy="42" r="2.4" fill="#ff8fb0" opacity=".6"/>`;
      g += `<g class="twinkle"><path d="M16 20 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" fill="#fff"/></g><g class="twinkle" style="animation-delay:.7s"><path d="M84 74 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6Z" fill="#fff"/></g>`;
      break; }
    case 'void_cat': {
      const c = '#3b2a63';
      defs = grad('b',c)+`<radialGradient id="${u}r" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d9a6ff"/><stop offset="1" stop-color="#d9a6ff" stop-opacity="0"/></radialGradient>`;
      g += `<circle cx="50" cy="56" r="44" fill="url(#${u}r)" opacity=".25"/>`;
      g += P('M68 82 Q98 86 92 52 Q90 66 74 70Z', `url(#${u}b)`);
      g += P('M26 70 Q22 92 50 92 Q78 92 74 70 Q70 54 50 54 Q30 54 26 70Z', `url(#${u}b)`);
      g += P('M16 44 L20 10 L42 28Z', `url(#${u}b)`) + P('M84 44 L80 10 L58 28Z', `url(#${u}b)`);
      g += P('M22 32 L22 20 L32 28Z', '#c07aff',{sw:0}) + P('M78 32 L78 20 L68 28Z', '#c07aff',{sw:0});
      g += P('M12 50 Q12 26 50 26 Q88 26 88 50 Q88 70 50 72 Q12 70 12 50Z', `url(#${u}b)`);
      g += `<g class="eyes"><ellipse cx="33" cy="48" rx="6" ry="6.6" fill="#e8c8ff"/><ellipse cx="67" cy="48" rx="6" ry="6.6" fill="#e8c8ff"/><ellipse cx="33" cy="48" rx="1.8" ry="5.4" fill="#1a0f30"/><ellipse cx="67" cy="48" rx="1.8" ry="5.4" fill="#1a0f30"/></g>`;
      g += `<path d="M47 58 L53 58 L50 62Z" fill="#c07aff"/><path d="M50 62 Q46 67 42 64 M50 62 Q54 67 58 64" stroke="#c07aff" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
      g += `<g class="twinkle"><circle cx="14" cy="30" r="2" fill="#d9a6ff"/></g><g class="twinkle" style="animation-delay:.9s"><circle cx="88" cy="22" r="1.6" fill="#fff"/></g>`;
      break; }
    default: return null;
  }
  return this.wrap(`<g class="art-char">${g}</g>`, defs, 'art-pet');
};
