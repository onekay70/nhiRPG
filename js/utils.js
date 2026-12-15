const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const ri = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
const pick = a => a[Math.floor(Math.random()*a.length)];
const chance = p => Math.random() < p;
const clamp = (v,a,b) => Math.max(a, Math.min(b,v));

let _uidSeq = 0;
const uid = (p='u') => p + Date.now().toString(36) + (_uidSeq++).toString(36) + ri(1000,9999).toString(36);

function fmt(n){
  n = Math.floor(n||0);
  if (n < 1000) return ''+n;
  const u = ['k','M','B','T','Q']; let i = -1;
  while (n >= 1000 && i < u.length-1){ n /= 1000; i++; }
  return (n < 10 ? n.toFixed(1) : Math.floor(n)) + u[i];
}
const todayKey = () => new Date().toLocaleDateString('en-CA');
const hhmmss = ms => {
  const s = Math.floor(ms/1000);
  return [Math.floor(s/3600), Math.floor(s%3600/60), s%60].map(v=>String(v).padStart(2,'0')).join(':');
};

function log(msg, cls=''){
  const box = $('#log'); if(!box) return;
  const p = document.createElement('p');
  p.className = cls; p.innerHTML = msg;
  box.appendChild(p); box.scrollTop = box.scrollHeight;
  while (box.children.length > 60) box.removeChild(box.firstChild);
}
const clearLog = () => { const b=$('#log'); if(b) b.innerHTML=''; };

function toast(msg, ms=1800){
  const wrap = $('#toastWrap');
  while(wrap.children.length >= 3) wrap.firstChild.remove();      // jangan menimbun
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(()=>t.classList.add('out'), Math.max(0, ms-250));
  setTimeout(()=>t.remove(), ms);
}
function openModal(html){
  const m = $('#modal');
  m.innerHTML = `<button class="modal-x" aria-label="Tutup" onclick="closeModal()">✕</button>` + html;
  m.scrollTop = 0;
  const wrap = $('#modalWrap');
  if(!wrap.classList.contains('show') && typeof Audio !== 'undefined' && Audio.play) Audio.play('open');
  wrap.classList.add('show');
}
function closeModal(){ $('#modalWrap').classList.remove('show'); }
function alertModal(title, text){
  openModal(`<h2>${title}</h2><p class="hint" style="font-size:12px">${text}</p>
    <button class="btn primary mt" onclick="closeModal()">OK</button>`);
}
function flash(){
  const a = $('#arena'); if(!a) return;
  const f = document.createElement('div'); f.className='flash';
  a.appendChild(f); setTimeout(()=>f.remove(), 700);
}

/* Override Date untuk dev testing (fake clock) */
const realDateNow = Date.now;
const realNewDate = Date;
function getNow(){
  return (game && game._fakeClock) ? game._fakeClock : realDateNow();
}
// Patch Date constructor untuk banner system
const _OrigDate = Date;
window.Date = class extends _OrigDate {
  constructor(...args){
    if(args.length === 0 && game && game._fakeClock){
      super(game._fakeClock);
    } else {
      super(...args);
    }
  }
  static now(){ return getNow(); }
};