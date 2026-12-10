/* Compositor determinístico: renderFrame(f) desenha o frame f (30 fps). */
'use strict';
const FPS = 30, DUR = 128.6, NF_VIDEO = 3784;
const SEG = TL.segments, W = TL.words;
// "Por que" (explicativo) -> "Porque"
for (let i = 0; i + 1 < W.length; i++) if (W[i].w === 'Por' && W[i + 1].w === 'que' && W[i].clip === '04') { W[i].w = 'Porque'; W[i].e = W[i + 1].e; W.splice(i + 1, 1); }
const $ = s => document.querySelector(s);
const layer = $('#layer');

/* ---------- easing ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const p = (t, s, d) => clamp((t - s) / d);
const eo = x => 1 - Math.pow(1 - x, 3);
const eoq = x => 1 - Math.pow(1 - x, 5);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = x => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a, b, x) => a + (b - a) * x;

function mk(html, parent = layer) {
  const d = document.createElement('div'); d.innerHTML = html.trim();
  const el = d.firstChild; parent.appendChild(el); return el;
}
/* entrada/saída padrão: blur + subida + escala */
function fx(el, t, a, b, o = {}) {
  const { dy = 40, dx = 0, sc = .96, blur = 10, din = .5, dout = .35, rot = 0, ease = eo } = o;
  if (t < a || t > b) { el.style.opacity = 0; el.style.visibility = 'hidden'; return 0; }
  const i = ease(p(t, a, din)), out = 1 - eio(p(t, b - dout, dout)), v = Math.min(i, out);
  el.style.visibility = 'visible'; el.style.opacity = v;
  el.style.transform = `translate(${dx * (1 - v)}px,${dy * (1 - v)}px) scale(${sc + (1 - sc) * v}) rotate(${rot * (1 - v)}deg)`;
  el.style.filter = blur && v < 1 ? `blur(${(blur * (1 - v)).toFixed(2)}px)` : 'none';
  return v;
}
/* só entrada (sem saída), retorna progresso */
function pop(el, t, a, o = {}) { return fx(el, t, a, 1e9, o); }

/* ---------- ícones ---------- */
const I = {
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
  spark: '<path fill="currentColor" stroke="none" d="M12 1.5l2.4 8.1 8.1 2.4-8.1 2.4L12 22.5l-2.4-8.1L1.5 12l8.1-2.4z"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  heart: '<path d="M12 20.5s-7.4-4.5-9.3-9C1.3 8 3.4 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.6 0 5.7 3.5 4.3 7-1.9 4.5-9.3 9-9.3 9z"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  flame: '<path d="M12 22c4 0 7-2.8 7-6.8 0-4.2-3.5-6.7-4.5-10.2-2 2-2.5 4-2.5 5.5C10.5 9 9.5 7.5 9.2 6 6.6 8.3 5 11.4 5 15.2 5 19.2 8 22 12 22z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  comment: '<path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-4.6A8.5 8.5 0 1 1 20.5 11.5z"/>',
  send: '<path d="M22 3L10.5 13.5M22 3l-7 18-4.5-7.5L3 9z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.2 2.3 3.7 5"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
  reel: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 8h18M8 3l3 5M14 3l3 5"/><path d="M10 12l5 3-5 3z"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  arrowDown: '<path d="M12 4v16M5 13l7 7 7-7"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
};
const ico = (n, sw = 1.8) => `<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg></span>`;

/* ---------- câmera ---------- */
const MODES = ['hook', 'hook', 'hook', 'top', 'talk', 'top', 'top', 'talk', 'top', 'top', 'phone', 'phone', 'phone',
  'top', 'top', 'top', 'top', 'top', 'top', 'top', 'top', 'top', 'talk', 'top', 'top', 'talk', 'selfie', 'selfie'];
function segIdx(t) { let i = 0; for (let k = 0; k < SEG.length; k++) if (SEG[k].out_in <= t + 1e-6) i = k; return i; }
function altIdx(i) { let n = 0; while (i - n - 1 >= 0 && MODES[i - n - 1] === MODES[i] && SEG[i - n - 1].clip === SEG[i].clip) n++; return n % 2; }
const PUNCH = [[2.10, .10], [31.73, .08], [51.56, .07], [76.84, .08], [84.07, .07], [92.6, .06], [97.11, .06], [109.59, .10], [114.83, .05]];
function punch(t) {
  let z = 0;
  for (const [a, amt] of PUNCH) {
    if (t < a - .02) continue; const u = t - a;
    z += amt * eo(clamp(u / .16)) * (u < .16 ? 1 : Math.exp(-(u - .16) / 1.1));
  }
  return z;
}
function camera(t) {
  const i = segIdx(t), s = SEG[i], m = MODES[i], alt = altIdx(i), pr = clamp((t - s.out_in) / s.dur);
  let sc = 1, py = s.cy;
  if (m === 'hook') { sc = [1.06, 1.15, 1.08][i]; py = 560; if (i === 0) sc += .2 * (1 - eoq(clamp(t / .9))); }
  else if (m === 'talk') { sc = alt ? 1.36 : 1.26; py = 850; }
  else if (m === 'top') { sc = alt ? 1.08 : 1.0; py = s.cy; }
  else if (m === 'selfie') { sc = alt ? 1.12 : 1.04; py = 760; }
  sc *= 1 + .035 * pr; sc *= 1 + punch(t);
  let tx = 540 - s.cx * sc + Math.sin(t * .7) * 6, ty = py - s.cy * sc + Math.cos(t * .53) * 6;
  tx = Math.min(0, Math.max(1080 - 1080 * sc, tx)); ty = Math.min(0, Math.max(1920 - 1920 * sc, ty));
  return { sc, tx, ty, m, i, s };
}

/* ---------- legendas ---------- */
const KW = new Set(['zero', 'postar', 'posicionamento', 'falar', 'alcançar', 'transmitir', 'comunica', 'foto', 'destaques', 'biografia',
  'identidade', 'visual', 'profissionalismo', 'rapidamente', 'estratégia', 'informam', 'interesse', 'conexões', 'oferecer', 'oferece',
  'objetivo', 'consistência', 'animado', 'abandonar', 'semana', 'segredo', 'presença', 'digital', 'planejamento', 'dedicação',
  'propósito', 'lugar', 'nenhum', 'curtida', 'comente', 'compartilhe', 'primeiro', 'segundo', 'terceiro', 'último']);
const norm = w => w.toLowerCase().replace(/[.,!?;:]/g, '');
const CH = [];
{
  let cur = [];
  for (let i = 0; i < W.length; i++) {
    const w = W[i], nx = W[i + 1]; cur.push(w);
    const chars = cur.map(x => x.w).join(' ').length, punct = /[.,!?]$/.test(w.w);
    const gap = nx ? nx.s - w.e : 9, clipEnd = !nx || nx.clip !== w.clip;
    const nxLen = nx ? nx.w.length + 1 : 0;
    const endS = /[.!?]$/.test(w.w);
    const hard = !nx || clipEnd || endS || gap > .45 || (punct && cur.length >= 2) || (punct && chars >= 7);
    const soft = cur.length >= 4 || chars + nxLen > 20;
    if (hard) { CH.push(cur); cur = []; }
    else if (soft && !['presença digital', 'identidade visual', 'lugar nenhum', 'foto de', 'estratégia de'].includes(norm(w.w) + ' ' + norm(nx.w))) {
      const STOP = new Set(['a', 'o', 'de', 'e', 'um', 'uma', 'que', 'pra', 'em', 'com', 'do', 'no', 'por', 'só', 'eu', 'você', 'meu']);
      if (cur.length > 2 && STOP.has(norm(w.w))) { const last = cur.pop(); CH.push(cur); cur = [last]; }
      else { CH.push(cur); cur = []; }
    }
  }
  CH.forEach((c, k) => { c.a = c[0].s - .06; c.b = Math.min(CH[k + 1] ? CH[k + 1][0].s - .06 : 1e9, c[c.length - 1].e + .7); });
  CH.forEach((c, k) => { if (CH[k + 1]) c.b = Math.min(c.b, CH[k + 1][0].s - .06); });
}
const cap = $('#cap'); let capCur = -1;
function captions(t, mode) {
  let k = -1; for (let i = 0; i < CH.length; i++) if (t >= CH[i].a && t < CH[i].b) k = i;
  const hidden = t < 2.95 || t > 125.0;
  if (k < 0 || hidden) { cap.style.opacity = 0; return; }
  if (k !== capCur) {
    capCur = k;
    cap.innerHTML = CH[k].map(w => {
      const txt = w.w.replace(/[.,;:]$/, '');
      return KW.has(norm(w.w)) ? `<span class="w k"><i class="bg"></i><span class="tx">${txt}</span></span>` : `<span class="w">${txt}</span>`;
    }).join(' ');
  }
  const Y = { hook: 1470, talk: 1365, top: 1455, phone: 1445, selfie: 1540 }[mode] || 1400;
  const c = CH[k], ci = eo(p(t, c.a, .14));
  cap.style.opacity = 1; cap.style.top = Y + 'px';
  cap.style.transform = `translateY(-50%) scale(${.94 + .06 * ci})`;
  [...cap.children].forEach((sp, j) => {
    const w = c[j], v = eo(p(t, w.s - .07, .16));
    sp.style.opacity = .0 + v;
    const on = t >= w.s - .05 && t < w.e + .05;
    sp.style.transform = `translateY(${(1 - v) * 16}px) scale(${on && sp.classList.contains('k') ? 1.06 : 1})`;
    sp.style.filter = v < 1 ? `blur(${(1 - v) * 6}px)` : 'none';
    const bg = sp.querySelector('.bg');
    if (bg) { const u = eoq(p(t, w.s - .03, .24)); bg.style.transform = `scaleX(${u})`; bg.style.opacity = u > 0 ? 1 : 0;
      sp.style.transform = `translateY(${(1 - v) * 16}px) scale(${1 + .08 * Math.sin(Math.PI * clamp((t - w.s) / .3))})`; }
  });
}

/* ---------- elementos globais ---------- */
const scenes = [];
function scene(a, b, html, update, init) {
  const el = mk(html); const disp = el.style.display; el.style.display = 'none';
  const sc = { a, b, el, update, disp }; if (init) init(el); scenes.push(sc); return sc;
}

/* trilha de passos (com monograma da logo) */
const STEPS = [9.40, 33.17, 55.83, 79.37, 110.9];
const tracker = mk(`<div id="tracker" class="abs"><img src="assets/mono.png">${[1, 2, 3, 4].map(n => `<div class="st"><b>0${n}</b><i><u></u></i></div>`).join('')}</div>`);
function updTracker(t) {
  const v = Math.min(eo(p(t, 9.7, .6)), 1 - eio(p(t, 110.3, .5)));
  tracker.style.opacity = v; tracker.style.transform = `translateX(-50%) translateY(${(1 - v) * -30}px)`;
  [...tracker.querySelectorAll('.st')].forEach((st, k) => {
    const a = STEPS[k], b = STEPS[k + 1], pr = clamp((t - a) / (b - a));
    st.querySelector('u').style.width = (pr * 100) + '%';
    st.querySelector('b').style.color = t >= a && t < b ? '#F8F5FF' : t >= b ? 'rgba(205,189,255,.8)' : 'rgba(233,225,255,.4)';
  });
}

/* transições entre etapas */
const wipeA = $('#wipeA'), wipeB = $('#wipeB'), wipeNum = $('#wipeNum');
function updWipe(t) {
  let on = false;
  STEPS.slice(0, 4).forEach((tc, k) => {
    const u = (t - (tc - .36)) / .72;
    if (u < -.1 || u > 1.15) return; on = true;
    const ya = 1920 - 4700 * eio(clamp(u)), yb = 1920 - 4700 * eio(clamp(u - .09));
    wipeA.style.top = ya + 'px'; wipeB.style.top = yb + 'px';
    wipeA.style.transform = wipeB.style.transform = 'skewY(-9deg)';
    wipeNum.textContent = '';
    wipeNum.style.top = (960 - ya - 300) + 'px';
  });
  wipeA.style.display = wipeB.style.display = on ? 'block' : 'none';
}

/* ---------- cenas ---------- */
function letters(text) { return text.split(' ').map(w => `<span style="display:inline-block;white-space:nowrap">${[...w].map(c => `<span class="c">${c}</span>`).join('')}</span>`).join(' '); }
function animLetters(root, t, a, step = .028) {
  root.querySelectorAll('.c').forEach((c, i) => {
    const v = eo(p(t, a + i * step, .45));
    c.style.opacity = v; c.style.transform = `translateY(${(1 - v) * 50}px)`; c.style.filter = v < 1 ? `blur(${(1 - v) * 8}px)` : 'none';
  });
}

/* 0 — GANCHO (capa animada): legível desde o 1º frame para parar a rolagem */
const HOOK_B = 2.02;
const HOOK_W = [['Se', 0], ['eu', .14], ['fosse', .38], ['começar', .76], ['um', 1.18], ['Instagram', 1.58], ['do', 1.82]];
scene(0, HOOK_B, `<div class="abs" style="left:40px;top:1000px;width:1000px;text-align:center">
  <div class="hk-pill"><i class="dot"></i>4 passos antes do 1º post</div>
  <div class="hk-l1">POSTE <span class="hk-nada"><i></i><b>NADA</b></span></div>
  <div class="hk-l2"><span>antes de ver isso</span><svg viewBox="0 0 600 40" preserveAspectRatio="none"><path d="M6 26 C 150 8, 330 6, 594 20" /></svg></div>
  <div class="hk-k">${HOOK_W.map(w => `<span>${w[0]}</span>`).join(' ')} <span>zero…</span></div>
</div>`, function (t) {
  const el = this.el;
  // sem fade de entrada: frame 0 já completo; só um "assentamento" de escala
  const st = eoq(clamp(t / .38)), ex = eio(p(t, HOOK_B - .26, .26));
  el.style.visibility = 'visible';
  el.style.opacity = 1 - ex;
  el.style.transform = `translateY(${-90 * ex}px) scale(${1.07 - .07 * st + .05 * ex})`;
  el.style.filter = ex > 0 ? `blur(${(ex * 16).toFixed(1)}px)` : 'none';
  const pill = el.querySelector('.hk-pill'), pv = back(p(t, .12, .4));
  pill.style.transform = `scale(${.85 + .15 * clamp(pv, 0, 1.2)})`;
  el.querySelector('.dot').style.opacity = .45 + .55 * (Math.floor(t * 3) % 2 === 0 ? 1 : 0);
  const nb = el.querySelector('.hk-nada i'), nv = eoq(p(t, .05, .3));
  nb.style.transform = `scaleX(${nv})`;
  const path = el.querySelector('path'), L = 600, u = eoq(p(t, .3, .45));
  path.style.strokeDasharray = L; path.style.strokeDashoffset = L * (1 - u);
  // karaokê da fala (quem assiste sem som acompanha)
  el.querySelectorAll('.hk-k span').forEach((sp, i) => {
    const ws = i < HOOK_W.length ? HOOK_W[i][1] : 2.1;
    const on = t >= ws - .04;
    sp.style.color = on ? '#F8F5FF' : 'rgba(248,245,255,.38)';
  });
});

/* 0b — card de perfil zerado */
scene(3.1, 6.95, `<div class="abs" style="left:90px;top:1050px;width:900px">
  <div class="glass" style="padding:34px 40px;display:flex;align-items:center;gap:40px">
    <div style="width:150px;height:150px;border-radius:50%;border:3px dashed rgba(205,189,255,.55);display:flex;align-items:center;justify-content:center;color:var(--lav);font-size:56px;flex:none">${ico('plus', 1.6)}</div>
    <div style="flex:1;display:flex;justify-content:space-between;text-align:center">
      ${[['publicações'], ['seguidores'], ['seguindo']].map(l => `<div class="stt"><div class="serif" style="font:600 76px/1 var(--serif)">0</div><div style="font:500 26px var(--sans);color:var(--lav);margin-top:10px">${l}</div></div>`).join('')}
    </div>
  </div>
  <div class="chip pz" style="margin:22px auto 0;display:flex;width:max-content;gap:14px"><span style="font-size:30px">${ico('pause', 2.4)}</span>antes de postar</div>
</div>`, function (t) {
  const el = this.el; fx(el, t, 3.1, 6.95, { dy: 60 });
  el.querySelectorAll('.stt').forEach((s, i) => { const v = back(p(t, 3.35 + i * .12, .45)); s.style.transform = `scale(${v})`; s.style.opacity = clamp(v); });
  const c = el.querySelector('.pz'), v = eo(p(t, 4.55, .4)), pl = Math.exp(-Math.max(0, t - 6.28) * 4) * (t > 6.28 ? 1 : 0);
  c.style.opacity = v; c.style.transform = `translateY(${(1 - v) * 20}px) scale(${1 + .08 * pl})`;
  c.style.background = t > 6.28 ? 'rgba(123,97,255,.55)' : '';
});

/* 0c — prévia dos 4 passos */
const PASSOS = [['01', 'Posicionamento'], ['02', 'Perfil'], ['03', 'Estratégia'], ['04', 'Consistência']];
scene(7.05, 9.3, `<div class="abs" style="left:80px;top:1010px;width:920px">
  <div class="label" style="text-align:center;margin-bottom:26px;color:#E9E1FF;text-shadow:0 2px 12px rgba(0,0,0,.6)">vem comigo · 4 passos</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px">
  ${PASSOS.map(([n, s]) => `<div class="glass ps" style="border-radius:30px;padding:24px 28px;display:flex;align-items:center;gap:20px">
    <span class="serif grad" style="font:italic 600 58px/1 var(--serif)">${n}</span><span style="font:700 32px var(--sans)">${s}</span></div>`).join('')}
  </div></div>`, function (t) {
  const el = this.el; fx(el, t, 7.05, 9.3, { dy: 30, dout: .25 });
  el.querySelectorAll('.ps').forEach((s, i) => { const v = eo(p(t, 7.25 + i * .2, .45)); s.style.opacity = v; s.style.transform = `translateY(${(1 - v) * 40}px)`; s.style.filter = `blur(${(1 - v) * 8}px)`; });
});

/* títulos de etapa */
const STEP_T = [
  [9.55, 13.25, '01', 'Posicionamento', 'antes de qualquer post'],
  [33.32, 36.05, '02', 'Perfil', 'sua vitrine digital'],
  [55.98, 60.4, '03', 'Estratégia de conteúdo', 'cada post com um objetivo'],
  [79.52, 86.05, '04', 'Consistência', 'constância vence intensidade'],
];
STEP_T.forEach(([a, b, n, title, sub], k) => {
  scene(a, b, `<div class="abs stepT">
    <div class="label"><span class="ln"></span>passo ${n} de 04</div>
    <h1>${letters(title)}</h1><h2>${sub} <span class="sp" style="display:inline-block;color:#D9CCFF;font-size:40px;vertical-align:4px;margin-left:8px">${ico('spark')}</span></h2><div class="bar"></div></div>`,
    function (t) {
      const el = this.el; fx(el, t, a, b, { dy: 0, sc: 1, blur: 0, din: .01, dout: .35 });
      animLetters(el.querySelector('h1'), t, a + .12, .03);
      const lb = el.querySelector('.label'), v = eo(p(t, a, .5)); lb.style.opacity = v; lb.style.transform = `translateX(${(1 - v) * -40}px)`;
      const h2 = el.querySelector('h2'), v2 = eo(p(t, a + .55, .5)); h2.style.opacity = v2; h2.style.transform = `translateY(${(1 - v2) * 20}px)`;
      el.querySelector('.bar').style.width = (eo(p(t, a + .5, .8)) * 300) + 'px';
       
      const sp = el.querySelector('.sp'); const pulse = k === 3 ? Math.exp(-Math.max(0, t - 84.07) * 2.5) * (t > 84.07) : 0;
      const v4 = back(p(t, a + .7, .5)); sp.style.opacity = clamp(v4); sp.style.transform = `scale(${v4 * (1 + .6 * pulse)}) rotate(${t * 30}deg)`;
      if (k === 3) { el.querySelector('h1').style.textShadow = `0 0 ${40 * pulse}px rgba(155,130,255,${.9 * pulse})`; }
    });
});

/* 1 — checklist do posicionamento */
const CHK = [['chat', 'O que eu quero falar', 17.95, 18.54], ['target', 'O que eu quero alcançar', 19.3, 20.11], ['spark', 'O que eu quero transmitir', 22.45, 23.15]];
scene(17.87, 25.75, `<div class="abs glass" style="left:80px;top:310px;width:920px;padding:40px 44px 20px">
  <div class="label" style="margin-bottom:18px">antes de criar conteúdo, defina</div>
  ${CHK.map(([ic, tx], i) => `<div class="row ck" style="padding:22px 0;border-top:1px solid rgba(205,189,255,.12);position:relative">${i === 2 ? `<div class="chip pr abs" style="right:80px;top:-16px;padding:6px 16px;font-size:19px;background:#7B61FF;color:#fff;border:none">${ico('spark')} principalmente</div>` : ''}
     <div class="icirc">${ico(ic)}</div><div class="serif" style="font:600 50px/1.1 var(--serif);flex:1">${tx}</div>
     <div class="cb" style="width:56px;height:56px;border-radius:50%;border:2px solid rgba(205,189,255,.4);display:flex;align-items:center;justify-content:center;font-size:34px;color:#fff">${ico('check', 2.6)}</div></div>`).join('')}
</div>`, function (t) {
  const el = this.el; fx(el, t, 17.87, 25.75, { dy: 50 });
  el.querySelectorAll('.ck').forEach((r, i) => {
    const v = eo(p(t, CHK[i][2], .45)); r.style.opacity = .15 + .85 * v; r.style.transform = `translateX(${(1 - v) * 30}px)`;
    const cb = el.querySelectorAll('.cb')[i], c = back(p(t, CHK[i][3] + .25, .4));
    cb.style.background = c > .05 ? `rgba(123,97,255,${clamp(c)})` : 'transparent'; cb.style.borderColor = c > .05 ? '#9B82FF' : '';
    cb.firstChild.style.transform = `scale(${c})`; cb.firstChild.style.opacity = clamp(c);
  });
  const pr = el.querySelector('.pr'), v = back(p(t, 21.33, .45)); pr.style.opacity = clamp(v); pr.style.transform = `scale(${v})`;
});

/* 1b — estar presente ≠ comunicar */
scene(29.37, 33.05, `<div class="abs" style="left:80px;top:330px;width:920px;text-align:center">
  <div class="label l">lembre-se</div>
  <div class="a serif" style="font:600 104px/1.05 var(--serif);margin-top:30px">Estar presente</div>
  <div class="ne serif" style="font:500 150px/1 var(--serif);color:var(--violet2);margin:6px 0">≠</div>
  <div class="c serif grad" style="font:italic 700 124px/1.05 var(--serif)">comunicar</div></div>`, function (t) {
  const el = this.el; fx(el, t, 29.37, 33.05, { dy: 0, sc: 1, blur: 0, din: .01 });
  pop(el.querySelector('.l'), t, 29.4, { dy: 20 }); pop(el.querySelector('.a'), t, 29.5, { dy: 40 });
  const ne = el.querySelector('.ne'), v = back(p(t, 30.17, .5)); ne.style.opacity = clamp(v); ne.style.transform = `scale(${v}) rotate(${(1 - v) * -60}deg)`;
  pop(el.querySelector('.c'), t, 31.6, { dy: 30, sc: .8, blur: 16 });
});

/* 2 — perfil do Instagram montado no celular */
const HLS = [['user', 'Sobre'], ['brief', 'Serviços'], ['image', 'Portfólio'], ['users', 'Clientes'], ['bulb', 'Dicas']];
const BIO = ['✦ Estratégia e conteúdo para marcas', '✦ Gestão de Instagram e identidade visual', '↓ Vamos tirar seu perfil do zero'];
const TILES = [
  `<div class="tile" style="background:#1E1630;display:flex;flex-direction:column;justify-content:flex-end;padding:16px"><div style="font:italic 600 62px/1 var(--serif);color:#CDBDFF">01</div><div style="font:600 12px var(--sans);color:#fff;letter-spacing:.06em;margin-top:6px">POSICIONAMENTO</div></div>`,
  `<div class="tile" style="background:#CDBDFF;padding:18px"><div style="font:700 80px/0.8 var(--serif);color:#7B61FF">“</div><div style="height:10px;width:80%;background:#1E1630;border-radius:5px;margin-top:10px"></div><div style="height:10px;width:60%;background:#1E1630;border-radius:5px;margin-top:10px;opacity:.6"></div></div>`,
  `<div class="tile center" style="background:linear-gradient(160deg,#EBD6CC,#D7B3A6)"><img src="assets/mono.png" style="width:120px"></div>`,
  `<div class="tile" style="background:#7B61FF;padding:18px;color:#fff"><div style="font:italic 600 40px var(--serif)">Dica</div><div style="height:9px;width:85%;background:#fff;border-radius:5px;margin-top:14px;opacity:.85"></div><div style="height:9px;width:65%;background:#fff;border-radius:5px;margin-top:9px;opacity:.6"></div><div style="height:9px;width:75%;background:#fff;border-radius:5px;margin-top:9px;opacity:.6"></div></div>`,
  `<div class="tile center" style="background:#F3EEFF;color:#7B61FF;font-size:86px">${ico('spark')}</div>`,
  `<div class="tile" style="background:#1E1630;display:flex;align-items:flex-end;gap:10px;padding:22px">${[40, 70, 55, 100, 85].map(h => `<div style="flex:1;height:${h}px;background:linear-gradient(#CDBDFF,#7B61FF);border-radius:6px"></div>`).join('')}</div>`,
  `<div class="tile" style="background:#E8CFC5;padding:20px;color:#1E1630"><div style="font:italic 600 34px/1.05 var(--serif)">Bio que<br>vende</div></div>`,
  `<div class="tile center" style="background:#2A1F42"><div style="width:110px;height:110px;border-radius:50%;background:linear-gradient(160deg,#EBD6CC,#C79F92)"></div></div>`,
  `<div class="tile" style="background:#CDBDFF;padding:20px;color:#1E1630"><div style="font:italic 700 38px/1 var(--serif)">4 passos</div><div style="font:600 13px var(--sans);letter-spacing:.14em;margin-top:8px">ANTES DE POSTAR</div></div>`,
];
let PH = null; // posições medidas
scene(36.0, 55.95, `<div class="abs" style="left:0;top:0;width:1080px;height:1920px">
 <div id="phone" class="abs"><div id="screen">
  <div class="sb"><span>9:41</span><span style="letter-spacing:2px">●●● ▮</span></div>
  <div class="hd"><span style="display:flex;align-items:center;gap:8px">raissa <span style="color:#7B61FF;font-size:24px">${ico('spark')}</span></span><span style="font-size:30px">${ico('menu')}</span></div>
  <div class="pf"><div class="av"><div class="ring"></div><div class="in"><div><img src="assets/mono.png" style="width:118px;margin-top:6px"></div></div><div class="sk avsk abs" style="inset:0;border-radius:50%"></div></div>
    <div class="stats"><div><b>128</b><span>posts</span></div><div><b>8,5 mil</b><span>seguidores</span></div><div><b>312</b><span>seguindo</span></div></div></div>
  <div class="bio" style="position:relative;min-height:150px"><div class="nmw"><div class="nm">Raissa | Social Media</div><div class="ct">Comunicação digital</div></div>
    <div class="bl">${BIO.map(() => `<div class="bt"></div>`).join('')}</div>
    <div class="sks abs" style="left:24px;top:16px;width:440px">${[70, 45, 90, 95, 60].map(w => `<div class="sk" style="height:16px;width:${w}%;margin-bottom:12px"></div>`).join('')}</div></div>
  <div class="btns"><div style="background:#7B61FF;color:#fff">Seguir</div><div style="background:#EFECF4">Mensagem</div></div>
  <div class="hls">${HLS.map(([ic, l]) => `<div class="hl"><div class="c"><div>${ico(ic, 1.7)}</div></div><span>${l}</span></div>`).join('')}</div>
  <div class="tabs"><span>${ico('grid')}</span><span style="color:#aaa">${ico('reel')}</span><span style="color:#aaa">${ico('tag')}</span></div>
  <div class="gridp">${TILES.map(x => `<div class="tw" style="position:relative">${x}<div class="sk tsk abs" style="inset:0;border-radius:0"></div></div>`).join('')}</div>
 </div></div>
 <svg class="conn abs" width="1080" height="1920" style="left:0;top:0;overflow:visible"><path fill="none" stroke="#CDBDFF" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/></svg>
 <div class="boxes"></div>
 <div class="callouts"></div>
 <div class="stamp abs chip solid" style="left:610px;top:250px;font-size:26px;padding:14px 26px;background:#F3EEFF">${ico('check', 2.6)} PROFISSIONAL</div>
 <div class="timer abs" style="left:850px;top:450px;width:190px;text-align:center">
   <div style="position:relative;width:170px;height:170px;margin:0 auto;border-radius:50%;background:rgba(18,12,28,.85);border:1.5px solid rgba(205,189,255,.3)">
   <svg width="170" height="170" style="position:absolute;left:0;top:0;transform:rotate(-90deg)"><circle cx="85" cy="85" r="72" fill="none" stroke="rgba(205,189,255,.15)" stroke-width="8"/><circle class="tr" cx="85" cy="85" r="72" fill="none" stroke="#9B82FF" stroke-width="8" stroke-linecap="round" stroke-dasharray="452.4" stroke-dashoffset="0"/></svg>
   <div class="tn serif center" style="position:absolute;inset:0;font:italic 600 64px var(--serif)">3s</div></div>
   <div style="font:600 22px var(--sans);letter-spacing:.2em;color:var(--lav);margin-top:14px">1ª IMPRESSÃO</div></div>
 <div id="pip" class="abs"><img></div>
</div>`, function (t) {
  const el = this.el, A = 36.0, B = 55.95;
  // fundo de marca + vídeo some
  const bgv = eo(p(t, 36.13, .45)); $('#bgbrand').style.opacity = bgv; $('#cam').style.opacity = 1 - bgv;
  const ph = el.querySelector('#phone'), v = eoq(p(t, 36.13, .7));
  ph.style.opacity = clamp(v * 2); ph.style.transform = `translateY(${(1 - v) * 380}px) scale(${.92 + .08 * v}) rotate(${(1 - v) * 4}deg)`;
  const drift = Math.sin(t * .6) * 6; el.querySelector('#screen').style.transform = '';
  ph.style.top = (292 + drift) + 'px';
  if (!PH) measurePhone(el);
  // avatar
  const av = back(p(t, 37.23, .55)), avs = el.querySelector('.avsk');
  avs.style.opacity = 1 - clamp(av * 1.5); el.querySelector('.av .in div').style.transform = `scale(${.6 + .4 * clamp(av)})`;
  const ring = el.querySelector('.ring'), rv = eo(p(t, 37.35, .7));
  ring.style.background = `conic-gradient(from ${t * 40}deg, #F08AA6, #9B82FF ${rv * 50}%, #7B61FF ${rv * 100}%, #ECE9F2 ${rv * 100}%)`;
  // destaques
  el.querySelectorAll('.hl').forEach((h, i) => {
    const hv = back(p(t, 38.93 + i * .13, .45)), c = h.querySelector('.c div');
    c.style.background = hv > .02 ? '#1E1630' : '#ECE9F2'; c.style.color = '#CDBDFF';
    c.firstChild.style.transform = `scale(${clamp(hv, 0, 1.3)})`; c.firstChild.style.opacity = clamp(hv);
    h.querySelector('.c').style.borderColor = hv > .02 ? '#CDBDFF' : '#DDD7E8';
    h.querySelector('span').style.opacity = .25 + .75 * clamp(hv);
  });
  // bio digitando
  const bv = p(t, 39.91, .3); el.querySelector('.sks').style.opacity = 1 - bv; el.querySelector('.nmw').style.opacity = bv;
  const total = BIO.join('').length, n = Math.floor(clamp((t - 40.1) / 1.7) * total);
  let used = 0; el.querySelectorAll('.bt').forEach((b, i) => { const s = BIO[i]; b.textContent = s.slice(0, clamp(n - used, 0, s.length)); used += s.length; });
  // grade / identidade visual
  el.querySelectorAll('.tsk').forEach((s, i) => { const tv = eo(p(t, 42.69 + [0, 1, 2, 4, 3, 5, 6, 7, 8][i] * .07, .4)); s.style.opacity = 1 - tv; });
  // callouts
  updCallouts(el, t);
  // conexões "tudo conversa entre si"
  updConn(el, t);
  // selo profissional
  const st = el.querySelector('.stamp'), sv = back(p(t, 47.92, .5)), so = 1 - eio(p(t, 51.2, .4));
  st.style.opacity = clamp(sv) * so; st.style.transform = `scale(${sv}) rotate(${-8 + (1 - clamp(sv)) * -20}deg)`; st.style.visibility = t > 47.9 && t < 51.7 ? 'visible' : 'hidden';
  // timer 3s
  const tm = el.querySelector('.timer'), tv = fx(tm, t, 51.45, 55.6, { dy: 0, sc: .7, blur: 8 });
  const cd = clamp((t - 51.7) / 3.0); el.querySelector('.tr').setAttribute('stroke-dashoffset', (452.4 * cd).toFixed(1));
  el.querySelector('.tn').textContent = Math.max(1, Math.ceil(3 - cd * 3)) + 's';
  // pip
  const pip = el.querySelector('#pip'), pv = back(p(t, 36.35, .55)), po = 1 - eio(p(t, B - .4, .3));
  pip.style.opacity = clamp(pv) * po; pip.style.transform = `scale(${pv})`;
  const c = camera(t), s = c.s, k = .44, img = pip.querySelector('img');
  if (img.src !== $('#vid').src) img.src = $('#vid').src; img.style.transform = `translate(${138 - s.cx * k}px,${150 - s.cy * k}px) scale(${k})`;
  // saída
  el.style.opacity = 1 - eio(p(t, B - .2, .2));
  if (t > 55.7) { $('#bgbrand').style.opacity = 0; $('#cam').style.opacity = 1; }
});
function rel(node, root) { const r = node.getBoundingClientRect(), o = root.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; }
function measurePhone(el) {
  const ph = el.querySelector('#phone'), saveT = ph.style.transform, saveTop = ph.style.top;
  ph.style.transform = 'none'; ph.style.top = '292px';
  const root = $('#stage');
  PH = {
    av: rel(el.querySelector('.av'), root), hls: rel(el.querySelector('.hls'), root), bio: rel(el.querySelector('.bio'), root),
    nm: rel(el.querySelector('.nmw'), root), bl: rel(el.querySelector('.bl'), root), grid: rel(el.querySelector('.gridp'), root),
    hl1: rel(el.querySelectorAll('.hl')[1], root),
  };
  ph.style.transform = saveT; ph.style.top = saveTop;
  const co = el.querySelector('.callouts');
  const C = [
    ['Foto de perfil', 'L', PH.av.y + PH.av.h / 2, PH.av.x + 6, 37.4],
    ['Destaques', 'R', PH.hls.y + 46, PH.hls.x + PH.hls.w - 30, 39.1],
    ['Bio', 'L', PH.bl.y + 30, PH.bio.x + 16, 40.0],
    ['Identidade visual', 'R', PH.grid.y + 90, PH.grid.x + PH.grid.w - 40, 42.8],
  ];
  C.forEach(([txt, side, y, xDot, a]) => {
    const html = side === 'L'
      ? `<div class="callout" data-a="${a}" style="left:22px;top:${y - 32}px;height:64px"><span class="chip">${txt}</span><span class="ln" style="width:${Math.max(10, xDot - 22 - 0)}px"></span><span class="dot"></span></div>`
      : `<div class="callout" data-a="${a}" style="right:22px;top:${y - 32}px;height:64px;flex-direction:row-reverse"><span class="chip">${txt}</span><span class="ln"></span><span class="dot"></span></div>`;
    const c = mk(html, co);
    if (side === 'L') { const cw = c.querySelector('.chip').offsetWidth; c.querySelector('.ln').style.width = Math.max(12, xDot - 22 - cw - 7) + 'px'; }
    else { const cw = c.querySelector('.chip').offsetWidth; c.querySelector('.ln').style.width = Math.max(12, (1080 - 22 - cw) - xDot - 7) + 'px'; }
  });
  // paleta da identidade visual
  mk(`<div class="pal abs" style="right:30px;top:${PH.grid.y + 140}px;display:flex;gap:10px">${['#1E1630', '#7B61FF', '#CDBDFF', '#E8CFC5'].map(c => `<span style="width:46px;height:46px;border-radius:50%;background:${c};border:2px solid rgba(255,255,255,.7);box-shadow:0 6px 16px rgba(0,0,0,.35)"></span>`).join('')}</div>`, co);
  // caixas de destaque
  const bx = el.querySelector('.boxes');
  const B = [['av', PH.av, 45.06, 47.8], ['hls', PH.hls, 45.45, 47.8], ['bio', PH.bio, 45.85, 47.8], ['grid', { ...PH.grid, h: 300 }, 46.25, 47.8],
    ['nm', PH.nm, 52.62, 55.6], ['bl', { ...PH.bl, h: PH.bl.h + 6 }, 54.1, 55.6]];
  B.forEach(([n, r, a, b]) => mk(`<div class="bx abs" data-a="${a}" data-b="${b}" style="left:${r.x - 10}px;top:${r.y - 8}px;width:${r.w + 20}px;height:${r.h + 16}px;border-radius:22px;border:3px solid #9B82FF;box-shadow:0 0 0 6px rgba(155,130,255,.22),0 0 40px rgba(155,130,255,.5)"></div>`, bx));
  // rótulos "quem você é" / "o que você oferece"
  mk(`<div class="callout q1" data-a="52.7" data-b="55.6" style="left:22px;top:${PH.nm.y - 70}px"><span class="chip" style="background:#9B82FF;color:#fff">Quem você é</span></div>`, co);
  mk(`<div class="callout q2" data-a="54.15" data-b="55.6" style="left:22px;top:${PH.bl.y + PH.bl.h + 14}px"><span class="chip" style="background:#9B82FF;color:#fff">O que você oferece</span></div>`, co);
  // caminho conectando os elementos
  const pts = [[PH.av.x + PH.av.w / 2, PH.av.y + PH.av.h / 2], [PH.hl1.x + 40, PH.hls.y + 40], [PH.bio.x + PH.bio.w - 40, PH.bio.y + 60], [PH.grid.x + PH.grid.w / 2, PH.grid.y + 110]];
  const d = `M${pts[0]} C ${pts[0][0] + 260},${pts[0][1] + 40} ${pts[2][0] + 40},${pts[2][1] - 40} ${pts[2]} S ${pts[1][0] - 120},${pts[1][1] - 20} ${pts[1]} S ${pts[3][0] - 160},${pts[3][1] - 60} ${pts[3]}`;
  el.querySelector('.conn path').setAttribute('d', d);
}
function updCallouts(el, t) {
  el.querySelectorAll('.callouts .callout').forEach(c => {
    const a = +c.dataset.a, b = c.dataset.b ? +c.dataset.b : 44.3;
    const side = c.style.right ? 1 : -1;
    fx(c, t, a, b, { dy: 0, dx: side * 40, sc: .9, blur: 6, din: .4, dout: .3 });
  });
  const pal = el.querySelector('.pal');
  if (pal) { fx(pal, t, 43.23, 44.3, { dy: 20, sc: .8 }); pal.querySelectorAll('span').forEach((s, i) => { const v = back(p(t, 43.23 + i * .08, .4)); s.style.transform = `scale(${v})`; }); }
  el.querySelectorAll('.bx').forEach(b => {
    const a = +b.dataset.a, e = +b.dataset.b, v = fx(b, t, a, e, { dy: 0, sc: 1.08, blur: 0, din: .3, dout: .3 });
  });
}
function updConn(el, t) {
  const path = el.querySelector('.conn path'), v = eio(p(t, 45.06, 1.6)), o = 1 - eio(p(t, 47.5, .4));
  if (!path.getAttribute('d')) return;
  const L = path.getTotalLength();
  path.setAttribute('stroke-dasharray', `${(L * v).toFixed(1)} ${L + 10}`);
  path.setAttribute('stroke-width', 4); path.setAttribute('stroke', '#CDBDFF');
  path.parentNode.style.opacity = t > 45.0 ? o : 0;
}

/* 3 — pilares de conteúdo */
const PIL = [['bulb', 'Informar', 'ensinar e gerar valor', 63.2], ['eye', 'Despertar interesse', 'prender a atenção', 64.25],
['heart', 'Gerar conexão', 'aproximar o público', 66.3], ['bag', 'Mostrar a oferta', 'apresentar seus serviços', 68.4]];
scene(60.5, 71.62, `<div class="abs" style="left:80px;top:300px;width:920px">
  <div class="label lb" style="margin-bottom:24px">todo conteúdo tem uma função</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
  ${PIL.map(([ic, ti, su]) => `<div class="glass pl" style="height:270px;border-radius:34px;padding:30px 30px">
    <div class="icirc" style="width:80px;height:80px;font-size:38px">${ico(ic)}</div>
    <div class="serif" style="font:600 44px/1.08 var(--serif);margin-top:22px">${ti}</div>
    <div style="font:500 25px var(--sans);color:var(--lav);margin-top:8px">${su}</div></div>`).join('')}
  </div></div>`, function (t) {
  const el = this.el; fx(el, t, 60.5, 71.62, { dy: 0, sc: 1, blur: 0, din: .01 });
  pop(el.querySelector('.lb'), t, 60.6, { dy: 20 });
  let active = -1; PIL.forEach((x, i) => { if (t >= x[3]) active = i; });
  el.querySelectorAll('.pl').forEach((c, i) => {
    const v = back(p(t, PIL[i][3], .5)); c.style.opacity = clamp(v * 1.5) * (i === active || t > 70.3 ? 1 : .55);
    c.style.transform = `translateY(${(1 - clamp(v)) * 60}px) scale(${.9 + .1 * v})`;
    c.style.filter = v < 1 ? `blur(${(1 - clamp(v)) * 10}px)` : 'none';
    c.style.borderColor = i === active ? 'rgba(155,130,255,.9)' : '';
    c.style.boxShadow = i === active ? '0 0 0 4px rgba(155,130,255,.18),0 30px 80px rgba(6,3,12,.5)' : '';
  });
});

/* 3b — calendário editorial */
const PCOL = { Informar: '#CDBDFF', Interesse: '#9B82FF', 'Conexão': '#E8CFC5', Oferta: '#F3EEFF' };
const POSTS = [[0, 'Reels', 'Informar'], [2, 'Carrossel', 'Interesse'], [4, 'Post', 'Conexão'], [6, 'Stories', 'Oferta'],
[7, 'Carrossel', 'Informar'], [9, 'Reels', 'Conexão'], [11, 'Reels', 'Interesse'], [13, 'Post', 'Oferta']];
scene(71.7, 79.25, `<div class="abs glass cal" style="left:60px;top:290px;width:960px;padding:30px 30px 26px">
  <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:22px">
    <div><div class="label" style="font-size:22px">calendário editorial</div><div class="serif" style="font:italic 600 58px/1.1 var(--serif);margin-top:6px">Dezembro</div></div>
    <div style="color:var(--lav);font-size:54px">${ico('cal', 1.5)}</div></div>
  <div class="wk" style="margin-bottom:10px">${['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'].map(d => `<div class="dn">${d}</div>`).join('')}</div>
  <div class="wk days">${Array.from({ length: 14 }, (_, i) => `<div class="cell" ${i >= 7 ? 'style="margin-top:0"' : ''}><div class="d">${7 + i}</div></div>`).join('')}</div>
  <div style="display:flex;gap:26px;margin-top:20px;font:600 21px var(--sans);color:var(--lav2)">${Object.entries(PCOL).map(([k, c]) => `<span style="display:flex;align-items:center;gap:9px"><i style="width:16px;height:16px;border-radius:50%;background:${c};display:block"></i>${k}</span>`).join('')}</div>
  <div class="ppp abs center" style="left:0;top:0;width:100%;height:100%">
    <div class="pp" style="position:relative;transform:rotate(-5deg);padding:26px 46px;border-radius:30px;background:rgba(18,12,28,.92);border:2px solid #F08AA6;display:flex;align-items:center;gap:24px;box-shadow:0 30px 80px rgba(0,0,0,.6)">
      <span style="width:72px;height:72px;border-radius:50%;background:#F08AA6;color:#1A1228;font-size:44px" class="center">${ico('x', 2.8)}</span>
      <span class="serif" style="font:italic 600 66px var(--serif);position:relative">postar por postar<i class="strike" style="position:absolute;left:-6px;top:52%;height:5px;background:#F08AA6;border-radius:3px;width:0"></i></span></div></div>
</div>`, function (t) {
  const el = this.el; fx(el, t, 71.7, 79.25, { dy: 60 });
  if (!el.dataset.b) {
    const cells = el.querySelectorAll('.cell');
    POSTS.forEach(([d, f, pl], i) => {
      const dark = pl === 'Interesse';
      mk(`<div class="post" data-i="${i}" style="background:${PCOL[pl]};color:${dark ? '#fff' : '#16101F'}">${f}<span class="tg">${pl}</span><span class="tgt">${ico('target', 2.2)}</span></div>`, cells[d]);
    });
    el.dataset.b = 1;
  }
  el.querySelectorAll('.post').forEach((po, i) => {
    const v = back(p(t, 72.0 + i * .2, .45)); po.style.opacity = clamp(v); po.style.transform = `translateY(${(1 - clamp(v)) * 30}px) scale(${.8 + .2 * v})`;
    const tg = po.querySelector('.tgt'), g = back(p(t, 73.92 + i * .08, .4)); tg.style.transform = `scale(${g})`; tg.style.opacity = clamp(g);
  });
  const dim = eo(p(t, 76.8, .4));
  el.querySelectorAll('.wk,.days').forEach(w => w.style.opacity = 1 - .65 * dim);
  const pp = el.querySelector('.ppp'); const v = back(p(t, 76.84, .5)); pp.style.opacity = clamp(v * 1.4); pp.style.transform = `scale(${.7 + .3 * v})`;
  el.querySelector('.strike').style.width = (eo(p(t, 77.9, .5)) * 103) + '%';
});

/* 4 — gráfico de consistência */
const VAL = [18, 30, 44, 58, 70, 82, 88, 74, 56, 42, 32, 25, 21, 18];
scene(86.13, 93.38, `<div class="abs glass" style="left:80px;top:300px;width:920px;padding:34px 40px 30px">
  <div style="display:flex;justify-content:space-between;align-items:flex-start">
   <div><div class="label" style="font-size:22px">engajamento</div><div class="serif" style="font:italic 600 52px/1.1 var(--serif);margin-top:6px">Últimos 14 dias</div></div>
   <div class="chip up" style="font-size:24px;padding:12px 20px">${ico('trend', 2.2)} começo animado</div></div>
  <svg class="ch" width="840" height="300" style="display:block;margin-top:18px;overflow:visible">
    <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9B82FF" stop-opacity=".45"/><stop offset="1" stop-color="#9B82FF" stop-opacity="0"/></linearGradient>
    <clipPath id="cp"><rect class="cr" x="-10" y="-40" width="0" height="400"/></clipPath></defs>
    ${[0, 1, 2, 3].map(k => `<line x1="0" x2="840" y1="${40 + k * 75}" y2="${40 + k * 75}" stroke="rgba(205,189,255,.10)" stroke-width="1.5"/>`).join('')}
    <g clip-path="url(#cp)"><path class="ar" fill="url(#ga)"/><path class="ln" fill="none" stroke="url(#gl)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>
    <linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#CDBDFF"/><stop offset=".45" stop-color="#9B82FF"/><stop offset=".55" stop-color="#F08AA6"/><stop offset="1" stop-color="#F08AA6"/></linearGradient>
    <circle class="hd" r="11" fill="#fff" stroke="#9B82FF" stroke-width="5"/>
  </svg>
  <div class="dots" style="display:flex;justify-content:space-between;margin-top:22px;padding:0 6px">${VAL.map((_, i) => `<span class="dt" style="width:40px;height:40px;border-radius:50%;display:block"></span>`).join('')}</div>
  <div style="display:flex;justify-content:space-between;margin-top:14px;font:600 20px var(--sans);color:var(--muted);letter-spacing:.12em"><span>POSTS</span><span class="ab" style="color:#F08AA6">ABANDONO</span></div>
  <div class="lp" style="margin-top:18px;display:flex;align-items:center;gap:12px;font:500 28px var(--sans);color:var(--muted)"><span style="font-size:30px">${ico('clock')}</span>Último post: <b style="color:var(--white)">há 1 semana</b></div>
</div>`, function (t) {
  const el = this.el; fx(el, t, 86.13, 93.38, { dy: 60 });
  const xs = VAL.map((_, i) => 26 + i * (788 / 13)), ys = VAL.map(v => 270 - v * 2.6);
  if (!el.dataset.b) {
    let d = `M${xs[0]},${ys[0]}`; for (let i = 1; i < xs.length; i++) { const mx = (xs[i - 1] + xs[i]) / 2; d += ` C${mx},${ys[i - 1]} ${mx},${ys[i]} ${xs[i]},${ys[i]}`; }
    el.querySelector('.ln').setAttribute('d', d); el.querySelector('.ar').setAttribute('d', d + ` L${xs[13]},300 L${xs[0]},300 Z`); el.dataset.b = 1;
  }
  // fase 1 sobe (até o pico), fase 2 cai após "abandonar"
  const f1 = eio(p(t, 86.6, 2.0)), f2 = eio(p(t, 89.44, 2.2));
  const reach = f1 * 6 + f2 * 7, xi = Math.min(12.999, reach), i0 = Math.floor(xi), fr = xi - i0;
  const hx = lerp(xs[i0], xs[i0 + 1], fr);
  el.querySelector('.cr').setAttribute('width', hx + 10);
  const ln = el.querySelector('.ln'); const pt = (() => { // ponto sobre a curva
    const L = ln.getTotalLength(); let lo = 0, hi = L; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (ln.getPointAtLength(m).x < hx) lo = m; else hi = m; } return ln.getPointAtLength(lo);
  })();
  const hd = el.querySelector('.hd'); hd.setAttribute('cx', pt.x); hd.setAttribute('cy', pt.y); hd.style.opacity = t > 86.6 ? 1 : 0;
  el.querySelectorAll('.dt').forEach((d, i) => {
    const on = i <= 6, shown = i <= 6 ? reach >= i - .2 : reach >= i - .2;
    const v = back(p(t, on ? 86.6 + i * (2.0 / 6) : 89.44 + (i - 7) * (2.2 / 7), .35));
    d.style.transform = `scale(${shown ? v : 0})`;
    d.style.background = on ? 'linear-gradient(150deg,#CDBDFF,#7B61FF)' : 'transparent';
    d.style.border = on ? 'none' : '2.5px dashed rgba(240,138,166,.6)';
  });
  const up = el.querySelector('.up'), uv = back(p(t, 87.43, .45)); up.style.opacity = clamp(uv); up.style.transform = `scale(${uv})`;
  up.style.background = t > 89.44 ? 'rgba(205,189,255,.08)' : ''; up.style.opacity = clamp(uv) * (t > 89.44 ? .45 : 1);
  const ab = el.querySelector('.ab'); ab.style.opacity = eo(p(t, 89.6, .4));
  pop(el.querySelector('.lp'), t, 92.0, { dy: 20 });
});

/* 5 — o segredo: presença digital */
scene(94.75, 98.9, `<div class="abs" style="left:60px;top:340px;width:960px;text-align:center">
  <div class="label l" style="font-size:30px">o segredo</div>
  <div class="pd serif grad" style="font:italic 700 150px/1 var(--serif);margin-top:40px">presença<br>digital</div>
  <div class="sp abs" style="right:70px;top:110px;color:#E9E1FF;font-size:70px">${ico('spark')}</div></div>`, function (t) {
  const el = this.el; fx(el, t, 94.75, 98.9, { dy: 0, sc: 1, blur: 0, din: .01, dout: .3 });
  pop(el.querySelector('.l'), t, 94.8, { dy: 20 });
  pop(el.querySelector('.pd'), t, 97.0, { dy: 30, sc: .85, blur: 18, din: .6 });
  const sp = el.querySelector('.sp'), v = back(p(t, 97.5, .5)); sp.style.opacity = clamp(v); sp.style.transform = `scale(${v}) rotate(${t * 50}deg)`;
});

/* 5b — fórmula */
const FOR = [['cal', 'Planejamento', 98.95], ['flame', 'Dedicação', 99.81], ['compass', 'Propósito', 101.1]];
scene(98.95, 102.2, `<div class="abs" style="left:140px;top:330px;width:800px">
  ${FOR.map(([ic, tx], i) => `<div class="glass fo row" style="height:132px;border-radius:66px;padding:0 26px;margin-bottom:22px">
    <div class="icirc" style="width:86px;height:86px;font-size:42px">${ico(ic)}</div><div class="serif" style="font:600 60px var(--serif)">${tx}</div>
    <div class="serif" style="margin-left:auto;font:italic 500 44px var(--serif);color:var(--lav);padding-right:24px">${['+', '+', ''][i]}</div></div>`).join('')}
  <div class="eq serif" style="text-align:center;font:italic 600 56px var(--serif);margin-top:10px"><span style="color:var(--lav)">=</span> <span class="grad">presença digital</span></div></div>`, function (t) {
  const el = this.el; fx(el, t, 98.95, 102.2, { dy: 0, sc: 1, blur: 0, din: .01, dout: .3 });
  el.querySelectorAll('.fo').forEach((f, i) => { pop(f, t, FOR[i][2] - .05, { dx: -60, dy: 0, sc: .95, din: .45 }); });
  pop(el.querySelector('.eq'), t, 101.55, { dy: 20 });
});

/* 5c — só postar × estratégia */
scene(104.93, 108.15, `<div class="abs" style="left:80px;top:330px;width:920px;display:flex;gap:20px">
  <div class="glass c1" style="flex:1;height:430px;padding:40px 34px;opacity:.9">
    <div style="width:96px;height:96px;border-radius:50%;background:rgba(240,138,166,.16);border:2px solid #F08AA6;color:#F08AA6;font-size:48px" class="center">${ico('x', 2.6)}</div>
    <div class="serif" style="font:600 64px/1.05 var(--serif);margin-top:30px;color:rgba(248,245,255,.75)">Só postar</div>
    <div style="font:500 28px var(--sans);color:var(--muted);margin-top:12px">sem direção,<br>sem resultado</div></div>
  <div class="glass c2" style="flex:1;height:430px;padding:40px 34px;border-color:rgba(155,130,255,.9);box-shadow:0 0 0 5px rgba(155,130,255,.18),0 30px 80px rgba(6,3,12,.5)">
    <div style="width:96px;height:96px;border-radius:50%;background:linear-gradient(150deg,#9B82FF,#7B61FF);color:#fff;font-size:48px" class="center">${ico('check', 2.6)}</div>
    <div class="serif grad" style="font:italic 700 64px/1.05 var(--serif);margin-top:30px">Estratégia</div>
    <div style="font:500 28px var(--sans);color:var(--lav);margin-top:12px">cada post com<br>um objetivo</div></div></div>`, function (t) {
  const el = this.el; fx(el, t, 104.93, 108.15, { dy: 0, sc: 1, blur: 0, din: .01, dout: .3 });
  pop(el.querySelector('.c1'), t, 105.0, { dy: 60 }); pop(el.querySelector('.c2'), t, 106.6, { dy: 60, sc: .9 });
});

/* 6 — CTA: curtir, comentar, compartilhar */
const ACT = [['heart', 'Curtir', 114.83], ['comment', 'Comentar', 115.59], ['send', 'Compartilhar', 116.85]];
scene(113.6, 117.75, `<div class="abs" style="left:0;top:1150px;width:1080px;display:flex;justify-content:center;gap:70px">
  ${ACT.map(([ic, l]) => `<div class="act"><div class="b"><span class="ic">${ico(ic, 1.7)}</span><span class="burst abs" style="inset:0"></span></div>${l}</div>`).join('')}</div>`, function (t) {
  const el = this.el; fx(el, t, 113.6, 117.75, { dy: 60, din: .45 });
  el.querySelectorAll('.act').forEach((a, i) => {
    const on = t >= ACT[i][2], v = p(t, ACT[i][2], .5), b = a.querySelector('.b');
    const sc = on ? 1 + .25 * Math.sin(Math.PI * clamp(v * 1.4)) : 1;
    b.style.transform = `scale(${sc})`;
    b.style.background = on ? 'linear-gradient(150deg,#9B82FF,#6A4FF0)' : ''; b.style.borderColor = on ? 'transparent' : '';
    const ic = a.querySelector('.ic svg'); ic.style.fill = on && i === 0 ? '#fff' : 'none';
    if (i === 2) a.querySelector('.ic').style.transform = on ? `translate(${Math.sin(Math.PI * clamp(v)) * 26}px,${-Math.sin(Math.PI * clamp(v)) * 26}px) rotate(${-12 * Math.sin(Math.PI * clamp(v))}deg)` : '';
    const br = a.querySelector('.burst');
    if (!br.dataset.b) { br.innerHTML = Array.from({ length: 8 }, () => '<i style="position:absolute;left:69px;top:69px;width:12px;height:12px;border-radius:50%;background:#CDBDFF"></i>').join(''); br.dataset.b = 1; }
    br.querySelectorAll('i').forEach((d, k) => {
      const ang = k / 8 * Math.PI * 2, r = 60 + 70 * eo(v);
      d.style.transform = `translate(${Math.cos(ang) * r}px,${Math.sin(ang) * r}px) scale(${1 - v})`; d.style.opacity = on && v < 1 ? 1 : 0;
    });
  });
});

/* 6b — enviar para um amigo */
const FR = [['A', 'Amiga', '#E8CFC5', 119.09], ['B', 'Amigo', '#9B82FF', 118.41], ['C', 'Carla', '#CDBDFF', 0], ['D', 'Duda', '#F3EEFF', 0]];
scene(117.7, 123.3, `<div class="abs glass" style="left:90px;top:1110px;width:900px;padding:30px 40px 34px;border-radius:44px">
  <div style="width:80px;height:7px;border-radius:4px;background:rgba(205,189,255,.35);margin:-6px auto 22px"></div>
  <div style="display:flex;justify-content:space-between;align-items:center"><div class="serif" style="font:italic 600 46px var(--serif)">Enviar para</div>
  <div class="snd chip solid" style="font-size:26px;padding:12px 26px">${ico('send', 2.2)} Enviar</div></div>
  <div style="display:flex;justify-content:space-between;margin-top:26px">
  ${FR.map(([i, n, c]) => `<div class="fr" style="width:150px;text-align:center;font:600 26px var(--sans)"><div style="position:relative;width:120px;height:120px;margin:0 auto 12px;border-radius:50%;background:${c};color:#1A1228;font:italic 600 54px var(--serif)" class="center">${i}
    <span class="ok abs center" style="right:-4px;bottom:-4px;width:46px;height:46px;border-radius:50%;background:#7B61FF;color:#fff;font-size:28px;border:4px solid #1D1530">${ico('check', 3)}</span></div>${n}</div>`).join('')}
  </div></div>`, function (t) {
  const el = this.el; fx(el, t, 117.7, 123.3, { dy: 300, sc: 1, blur: 4, din: .55, ease: eoq });
  el.querySelectorAll('.fr').forEach((f, i) => {
    const a = FR[i][3], v = a ? back(p(t, a, .4)) : 0;
    const ok = f.querySelector('.ok'); ok.style.transform = `scale(${v})`; ok.style.opacity = clamp(v);
    f.firstElementChild.style.boxShadow = a && t > a ? '0 0 0 5px #9B82FF' : 'none';
  });
  const s = el.querySelector('.snd'), v = t > 121.9 ? 1 + .1 * Math.sin(Math.PI * clamp((t - 121.9) / .4)) : 1;
  s.style.transform = `scale(${v})`; s.style.background = t > 121.9 ? '#9B82FF' : ''; s.style.color = t > 121.9 ? '#fff' : '';
});

/* 7 — encerramento com a logo */
scene(124.9, DUR + 1, `<div class="abs" style="left:0;top:0;width:1080px;height:1920px">
  <div class="lg abs" style="left:205px;top:700px;width:670px"><img src="assets/logo.png" style="width:670px;display:block"></div>
  <div class="tw abs" style="left:742px;top:707px;width:84px;height:84px;color:#fff;font-size:84px;filter:drop-shadow(0 0 18px rgba(205,189,255,.95))">${ico('spark')}</div>
  <div class="tl abs label" style="left:0;width:1080px;top:1140px;text-align:center;font-size:28px">social media com estratégia</div>
  <div class="ln abs" style="left:440px;top:1110px;height:2px;background:linear-gradient(90deg,transparent,#CDBDFF,transparent);width:200px"></div></div>`, function (t) {
  const el = this.el; el.style.opacity = 1;
  const bv = eio(p(t, 124.9, .8)); $('#bgbrand').style.opacity = bv * .88;
  $('#cam').style.filter = `blur(${bv * 22}px) brightness(${1 - .3 * bv})`; $('#cam').style.opacity = 1 - .82 * bv;
  const lg = el.querySelector('.lg'), v = eoq(p(t, 125.2, 1.1));
  lg.style.opacity = v; lg.style.transform = `scale(${1.12 - .12 * v})`; lg.style.filter = v < 1 ? `blur(${(1 - v) * 16}px)` : 'none';
  const tw = el.querySelector('.tw'), tv = p(t, 126.2, 1.2);
  tw.style.opacity = Math.sin(Math.PI * tv); tw.style.transform = `scale(${.4 + 1.2 * Math.sin(Math.PI * tv)}) rotate(${tv * 120}deg)`;
  pop(el.querySelector('.tl'), t, 126.0, { dy: 20 });
  const ln = el.querySelector('.ln'); ln.style.opacity = eo(p(t, 125.9, .6)); ln.style.transform = `scaleX(${eo(p(t, 125.9, .8))})`;
});

/* ---------- fundo de marca animado ---------- */
function updBrand(t) {
  const o = [['#orb1', 760, 260, 180, .21], ['#orb2', 120, 1400, 160, .17], ['#orb3', 640, 1500, 200, .13]];
  o.forEach(([s, x, y, r, w]) => { const e = $(s); e.style.left = (x + Math.cos(t * w * 2) * r - 260) + 'px'; e.style.top = (y + Math.sin(t * w * 2.6) * r - 260) + 'px'; });
}


/* ================= v2: efeitos de tendência ================= */
const behind = $('#behind'), personWrap = $('#personWrap'), person = $('#person'), flare = $('#flare');
/* texto gigante atrás da pessoa */
const GIANT = [
  { a: 0, b: HOOK_B, txt: 'NÃO', top: 105, size: 430, w: 900, hook: true },
  { a: 2.05, b: 3.05, txt: 'zero', top: 150, size: 470, w: 700 },
  ...STEP_T.map(([a, b, n]) => ({ a: a - .05, b, txt: n, top: 560, size: 700, w: 600 })),
];
GIANT.forEach(g => { g.el = mk(`<div class="giant${g.hook ? ' sans' : ''}" style="top:${g.top}px;font-size:${g.size}px;font-weight:${g.w};line-height:1">${g.txt}</div>`, behind); });
function updGiant(t, c) {
  let any = false;
  GIANT.forEach(g => {
    const on = t >= g.a && t <= g.b; g.el.style.display = on ? '' : 'none'; if (!on) return; any = true;
    if (g.hook) {   // presente já no frame 0; sai crescendo e desfocando antes do "zero"
      const st = eoq(clamp(t / .38)), ex = eio(p(t, g.b - .3, .3));
      g.el.style.opacity = 1 - ex;
      g.el.style.transform = `translateY(${-40 * ex}px) scale(${1.1 - .1 * st + .25 * ex})`;
      g.el.style.filter = `blur(${(ex * 22).toFixed(1)}px) drop-shadow(0 24px 60px rgba(30,10,60,.55))`;
      return;
    }
    const v = eoq(p(t, g.a, .55)), o = 1 - eio(p(t, g.b - .4, .4));
    g.el.style.opacity = Math.min(clamp(v * 1.6), o);
    g.el.style.transform = `translateY(${(1 - v) * 80 + (t - g.a) * -8}px) scale(${1.25 - .25 * v})`;
    g.el.style.filter = `blur(${(1 - v) * 18}px) drop-shadow(0 20px 50px rgba(40,20,90,.45))`;
  });
  return any;
}
/* notificações */
const TOASTS = [
  { a: 102.45, b: 104.85, y: 270, title: 'Seu post foi publicado', body: '0 curtidas · 0 comentários', tm: 'agora', ic: 'image' },
  { a: 103.2, b: 104.85, y: 270, title: 'Seu post foi publicado', body: '0 curtidas · 0 comentários', tm: 'agora', ic: 'image' },
  { a: 103.95, b: 104.85, y: 270, title: 'Seu post foi publicado', body: '1 curtida · 0 comentários', tm: 'agora', ic: 'image' },
  { a: 122.05, b: 123.7, y: 270, title: 'Reels enviado ✓', body: 'Amiga e Amigo receberam seu envio', tm: 'agora', ic: 'send' },
];
TOASTS.forEach(o => { o.el = mk(`<div class="toast"><div class="ap"><img src="assets/mono.png"></div><div><div class="tt">${o.title}</div><div class="bd">${o.body}</div></div><div class="tm">${o.tm}</div></div>`); });
function updToasts(t) {
  TOASTS.forEach((o, i) => {
    // empilhamento: toasts posteriores do mesmo grupo empurram este para baixo
    let push = 0; TOASTS.forEach((q, j) => { if (j > i && q.b === o.b && t >= q.a) push += 112 * eoq(p(t, q.a, .35)); });
    const v = fx(o.el, t, o.a, o.b, { dy: -150, sc: .94, blur: 6, din: .45, dout: .3, ease: x => back(x) });
    o.el.style.top = (o.y + push) + 'px';
    if (v) o.el.style.opacity = v * (1 - .25 * clamp(push / 224));
  });
}
/* compositor de publicação digitando (antes de criar conteúdo) */
const COMP_TXT = 'Sobre o que eu posto hoje?';
const composer = mk(`<div class="abs glass" style="left:90px;top:270px;width:900px;padding:30px 34px;border-radius:36px">
  <div class="row" style="gap:18px"><div class="ap" style="width:64px;height:64px;border-radius:50%;background:#1E1630;display:flex;align-items:center;justify-content:center;border:2px solid #CDBDFF"><img src="assets/mono.png" style="width:50px"></div>
  <div><div style="font:700 28px var(--sans)">Nova publicação</div><div style="font:500 22px var(--sans);color:var(--muted)">Escreva uma legenda…</div></div>
  <div class="chip" style="margin-left:auto;font-size:22px;padding:10px 20px;opacity:.5">Publicar</div></div>
  <div class="ty serif" style="font:italic 500 52px/1.2 var(--serif);margin-top:26px;min-height:64px"><span class="tx"></span><span class="cur" style="display:inline-block;width:4px;height:52px;background:#CDBDFF;vertical-align:-8px;margin-left:4px"></span></div></div>`);
const COMP_A = 13.45, COMP_CPS = 19;  // caracteres por segundo
function updComposer(t) {
  fx(composer, t, 13.33, 15.72, { dy: -40, din: .4, dout: .3 });
  const n = clamp(Math.floor((t - COMP_A - .3) * COMP_CPS), 0, COMP_TXT.length);
  composer.querySelector('.tx').textContent = COMP_TXT.slice(0, n);
  composer.querySelector('.cur').style.opacity = (Math.floor(t * 2.2) % 2 === 0 || n < COMP_TXT.length) ? 1 : 0;
}
/* banner dentro do celular: novo seguidor */
let phoneBanner = null;
function updPhoneBanner(t) {
  const scr = document.querySelector('#screen'); if (!scr) return;
  if (!phoneBanner) phoneBanner = mk(`<div class="abs" style="left:12px;right:12px;top:10px;height:86px;border-radius:24px;background:rgba(250,248,255,.97);box-shadow:0 10px 30px rgba(0,0,0,.25);display:flex;align-items:center;gap:14px;padding:0 16px;z-index:5;font-family:var(--sans)">
    <div style="width:52px;height:52px;border-radius:50%;background:#E8CFC5;display:flex;align-items:center;justify-content:center;font:italic 600 26px var(--serif);color:#1E1630">A</div>
    <div style="font:500 18px/1.3 var(--sans);color:#222"><b>ana.marketing</b> começou a seguir você.</div>
    <div style="margin-left:auto;background:#7B61FF;color:#fff;border-radius:10px;padding:8px 14px;font:700 16px var(--sans)">Seguir</div></div>`, scr);
  fx(phoneBanner, t, 54.55, 55.7, { dy: -110, sc: 1, blur: 0, din: .35, dout: .2, ease: back });
}
/* tremor de impacto (palavras fortes) */
const SHAKE = [[0.0, 6], [2.10, 9], [30.17, 5], [76.84, 11], [89.44, 7], [109.59, 9]];
function shake(t) {
  let dx = 0, dy = 0;
  for (const [a, amp] of SHAKE) { const u = t - a; if (u < 0 || u > .32) continue; const e = amp * Math.exp(-u / .09); dx += e * Math.sin(u * 2 * Math.PI * 23); dy += e * Math.cos(u * 2 * Math.PI * 19); }
  return [dx, dy];
}
/* luz (light leak) nas transições */
const FLARES = [1.92, 9.40, 33.17, 55.83, 79.37, 98.95, 125.15];
function updFlare(t) {
  let best = 0, pos = 0;
  for (const a of FLARES) { const u = (t - a + .15) / 1.1; if (u >= 0 && u <= 1) { const v = Math.sin(Math.PI * u); if (v > best) { best = v; pos = u; } } }
  flare.style.opacity = best * .55;
  if (best > 0) flare.style.background = `radial-gradient(700px 520px at ${-10 + pos * 120}% ${30 + pos * 30}%, rgba(205,189,255,.9), transparent 60%),
    radial-gradient(520px 420px at ${110 - pos * 110}% ${70 - pos * 20}%, rgba(240,138,166,.55), transparent 60%)`;
}
/* pulso no tempo forte da música (monograma da trilha de passos) */
const DOWN = (window.BEATS || []).filter(b => b.bib === 0 && !['intro', 'break'].includes(b.sec)).map(b => b.t);
function beatPulse(t) { let v = 0; for (const d of DOWN) { const u = t - d; if (u >= 0 && u < .35) v = Math.max(v, Math.exp(-u / .1)); } return v; }
function updV2(t, c, f) {
  const any = updGiant(t, c);
  personWrap.style.display = behind.style.display = any ? '' : 'none';
  if (any) {
    const tf = `translate(${c.tx.toFixed(2)}px,${c.ty.toFixed(2)}px) scale(${c.sc.toFixed(4)})`;
    personWrap.style.transform = tf;
    const src = `matte/${String(Math.min(f, NF_VIDEO - 1)).padStart(5, '0')}.png`;
    return src;
  }
  return null;
}
/* ---------- loop ---------- */
const vid = $('#vid'), grain = $('#grain');
window.renderFrame = async function (f) {
  const t = f / FPS;
  const k = Math.min(f, NF_VIDEO - 1);
  const src = `frames/${String(k).padStart(5, '0')}.jpg`;
  if (!vid.src.endsWith(src)) { vid.src = src; await vid.decode().catch(() => { }); }
  const c = camera(t);
  const cam = $('#cam');
  cam.style.transform = `translate(${c.tx.toFixed(2)}px,${c.ty.toFixed(2)}px) scale(${c.sc.toFixed(4)})`;
  cam.style.opacity = 1; cam.style.filter = 'none'; $('#bgbrand').style.opacity = 0;
  // scrims
  $('#scrimTop').style.opacity = { top: 1, talk: .25, hook: 0, selfie: .15, phone: 0 }[c.m];
  $('#scrimBot').style.opacity = t > 124.9 ? 0 : 1;
  // flash inicial
  for (const sc of scenes) {
    const on = t >= sc.a - .05 && t <= sc.b + .05;
    sc.el.style.display = on ? sc.disp : 'none';
    if (on) sc.update.call(sc, t);
  }
  updTracker(t); updWipe(t); updBrand(t);
  updToasts(t); updComposer(t); updPhoneBanner(t); updFlare(t);
  const mt = updV2(t, c, f);
  if (mt && !person.src.endsWith(mt)) { person.src = mt; await person.decode().catch(() => { }); }
  const bp_ = beatPulse(t); tracker.querySelector('img').style.transform = `scale(${1 + .12 * bp_})`; tracker.querySelector('img').style.filter = `drop-shadow(0 0 ${14 * bp_}px rgba(205,189,255,${.9 * bp_}))`;
  const [sx, sy] = shake(t); $('#stage').style.transform = (sx || sy) ? `translate(${sx.toFixed(2)}px,${sy.toFixed(2)}px) scale(1.02)` : 'none';
  captions(t, c.m);
  grain.src = `assets/grain${f % 8}.jpg`; await grain.decode().catch(() => { });
  // fade in do primeiro frame
  $('#stage').style.filter = 'none';
  return true;
};
window.ready = (async () => { await document.fonts.ready; for (const f of [...document.fonts]) { } await Promise.all([...document.images].map(i => i.decode().catch(() => { }))); return true; })();
