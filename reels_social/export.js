// Exporta do compositor: lista de efeitos sonoros (cues) e faixas de frames que precisam de máscara.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, 'comp/index.html')); await p.evaluate(() => window.ready);
  const ex = await p.evaluate(() => window.EXPORT());
  fs.writeFileSync(path.resolve(__dirname, 'audio/cues.json'), JSON.stringify(ex));
  console.log('cues', ex.cues.length, 'matte', JSON.stringify(ex.matte)); if (errs.length) console.log('ERROS', errs);
  await b.close();
})();
