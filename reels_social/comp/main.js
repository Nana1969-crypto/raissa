/* Motor do compositor (determinístico): utilitários, câmera, legendas, cenas.
   O conteúdo (cenas, planos de câmera, palavras-chave) fica em scenes.js. */
'use strict';
const FPS = 30;
const SEG = TL.segments, W = TL.words, DUR = TL.duration;
const $ = s => document.querySelector(s);
const layer = $('#layer');

/* ---------- easing ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const p = (t, s, d) => clamp((t - s) / d);
const eo = x => 1 - Math.pow(1 - x, 3);
const eoq = x => 1 - Math.pow(1 - x, 5);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = x => { const c1 = 1.6, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a, b, x) => a + (b - a) * x;

function mk(html, parent = layer) {
  const d = document.createElement('div'); d.innerHTML = html.trim();
  const el = d.firstChild; parent.appendChild(el); return el;
}
/* entrada/saída padrão: blur + deslocamento + escala */
function fx(el, t, a, b, o = {}) {
  const { dy = 40, dx = 0, sc = .96, blur = 10, din = .45, dout = .3, rot = 0, ease = eo } = o;
  if (t < a || t > b) { el.style.opacity = 0; el.style.visibility = 'hidden'; return 0; }
  const i = ease(p(t, a, din)), out = 1 - eio(p(t, b - dout, dout)), v = Math.min(i, out);
  el.style.visibility = 'visible'; el.style.opacity = clamp(v);
  el.style.transform = `translate(${dx * (1 - v)}px,${dy * (1 - v)}px) scale(${sc + (1 - sc) * v}) rotate(${rot * (1 - v)}deg)`;
  el.style.filter = blur && v < 1 ? `blur(${(blur * (1 - clamp(v))).toFixed(2)}px)` : 'none';
  return v;
}
/* sequência de filhos entrando um a um */
function stagger(els, t, a, step, o = {}) {
  const { d = .4, dy = 30, sc = .9, ease = eo } = o;
  [...els].forEach((e, i) => {
    const v = ease(p(t, a + i * step, d));
    e.style.opacity = clamp(v); e.style.transform = `translateY(${(1 - v) * dy}px) scale(${sc + (1 - sc) * v})`;
    e.style.filter = v < 1 ? `blur(${(1 - clamp(v)) * 6}px)` : 'none';
  });
}

/* ---------- ícones (traço) ---------- */
const I = {
  ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor"/>',
  heart: '<path d="M12 20.5s-7.4-4.5-9.3-9C1.3 8 3.4 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.6 0 5.7 3.5 4.3 7-1.9 4.5-9.3 9-9.3 9z"/>',
  heartF: '<path fill="currentColor" stroke="none" d="M12 20.5s-7.4-4.5-9.3-9C1.3 8 3.4 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.6 0 5.7 3.5 4.3 7-1.9 4.5-9.3 9-9.3 9z"/>',
  comment: '<path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-4.6A8.5 8.5 0 1 1 20.5 11.5z"/>',
  send: '<path d="M22 3L10.5 13.5M22 3l-7 18-4.5-7.5L3 9z"/>',
  save: '<path d="M6 3h12v18l-6-4.5L6 21z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',
  pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  camera: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.8"/>',
  video: '<rect x="2.5" y="5.5" width="14" height="13" rx="2.5"/><path d="M16.5 10l5-3v10l-5-3z"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.6"/>',
  text: '<path d="M4 6V4h16v2M12 4v16M9 20h6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.2 2.3 3.7 5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  spark: '<path fill="currentColor" stroke="none" d="M12 1.5l2.4 8.1 8.1 2.4-8.1 2.4L12 22.5l-2.4-8.1L1.5 12l8.1-2.4z"/>',
  mega: '<path d="M3 10v4h4l8 5V5L7 10z"/><path d="M18 9a4 4 0 0 1 0 6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V4z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V4z"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
  reel: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 8h18M8 3l3 5M14 3l3 5"/><path d="M10 12l5 3-5 3z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  play: '<path fill="currentColor" stroke="none" d="M8 5v14l11-7z"/>',
  more: '<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
  home: '<path d="M3 11l9-7 9 7v9H3z"/>',
};
const ico = (n, sw = 1.8) => `<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg></span>`;

/* ---------- câmera ----------
   CAM (em scenes.js): lista [t, modo] ordenada. Modos:
   wide (rosto ~centro), mid, close (closeup), low (deixa o topo livre), pip (vídeo em card, fundo de marca).
   PUNCH: zooms rápidos de ênfase. */
function segIdx(t) { let i = 0; for (let k = 0; k < SEG.length; k++) if (SEG[k].out_in <= t + 1e-6) i = k; return i; }
const MODE_SC = { wide: 1.0, mid: 1.13, close: 1.3, low: 1.0, tight: 1.45 };
const MODE_PY = { wide: 900, mid: 880, close: 820, low: 1010, tight: 800 };
function camMode(t) { let m = CAM[0]; for (const c of CAM) if (c[0] <= t + 1e-6) m = c; return m; }
/* v2: o rosto ocupa mais o quadro, então o modo "low" desce o vídeo e libera uma faixa de marca no topo
   para os gráficos (transição suave de .4 s entre modos) */
const MODE_DROP = { low: 150 };
function camDrop(t) {
  let k = 0; for (let i = 0; i < CAM.length; i++) if (CAM[i][0] <= t + 1e-6) k = i;
  const cur = MODE_DROP[CAM[k][1]] || 0, prev = k ? (MODE_DROP[CAM[k - 1][1]] || 0) : cur;
  return lerp(prev, cur, eio(p(t, CAM[k][0], .4)));
}
function punch(t) {
  let z = 0;
  for (const [a, amt] of PUNCH) {
    if (t < a - .02) continue; const u = t - a;
    z += amt * eo(clamp(u / .14)) * (u < .14 ? 1 : Math.exp(-(u - .14) / 1.0));
  }
  return z;
}
/* PIP: caixa (top, left, width, height, raio) */
const PIPBOX = { top: 980, left: 90, w: 900, h: 860, r: 48 };
function pipAmount(t) {
  // 0 = tela cheia, 1 = pip; transição suave de .5s nas bordas dos intervalos PIPS
  let v = 0;
  for (const [a, b] of PIPS) { const x = Math.min(eio(p(t, a - .25, .5)), 1 - eio(p(t, b - .25, .5))); v = Math.max(v, x); }
  return v;
}
function camera(t) {
  const i = segIdx(t), s = SEG[i], cm = camMode(t), m = cm[1];
  const pr = clamp((t - s.out_in) / s.dur);
  let sc = MODE_SC[m] || 1, py = MODE_PY[m] || 900;
  if (cm[2]) sc *= cm[2];                // ajuste fino opcional
  sc *= 1 + .03 * pr;                    // push-in lento em cada take
  if (i % 2) sc *= 1.06;                 // jump cut: alterna o enquadramento a cada corte
  sc *= 1 + punch(t);
  let tx = 540 - s.cx * sc + Math.sin(t * .6) * 5, ty = py - s.cy * sc + Math.cos(t * .47) * 5;
  tx = Math.min(0, Math.max(1080 - 1080 * sc, tx)); ty = Math.min(0, Math.max(1920 - 1920 * sc, ty));
  const drop = camDrop(t); ty += drop;
  // pip: encaixa o enquadramento dentro do card
  const pv = pipAmount(t);
  let box = null;
  if (pv > 0) {
    const B = PIPBOX, fsc = 1.32 * (1 + .02 * pr);     // rosto maior dentro do card
    const psc = fsc * B.w / 1080;
    let ptx = B.left + B.w / 2 - s.cx * psc, pty = B.top + B.h * .48 - s.cy * psc;
    ptx = Math.min(B.left, Math.max(B.left + B.w - 1080 * psc, ptx)); pty = Math.min(B.top, Math.max(B.top + B.h - 1920 * psc, pty));
    tx = lerp(tx, ptx, pv); ty = lerp(ty, pty, pv); sc = lerp(sc, psc, pv);
    box = [lerp(0, B.top, pv), lerp(0, 1080 - B.left - B.w, pv), lerp(0, 1920 - B.top - B.h, pv), lerp(0, B.left, pv), lerp(0, B.r, pv)];
  }
  return { sc, tx, ty, m, i, s, pv, box, drop: drop * (1 - pv) };
}

/* ---------- legendas ---------- */
const norm = w => w.toLowerCase().replace(/[.,!?;:…"“”]/g, '');
const CH = [];
function buildChunks() {
  let cur = [];
  const STOP = new Set(['a', 'o', 'as', 'os', 'de', 'e', 'um', 'uma', 'que', 'pra', 'para', 'em', 'com', 'do', 'da', 'dos', 'das', 'no', 'na', 'nos', 'nas', 'por', 'só', 'eu', 'você', 'meu', 'sua', 'seu', 'teu', 'tua', 'se', 'mais', 'muito', 'como', 'ou', 'ao', 'à']);
  for (let i = 0; i < W.length; i++) {
    const w = W[i], nx = W[i + 1]; cur.push(w);
    const chars = cur.map(x => x.w).join(' ').length, punct = /[.,!?]$/.test(w.w);
    const gap = nx ? nx.s - w.e : 9;
    const nxLen = nx ? nx.w.length + 1 : 0;
    const endS = /[.!?]$/.test(w.w);
    const hard = !nx || endS || gap > .45 || (punct && cur.length >= 2) || (punct && chars >= 8);
    const soft = cur.length >= 4 || chars + nxLen > 22;
    if (hard) { CH.push(cur); cur = []; }
    else if (soft && !PAIRS.includes(norm(w.w) + ' ' + norm(nx.w))) {
      if (cur.length > 2 && STOP.has(norm(w.w))) { const last = cur.pop(); CH.push(cur); cur = [last]; }
      else { CH.push(cur); cur = []; }
    }
  }
  CH.forEach((c, k) => { c.a = c[0].s - .06; c.b = Math.min(CH[k + 1] ? CH[k + 1][0].s - .06 : 1e9, c[c.length - 1].e + .6); });
}
const cap = $('#cap'); let capCur = -1;
function capHidden(t) { return CAPHIDE.some(([a, b]) => t >= a && t < b); }
function captions(t, c) {
  let k = -1; for (let i = 0; i < CH.length; i++) if (t >= CH[i].a && t < CH[i].b) k = i;
  if (k < 0 || capHidden(t)) { cap.style.opacity = 0; return; }
  if (k !== capCur) {
    capCur = k;
    cap.innerHTML = CH[k].map(w => {
      const txt = w.w.replace(/[.,;:]$/, '');
      const n = norm(w.w);
      if (KW.has(n) && !w.plain) return `<span class="w k"><i class="bg"></i><span class="tx">${txt}</span></span>`;
      if (SERIF.has(n)) return `<span class="w s">${txt}</span>`;
      return `<span class="w">${txt}</span>`;
    }).join(' ');
  }
  const ch = CH[k], ci = eo(p(t, ch.a, .14));
  // posição: em pip a legenda fica sobre o card; caso contrário, terço inferior
  const Y = c.pv > .5 ? 1720 : (CAPY[c.m] || 1480);
  cap.style.opacity = 1; cap.style.top = Y + 'px';
  cap.style.transform = `translateY(-50%) scale(${.95 + .05 * ci})`;
  [...cap.children].forEach((sp, j) => {
    const w = ch[j], v = eo(p(t, w.s - .07, .16));
    sp.style.opacity = v;
    sp.style.transform = `translateY(${(1 - v) * 14}px)`;
    sp.style.filter = v < 1 ? `blur(${(1 - v) * 5}px)` : 'none';
    const on = t >= w.s - .03 && t < w.e + .08;
    if (!sp.classList.contains('k')) sp.style.color = on ? '#FFFFFF' : 'rgba(255,255,255,.88)';
    const bg = sp.querySelector('.bg');
    if (bg) {
      const u = eoq(p(t, w.s - .03, .22)); bg.style.transform = `scaleX(${u})`; bg.style.opacity = u > 0 ? 1 : 0;
      sp.style.transform = `translateY(${(1 - v) * 14}px) scale(${1 + .07 * Math.sin(Math.PI * clamp((t - w.s) / .28))})`;
    }
  });
}

/* ---------- cenas ---------- */
const scenes = [];
function scene(a, b, html, update, parent) {
  const el = mk(html, parent || layer); const disp = el.style.display; el.style.display = 'none';
  const sc = { a, b, el, update, disp }; scenes.push(sc); return sc;
}
