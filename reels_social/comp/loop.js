/* Loop de render: desenha o frame f (chamado pelo render.js via Playwright). */
'use strict';
buildChunks();
const vid = $('#vid'), grain = $('#grain'), cam = $('#cam'), camBox = $('#camBox'), flare = $('#flare');
const behind = $('#behind'), personWrap = $('#personWrap'), person = $('#person');
const NF_VIDEO = window.NF_VIDEO || Math.round(DUR * FPS);

function updFlare(t) {
  let best = 0, pos = 0;
  for (const a of FLARES) { const u = (t - a + .15) / 1.0; if (u >= 0 && u <= 1) { const v = Math.sin(Math.PI * u); if (v > best) { best = v; pos = u; } } }
  flare.style.opacity = best * .5;
  if (best > 0) flare.style.background = `radial-gradient(720px 520px at ${-10 + pos * 120}% ${28 + pos * 30}%, rgba(185,166,255,.95), transparent 60%),
    radial-gradient(520px 420px at ${110 - pos * 110}% ${72 - pos * 20}%, rgba(123,97,255,.7), transparent 60%)`;
}
function shake(t) {
  let dx = 0, dy = 0;
  for (const [a, amp] of SHAKE) { const u = t - a; if (u < 0 || u > .32) continue; const e = amp * Math.exp(-u / .09); dx += e * Math.sin(u * 2 * Math.PI * 23); dy += e * Math.cos(u * 2 * Math.PI * 19); }
  return [dx, dy];
}
function updBrand(t) {
  const o = [['#orb1', 780, 300, 170, .2], ['#orb2', 160, 1450, 150, .16]];
  o.forEach(([s, x, y, r, w]) => { const e = $(s); e.style.left = (x + Math.cos(t * w * 2) * r - 260) + 'px'; e.style.top = (y + Math.sin(t * w * 2.6) * r - 260) + 'px'; });
}

window.renderFrame = async function (f) {
  const t = f / FPS;
  const k = Math.min(f, NF_VIDEO - 1);
  const src = `frames/${String(k).padStart(5, '0')}.jpg`;
  if (!vid.src.endsWith(src)) { vid.src = src; await vid.decode().catch(() => { }); }
  const c = camera(t);
  cam.style.transform = `translate(${c.tx.toFixed(2)}px,${c.ty.toFixed(2)}px) scale(${c.sc.toFixed(4)})`;
  if (c.box) {
    const [tp, r, b, l, rad] = c.box;
    camBox.style.clipPath = `inset(${tp.toFixed(1)}px ${r.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px round ${rad.toFixed(1)}px)`;
  } else camBox.style.clipPath = 'none';
  $('#bgbrand').style.opacity = c.pv > 0 || c.drop > .5 || BGFULL(t) ? 1 : 0;
  const ed = $('#camEdge'); ed.style.opacity = clamp(c.drop / 60); ed.style.top = (c.ty - 2).toFixed(1) + 'px';
  camBox.style.opacity = 1 - BGFULL(t);
  $('#scrimTop').style.opacity = (TOPSCRIM(t)) * (1 - c.pv);
  $('#scrimBot').style.opacity = 1 - c.pv;
  $('#vignette').style.opacity = 1 - c.pv;
  updBrand(t);
  for (const sc of scenes) {
    const on = t >= sc.a - .05 && t <= sc.b + .05;
    sc.el.style.display = on ? sc.disp : 'none';
    if (on) sc.update.call(sc, t, c, f);
  }
  if (window.updGlobal) await window.updGlobal(t, c, f);
  updFlare(t);
  const [sx, sy] = shake(t); $('#stage').style.transform = (sx || sy) ? `translate(${sx.toFixed(2)}px,${sy.toFixed(2)}px) scale(1.015)` : 'none';
  captions(t, c);
  grain.src = `assets/grain${f % 8}.jpg`; await grain.decode().catch(() => { });
  return true;
};
window.ready = (async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => { }))); return true; })();
