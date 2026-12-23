// Stories dos destaques (1080x1920), estilo roxo. Só usa informações ditas pela Raíssa no vídeo.
// Uso: node stories.js [servicos|dicas|sobre ...]   (sem argumento: todos)
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const I = {
  pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',
  camera: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.8"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.6"/>',
  text: '<path d="M4 6V4h16v2M12 4v16M9 20h6"/>',
  video: '<rect x="2.5" y="5.5" width="14" height="13" rx="2.5"/><path d="M16.5 10l5-3v10l-5-3z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  comment: '<path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-4.6A8.5 8.5 0 1 1 20.5 11.5z"/>',
  heart: '<path d="M12 20.5s-7.4-4.5-9.3-9C1.3 8 3.4 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.6 0 5.7 3.5 4.3 7-1.9 4.5-9.3 9-9.3 9z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  send: '<path d="M22 3L10.5 13.5M22 3l-7 18-4.5-7.5L3 9z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.2 2.3 3.7 5"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  save: '<path d="M6 3h12v18l-6-4.5L6 21z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
};
const ico = (n, sw = 1.8) => `<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg></span>`;
const F = 'node_modules/@fontsource';
const CSS = `
@font-face{font-family:B;src:url(${F}/bricolage-grotesque/files/bricolage-grotesque-latin-500-normal.woff2);font-weight:500}
@font-face{font-family:B;src:url(${F}/bricolage-grotesque/files/bricolage-grotesque-latin-600-normal.woff2);font-weight:600}
@font-face{font-family:B;src:url(${F}/bricolage-grotesque/files/bricolage-grotesque-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:B;src:url(${F}/bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff2);font-weight:800}
@font-face{font-family:S;src:url(${F}/instrument-serif/files/instrument-serif-latin-400-italic.woff2);font-style:italic}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;font-family:B;color:#fff}
.st{position:relative;width:1080px;height:1920px;overflow:hidden;background:radial-gradient(900px 760px at 88% 8%,rgba(123,97,255,.5),transparent 62%),radial-gradient(900px 900px at 0% 100%,rgba(91,46,224,.42),transparent 60%),linear-gradient(170deg,#17102E 0%,#0A0910 58%,#06050A 100%)}
.grid{position:absolute;inset:0;opacity:.09;background-image:linear-gradient(#B9A6FF 2px,transparent 2px),linear-gradient(90deg,#B9A6FF 2px,transparent 2px);background-size:90px 90px;-webkit-mask-image:radial-gradient(ellipse at 50% 42%,#000 25%,transparent 72%)}
.in{position:absolute;left:90px;right:90px;top:380px;bottom:340px;display:flex;flex-direction:column;justify-content:center}
.top{position:absolute;left:90px;right:90px;top:250px;display:flex;align-items:center;justify-content:space-between}
.top img{height:62px}
.tag{display:inline-flex;align-items:center;gap:12px;padding:12px 26px;border-radius:999px;border:2px solid rgba(185,166,255,.5);font:700 26px B;letter-spacing:.16em;text-transform:uppercase;color:#E6DEFF}
.h1{font:800 112px/1 B;letter-spacing:-.045em}
.h2{font:800 84px/1.04 B;letter-spacing:-.04em}
.sf{font:italic 400 1.2em/1 S;letter-spacing:0;color:#B9A6FF}
.pill{display:inline-block;padding:0 .22em .08em;border-radius:.22em;background:linear-gradient(115deg,#8E74FF,#5B2EE0);color:#fff}
.p{font:500 42px/1.35 B;color:#DCD5F0;margin-top:34px}
.p b{color:#fff;font-weight:700}
.num{font:italic 400 220px/0.8 S;color:#B9A6FF;margin-bottom:26px}
.card{background:rgba(255,255,255,.06);border:2px solid rgba(185,166,255,.28);border-radius:40px;padding:34px 38px}
.it{display:flex;align-items:center;gap:28px;padding:26px 30px;border-radius:32px;background:rgba(255,255,255,.06);border:2px solid rgba(185,166,255,.24);font:700 44px B;margin-top:22px}
.ib{width:96px;height:96px;border-radius:28px;background:linear-gradient(135deg,#8E74FF,#5B2EE0);display:flex;align-items:center;justify-content:center;font-size:54px;flex:none;color:#fff}
.it small{display:block;font:500 31px/1.3 B;color:#BDB5D6;margin-top:6px}
.ico{display:inline-flex;width:1em;height:1em}.ico svg{width:100%;height:100%}
.btn{display:inline-flex;align-items:center;gap:20px;padding:30px 50px;border-radius:999px;background:#fff;color:#14111D;font:800 46px B;box-shadow:0 26px 70px rgba(91,46,224,.55)}
.btn .ico{color:#5B2EE0}
.foot{position:absolute;left:0;right:0;bottom:300px;text-align:center;font:600 28px B;letter-spacing:.14em;text-transform:uppercase;color:rgba(230,222,255,.6)}
.spark{color:#B9A6FF}
.ph{position:absolute;left:0;top:0;width:1080px;background-size:cover;background-repeat:no-repeat}
.phfade{position:absolute;left:0;right:0;top:0}
.btxt{position:absolute;left:90px;right:90px;bottom:330px}
.top.ontop .tag{background:rgba(10,9,16,.45);border-color:rgba(230,222,255,.6)}
`;
const page = (tag, body, foot = '') => `<html><head><style>${CSS}</style></head><body><div class="st"><div class="grid"></div>
  <div class="top"><span class="tag">${tag}</span><img src="assets/logo.png"></div><div class="in"><div>${body}</div></div>${foot ? `<div class="foot">${foot}</div>` : ''}</div></body></html>`;
/* story com foto: a foto ocupa o topo (ou a tela toda) e o texto fica embaixo, sem cobrir o rosto */
const photo = (tag, img, pos, h, body) => `<html><head><style>${CSS}</style></head><body><div class="st">
  <div class="ph" style="height:${h}px;background-image:url(assets/sobre/${img});background-position:${pos}"></div>
  <div class="phfade" style="height:${h + 2}px;background:linear-gradient(180deg,rgba(10,9,16,.6) 0,rgba(10,9,16,0) 17%,rgba(10,9,16,0) ${h > 1600 ? 52 : 62}%,rgba(10,9,16,.88) ${h > 1600 ? 76 : 88}%,#0A0910 100%)"></div>
  <div class="top ontop"><span class="tag">${tag}</span></div>
  <div class="btxt">${body}</div></div></body></html>`;
const it = (i, t, s) => `<div class="it"><span class="ib">${ico(i, 2)}</span><div>${t}${s ? `<small>${s}</small>` : ''}</div></div>`;
const cta = (tag, q) => page(tag, `<div class="h2">${q}</div>
  <div class="p">Vamos conversar sobre a sua marca. <span class="spark">✦</span></div>
  <div style="margin-top:90px;text-align:center"><span class="btn">${ico('send', 2.2)} Me chama no direct</span></div>
  <div style="margin-top:110px;text-align:center"><img src="assets/logo.png" style="width:640px"></div>`);

const S = {
  sobre: [
    photo('Sobre mim', 's1_roxo.jpg', '50% 0%', 1920, `<img src="assets/logo.png" style="width:720px;display:block;margin-bottom:46px">
      <div class="h1" style="font-size:104px">Oi, eu sou<br>a <span class="sf">Raíssa</span> <span class="spark" style="font-size:76px">✦</span></div>
      <div style="margin-top:26px"><span class="pill" style="font:800 52px/1.25 B">Social Media</span></div>
      <div class="p" style="margin-top:24px;font-size:38px">Criação de conteúdos e estratégias para as redes sociais.</div>`),
    page('Sobre mim', `<div class="h2">O que eu <span class="sf">faço</span></div>
      <div class="p" style="margin-top:22px">Cuido da <b>comunicação de marcas, empresas e pessoas</b> nas redes sociais, do planejamento aos resultados:</div>
      ${it('cal', 'Planejamento', 'calendário editorial e ideias organizadas')}
      ${it('pen', 'Criação de conteúdos', 'vídeos, fotografias, artes e legendas')}
      ${it('target', 'Estratégia', 'cada publicação com uma proposta')}
      ${it('chart', 'Resultados', 'análise do público para melhorar sempre')}`),
    page('Sobre mim', `<div class="label" style="font:700 30px B;letter-spacing:.16em;text-transform:uppercase;color:#B9A6FF">como eu enxergo o trabalho</div>
      <div class="h2" style="margin-top:20px">Social media é <span class="sf">muito mais</span> do que postar</div>
      <div class="card" style="margin-top:46px">
        <div style="display:flex;flex-direction:column;gap:22px;font:700 42px/1.2 B">
          <div class="row" style="display:flex;align-items:center;gap:22px"><span class="ib" style="width:84px;height:84px;font-size:46px">${ico('bulb', 2)}</span>Ideias <span style="color:#B9A6FF">${ico('arrow', 2)}</span> conteúdos</div>
          <div class="row" style="display:flex;align-items:center;gap:22px"><span class="ib" style="width:84px;height:84px;font-size:46px">${ico('image', 2)}</span>Conteúdos <span style="color:#B9A6FF">${ico('arrow', 2)}</span> comunicação</div>
          <div class="row" style="display:flex;align-items:center;gap:22px"><span class="ib" style="width:84px;height:84px;font-size:46px">${ico('users', 2)}</span>Conexões entre marcas e pessoas</div>
        </div></div>
      <div class="card" style="margin-top:26px;background:#fff;color:#14111D;font:700 40px/1.25 B"><span style="color:#5B2EE0;font:800 26px B;letter-spacing:.16em;text-transform:uppercase;display:block;margin-bottom:10px">meu objetivo</span>Ajudar a sua marca a construir e fortalecer a sua <span class="sf" style="color:#5B2EE0">presença digital</span>.</div>`),
    photo('Sobre mim', 's2_sorrindo.jpg', '50% 20%', 1380, `<div class="h2">Vamos <span class="sf">conversar?</span></div>
      <div class="p" style="margin-top:18px">Conte sobre o seu negócio e vamos pensar juntos na comunicação da sua marca.</div>
      <div style="margin-top:40px"><span class="btn">${ico('send', 2.2)} Me chama no direct</span></div>
      <img src="assets/logo.png" style="width:440px;margin-top:48px">`),
  ],
  servicos: [
    page('Serviços', `<div class="h1">Meus<br><span class="sf">serviços</span></div>
      <div class="p">O que eu faço pela <b>sua marca</b> nas redes sociais:</div>
      ${it('pen', 'Criação de conteúdos')}${it('target', 'Estratégia')}${it('chart', 'Acompanhamento de resultados')}`, 'arraste para o lado ✦'),
    page('Serviços', `<div class="num">01</div><div class="h2">Criação de <span class="sf">conteúdos</span></div>
      <div class="p">Conteúdos pensados para <b>despertar o interesse</b> de quem está olhando.</div>
      ${it('video', 'Ideias para vídeos')}${it('camera', 'Fotografias')}${it('image', 'Artes')}${it('text', 'Legendas')}`),
    page('Serviços', `<div class="num">02</div><div class="h2">Estratégia para <span class="sf">redes sociais</span></div>
      <div class="p">Do <b>planejamento</b> à publicação: cada post com uma proposta.</div>
      ${it('cal', 'Planejamento de conteúdos', 'calendário editorial organizado')}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:22px">${[['info', 'Informar'], ['bag', 'Apresentar produtos'], ['comment', 'Gerar interações'], ['heart', 'Aproximar a marca das pessoas']].map(([i, l]) =>
        `<div class="card" style="padding:28px;font:700 36px/1.15 B"><span style="font-size:52px;color:#B9A6FF">${ico(i, 2)}</span><div style="margin-top:14px">${l}</div></div>`).join('')}</div>`),
    page('Serviços', `<div class="num">03</div><div class="h2">Acompanhamento de <span class="sf">resultados</span></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:44px">${[['eye', 'Visualizações'], ['heart', 'Curtidas'], ['comment', 'Comentários'], ['send', 'Compartilhamentos']].map(([i, l]) =>
        `<div class="card row" style="display:flex;align-items:center;gap:20px;padding:28px;font:700 34px B"><span style="font-size:50px;color:#B9A6FF">${ico(i, 2)}</span>${l}</div>`).join('')}</div>
      <div class="card" style="margin-top:30px;display:flex;align-items:center;gap:26px;background:#fff;color:#14111D;font:700 38px/1.25 B"><span style="font-size:64px;color:#5B2EE0;flex:none">${ico('trend', 2.2)}</span>Para entender o seu público e melhorar as próximas publicações.</div>`),
    cta('Serviços', `Quer um <span class="pill">social media</span> cuidando do seu <span class="sf">negócio?</span>`),
  ],
  dicas: [
    page('Dicas', `<div class="h1">Dicas para o<br>seu <span class="sf">Instagram</span></div>
      <div class="p">O que faz um perfil <b>funcionar de verdade</b>, além de postar.</div>
      <div class="card" style="margin-top:70px;display:flex;align-items:center;gap:26px;font:700 38px B"><span style="font-size:60px;color:#B9A6FF">${ico('save', 2)}</span>Salve para consultar depois</div>`, 'arraste para o lado ✦'),
    page('Dicas', `<div class="num">01</div><div class="h2">Criatividade é importante, mas <span class="pill">estratégia</span> é <span class="sf">fundamental</span></div>
      <div class="p">Antes de criar, saiba <b>o que você quer comunicar</b> e para quem.</div>`),
    page('Dicas', `<div class="num">02</div><div class="h2">Cada post, <span class="sf">uma proposta</span></div>
      <div class="p">Um conteúdo pode ser criado para:</div>
      ${it('info', 'Informar')}${it('bag', 'Apresentar um produto')}${it('comment', 'Gerar interações')}${it('heart', 'Aproximar a marca das pessoas')}`),
    page('Dicas', `<div class="num">03</div><div class="h2">Planeje antes de <span class="sf">publicar</span></div>
      <div class="p">Não adianta publicar <b>todos os dias</b> sem saber o que quer comunicar.</div>
      <div class="card" style="margin-top:50px"><div style="display:flex;align-items:center;gap:18px;font:800 38px B"><span style="color:#B9A6FF;font-size:46px">${ico('cal', 2)}</span>Calendário editorial</div>
        <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:12px;margin-top:26px">${Array.from({ length: 14 }, (_, d) => {
          const on = [0, 2, 4, 7, 9, 11].includes(d);
          return `<div style="height:92px;border-radius:18px;background:${on ? 'linear-gradient(135deg,#8E74FF,#5B2EE0)' : 'rgba(255,255,255,.06)'};border:2px solid rgba(185,166,255,.2);display:flex;align-items:flex-end;justify-content:center;padding-bottom:10px;font:700 22px B;color:${on ? '#fff' : '#7d769a'}">${on ? ['Reels', 'Post', 'Stories'][d % 3] : d + 1}</div>`;
        }).join('')}</div></div>`),
    page('Dicas', `<div class="num">04</div><div class="h2">Acompanhe os seus <span class="sf">resultados</span></div>
      <div class="p">Visualizações, curtidas, comentários e compartilhamentos mostram <b>o que o seu público gosta</b> e o que precisa ser melhorado.</div>
      <div style="display:flex;gap:18px;margin-top:60px">${['eye', 'heart', 'comment', 'send'].map(i => `<div class="card" style="flex:1;display:flex;justify-content:center;padding:34px 0;font-size:64px;color:#B9A6FF">${ico(i, 2)}</div>`).join('')}</div>`),
    cta('Dicas', `Quer ajuda com o <span class="sf">Instagram</span> do seu <span class="pill">negócio?</span>`),
  ],
};
(async () => {
  const which = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(S);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const k of which) {
    const dir = path.join(__dirname, 'stories', k); fs.mkdirSync(dir, { recursive: true });
    for (let i = 0; i < S[k].length; i++) {
      fs.writeFileSync(path.join(__dirname, '_tmp.html'), S[k][i]);
      await p.goto('file://' + path.join(__dirname, '_tmp.html')); await p.evaluate(() => document.fonts.ready);
      await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => { }))));
      await p.screenshot({ path: path.join(dir, `${k}_${i + 1}.png`) });
    }
  }
  fs.unlinkSync(path.join(__dirname, '_tmp.html')); await b.close(); console.log('ok');
})();
