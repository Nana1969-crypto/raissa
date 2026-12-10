// Uso: node render.js stills 0,2.2,... OUTDIR   |  node render.js video START END OUTDIR
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [mode, a, b, c] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security', '--force-color-profile=srgb'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGEERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await page.goto('file://' + path.resolve(__dirname, 'comp/index.html'));
  await page.evaluate(() => window.ready);
  if (mode === 'stills') {
    const ts = a.split(',').map(Number); fs.mkdirSync(b, { recursive: true });
    for (const t of ts) {
      // renderiza alguns frames anteriores para estados que dependem de construção
      await page.evaluate(f => window.renderFrame(f), Math.round(t * 30));
      await page.screenshot({ path: `${b}/t${t.toFixed(2).padStart(7, '0')}.jpg`, type: 'jpeg', quality: 88 });
    }
  } else {
    const s = +a, e = +b; fs.mkdirSync(c, { recursive: true });
    const t0 = Date.now();
    for (let f = s; f < e; f++) {
      await page.evaluate(f => window.renderFrame(f), f);
      await page.screenshot({ path: `${c}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 });
      if ((f - s) % 200 === 0) console.log(`frame ${f} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
    }
  }
  await browser.close();
})();
