// Stories dos destaques (1080x1920) — estilo editorial profissional.
// Só usa informações ditas pela Raíssa no vídeo. Uso: node stories.js [sobre|servicos|dicas ...]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const F = 'node_modules/@fontsource';
const CSS = `
@font-face{font-family:B;src:url(${F}/bricolage-grotesque/files/bricolage-grotesque-latin-500-normal.woff2);font-weight:500}
@font-face{font-family:B;src:url(${F}/bricolage-grotesque/files/bricolage-grotesque-latin-600-normal.woff2);font-weight:600}
@font-face{font-family:B;src:url(${F}/bricolage-grotesque/files/bricolage-grotesque-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:B;src:url(${F}/bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff2);font-weight:800}
@font-face{font-family:S;src:url(${F}/instrument-serif/files/instrument-serif-latin-400-italic.woff2);font-style:italic}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;font-family:B;color:#fff}
.st{position:relative;width:1080px;height:1920px;overflow:hidden;background:radial-gradient(1100px 800px at 100% 0%,rgba(123,97,255,.16),transparent 60%),linear-gradient(180deg,#0E0C16 0%,#09080D 100%)}
.hdr{position:absolute;left:90px;right:90px;top:250px;display:flex;align-items:center;justify-content:space-between;z-index:3}
.lbl{display:flex;align-items:center;gap:18px;font:700 25px B;letter-spacing:.24em;text-transform:uppercase;color:#C9BCFF}
.lbl:before{content:"";width:44px;height:2px;background:#8E74FF}
.hdr img{height:38px}
.ftr{position:absolute;left:90px;right:90px;top:1585px;padding-top:24px;border-top:1.5px solid rgba(255,255,255,.16);display:flex;justify-content:space-between;font:600 23px B;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.5);z-index:3}
.main{position:absolute;left:90px;right:90px;top:340px;bottom:360px;display:flex;flex-direction:column;justify-content:center;z-index:2}
.kick{font:700 25px B;letter-spacing:.24em;text-transform:uppercase;color:#8E74FF;margin-bottom:26px}
.ttl{font:800 88px/1.02 B;letter-spacing:-.042em}
.em{font:italic 400 1.14em/1 S;letter-spacing:-.01em;color:#B9A6FF}
.lead{font:500 37px/1.4 B;color:#C9C2DD;margin-top:26px}
.lead b{color:#fff;font-weight:700}
.rows{margin-top:40px;border-bottom:1.5px solid rgba(255,255,255,.14)}
.row{display:grid;grid-template-columns:96px 1fr;align-items:baseline;padding:22px 0;border-top:1.5px solid rgba(255,255,255,.14)}
.row i{font:italic 400 48px/1 S;color:#8E74FF}
.row b{display:block;font:700 42px/1.15 B;letter-spacing:-.015em}
.row span{display:block;font:500 30px/1.35 B;color:#9E97B6;margin-top:8px}
.note{margin-top:56px;padding:6px 0 6px 36px;border-left:5px solid #7B61FF}
.note small{display:block;font:700 24px B;letter-spacing:.22em;text-transform:uppercase;color:#8E74FF;margin-bottom:12px}
.note div{font:700 44px/1.25 B;letter-spacing:-.015em}
.btn{display:inline-flex;align-items:center;gap:22px;margin-top:56px;padding:28px 48px;border-radius:999px;background:#fff;color:#0E0C16;font:800 40px B;letter-spacing:-.01em}
.btn svg{width:40px;height:40px}
.ph{position:absolute;left:0;top:0;width:1080px;height:1920px;background-size:cover;background-position:50% 0}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(9,8,13,.55) 0,rgba(9,8,13,0) 16%,rgba(9,8,13,0) 44%,rgba(9,8,13,.85) 66%,#09080D 80%)}
.frame{border-radius:36px;overflow:hidden;border:1.5px solid rgba(255,255,255,.14);background-size:cover}
.band{position:absolute;left:0;right:0;top:0;height:902px;background:linear-gradient(180deg,rgba(9,8,13,.55) 0,rgba(9,8,13,.05) 24%,rgba(9,8,13,0) 45%,rgba(9,8,13,.8) 78%,#0B0A10 100%)}
.hls{display:flex;gap:46px;margin-top:46px}
.hl{display:flex;flex-direction:column;align-items:center;gap:16px;font:600 30px B;color:#fff}
.hl .rg{width:196px;height:196px;border-radius:50%;padding:7px;background:linear-gradient(135deg,#B9A6FF,#5B2EE0);box-shadow:0 18px 50px rgba(91,46,224,.45)}
.hl .rg div{width:100%;height:100%;border-radius:50%;padding:6px;background:#0B0A10}
.hl img{width:100%;height:100%;border-radius:50%;display:block}
.bub{background:#fff;color:#14111D;border-radius:44px 44px 44px 12px;padding:46px 50px 44px;box-shadow:0 30px 80px rgba(0,0,0,.45)}
.bub .oi{font:800 84px/1 B;letter-spacing:-.04em}
.bub .oi span{font:italic 400 1.15em/1 S;color:#5B2EE0;letter-spacing:0}
.bub p{font:500 38px/1.38 B;color:#3B3550;margin-top:22px}
.bub p b{color:#14111D;font-weight:800}
.bub .hls{margin-top:34px;gap:34px}.bub .hl{color:#14111D;font-size:28px}.bub .hl .rg{width:168px;height:168px;box-shadow:none}.bub .hl .rg div{background:#fff}
.bub .ps{margin-top:30px;padding-top:26px;border-top:2px solid #ECE8F7;font:700 34px/1.3 B;color:#5B2EE0}
.hdr.on .lbl{padding:12px 22px 12px 18px;border-radius:999px;background:rgba(9,8,13,.55);color:#E6DEFF}
.hdr.on img{padding:9px 14px;border-radius:12px;background:rgba(9,8,13,.45);box-sizing:content-box}
`;
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const shell = (tag, n, tot, inner, on = '') => `<html><head><style>${CSS}</style></head><body><div class="st">${inner}
  <div class="hdr ${on}"><span class="lbl">${tag}</span><img src="assets/logo.png"></div>
  <div class="ftr"><span>Raíssa · Comunicação Digital</span><span>${tot ? String(n).padStart(2, '0') + ' / ' + String(tot).padStart(2, '0') : 'Confira no perfil ✦'}</span></div></div></body></html>`;
const rows = (a) => `<div class="rows">${a.map(([t, s], i) => `<div class="row"><i>${String(i + 1).padStart(2, '0')}</i><div><b>${t}</b>${s ? `<span>${s}</span>` : ''}</div></div>`).join('')}</div>`;
const btn = (t) => `<span class="btn">${t} ${ARROW}</span>`;
// cada story: [tipo, conteúdo]; numerado automaticamente
const build = (tag, list) => list.map((f, i) => f(tag, i + 1, list.length));
const txt = (html, img, pos = '50% 50%') => (tag, n, tot) => img
  ? shell(tag, n, tot, `<div class="ph" style="height:900px;background-image:url(assets/fotos/${img}.jpg);background-position:${pos}"></div>
     <div class="band"></div><div class="main" style="top:560px;justify-content:flex-end">${html}</div>`, 'on')
  : shell(tag, n, tot, `<div class="main">${html}</div>`);

const HL = `<div class="hls">${[['sobre', 'Sobre mim'], ['servicos', 'Serviços'], ['dicas', 'Dicas']].map(([k, l]) =>
  `<div class="hl"><div class="rg"><div><img src="assets/hl_${k}.png"></div></div>${l}</div>`).join('')}</div>`;
const aviso = (img, pos, shade, size = 'cover') => (tag) => shell(tag, 1, 0, `<div class="ph" style="background-image:url(assets/sobre/${img});background-position:${pos};background-size:${size}"></div>
  <div class="shade" style="background:${shade}"></div>
  <div class="main" style="justify-content:flex-end;top:600px;bottom:375px">
    <div class="kick">Novidade no perfil ✦</div>
    <div class="ttl" style="font-size:92px">Agora o meu perfil tem <span class="em">destaques!</span></div>
    ${HL}
    <div class="lead" style="margin-top:40px">Tudo sobre o meu trabalho, meus serviços e dicas para o seu Instagram, <b>em um só lugar</b>.</div>
  </div>`, 'on');
const oi = (img, pos, size = 'cover') => (tag) => shell(tag, 1, 0, `<div class="ph" style="background-image:url(assets/sobre/${img});background-position:${pos};background-size:${size}"></div>
  <div class="shade" style="background:linear-gradient(180deg,rgba(9,8,13,.45) 0,rgba(9,8,13,0) 14%,rgba(9,8,13,0) 40%,rgba(9,8,13,.7) 62%,#09080D 78%)"></div>
  <div class="main" style="justify-content:flex-end;top:700px;bottom:380px"><div class="bub">
    <div class="oi">Oi, <span>pessoal!</span></div>
    <p>Vou colocar aqui no meu perfil os <b>destaques</b>, para vocês conhecerem melhor o meu trabalho:</p>
    ${HL}
    <div class="ps">Nos próximos stories eu mostro tudo. Fiquem de olho! ✦</div>
  </div></div>`, 'on');
const S = {
  oi: [oi('s1_roxo.jpg', '50% 0%'), oi('s2_sorrindo.jpg', '50% 0%', 'auto 1640px')].map(f => f('Novidade')),
  aviso: [
    aviso('s2_sorrindo.jpg', '50% 0%', 'linear-gradient(180deg,rgba(9,8,13,.5) 0,rgba(9,8,13,0) 14%,rgba(9,8,13,0) 36%,rgba(9,8,13,.85) 50%,#09080D 60%)', 'auto 1640px')('Novidade'),
    aviso('s1_roxo.jpg', '50% 0%', 'linear-gradient(180deg,rgba(9,8,13,.45) 0,rgba(9,8,13,0) 14%,rgba(9,8,13,0) 34%,rgba(9,8,13,.85) 54%,#09080D 66%)')('Novidade'),
  ],
  sobre: build('Sobre mim', [
    (tag, n, tot) => shell(tag, n, tot, `<div class="ph" style="background-image:url(assets/sobre/s1_roxo.jpg)"></div><div class="shade"></div>
      <div class="main" style="justify-content:flex-end;bottom:380px"><div class="kick">Social Media</div>
      <div class="ttl" style="font-size:108px">Oi, eu sou<br>a <span class="em">Raíssa.</span></div>
      <div class="lead" style="margin-top:26px">Criação de conteúdos e estratégias<br>para as redes sociais.</div></div>`, 'on'),
    txt(`<div class="kick">O que eu faço</div><div class="ttl">Comunicação que <span class="em">conecta</span></div>
      <div class="lead">Cuido da <b>comunicação de marcas, empresas e pessoas</b> nas redes sociais, do planejamento aos resultados.</div>
      ${rows([['Planejamento', 'Calendário editorial e ideias organizadas'], ['Criação de conteúdos', 'Vídeos, fotografias, artes e legendas'], ['Estratégia', 'Cada publicação com uma proposta'], ['Resultados', 'Análise do público para melhorar sempre']])}`, 'sobre_trabalho', '50% 50%'),
    txt(`<div class="kick">Como eu trabalho</div><div class="ttl">Social media é <span class="em">muito mais</span> do que postar</div>
      <div class="lead">É transformar <b>ideias em conteúdos</b>, conteúdos em <b>comunicação</b> e criar <b>conexões entre marcas e pessoas</b>.</div>
      <div class="note"><small>Meu objetivo</small><div>Ajudar a sua marca a construir e fortalecer a sua <span class="em">presença digital.</span></div></div>`, 'sobre_planner', '50% 55%'),
    (tag, n, tot) => shell(tag, n, tot, `<div class="main" style="justify-content:flex-start;top:350px">
      <div class="frame" style="height:780px;background-image:url(assets/sobre/s2_sorrindo.jpg);background-position:50% 22%"></div>
      <div class="ttl" style="margin-top:58px">Vamos <span class="em">conversar?</span></div>
      <div class="lead" style="margin-top:22px">Conte sobre o seu negócio e vamos pensar juntos na comunicação da sua marca.</div>
      <div>${btn('Me chama no direct')}</div></div>`),
  ]),
  servicos: build('Serviços', [
    txt(`<div class="kick">Social Media</div><div class="ttl" style="font-size:104px">Meus<br><span class="em">serviços</span></div>
      <div class="lead">O que eu faço pela <b>sua marca</b> nas redes sociais.</div>
      ${rows([['Criação de conteúdos'], ['Estratégia'], ['Acompanhamento de resultados']])}`, 'serv_capa', '50% 50%'),
    txt(`<div class="kick">Serviço 01</div><div class="ttl">Criação de <span class="em">conteúdos</span></div>
      <div class="lead">Conteúdos pensados para <b>despertar o interesse</b> de quem está olhando.</div>
      ${rows([['Ideias para vídeos'], ['Fotografias'], ['Artes'], ['Legendas']])}`, 'serv_criacao', '50% 50%'),
    txt(`<div class="kick">Serviço 02</div><div class="ttl">Estratégia para <span class="em">redes sociais</span></div>
      <div class="lead">Planejamento de conteúdos com <b>calendário editorial</b>. Cada publicação com uma proposta:</div>
      ${rows([['Informar'], ['Apresentar um produto'], ['Gerar interações'], ['Aproximar a marca das pessoas']])}`, 'serv_estrategia', '40% 50%'),
    txt(`<div class="kick">Serviço 03</div><div class="ttl">Acompanhamento de <span class="em">resultados</span></div>
      <div class="lead">Análise do desempenho de cada publicação:</div>
      ${rows([['Visualizações'], ['Curtidas'], ['Comentários'], ['Compartilhamentos']])}
      <div class="note" style="margin-top:46px"><div style="font-size:38px">Para entender o seu público e melhorar as próximas publicações.</div></div>`, 'serv_resultados', '45% 50%'),
    txt(`<div class="kick">Vamos trabalhar juntos?</div><div class="ttl">Sua marca com uma <span class="em">presença digital</span> estratégica</div>
      <div class="lead">Conte sobre o seu negócio e eu te apresento a melhor forma de comunicar a sua marca.</div>
      <div>${btn('Me chama no direct')}</div>`, 'serv_cta', '50% 50%'),
  ]),
  dicas: build('Dicas', [
    txt(`<div class="kick">Instagram</div><div class="ttl" style="font-size:100px">Dicas para o seu <span class="em">Instagram</span></div>
      <div class="lead">O que faz um perfil <b>funcionar de verdade</b>, além de postar.</div>
      ${rows([['Estratégia'], ['Proposta'], ['Planejamento'], ['Resultados']])}`, 'dicas_capa', '50% 50%'),
    txt(`<div class="kick">Dica 01 · Estratégia</div><div class="ttl">Criatividade é importante, mas <span class="em">estratégia</span> é fundamental</div>
      <div class="lead">Antes de criar, saiba <b>o que você quer comunicar</b> e para quem.</div>`, 'dica_estrategia', '50% 50%'),
    txt(`<div class="kick">Dica 02 · Proposta</div><div class="ttl">Cada post, <span class="em">uma proposta</span></div>
      <div class="lead">Um conteúdo pode ser criado para:</div>
      ${rows([['Informar'], ['Apresentar um produto'], ['Gerar interações'], ['Aproximar a marca das pessoas']])}`, 'dica_proposta', '50% 50%'),
    txt(`<div class="kick">Dica 03 · Planejamento</div><div class="ttl">Planeje antes de <span class="em">publicar</span></div>
      <div class="lead">Não adianta publicar <b>todos os dias</b> sem saber o que quer comunicar.</div>
      <div class="note"><small>Na prática</small><div>Monte um calendário editorial e defina a proposta de cada publicação.</div></div>`, 'dica_planejamento', '40% 50%'),
    txt(`<div class="kick">Dica 04 · Resultados</div><div class="ttl">Acompanhe os seus <span class="em">resultados</span></div>
      <div class="lead">Visualizações, curtidas, comentários e compartilhamentos mostram <b>o que o seu público gosta</b> e o que pode ser melhorado nas próximas publicações.</div>`, 'dica_resultados', '50% 50%'),
    txt(`<div class="kick">Gostou das dicas?</div><div class="ttl">Quer ajuda com o Instagram do seu <span class="em">negócio?</span></div>
      <div class="lead">Salve este destaque e me chama para conversarmos sobre a sua marca.</div>
      <div>${btn('Me chama no direct')}</div>`, 'dicas_cta', '50% 50%'),
  ]),
};
(async () => {
  const which = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(S);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const k of which) {
    const dir = path.join(__dirname, 'stories', k); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    for (let i = 0; i < S[k].length; i++) {
      fs.writeFileSync(path.join(__dirname, '_tmp.html'), S[k][i]);
      await p.goto('file://' + path.join(__dirname, '_tmp.html')); await p.evaluate(() => document.fonts.ready);
      await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => { }))));
      await p.waitForTimeout(150);
      await p.screenshot({ path: path.join(dir, `${k}_${i + 1}.png`) });
    }
  }
  fs.unlinkSync(path.join(__dirname, '_tmp.html')); await b.close(); console.log('ok');
})();
