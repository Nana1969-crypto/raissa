// Gera as capas dos Destaques (1080x1920) em duas versões e uma prévia do perfil.
// Uso: node capas.js   (Playwright + fontes de ../reels_social/node_modules)
const path = require('path');
const { chromium } = require('playwright');
const I = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  bag: '<rect x="3" y="7.5" width="18" height="12.5" rx="2.5"/><path d="M8.5 7.5V5.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M3 13h18"/>',
  grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  quote: '<path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-4.6A8.5 8.5 0 1 1 20.5 11.5z"/><path d="M12 8.2l1.1 2.3 2.5.3-1.8 1.7.5 2.5L12 13.8 9.7 15l.5-2.5-1.8-1.7 2.5-.3z" fill="currentColor" stroke-width="1"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',
  camera: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.8"/>',
  send: '<path d="M22 3L10.5 13.5M22 3l-7 18-4.5-7.5L3 9z"/>',
};
const D = [['01_sobre_mim', 'Sobre mim', 'user'], ['02_servicos', 'Serviços', 'bag'], ['03_portfolio', 'Portfólio', 'grid'], ['04_resultados', 'Resultados', 'trend'],
  ['05_depoimentos', 'Depoimentos', 'quote'], ['06_dicas', 'Dicas', 'bulb'], ['07_bastidores', 'Bastidores', 'camera'], ['08_orcamento', 'Orçamento', 'send']];
const svg = (k, c, sw = 1.6) => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="width:100%;height:100%;color:${c}">${I[k]}</svg>`;
const V = {
  roxo: { bg: 'radial-gradient(760px 760px at 50% 50%,#3B2490 0%,#1A1238 45%,#0A0910 80%)', disc: 'linear-gradient(145deg,#9A82FF 0%,#7B61FF 45%,#5B2EE0 100%)', ring: 'rgba(185,166,255,.45)', ic: '#FFFFFF', sp: '#E6DEFF', grid: 'rgba(185,166,255,.10)' },
  lilas: { bg: 'radial-gradient(760px 760px at 50% 50%,#FFFFFF 0%,#F1ECFF 50%,#E2D8FF 100%)', disc: '#FFFFFF', ring: 'rgba(123,97,255,.35)', ic: '#5B2EE0', sp: '#7B61FF', grid: 'rgba(91,46,224,.07)' },
};
const css = `@font-face{font-family:B;src:url(node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:B;src:url(node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-500-normal.woff2);font-weight:500}
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden}`;
function cover(v, ic) {
  const s = V[v];
  return `<html><head><style>${css}</style></head><body><div style="position:relative;width:1080px;height:1920px;background:${s.bg}">
  <div style="position:absolute;inset:0;background-image:linear-gradient(${s.grid} 2px,transparent 2px),linear-gradient(90deg,${s.grid} 2px,transparent 2px);background-size:90px 90px;background-position:0 -15px;-webkit-mask-image:radial-gradient(circle at 50% 50%,#000 25%,transparent 62%)"></div>
  <div style="position:absolute;left:120px;top:540px;width:840px;height:840px;border-radius:50%;border:3px solid ${s.ring}"></div>
  <div style="position:absolute;left:180px;top:600px;width:720px;height:720px;border-radius:50%;background:${s.disc};box-shadow:0 30px 90px rgba(60,30,160,.45),inset 0 2px 0 rgba(255,255,255,.35)"></div>
  <div style="position:absolute;left:345px;top:765px;width:390px;height:390px">${svg(ic, s.ic)}</div>
  <div style="position:absolute;left:820px;top:560px;font:700 80px B;color:${s.sp}">✦</div>
  </div></body></html>`;
}
function preview() {
  const row = v => `<div style="display:flex;gap:30px;padding:10px 40px">${D.slice(0, 5).map(([f, l]) => `<div style="width:150px;text-align:center;font:500 24px B;color:#0A0910">
    <div style="width:150px;height:150px;border-radius:50%;border:2px solid #D9D4E6;padding:6px;background:#fff"><div style="width:100%;height:100%;border-radius:50%;background:url(${v}/${f}.png) 50% 50%/ cover"></div></div><div style="margin-top:12px">${l}</div></div>`).join('')}</div>
    <div style="display:flex;gap:30px;padding:24px 40px 10px">${D.slice(5).map(([f, l]) => `<div style="width:150px;text-align:center;font:500 24px B;color:#0A0910">
    <div style="width:150px;height:150px;border-radius:50%;border:2px solid #D9D4E6;padding:6px;background:#fff"><div style="width:100%;height:100%;border-radius:50%;background:url(${v}/${f}.png) 50% 50%/ cover"></div></div><div style="margin-top:12px">${l}</div></div>`).join('')}</div>`;
  return `<html><head><style>${css} body{width:1080px;height:1100px;background:#fff;font-family:B}</style></head><body>
  <div style="padding:40px 40px 10px;font:700 34px B;color:#5B2EE0">Versão roxa</div>${row('roxo')}
  <div style="padding:40px 40px 10px;font:700 34px B;color:#5B2EE0">Versão lilás</div>${row('lilas')}</body></html>`;
}
(async () => {
  const fs = require('fs');
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const v of Object.keys(V)) {
    fs.mkdirSync(path.join(__dirname, v), { recursive: true });
    for (const [f, , ic] of D) {
      fs.writeFileSync(path.join(__dirname, '_tmp.html'), cover(v, ic));
      await p.goto('file://' + path.join(__dirname, '_tmp.html')); await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: path.join(__dirname, v, f + '.png') });
    }
  }
  fs.writeFileSync(path.join(__dirname, '_tmp.html'), preview());
  await p.setViewportSize({ width: 1080, height: 1100 });
  await p.goto('file://' + path.join(__dirname, '_tmp.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(__dirname, 'previa_perfil.png') });
  fs.unlinkSync(path.join(__dirname, '_tmp.html'));
  await b.close(); console.log('ok');
})();
