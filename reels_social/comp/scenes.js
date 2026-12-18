/* Roteiro visual: cada cena se ancora em palavras da fala (at('palavra')), então tudo
   fica sincronizado mesmo se o corte mudar. Paleta: roxo, branco e preto. */
'use strict';

/* ---------- âncoras na fala ---------- */
const NW = W.map(w => norm(w.w));
function at(phrase, n = 1, edge = 's') {
  const ws = phrase.toLowerCase().split(' ').map(norm);
  let c = 0;
  for (let i = 0; i + ws.length <= NW.length; i++) {
    let ok = true; for (let j = 0; j < ws.length; j++) if (NW[i + j] !== ws[j]) { ok = false; break; }
    if (ok && ++c === n) return edge === 's' ? W[i].s : W[i + ws.length - 1].e;
  }
  console.error('âncora não encontrada: ' + phrase + ' #' + n); return 0;
}
const atE = (ph, n = 1) => at(ph, n, 'e');

/* ---------- legendas ---------- */
const KW = new Set(['social', 'media', 'comunicação', 'postagem', 'conectar', 'organizados', 'planejamento', 'criação', 'fotografias',
  'artes', 'legendas', 'interesse', 'proposta', 'informar', 'produto', 'interações', 'aproximar', 'estratégia', 'fundamental',
  'resultados', 'visualizações', 'curtidas', 'comentários', 'compartilhamento', 'público', 'dedicação', 'presença', 'digital',
  'conexões', 'trabalho', 'crescer', 'direct', 'quero', 'conversar', 'diferente']);
const SERIF = new Set(['realmente', 'muito', 'principalmente', 'interessante', 'importante', 'resumindo', 'prazer', 'disso']);
const PAIRS = ['social media', 'redes sociais', 'presença de', 'ambiente digital', 'eu quero', 'dia a', 'a dia'];
const CAPY = { wide: 1500, mid: 1500, close: 1520, low: 1650, tight: 1420 };

/* destaque só na 1ª ocorrência de "social media" em cada frase (evita excesso de pílulas) */
{
  let lastSM = -9;
  for (let i = 0; i < W.length; i++) {
    const n = norm(W[i].w);
    if ((n === 'social' || n === 'media') && W[i].s - lastSM < 6) W[i].plain = true;
    if (n === 'media') lastSM = W[i].s;
  }
}

/* ---------- tempos-chave ---------- */
const T = {
  talvez: at('talvez'), mas: at('mas será'), faz: at('faz'), hoje: at('hoje'), presente: at('presente'), diadia: at('dia a dia'),
  bom: at('bom'), comunic: at('comunicação'), marcas: at('marcas'), empresas: at('empresas'), pessoas: at('pessoas'), redes: at('redes sociais'),
  muitoMais: at('é muito mais'), postagem: at('postagem'), publicar: at('publicar', 1), entender: at('é entender'),
  seComunicar: at('se comunicar'), vista: at('vista'), conectar: at('conectar'), conteudoE: atE('através do conteúdo'),
  sabeEsses: at('sabe esses'), organizados: at('organizados'), existe: at('existe muito'), porTras: at('por trás'),
  pessoal: at('pessoal'), etapas: at('etapas'), planej: at('planejamento', 1),
  tambem: at('também existe'), ideias: at('ideias', 1), videos: at('vídeos'), fotos: at('fotografias'), artes: at('artes'), legendas: at('legendas'),
  interesse: at('interesse', 1), olhando: at('olhando', 1),
  sabeUma: at('sabe uma'), cada: at('cada publicação'), proposta: at('proposta'), informar: at('informar'), apresentar: at('apresentar', 1),
  interacoes: at('interações'), aproximar: at('aproximar'), pessoasE: atE('das pessoas'),
  criatividade: at('criatividade', 1), importante: at('importante'), estrategia: at('estratégia', 1), fundamental: at('fundamental'),
  porque: at('porque', 1), todos: at('todos os dias'), sem: at('sem saber'), comunicarE: atE('quer comunicar'),
  alem: at('além de tudo'), resultados: at('resultados'), observar: at('observar'), visu: at('visualizações'), curt: at('curtidas'),
  coment: at('comentários'), compart: at('compartilhamento'), comport: at('comportamento'), publico: at('público'), melhorado: at('melhorado'),
  proximas: at('próximas'),
  trabalhoQue: at('é um trabalho'), planej2: at('planejamento', 2), comunic2: at('comunicação', 2), criat2: at('criatividade', 2), organiz: at('organização'), dedic: at('dedicação'),
  entao: at('então'), construir: at('construir'), fortalecer: at('fortalecer'), presenca: at('presença'), digitalE: atE('ambiente digital'),
  transformar: at('é transformar'),
  agora: at('agora'), perfil: at('aquele perfil'), diferente: at('diferente', 2), seChegou: at('e se você'),
  apresentar2: at('apresentar', 2), meuTrab: at('meu trabalho'), euTrab: at('eu trabalho'), criacao3: at('criação de conteúdos', 2),
  estrat3: at('estratégias'), prazer: at('prazer'), crescer: at('construir', 2), seInteresse: at('se você tem'), comente: at('comente'),
  euQuero: at('eu quero', 3), direct: at('direct'), vamos: at('vamos'), end: DUR,
};
T.conteudos2 = at('em conteúdos'); T.comunic3 = at('em comunicação'); T.conexoes = at('conexões');

/* ---------- fotos reais (Pexels) do perfil de exemplo: cafeteria fictícia "Lumi Café" ---------- */
const PH = n => `assets/fotos/p${String(n).padStart(2, '0')}.jpg`;
const FEED = [2, 5, 6, 9, 13, 3, 8, 15, 11, 16, 7, 18, 1, 17, 10];       // ordem curada (café/doce alternados)

/* ---------- câmera ---------- */
const CAM = [
  [0, 'mid'], [T.talvez - .1, 'close'], [T.mas - .1, 'wide'], [T.hoje - .1, 'low'],
  [T.bom - .1, 'low', 1.04], [T.muitoMais - .1, 'low'], [T.entender - .1, 'low', 1.05],
  [T.sabeEsses - .1, 'mid'], [T.pessoal - .1, 'close'], [T.etapas - .1, 'low'],
  [T.tambem - .1, 'low', 1.04], [T.sabeUma - .1, 'mid'], [T.cada - .1, 'mid'],
  [T.criatividade - .1, 'low'], [T.porque - .1, 'low', 1.05], [T.alem - .1, 'mid'],
  [T.trabalhoQue - .1, 'low'], [T.entao - .1, 'low', 1.05], [T.transformar - .1, 'low'],
  [T.agora - .1, 'low', 1.04], [T.seChegou - .1, 'close'], [T.apresentar2 - .1, 'low'], [T.seInteresse - .1, 'low', 1.04],
  [T.comente - .1, 'low'], [T.vamos - .1, 'low', 1.05],
];
const PUNCH = [[T.faz, .12], [T.fundamental, .1], [T.sem, .06], [T.dedic, .06], [T.digitalE - .5, .05], [T.direct, .05], [T.organizados, .06]];
const PIPS = [[T.sabeEsses - .05, T.pessoal - .15], [T.cada - .1, T.pessoasE + .3], [T.alem - .05, T.trabalhoQue - .1]];
const CAPHIDE = [[T.sabeUma - .05, T.cada - .15], [T.criatividade - .1, T.porque - .15], [T.planej2 - .15, T.entao - .2], [T.vamos - .1, DUR + 1]];
const SHAKE = [[T.faz, 10], [T.fundamental, 9], [T.sem, 6], [T.publicar + .1, 6]];
const FLARES = [T.bom - .1, T.sabeEsses - .1, T.planej - .3, T.tambem - .2, T.sabeUma - .2, T.alem - .2, T.trabalhoQue - .2, T.seChegou - .2];
const BGFULL = t => 0;
/* sombra do topo só quando há gráfico no topo (no gancho a imagem fica limpa) */
const TOPSCRIM = t => (t < T.talvez - .2 || (t > T.faz - .1 && t < T.presente - .3)) ? 0 : (t < T.bom - .2 ? .55 : 1);

/* ---------- SFX (exportados para audio/sfx.py) ---------- */
const SFX = [];
const sfx = (t, name, gain = .3, pan = 0, arg) => SFX.push(arg === undefined ? [+t.toFixed(3), name, gain, pan] : [+t.toFixed(3), name, gain, pan, arg]);

/* ============================ CENAS ============================ */

/* 0 — gancho: SOCIAL MEDIA gigante atrás da pessoa (frame 0 completo) */
const GIANT = [];
function giant(a, b, html, top, style, o = {}) { GIANT.push({ a, b, top, html, style, ...o }); }
giant(0, T.talvez - .05, 'SOCIAL<br>MEDIA', 150, 'font:800 255px/0.86 var(--sans);letter-spacing:-.045em', { instant: true });
giant(T.faz - .02, T.hoje - .1, '?', 40, 'font:italic 400 980px/1 var(--serif)', {});
sfx(0, 'impact', .42); sfx(.02, 'chime', .1);

/* 0b — crachá "Profissão: Social Media" */
scene(T.talvez - .1, T.mas - .15, `<div class="abs" style="left:190px;top:150px;width:700px">
  <div class="lan" style="position:absolute;left:330px;top:-200px;width:40px;height:220px;background:linear-gradient(90deg,#5B2EE0,#8E74FF);border-radius:6px"></div>
  <div class="wglass" style="position:relative;padding:34px 40px;display:flex;gap:30px;align-items:center;border-radius:30px">
    <div style="width:130px;height:130px;border-radius:24px;background:#14111D;display:flex;align-items:center;justify-content:center;color:#B9A6FF;font-size:76px;flex:none">${ico('user', 1.6)}</div>
    <div><div class="label" style="color:#5B2EE0">Profissão</div>
      <div style="font:800 62px/1 var(--sans);letter-spacing:-.03em;margin-top:8px">Social Media</div>
      <div class="row" style="gap:10px;margin-top:14px;color:#7B61FF;font-size:34px">${ico('ig')}${ico('reel')}${ico('chat')}${ico('chart')}</div></div>
    <div style="position:absolute;left:330px;top:-14px;width:40px;height:22px;border-radius:8px;background:#C9C3DA"></div>
  </div></div>`, function (t) {
  const el = this.el, a = this.a + .05;
  const u = p(t, a, .7), sw = Math.exp(-Math.max(0, t - a - .25) * 3.2) * Math.sin((t - a) * 11);
  const v = fx(el, t, a, this.b, { dy: -380, sc: 1, blur: 4, din: .5, dout: .3, ease: back });
  if (v) el.style.transform += ` rotate(${(u < 1 ? 6 * sw : 0).toFixed(2)}deg)`;
  el.style.transformOrigin = '350px -200px';
});
sfx(T.talvez - .05, 'swipeDown', .22); sfx(T.talvez + .35, 'popLow', .3);

/* 0c — suspense antes do "faz?" */
sfx(T.faz, 'suspenseD', .2, 0, Math.min(2.4, T.faz - T.mas + .1)); sfx(T.faz, 'impact', .5); sfx(T.faz + .02, 'thud', .3);

/* 0d — dia a dia: notificações chegando */
const NOTIF = [
  { a: () => T.presente - .1, ic: 'heartF', t: 'Nova curtida', b: 'curtiu sua publicação' },
  { a: () => T.presente + .55, ic: 'comment', t: 'Novo comentário', b: 'comentou: “amei esse conteúdo!”' },
  { a: () => T.diadia - .05, ic: 'user', t: 'Novo seguidor', b: 'começou a seguir você' },
];
NOTIF.forEach((n, k) => {
  n.el = mk(`<div class="abs toast" style="left:90px;width:900px"><div class="ap">${ico(n.ic, 2)}</div>
    <div style="flex:1"><div class="tt">${n.t}</div><div class="bd">${n.b}</div></div><div class="tm">agora</div></div>`);
  sfx(n.a(), 'notif', .2, (k - 1) * .3);
});
function updNotif(t) {
  const B = T.bom - .2;
  NOTIF.forEach((n, i) => {
    let push = 0; NOTIF.forEach((q, j) => { if (j > i && t >= q.a()) push += 128 * eoq(p(t, q.a(), .35)); });
    const v = fx(n.el, t, n.a(), B, { dy: -160, sc: .94, blur: 6, din: .45, dout: .3, ease: back });
    n.el.style.top = (170 + push) + 'px';
    if (v) n.el.style.opacity = clamp(v) * (1 - .3 * clamp(push / 256));
  });
}

/* 1 — definição: comunicação conecta marcas, empresas e pessoas */
scene(T.comunic - .25, T.muitoMais - .1, `<div class="abs" style="left:0;top:150px;width:1080px;height:560px">
  <svg class="abs" width="1080" height="560" style="left:0;top:0;overflow:visible"><g fill="none" stroke="#B9A6FF" stroke-width="3" stroke-linecap="round" stroke-dasharray="10 12">
    <path class="ln" d="M540 250 L190 120"/><path class="ln" d="M540 250 L890 120"/><path class="ln" d="M540 250 L540 470"/></g></svg>
  <div class="hub abs" style="left:340px;top:200px;width:400px;height:100px;border-radius:999px;background:linear-gradient(115deg,#8E74FF,#5B2EE0);display:flex;align-items:center;justify-content:center;gap:16px;font:800 44px var(--sans);box-shadow:0 20px 60px rgba(91,46,224,.55)">${ico('mega', 2)}Comunicação</div>
  ${[['bag', 'Marcas', 60, 60], ['layers', 'Empresas', 760, 60], ['users', 'Pessoas', 410, 430]].map(([i, l, x, y]) =>
    `<div class="nd abs glass" style="left:${x}px;top:${y}px;width:260px;height:110px;border-radius:28px;display:flex;align-items:center;justify-content:center;gap:16px;font:700 38px var(--sans)"><span style="color:#B9A6FF;font-size:44px">${ico(i)}</span>${l}</div>`).join('')}
  <div class="soc abs row" style="left:0;width:1080px;top:-6px;justify-content:center;gap:26px;font-size:46px;color:#fff"></div>
</div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: 0, sc: 1, blur: 0, din: .01 });
  const h = el.querySelector('.hub'), hv = back(p(t, T.comunic - .2, .45)); h.style.transform = `scale(${clamp(hv, 0, 1.2)})`; h.style.opacity = clamp(hv * 2);
  const nds = el.querySelectorAll('.nd'), ts = [T.marcas, T.empresas, T.pessoas];
  nds.forEach((n, i) => { const v = back(p(t, ts[i] - .1, .45)); n.style.transform = `scale(${clamp(v, 0, 1.2)})`; n.style.opacity = clamp(v * 2); });
  el.querySelectorAll('.ln').forEach((l, i) => { const v = eo(p(t, ts[i] - .15, .5)); l.style.opacity = v; l.style.strokeDashoffset = (1 - v) * 80; });
});
sfx(T.comunic - .2, 'popLow', .32); [T.marcas, T.empresas, T.pessoas].forEach((t, i) => sfx(t - .08, 'pop', .26, (i - 1) * .4));
sfx(T.bom - .3, 'whoosh', .12);

/* 2 — "muito mais do que postar": compositor de post com Publicar riscado */
scene(T.muitoMais - .1, T.entender - .2, `<div class="abs" style="left:130px;top:150px;width:820px">
  <div class="wglass" style="padding:28px 30px;border-radius:32px">
    <div class="row" style="gap:16px"><i class="ph2" style="width:62px;height:62px;border-radius:50%;background-image:url(${PH(8)})"></i>
      <div><div style="font:700 28px var(--sans)">Nova publicação</div><div style="font:500 22px var(--sans);color:#7a7390">lumi.cafe</div></div>
      <div class="pub" style="margin-left:auto;position:relative;background:#7B61FF;color:#fff;border-radius:16px;padding:14px 28px;font:700 28px var(--sans)">Publicar<i class="cur" style="position:absolute;right:10px;bottom:-26px;width:34px;height:34px">${'<svg viewBox="0 0 24 24" width="34" height="34"><path d="M5 3l14 8-6 1.5L10 19z" fill="#14111D" stroke="#fff" stroke-width="1.5"/></svg>'}</i></div></div>
    <div class="ph2" style="margin-top:22px;height:230px;border-radius:22px;background-image:url(${PH(1)});background-position:50% 60%"></div>
  </div>
  <div class="stamp abs" style="left:110px;top:150px;padding:18px 34px;border:6px solid #7B61FF;border-radius:22px;background:rgba(10,9,16,.88);font:800 58px/1 var(--sans);letter-spacing:-.02em;white-space:nowrap;transform-origin:50% 50%">muito mais <span class="serif" style="font-size:70px;color:#B9A6FF">do que</span> postar</div>
</div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: -60, din: .4 });
  const cur = el.querySelector('.cur'), pub = el.querySelector('.pub');
  const cv = eo(p(t, T.postagem - .3, .4)); cur.style.transform = `translate(${(1 - cv) * 120}px,${(1 - cv) * 90}px)`;
  const press = Math.exp(-Math.max(0, t - T.postagem - .15) * 10) * (t > T.postagem + .15 ? 1 : 0); pub.style.transform = `scale(${1 - .08 * press})`;
  const st = el.querySelector('.stamp'), sv = p(t, T.publicar + .05, .3);
  st.style.opacity = sv > 0 ? 1 : 0; st.style.transform = `rotate(-6deg) scale(${lerp(2.2, 1, eoq(sv))})`;
  st.style.filter = sv < 1 ? `blur(${(1 - sv) * 6}px)` : 'none';
});
sfx(T.muitoMais - .15, 'whoosh', .12); sfx(T.postagem + .15, 'click', .3); sfx(T.publicar + .1, 'thud', .45); sfx(T.publicar + .12, 'popLow', .25);

/* 2b — entender / comunicar / ser vista / conectar */
scene(T.entender - .1, T.sabeEsses - .15, `<div class="abs" style="left:120px;top:160px;width:840px">
  <div class="label" style="margin-bottom:20px;text-shadow:0 2px 10px rgba(0,0,0,.6)">✦ é entender como a marca quer…</div>
  ${[['chat', 'se comunicar'], ['eye', 'ser vista'], ['link', 'se conectar com as pessoas']].map(([i, l], k) =>
    `<div class="it glass row" style="gap:22px;padding:22px 28px;margin-bottom:16px;border-radius:26px;font:700 42px var(--sans)">
      <span class="ic" style="width:74px;height:74px;border-radius:20px;background:rgba(123,97,255,.22);display:flex;align-items:center;justify-content:center;color:#E6DEFF;font-size:40px;flex:none">${ico(i, 2)}</span>${l}
      <span class="ck" style="margin-left:auto;width:50px;height:50px;border-radius:50%;background:#7B61FF;display:flex;align-items:center;justify-content:center;font-size:30px">${ico('check', 3)}</span></div>`).join('')}
</div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: -40 });
  const ts = [T.seComunicar, T.vista - .3, T.conectar - .3];
  stagger(el.querySelectorAll('.it'), t, 0, 0, {});
  el.querySelectorAll('.it').forEach((it, i) => {
    const v = eo(p(t, ts[i] - .15, .4)); it.style.opacity = clamp(v); it.style.transform = `translateX(${(1 - v) * -60}px)`; it.style.filter = 'none';
    const ck = it.querySelector('.ck'), cv = back(p(t, ts[i] + .25, .35)); ck.style.transform = `scale(${clamp(cv, 0, 1.3)})`;
    if (i === 2) { const hv = eo(p(t, T.conectar, .4)); it.style.background = `rgba(${lerp(14, 91, hv)},${lerp(11, 46, hv)},${lerp(22, 224, hv)},${lerp(.72, .85, hv)})`; }
  });
});
[T.seComunicar, T.vista - .3, T.conectar - .3].forEach((t, i) => { sfx(t - .12, 'swipe', .1); sfx(t + .25, 'click', .26, (i - 1) * .3); });
sfx(T.conectar, 'chime', .1);

/* 3 — perfis organizados: gravação de tela de um perfil de EXEMPLO (cafeteria fictícia "Lumi Café",
   fotos reais do Pexels), que rola, se organiza e depois vira para mostrar o trabalho por trás de cada post */
const BACKS = [['bulb', 'Ideia'], ['cal', 'Pauta'], ['camera', 'Foto'], ['pen', 'Arte'], ['text', 'Legenda'], ['clock', 'Agendado'],
  ['target', 'Objetivo'], ['video', 'Roteiro'], ['chart', 'Métricas'], ['users', 'Público'], ['image', 'Edição'], ['chat', 'Respostas']];
function igProfile(o = {}) {
  const tiles = FEED.map((n, k) => `<div class="tl2" data-k="${k}"><div class="fr" style="background-image:url(${PH(n)})"></div>
    ${o.backs && k < 12 ? `<div class="bk2"><span class="bi">${ico(BACKS[k][0], 2)}</span><span>${BACKS[k][1]}</span></div>` : ''}</div>`).join('');
  return `<div class="ig">
    <div class="sb"><b>9:41</b><span class="row" style="gap:10px"><i class="sig"></i><i class="bat"></i></span></div>
    <div class="tb"><span style="font-size:40px">‹</span><b>lumi.cafe</b><span class="ico" style="margin-left:auto;font-size:40px">${ico('bell', 2)}</span><span style="font-size:40px">${ico('more', 2)}</span></div>
    <div class="hd2">
      <div class="av"><div style="background-image:url(${PH(8)})"></div></div>
      <div class="sts">${[['248', 'posts'], ['18,6 mil', 'seguidores'], ['312', 'seguindo']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
    </div>
    <div class="bio"><b>Lumi Café</b><span class="cat">Cafeteria</span>
      Cafés especiais e doces artesanais<br>Feito com calma, servido com carinho<br><span class="row" style="gap:8px">${ico('home', 2)} Aberto todos os dias · 8h às 20h</span></div>
    <div class="bts"><div class="b1">Seguir</div><div>Mensagem</div><div style="flex:0 0 74px">${ico('users', 2)}</div></div>
    <div class="hl">${[[4, 'Cardápio'], [11, 'Novidades'], [18, 'Bastidores'], [7, 'Doces'], [14, 'Gelados']].map(([n, l]) =>
      `<div><i style="background-image:url(${PH(n)})"></i><span>${l}</span></div>`).join('')}</div>
    <div class="tabs"><span class="on">${ico('grid', 2)}</span><span>${ico('reel', 2)}</span><span>${ico('user', 2)}</span></div>
    <div class="gr2">${tiles}</div>
  </div>`;
}
scene(T.sabeEsses - .15, T.pessoal - .1, `<div class="abs scr" style="left:70px;top:56px;width:940px;height:900px">
  <div class="scrin">${igProfile({ backs: true })}</div>
  <div class="guide"></div>
  <div class="touch"></div>
  <div class="tag2">perfil ilustrativo</div>
</div>`, function (t, c) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: 140, sc: .9, blur: 8, din: .55, ease: eoq });
  const ig = el.querySelector('.ig');
  /* rolagem: desce até o grid em "organizados", volta um pouco e para */
  const s1 = eio(p(t, T.sabeEsses + 1.3, 1.2)), s2 = eio(p(t, T.organizados - .25, .9));
  const y = -(300 * s1 + 560 * s2);
  ig.style.transform = `translateY(${y.toFixed(1)}px)`;
  /* dedo da gravação de tela (arrasta para cima) */
  const tc = el.querySelector('.touch');
  const dr = [[T.sabeEsses + 1.25, 1.25], [T.organizados - .3, .95]];
  let shown = 0, ty = 0;
  for (const [a, d] of dr) { const u = (t - a) / d; if (u >= -.1 && u <= 1.1) { shown = Math.sin(Math.PI * clamp((u + .1) / 1.2)); ty = 640 - 360 * eio(clamp(u)); } }
  tc.style.opacity = shown * .85; tc.style.top = ty + 'px';
  /* "organizados": guias roxas desenham sobre o grid alinhado */
  const gv = eo(p(t, T.organizados + .05, .5)), gout = 1 - eio(p(t, T.existe - .3, .3));
  const gd = el.querySelector('.guide'); gd.style.opacity = Math.min(gv, gout); gd.style.clipPath = `inset(0 ${(1 - gv) * 100}% 0 0)`;
  /* "por trás disso": cada post vira e mostra o trabalho que existe nele */
  el.querySelectorAll('.tl2').forEach((tl, k) => {
    const v = eio(p(t, T.porTras - .35 + ((k % 3) + Math.floor(k / 3)) * .07, .5));
    tl.style.transform = `rotateY(${180 * v}deg)`;
  });
});
sfx(T.sabeEsses - .15, 'whooshBig', .16); sfx(T.sabeEsses + 1.3, 'swipe', .14); sfx(T.organizados - .25, 'swipe', .16);
sfx(T.organizados + .05, 'chime', .12); for (let k = 0; k < 4; k++) sfx(T.organizados + .05 + k * .1, 'tick', .12, (k - 1.5) * .3);
for (let k = 0; k < 7; k++) sfx(T.porTras - .3 + k * .07, 'popf', .15, ((k % 3) - 1) * .35, 700 + k * 70);
sfx(T.porTras + .3, 'thud', .22);

/* ---------- trilha das etapas (topo) ---------- */
const CHAP = [
  { a: T.planej - .25, n: '01', l: 'Planejamento' }, { a: T.tambem - .1, n: '02', l: 'Criação' },
  { a: T.sabeUma - .1, n: '03', l: 'Estratégia' }, { a: T.alem - .1, n: '04', l: 'Resultados' },
];
const CH_END = T.trabalhoQue - .2;
const tracker = mk(`<div class="abs" id="tracker" style="left:50%;top:92px;display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:999px;background:rgba(10,9,16,.74);border:1.5px solid rgba(185,166,255,.3);box-shadow:0 14px 34px rgba(0,0,0,.4)">
  <img src="assets/mono.png" style="width:66px;margin:0 6px">
  ${CHAP.map(c => `<div class="st" style="display:flex;align-items:center;gap:10px;padding:8px 16px;border-radius:999px;font:700 22px var(--sans);white-space:nowrap"><b style="font:italic 400 30px var(--serif)">${c.n}</b><span class="lb">${c.l}</span></div>`).join('')}
</div>`);
function updTracker(t) {
  const v = Math.min(eo(p(t, CHAP[0].a - .3, .5)), 1 - eio(p(t, CH_END - .4, .4)));
  tracker.style.opacity = v; tracker.style.display = v > 0 ? 'flex' : 'none';
  tracker.style.transform = `translateX(-50%) translateY(${(1 - v) * -30}px)`;
  [...tracker.querySelectorAll('.st')].forEach((st, k) => {
    const on = t >= CHAP[k].a && (k === 3 ? t < CH_END : t < CHAP[k + 1].a), done = k < 3 ? t >= CHAP[k + 1].a : false;
    const w = on ? eo(p(t, CHAP[k].a, .35)) : 0;
    st.style.background = on ? `rgba(123,97,255,${.95 * w})` : 'transparent';
    st.style.color = on ? '#fff' : done ? '#B9A6FF' : 'rgba(230,222,255,.45)';
    st.querySelector('.lb').style.display = on ? '' : 'none';
  });
}
CHAP.forEach(c => { sfx(c.a - .3, 'whooshBig', .22); sfx(c.a, 'sub', .3); sfx(c.a + .05, 'click', .2); });
/* numeral gigante atrás da pessoa em cada etapa */
CHAP.forEach(c => giant(c.a, c.a + 1.5, c.n, 330, 'font:italic 400 760px/1 var(--serif)', { numeral: true }));

/* 4.1 — planejamento: calendário editorial */
const CAL_POSTS = [[1, 'Reels'], [3, 'Carrossel'], [5, 'Stories'], [8, 'Reels'], [10, 'Post'], [12, 'Live'], [15, 'Reels'], [17, 'Carrossel'], [19, 'Stories'], [22, 'Reels'], [24, 'Post'], [26, 'Carrossel']];
scene(T.etapas, T.tambem + .5, `<div class="abs glass" style="left:100px;top:200px;width:880px;padding:30px 30px 34px;border-radius:38px">
  <div class="row" style="justify-content:space-between;margin-bottom:18px"><div class="row" style="gap:14px;font:800 40px var(--sans)"><span style="color:#B9A6FF;font-size:44px">${ico('cal', 2)}</span>Calendário editorial</div><div class="chip" style="font-size:22px;padding:8px 18px">Mês 01</div></div>
  <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;font:600 18px var(--sans);color:#A49CBF;text-align:center;margin-bottom:8px">${['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'].map(d => `<div>${d}</div>`).join('')}</div>
  <div class="cal" style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px">${Array.from({ length: 28 }, (_, d) => {
    const pp = CAL_POSTS.find(x => x[0] === d);
    const ph = pp ? PH(FEED[CAL_POSTS.indexOf(pp) % FEED.length]) : '';
    return `<div style="height:104px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(185,166,255,.14);position:relative;padding:6px 8px;font:600 17px var(--sans);color:#A49CBF">${d + 1}
      ${pp ? `<i class="pp ph2" style="position:absolute;left:5px;right:5px;top:30px;bottom:5px;border-radius:9px;background-image:url(${ph})"></i><div class="pp" style="position:absolute;left:5px;right:5px;bottom:6px;border-radius:9px;padding:4px 0;text-align:center;font:700 15px var(--sans);background:${pp[1] === 'Reels' ? '#7B61FF' : pp[1] === 'Stories' ? '#FFFFFF' : '#5B2EE0'};color:${pp[1] === 'Stories' ? '#5B2EE0' : '#fff'}">${pp[1]}</div>` : ''}</div>`;
  }).join('')}</div></div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: -50 });
  el.querySelectorAll('.pp').forEach((pp, k) => { const v = back(p(t, T.planej - .1 + (k >> 1) * .1, .3)); pp.style.transform = `scale(${clamp(v, 0, 1.25)})`; pp.style.opacity = clamp(v * 2); });
});
sfx(T.etapas - .1, 'whoosh', .12);
CAL_POSTS.forEach((_, k) => sfx(T.planej - .08 + k * .1, 'popf', .12, ((k % 5) - 2) * .2, 900 + (k % 4) * 110));

/* 4.2 — criação: um post real sendo construído (ideia → foto → arte → legenda → interesse) */
const KIT = [['bulb', 'Ideia', 'ideias'], ['camera', 'Fotografia', 'fotos'], ['pen', 'Arte', 'artes'], ['text', 'Legenda', 'legendas'], ['heart', 'Interesse', 'interesse']];
scene(T.tambem + .3, T.sabeUma - .15, `<div class="abs" style="left:84px;top:150px;width:912px">
  <div class="pst abs" style="left:0;top:0;width:430px;border-radius:30px;background:#fff;color:#0A0910;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.5)">
    <div class="row" style="gap:12px;padding:14px 16px;font:700 22px var(--sans)"><i class="ph2" style="width:44px;height:44px;border-radius:50%;background-image:url(${PH(8)})"></i>lumi.cafe<span style="margin-left:auto;font-size:28px">${ico('more', 2)}</span></div>
    <div class="ph abs2" style="position:relative;width:430px;height:400px;background:#14111D;overflow:hidden">
      <div class="idea" style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 34px;gap:14px;background:linear-gradient(160deg,#1E1736,#0E0C14);color:#fff">
        <span style="font-size:64px;color:#B9A6FF">${ico('bulb', 2)}</span><span class="label">ideia de reels</span>
        <span style="font:800 40px/1.08 var(--sans)">Latte art em <span class="serif" style="color:#B9A6FF;font-size:48px">câmera lenta</span></span></div>
      <div class="pic ph2" style="position:absolute;inset:0;background-image:url(${PH(2)})"></div>
      <div class="vf" style="position:absolute;inset:22px;border:3px solid rgba(255,255,255,.85);border-radius:12px;background:linear-gradient(90deg,transparent 33%,rgba(255,255,255,.35) 33% calc(33% + 2px),transparent calc(33% + 2px) 66%,rgba(255,255,255,.35) 66% calc(66% + 2px),transparent calc(66% + 2px)),linear-gradient(0deg,transparent 33%,rgba(255,255,255,.35) 33% calc(33% + 2px),transparent calc(33% + 2px) 66%,rgba(255,255,255,.35) 66% calc(66% + 2px),transparent calc(66% + 2px))">
        <i style="position:absolute;left:50%;top:50%;width:110px;height:110px;margin:-55px;border:3px solid #FFFFFF;border-radius:10px"></i>
        <b style="position:absolute;left:14px;top:10px;font:700 20px var(--sans);color:#fff;letter-spacing:.1em">FOTO</b></div>
      <div class="art" style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(10,9,16,.78),rgba(10,9,16,0) 60%)">
        <span class="nv2" style="position:absolute;left:24px;top:22px;padding:8px 18px;border-radius:999px;background:#7B61FF;color:#fff;font:800 22px var(--sans);letter-spacing:.08em">NOVO</span>
        <div style="position:absolute;left:24px;right:24px;bottom:26px;color:#fff;font:800 46px/1 var(--sans);letter-spacing:-.02em">O latte <span class="serif" style="font-size:58px;color:#E6DEFF">perfeito</span><div style="font:600 20px var(--sans);letter-spacing:.14em;margin-top:10px;color:#E6DEFF">LUMI CAFÉ</div></div></div>
      <div class="hrt" style="position:absolute;left:50%;top:50%;width:150px;height:150px;margin:-75px;color:#fff;font-size:150px;filter:drop-shadow(0 8px 24px rgba(0,0,0,.4))">${ico('heartF')}</div>
    </div>
    <div style="padding:12px 16px 16px">
      <div class="row" style="gap:16px;font-size:34px"><span class="lk">${ico('heart', 2)}</span>${ico('comment', 2)}${ico('send', 2)}<span style="margin-left:auto">${ico('save', 2)}</span></div>
      <div class="cnt" style="font:800 21px var(--sans);margin-top:8px">0 curtidas</div>
      <div style="font:500 21px/1.3 var(--sans);margin-top:4px;min-height:54px"><b>lumi.cafe</b> <span class="cap2"></span></div>
    </div>
  </div>
  <div class="abs" style="left:462px;top:0;width:450px">
    <div class="label" style="margin-bottom:16px;text-shadow:0 2px 10px rgba(0,0,0,.6)">criação de conteúdo</div>
    ${KIT.map(([i, l], k) => `<div class="kt glass row" style="gap:18px;padding:16px 20px;margin-bottom:12px;border-radius:24px;font:700 32px var(--sans)">
      <span class="ki" style="width:62px;height:62px;border-radius:18px;background:rgba(123,97,255,.25);display:flex;align-items:center;justify-content:center;font-size:34px;color:#E6DEFF;flex:none">${ico(i, 2)}</span>${l}
      <span class="ck" style="margin-left:auto;width:42px;height:42px;border-radius:50%;background:#7B61FF;display:flex;align-items:center;justify-content:center;font-size:24px">${ico('check', 3)}</span></div>`).join('')}
  </div></div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: -40, dout: .25 });
  const ts = [T.ideias, T.fotos, T.artes, T.legendas, T.interesse];
  el.querySelectorAll('.kt').forEach((k, i) => {
    const v = eo(p(t, ts[i] - .2, .4)); k.style.opacity = .35 + .65 * clamp(v); k.style.transform = `translateX(${(1 - v) * 30}px)`;
    const hot = t >= ts[i] - .15 && t < (ts[i + 1] || T.sabeUma) - .15;
    k.querySelector('.ki').style.background = hot ? '#7B61FF' : 'rgba(123,97,255,.25)';
    k.style.borderColor = hot ? 'rgba(185,166,255,.9)' : '';
    const cv = back(p(t, (ts[i + 1] || T.olhando) - .2, .35)); k.querySelector('.ck').style.transform = `scale(${clamp(cv, 0, 1.3)})`;
  });
  const pv = eo(p(t, T.fotos - .5, .3)); el.querySelector('.pic').style.opacity = pv;
  el.querySelector('.pic').style.transform = `scale(${1.12 - .12 * eo(p(t, T.fotos - .08, 1.4))})`;
  const vf = el.querySelector('.vf'); vf.style.opacity = Math.min(eo(p(t, T.fotos - .5, .3)), 1 - eo(p(t, T.artes - .3, .3)));
  const av = eo(p(t, T.artes - .1, .45)), art = el.querySelector('.art'); art.style.opacity = av; art.style.transform = `translateY(${(1 - av) * 20}px)`;
  el.querySelector('.nv2').style.transform = `scale(${clamp(back(p(t, T.artes + .25, .4)), 0, 1.3)})`;
  const txt = 'Tem coisa melhor que um latte quentinho no fim da tarde?', n = clamp(Math.floor((t - T.legendas - .1) * 24), 0, txt.length);
  el.querySelector('.cap2').textContent = txt.slice(0, n) + (n > 0 && n < txt.length ? '|' : '');
  const hv = p(t, T.interesse - .1, .7), hr = el.querySelector('.hrt');
  hr.style.opacity = hv > 0 && hv < 1 ? Math.sin(Math.PI * hv) : 0; hr.style.transform = `scale(${.4 + .8 * back(clamp(hv * 2))})`;
  const lk = el.querySelector('.lk'), on = t >= T.interesse; lk.style.color = on ? '#7B61FF' : '';
  lk.innerHTML = on ? ico('heartF') : ico('heart', 2);
  const c = Math.round(1284 * eo(p(t, T.interesse, 1.4)));
  el.querySelector('.cnt').textContent = (c >= 1000 ? '1.' + String(c % 1000).padStart(3, '0') : c) + ' curtidas';
});
[T.ideias, T.artes, T.interesse].forEach((t, i) => sfx(t - .12, 'pop', .24, (i - 1) * .4));
sfx(T.fotos - .05, 'shutter', .45); sfx(T.artes + .25, 'popf', .2, .2, 1100);
for (let k = 0; k < 18; k++) sfx(T.legendas + .1 + k / 24 + (k % 3) * .004, 'key', .13, ((k % 5) - 2) * .12);
sfx(T.interesse - .05, 'bubble', .22); for (let k = 0; k < 6; k++) sfx(T.interesse + .1 + k * .2, 'tick', .07);
sfx(T.tambem, 'whoosh', .12);
/* flash de câmera na palavra "fotografias" */
const flash = mk(`<div class="full" style="background:#fff;opacity:0;pointer-events:none"></div>`);
function updFlash(t) { const u = t - T.fotos + .02; flash.style.opacity = u >= 0 && u < .35 ? .55 * Math.exp(-u / .07) : 0; }

/* 4.3a — curiosidade */
scene(T.sabeUma - .05, T.cada - .1, `<div class="abs" style="left:0;width:1080px;top:130px;text-align:center">
  <div class="sp" style="display:inline-flex;font-size:120px;color:#B9A6FF;filter:drop-shadow(0 0 30px rgba(123,97,255,.9))">${ico('spark')}</div>
  <div class="serif" style="font-size:92px;line-height:1;margin-top:10px;text-shadow:0 6px 30px rgba(0,0,0,.6)">uma coisa <span style="color:#B9A6FF">interessante…</span></div>
</div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: 30, blur: 14 });
  el.querySelector('.sp').style.transform = `rotate(${(t - this.a) * 90}deg) scale(${.8 + .2 * Math.sin((t - this.a) * 6)})`;
});
sfx(T.sabeUma - .1, 'revcym', .18); sfx(T.sabeUma + .05, 'chime', .12, 0);
sfx(T.cada - .05, 'suspenseD', .1, 0, 1.0);

/* 4.3b — cada publicação, uma proposta (PIP): 4 posts reais do perfil de exemplo */
const PROP = [
  ['info', 'Informar', 13, `<div class="ov" style="background:linear-gradient(0deg,rgba(10,9,16,.85),rgba(10,9,16,.1) 70%)"><span class="pt">você sabia?</span><b>Latte ou cappuccino: <span class="serif">qual a diferença?</span></b></div>`],
  ['bag', 'Apresentar um produto', 5, `<div class="ov" style="background:linear-gradient(0deg,rgba(10,9,16,.8),rgba(10,9,16,0) 65%)"><span class="pt" style="background:#fff;color:#5B2EE0">novidade</span><b>Bolo de chocolate <span class="serif">da casa</span></b></div>`],
  ['comment', 'Gerar interações', 14, `<div class="ov" style="justify-content:center;align-items:center"><div class="poll"><b>Qual é o seu?</b><div class="op"><span class="o1">Quente</span><span class="o2">Gelado</span></div></div></div>`],
  ['heart', 'Aproximar marca e pessoas', 18, `<div class="ov" style="background:linear-gradient(0deg,rgba(10,9,16,.85),rgba(10,9,16,0) 65%)"><span class="pt">bastidores</span><b>Quem faz <span class="serif">o seu café</span></b></div>`]];
scene(T.cada - .1, T.pessoasE + .3, `<div class="abs" style="left:90px;top:150px;width:900px">
  <div class="hd" style="font:800 46px/1.05 var(--sans);letter-spacing:-.02em;margin-bottom:20px">Cada publicação, <span class="serif" style="font-size:58px;color:#B9A6FF">uma proposta</span></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
  ${PROP.map(([i, l, n, ov], k) => `<div class="pc" style="border-radius:28px;overflow:hidden;background:#14111D;border:2px solid rgba(185,166,255,.25)">
    <div class="ph2 pimg" style="position:relative;height:262px;background-image:url(${PH(n)})">${ov}</div>
    <div class="row" style="gap:12px;padding:14px 18px;font:700 27px/1.15 var(--sans)"><span style="color:#B9A6FF;font-size:32px">${ico(i, 2)}</span>${l}</div></div>`).join('')}
  </div></div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: -40 });
  const ts = [T.informar, T.apresentar, T.interacoes, T.aproximar];
  el.querySelectorAll('.pc').forEach((c, i) => {
    const v0 = eo(p(t, T.proposta - .3 + i * .1, .4)), v = back(p(t, ts[i] - .2, .5));
    c.style.opacity = .3 * v0 + .7 * clamp(v); c.style.transform = `translateY(${(1 - v0) * 30}px) scale(${clamp(.94 + .06 * v, 0, 1.06)})`;
    c.querySelector('.pimg').style.filter = v < .5 ? 'grayscale(1) brightness(.6)' : 'none';
    const hot = t >= ts[i] - .2 && t < (ts[i + 1] || 1e9) - .2; c.style.borderColor = hot ? '#B9A6FF' : 'rgba(185,166,255,.25)'; c.style.boxShadow = hot ? '0 0 0 3px rgba(123,97,255,.6),0 20px 50px rgba(60,30,160,.5)' : 'none';
  });
  const pv = eo(p(t, T.interacoes + .3, .6)); const o1 = el.querySelector('.o1'), o2 = el.querySelector('.o2');
  o1.style.backgroundSize = `${lerp(0, 62, pv)}% 100%`; o2.style.backgroundSize = `${lerp(0, 38, pv)}% 100%`;
  o1.dataset.p = Math.round(62 * pv) + '%'; o2.dataset.p = Math.round(38 * pv) + '%';
});
for (let i = 0; i < 4; i++) sfx(T.proposta - .3 + i * .1, 'tick', .12, (i - 1.5) * .3);
[T.informar, T.apresentar, T.interacoes, T.aproximar].forEach((t, i) => { sfx(t - .2, 'swipe', .1); sfx(t - .05, 'popf', .26, (i % 2 ? .35 : -.35), [760, 880, 1000, 1180][i]); });
sfx(T.interacoes + .3, 'blipf', .12, .2, 1320);

/* 4.3c — criatividade x estratégia */
scene(T.criatividade - .15, T.porque - .15, `<div class="abs" style="left:80px;top:190px;width:920px">
  <div class="c1 row" style="gap:20px;align-items:baseline"><span class="serif" style="font-size:118px;line-height:1">Criatividade</span><span class="tg" style="font:700 30px var(--sans);color:#B9A6FF;padding:8px 18px;border:2px solid #B9A6FF;border-radius:999px">importante</span></div>
  <div class="c2" style="margin-top:22px;display:inline-flex;flex-direction:column;padding:16px 34px 22px;border-radius:34px;background:linear-gradient(115deg,#8E74FF,#5B2EE0);box-shadow:0 26px 70px rgba(91,46,224,.6)">
    <span style="font:800 132px/1 var(--sans);letter-spacing:-.045em">ESTRATÉGIA</span>
    <span class="fd" style="font:700 38px var(--sans);letter-spacing:.2em;text-transform:uppercase;margin-top:8px">é fundamental</span></div>
</div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: 0, sc: 1, blur: 0, din: .01 });
  const c1 = el.querySelector('.c1'), v1 = eo(p(t, T.criatividade - .1, .45)), dim = eo(p(t, T.estrategia - .2, .4));
  c1.style.opacity = v1 * (1 - .45 * dim); c1.style.transform = `translateX(${(1 - v1) * -80}px) scale(${1 - .1 * dim})`; c1.style.transformOrigin = '0 50%';
  el.querySelector('.tg').style.opacity = eo(p(t, T.importante - .1, .3));
  const c2 = el.querySelector('.c2'), v2 = p(t, T.estrategia - .15, .35);
  c2.style.opacity = v2 > 0 ? 1 : 0; c2.style.transform = `scale(${lerp(1.8, 1, eoq(v2))}) rotate(${(1 - eoq(v2)) * -4}deg)`; c2.style.transformOrigin = '0 50%';
  c2.style.filter = v2 < 1 ? `blur(${(1 - v2) * 10}px)` : 'none';
  const fd = el.querySelector('.fd'), fv = eo(p(t, T.fundamental - .05, .3)); fd.style.opacity = fv; fd.style.letterSpacing = `${.2 + .25 * (1 - fv)}em`;
});
sfx(T.criatividade - .1, 'swipe', .16); sfx(T.importante, 'pop', .2); sfx(T.estrategia - .15, 'whoosh', .18); sfx(T.estrategia, 'thud', .35);
sfx(T.fundamental, 'impact', .4);

/* 4.3d — publicar todos os dias sem saber o que comunicar */
scene(T.porque - .1, T.alem - .2, `<div class="abs" style="left:90px;top:200px;width:900px">
  <div class="glass" style="padding:26px 26px 30px;border-radius:34px">
    <div class="row" style="justify-content:space-between;font:700 30px var(--sans);margin-bottom:18px"><span>Publicar todos os dias</span><span class="ct" style="font:italic 400 44px var(--serif);color:#B9A6FF">0/7</span></div>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:10px">${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(d => `<div class="dy" style="height:120px;border-radius:20px;background:rgba(255,255,255,.06);border:1.5px solid rgba(185,166,255,.2);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font:700 24px var(--sans);color:#A49CBF">${d}<span class="ok" style="width:44px;height:44px;border-radius:50%;background:#7B61FF;color:#fff;display:flex;align-items:center;justify-content:center;font-size:26px">${ico('check', 3)}</span></div>`).join('')}</div>
  </div>
  <div class="q abs" style="left:0;right:0;top:170px;text-align:center"><span style="display:inline-block;padding:20px 36px;border-radius:30px;background:#FFFFFF;color:#14111D;font:800 50px/1.1 var(--sans);letter-spacing:-.02em;box-shadow:0 30px 80px rgba(0,0,0,.55)">e o que você quer <span class="serif" style="font-size:64px;color:#5B2EE0">comunicar?</span></span></div>
</div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: -40 });
  const glitchOn = t >= T.sem && t < T.sem + .25;
  let n = 0;
  el.querySelectorAll('.dy').forEach((d, k) => {
    const v = back(p(t, T.todos - .05 + k * .09, .28)); const ok = d.querySelector('.ok');
    ok.style.transform = `scale(${clamp(v, 0, 1.3)})`; if (v > .5) n++;
    const g = eo(p(t, T.sem, .4)); ok.style.background = `rgb(${lerp(123, 70, g)},${lerp(97, 66, g)},${lerp(255, 84, g)})`;
    d.style.transform = glitchOn ? `translate(${((k * 13) % 7 - 3) * 4}px,0)` : 'none';
  });
  el.querySelector('.ct').textContent = `${n}/7`;
  const q = el.querySelector('.q'), qv = p(t, T.sem + .05, .35); q.style.opacity = qv > 0 ? 1 : 0;
  q.style.transform = `scale(${lerp(1.5, 1, eoq(qv))}) rotate(-2deg)`; q.style.filter = qv < 1 ? `blur(${(1 - qv) * 8}px)` : 'none';
});
for (let k = 0; k < 7; k++) sfx(T.todos - .03 + k * .09, 'blipf', .14, (k - 3) * .12, 880 * Math.pow(2, k / 12));
sfx(T.sem, 'glitch', .26); sfx(T.sem + .02, 'downtone', .2); sfx(T.sem + .08, 'thud', .3);

/* 4.4 — resultados: painel de métricas (PIP) */
const MET = [['eye', 'Visualizações', 'visu', 18400], ['heart', 'Curtidas', 'curt', 2140], ['comment', 'Comentários', 'coment', 326], ['send', 'Compartilhamentos', 'compart', 512]];
scene(T.alem - .1, T.trabalhoQue - .15, `<div class="abs" style="left:90px;top:200px;width:900px">
  <div class="glass" style="padding:26px 30px;border-radius:34px">
    <div class="row" style="justify-content:space-between"><div class="row" style="gap:16px;font:800 38px var(--sans)"><i class="ph2" style="width:76px;height:94px;border-radius:12px;background-image:url(${PH(2)});border:2px solid rgba(185,166,255,.5)"></i><div>Resultados<div style="font:600 22px var(--sans);color:#A49CBF">post · O latte perfeito</div></div></div><div class="chip" style="font-size:21px;padding:8px 16px">últimos 30 dias</div></div>
    <svg width="840" height="190" style="margin-top:12px;overflow:visible"><defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7B61FF" stop-opacity=".55"/><stop offset="1" stop-color="#7B61FF" stop-opacity="0"/></linearGradient></defs>
      <path class="ar" d="M0 170 C80 160 120 150 180 140 S300 120 360 118 S470 90 540 80 S660 60 720 40 S800 22 840 14 L840 190 L0 190 Z" fill="url(#gA)"/>
      <path class="lnc" d="M0 170 C80 160 120 150 180 140 S300 120 360 118 S470 90 540 80 S660 60 720 40 S800 22 840 14" fill="none" stroke="#B9A6FF" stroke-width="6" stroke-linecap="round"/>
      <circle class="dot" r="11" fill="#fff" stroke="#7B61FF" stroke-width="5"/></svg>
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px">
  ${MET.map(([i, l]) => `<div class="mt glass row" style="gap:16px;padding:18px 20px;border-radius:26px"><span style="width:62px;height:62px;border-radius:18px;background:rgba(123,97,255,.25);display:flex;align-items:center;justify-content:center;color:#E6DEFF;font-size:34px;flex:none">${ico(i, 2)}</span>
    <div><div class="nv" style="font:800 40px/1 var(--sans);letter-spacing:-.02em">0</div><div style="font:600 20px var(--sans);color:#A49CBF;margin-top:4px">${l}</div></div></div>`).join('')}
  </div>
  <div class="ins row" style="margin-top:14px;gap:16px;padding:18px 24px;border-radius:26px;background:#FFFFFF;color:#14111D;font:700 30px var(--sans)"><span style="color:#5B2EE0;font-size:36px">${ico('users', 2)}</span><span class="it1">Comportamento do público</span><span class="it2" style="margin-left:auto;display:flex;align-items:center;gap:8px;color:#5B2EE0">próximas publicações <span style="font-size:32px">${ico('trend', 2.4)}</span></span></div>
</div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: -40 });
  const L = 980, lv = eio(p(t, T.resultados - .1, 1.6)), ln = el.querySelector('.lnc');
  ln.style.strokeDasharray = L; ln.style.strokeDashoffset = L * (1 - lv); el.querySelector('.ar').style.opacity = lv * .9;
  const pt = ln.getPointAtLength ? ln.getPointAtLength(L * lv * .86) : { x: 0, y: 0 }; const dot = el.querySelector('.dot');
  dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); dot.style.opacity = lv > .02 ? 1 : 0;
  const ts = [T.visu, T.curt, T.coment, T.compart];
  el.querySelectorAll('.mt').forEach((m, i) => {
    const v = back(p(t, ts[i] - .2, .45)); m.style.opacity = clamp(v * 2); m.style.transform = `scale(${clamp(.7 + .3 * v, 0, 1.1)})`;
    const c = eo(p(t, ts[i] - .1, 1.1)), val = Math.round(MET[i][3] * c);
    m.querySelector('.nv').textContent = val >= 1000 ? (val / 1000).toFixed(1).replace('.', ',') + ' mil' : val;
  });
  const ins = el.querySelector('.ins'), iv = eo(p(t, T.comport - .2, .45)); ins.style.opacity = iv; ins.style.transform = `translateY(${(1 - iv) * 30}px)`;
  const i2 = el.querySelector('.it2'), v2 = eo(p(t, T.melhorado - .1, .4)); i2.style.opacity = v2; i2.style.transform = `translateX(${(1 - v2) * 30}px)`;
});
for (let i = 0; i < 6; i++) sfx(T.resultados + i * .25, 'blipf', .08, -.3 + i * .12, 660 * Math.pow(2, i / 7));
[T.visu, T.curt, T.coment, T.compart].forEach((t, i) => { sfx(t - .15, 'popf', .24, (i % 2 ? .35 : -.35), [740, 880, 990, 1180][i]); for (let k = 0; k < 5; k++) sfx(t + k * .16, 'tick', .07); });
sfx(T.comport - .2, 'swipe', .14); sfx(T.melhorado - .1, 'ding', .14);

/* 5a — o trabalho envolve... (tipografia cinética) */
const ENV = [['planej2', 'Planejamento'], ['comunic2', 'Comunicação'], ['criat2', 'Criatividade'], ['organiz', 'Organização'], ['dedic', 'Dedicação']];
scene(T.trabalhoQue - .1, T.entao - .15, `<div class="abs" style="left:80px;top:130px;width:920px">
  <div class="label" style="margin-bottom:12px;text-shadow:0 2px 10px rgba(0,0,0,.6)">um trabalho que envolve</div>
  ${ENV.map(([k, l], i) => `<div class="en" style="font:${i === 4 ? 'italic 400 120px/1.02 var(--serif)' : '800 88px/1.02 var(--sans)'};letter-spacing:${i === 4 ? '0' : '-.04em'};color:${i % 2 ? '#B9A6FF' : '#fff'};text-shadow:0 6px 30px rgba(0,0,0,.5)">${i === 4 ? 'e muita ' : ''}${i === 4 ? '<span style="background:linear-gradient(115deg,#8E74FF,#5B2EE0);color:#fff;border-radius:24px;padding:0 22px 6px">' + l.toLowerCase() + '</span>' : l}</div>`).join('')}
</div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: 0, sc: 1, din: .01 });
  el.querySelectorAll('.en').forEach((e, i) => {
    const v = p(t, T[ENV[i][0]] - .12, .3); e.style.opacity = v > 0 ? 1 : 0;
    e.style.transform = `translateX(${(1 - eoq(v)) * (i % 2 ? 140 : -140)}px)`; e.style.filter = v < 1 ? `blur(${(1 - v) * 10}px)` : 'none';
  });
});
ENV.forEach(([k], i) => sfx(T[k] - .1, i === 4 ? 'thud' : 'pop', i === 4 ? .32 : .24, (i % 2 ? .3 : -.3)));
sfx(T.dedic, 'chime', .1);

/* 5b — presença digital: construir e fortalecer */
scene(T.entao - .1, T.transformar - .15, `<div class="abs" style="left:100px;top:190px;width:880px">
  <div class="label" style="text-shadow:0 2px 10px rgba(0,0,0,.6)">resumindo ✦</div>
  <div style="font:800 96px/1 var(--sans);letter-spacing:-.04em;margin-top:14px;text-shadow:0 6px 30px rgba(0,0,0,.5)">Presença <span class="serif" style="font-size:118px;color:#B9A6FF">digital</span></div>
  <div class="glass" style="margin-top:28px;padding:24px 28px;border-radius:30px">
    <div class="row" style="justify-content:space-between;font:700 28px var(--sans)"><span class="b1">construir</span><span class="b2">fortalecer</span></div>
    <div style="height:26px;border-radius:13px;background:rgba(255,255,255,.08);margin-top:16px;overflow:hidden"><div class="bar" style="height:100%;width:0;border-radius:13px;background:linear-gradient(90deg,#B9A6FF,#7B61FF,#5B2EE0);box-shadow:0 0 30px rgba(123,97,255,.8)"></div></div>
  </div></div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: -40 });
  const w = .5 * eio(p(t, T.construir - .1, .8)) + .5 * eio(p(t, T.fortalecer - .1, .8));
  el.querySelector('.bar').style.width = (w * 100) + '%';
  el.querySelector('.b1').style.color = t >= T.construir - .1 ? '#fff' : '#6c6585'; el.querySelector('.b2').style.color = t >= T.fortalecer - .1 ? '#fff' : '#6c6585';
});
sfx(T.entao - .15, 'whoosh', .12); sfx(T.construir - .1, 'riserD', .08, 0, .9); sfx(T.fortalecer - .1, 'pop', .24); sfx(T.digitalE - .5, 'chime', .12);

/* 5c — ideias -> conteúdos -> comunicação -> conexões */
const CHAIN = [['bulb', 'Ideias', 'transformar'], ['image', 'Conteúdos', 'conteudos2'], ['chat', 'Comunicação', 'comunic3'], ['link', 'Conexões', 'conexoes']];
scene(T.transformar - .1, T.agora - .2, `<div class="abs" style="left:60px;top:230px;width:960px">
  <div style="display:flex;align-items:center;justify-content:space-between">
  ${CHAIN.map(([i, l], k) => `${k ? `<svg class="arw" width="48" height="30" style="overflow:visible"><path d="M2 15h40M30 4l12 11-12 11" fill="none" stroke="#B9A6FF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''}
    <div class="cn" style="width:190px;text-align:center"><div class="cb" style="width:150px;height:150px;margin:0 auto;border-radius:44px;background:${k === 3 ? 'linear-gradient(135deg,#8E74FF,#5B2EE0)' : 'rgba(14,11,22,.78)'};border:2px solid rgba(185,166,255,.45);display:flex;align-items:center;justify-content:center;font-size:72px;color:#fff;box-shadow:0 20px 50px rgba(0,0,0,.45)">${ico(i, 1.8)}</div>
    <div style="font:700 30px var(--sans);margin-top:14px;text-shadow:0 2px 12px rgba(0,0,0,.7)">${l}</div></div>`).join('')}
  </div>
  <div class="mp abs" style="left:0;right:0;top:250px;text-align:center"><span class="chip" style="font-size:30px;gap:14px">marcas ${ico('heart', 2)} pessoas</span></div>
</div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: -30 });
  el.querySelectorAll('.cn').forEach((c, i) => { const v = back(p(t, T[CHAIN[i][2]] - (i ? .05 : -.3), .45)); c.style.opacity = clamp(v * 2); c.style.transform = `scale(${clamp(.5 + .5 * v, 0, 1.1)})`; });
  el.querySelectorAll('.arw').forEach((a, i) => { const v = eo(p(t, T[CHAIN[i + 1][2]] - .25, .3)); a.style.opacity = v; a.style.transform = `translateX(${(1 - v) * -16}px)`; });
  const mp = el.querySelector('.mp'), mv = eo(p(t, T.conexoes + .6, .45)); mp.style.opacity = mv; mp.style.transform = `translateY(${(1 - mv) * 20}px)`;
});
CHAIN.forEach(([, , k], i) => { sfx(T[k] - (i ? .05 : -.3), 'popf', .24, -.45 + i * .3, 660 * Math.pow(2, i * 4 / 12)); if (i) sfx(T[k] - .25, 'swipe', .08); });
sfx(T.conexoes + .6, 'chime', .1);

/* 6 — olhar o perfil de um jeito diferente: lente sobre o mesmo perfil de exemplo (fotos reais) */
scene(T.agora - .1, T.seChegou - .15, `<div class="abs" style="left:258px;top:100px;width:564px;height:714px">
  <div style="position:absolute;left:0;top:0;width:940px;height:1190px;transform:scale(.6);transform-origin:0 0">
    <div class="abs scr" style="left:0;top:0;width:940px;height:1190px"><div class="scrin">${igProfile()}</div></div></div>
  <div class="lens abs" style="width:300px;height:300px;border-radius:50%;border:8px solid #fff;box-shadow:0 0 0 4px #7B61FF,0 30px 80px rgba(60,30,160,.7);overflow:hidden;background:rgba(10,9,16,.88)">
    <div class="lx" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font:700 30px var(--sans);color:#fff;text-align:center"></div></div>
  <svg class="hdl abs" width="120" height="120" style="overflow:visible"><path d="M0 0 L90 90" stroke="#fff" stroke-width="22" stroke-linecap="round"/><path d="M0 0 L90 90" stroke="#7B61FF" stroke-width="12" stroke-linecap="round"/></svg>
</div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: 80, din: .5 });
  el.querySelector('.ig').style.transform = `translateY(${-560 * eio(p(t, this.a + .2, 1.2))}px)`;
  const L = el.querySelector('.lens'), H = el.querySelector('.hdl'), lv = eio(p(t, T.perfil - .3, 1.8));
  const x = lerp(0, 250, lv) + 30 * Math.sin(lv * 3), y = lerp(80, 360, lv);
  const show = eo(p(t, T.perfil - .4, .4)); L.style.opacity = show; H.style.opacity = show;
  L.style.left = x + 'px'; L.style.top = y + 'px'; H.style.left = (x + 255) + 'px'; H.style.top = (y + 255) + 'px';
  const labels = [['cal', 'planejamento'], ['target', 'estratégia'], ['pen', 'criação'], ['chart', 'resultados']];
  const k = clamp(Math.floor(lv * 4), 0, 3);
  const lx = el.querySelector('.lx'); if (lx.dataset.k != k) { lx.dataset.k = k; lx.innerHTML = `<span style="font-size:72px;color:#B9A6FF">${ico(labels[k][0], 2)}</span>${labels[k][1]}`; }
});
sfx(T.agora - .15, 'whoosh', .14); sfx(T.perfil - .35, 'swipe', .14);
for (let k = 1; k < 4; k++) sfx(T.perfil - .3 + 1.8 * k / 4, 'blipf', .1, 0, 990 + k * 120);
sfx(T.diferente, 'chime', .1);

/* 7a — apresentação: logo + o que eu faço */
scene(T.apresentar2 - .2, T.seInteresse - .15, `<div class="abs" style="left:40px;top:150px;width:1000px;text-align:center">
  <div class="lg" style="padding:36px 44px;border-radius:40px;display:inline-block;background:rgba(6,5,10,.86);border:1.5px solid rgba(185,166,255,.32);box-shadow:0 30px 80px rgba(0,0,0,.55)"><img src="assets/logo_horizontal.png" style="width:720px;display:block"></div>
  <div class="sv" style="display:flex;gap:14px;justify-content:center;margin-top:20px">
    <div class="s1 chip" style="font-size:30px;gap:12px;background:rgba(123,97,255,.9);color:#fff;border-color:transparent">${ico('pen', 2)} Criação de conteúdos</div>
    <div class="s2 chip" style="font-size:30px;gap:12px;background:#FFFFFF;color:#14111D;border-color:transparent">${ico('target', 2)} Estratégia</div></div>
  <div class="gr row" style="justify-content:center;gap:12px;margin-top:18px;font:700 30px var(--sans);text-shadow:0 2px 10px rgba(0,0,0,.7)"><span style="color:#B9A6FF;font-size:40px">${ico('trend', 2.4)}</span>presença digital para a sua marca</div>
</div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: -50, din: .55, ease: eoq });
  const lg = el.querySelector('.lg'), lv = back(p(t, T.apresentar2 - .2, .6)); lg.style.transform = `scale(${clamp(.7 + .3 * lv, 0, 1.08)})`;
  [['.s1', T.criacao3 - .1], ['.s2', T.estrat3 - .1], ['.gr', T.crescer - .2]].forEach(([s, a]) => { const e = el.querySelector(s), v = back(p(t, a, .45)); e.style.opacity = clamp(v * 2); e.style.transform = `translateY(${(1 - clamp(v)) * 26}px) scale(${clamp(.8 + .2 * v, 0, 1.1)})`; });
});
sfx(T.apresentar2 - .3, 'revcym', .14); sfx(T.apresentar2 - .2, 'impact', .3); sfx(T.apresentar2 - .15, 'chime', .14);
sfx(T.criacao3 - .1, 'pop', .24, -.3); sfx(T.estrat3 - .1, 'pop', .24, .3); sfx(T.crescer - .2, 'ding', .14);

/* 7b — comente "Eu quero" / direct */
scene(T.seInteresse - .1, T.vamos - .1, `<div class="abs" style="left:90px;top:170px;width:900px">
  <div class="cm wglass" style="padding:24px 26px;border-radius:32px">
    <div class="row" style="gap:12px;font:700 26px var(--sans);color:#5B2EE0">${ico('comment', 2.2)} Comentários</div>
    <div class="row" style="gap:16px;margin-top:16px"><div style="width:60px;height:60px;border-radius:50%;background:#E6DEFF;color:#5B2EE0;display:flex;align-items:center;justify-content:center;font-size:32px;flex:none">${ico('user', 2)}</div>
      <div style="flex:1;border:2px solid #E6DEFF;border-radius:999px;padding:14px 22px;font:700 34px var(--sans);color:#14111D"><span class="ty"></span><span class="cur" style="display:inline-block;width:3px;height:34px;background:#7B61FF;vertical-align:-6px;margin-left:3px"></span></div>
      <div class="snd" style="width:64px;height:64px;border-radius:50%;background:#7B61FF;color:#fff;display:flex;align-items:center;justify-content:center;font-size:32px;flex:none">${ico('send', 2.2)}</div></div>
  </div>
  <div class="dm glass row" style="margin-top:18px;gap:18px;padding:20px 24px;border-radius:30px">
    <span style="width:70px;height:70px;border-radius:22px;background:linear-gradient(135deg,#8E74FF,#5B2EE0);display:flex;align-items:center;justify-content:center;font-size:38px;flex:none">${ico('send', 2.2)}</span>
    <div><div style="font:800 36px var(--sans)">me chama no direct</div><div style="font:500 24px var(--sans);color:#CFC8E6">vamos conversar sobre a sua marca</div></div></div>
  <div class="arr abs" style="left:0;right:0;top:-10px"></div>
</div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b, { dy: -40 });
  const cm = el.querySelector('.cm'), cv = back(p(t, T.comente - .25, .45)); cm.style.opacity = clamp(cv * 2); cm.style.transform = `scale(${clamp(.8 + .2 * cv, 0, 1.06)})`;
  const txt = 'Eu quero 💜'.replace('💜', '✦'), n = clamp(Math.floor((t - T.euQuero + .05) * 14), 0, txt.length);
  el.querySelector('.ty').textContent = txt.slice(0, n);
  el.querySelector('.cur').style.opacity = (Math.floor(t * 2.4) % 2 === 0 || n < txt.length) ? 1 : 0;
  const snd = el.querySelector('.snd'), sp = Math.exp(-Math.max(0, t - T.euQuero - .85) * 9) * (t > T.euQuero + .85 ? 1 : 0); snd.style.transform = `scale(${1 - .15 * sp})`;
  const dm = el.querySelector('.dm'), dv = back(p(t, T.direct - .35, .45)); dm.style.opacity = clamp(dv * 2); dm.style.transform = `translateY(${(1 - clamp(dv)) * 40}px)`;
});
sfx(T.comente - .25, 'popLow', .3); for (let k = 0; k < 9; k++) sfx(T.euQuero - .05 + k / 14, 'key', .16, ((k % 3) - 1) * .15);
sfx(T.euQuero + .85, 'sent', .3); sfx(T.direct - .35, 'swipe', .14); sfx(T.direct - .1, 'notif', .2);

/* 7c — encerramento: Vamos conversar */
scene(T.vamos - .15, DUR, `<div class="abs" style="left:0;top:130px;width:1080px;text-align:center">
  <div class="lg" style="display:inline-block;padding:30px 40px;border-radius:36px;background:rgba(6,5,10,.82);box-shadow:0 30px 80px rgba(0,0,0,.5)"><img src="assets/logo_horizontal.png" style="width:700px;display:block"></div>
  <div class="vc" style="margin-top:18px;font:800 84px/1 var(--sans);letter-spacing:-.04em;text-shadow:0 6px 30px rgba(0,0,0,.6)">Vamos <span class="serif" style="font-size:104px;color:#B9A6FF">conversar?</span></div>
</div>`, function (t) {
  const el = this.el; fx(el, t, this.a, this.b + 1, { dy: 40, din: .5 });
  const vc = el.querySelector('.vc'), v = eo(p(t, T.vamos, .45)); vc.style.opacity = v; vc.style.transform = `translateY(${(1 - v) * 30}px)`;
});
sfx(T.vamos - .2, 'whoosh', .14); sfx(T.vamos, 'chime', .14); sfx(T.vamos + .05, 'sub', .25);

/* ---------- elementos globais por frame ---------- */
GIANT.forEach(g => { g.el = mk(`<div class="giant grad" style="top:${g.top}px;${g.style}">${g.html}</div>`, $('#behind')); });
function updGiant(t) {
  let any = false;
  GIANT.forEach(g => {
    const on = t >= g.a && t <= g.b; g.el.style.display = on ? '' : 'none'; if (!on) return; any = true;
    if (g.instant) {
      const st = eoq(clamp(t / .4)), ex = eio(p(t, g.b - .3, .3));
      g.el.style.opacity = 1 - ex; g.el.style.transform = `translateY(${-30 * ex}px) scale(${1.08 - .08 * st + .2 * ex})`;
      g.el.style.filter = `blur(${(ex * 20).toFixed(1)}px) drop-shadow(0 24px 60px rgba(30,10,60,.5))`;
      return;
    }
    const v = eoq(p(t, g.a, .5)), o = 1 - eio(p(t, g.b - .35, .35));
    g.el.style.opacity = Math.min(clamp(v * 1.6), o) * (g.numeral ? .95 : 1);
    g.el.style.transform = `translateY(${(1 - v) * 80 + (t - g.a) * -10}px) scale(${1.25 - .25 * v})`;
    g.el.style.filter = `blur(${(1 - v) * 16}px) drop-shadow(0 24px 60px rgba(30,10,60,.5))`;
  });
  return any;
}
window.MATTE_RANGES = GIANT.map(g => [Math.max(0, Math.floor(g.a * FPS) - 1), Math.ceil(g.b * FPS) + 1]);
window.updGlobal = async function (t, c, f) {
  updNotif(t); updTracker(t); updFlash(t);
  const any = updGiant(t) && c.pv < .01;
  personWrap.style.display = behind.style.display = any ? '' : 'none';
  if (any) {
    personWrap.style.transform = cam.style.transform;
    const src = `matte/${String(Math.min(f, NF_VIDEO - 1)).padStart(5, '0')}.png`;
    if (!person.src.endsWith(src)) { person.src = src; await person.decode().catch(() => { }); }
  }
};
window.EXPORT = () => ({ duration: DUR, cues: SFX.slice().sort((a, b) => a[0] - b[0]), matte: window.MATTE_RANGES });
