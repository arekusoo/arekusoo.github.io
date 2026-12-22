import * as config from '../config.js';
import { conectar } from './rede.js';
import { el, icone, carta, mini, bicho, mostrarCarta, nomeDaCarta, BICHOS, FACES, pintarMesa, confete } from './arte.js';
import { saltar, surgir, quicar, tremer, virar, voar, contar, pausa, ritmo, calmo } from './anima.js';
import { som, vibrar } from './som.js';

const { SERVIDOR = '', LINK = location.href.split('#')[0], SO_CELULAR = true } = config;
// #teste no fim do link: abre também no computador e senta uma pessoa nova por aba, para conferir a mesa online
const CONFERIR = location.hash === '#teste';
const $ = (id) => document.getElementById(id);
const guarda = {
  ler(k, p) { try { return JSON.parse(localStorage.getItem('valete.' + k)) ?? p; } catch { return p; } },
  por(k, x) { try { localStorage.setItem('valete.' + k, JSON.stringify(x)); } catch { /* sem armazenamento */ } },
};
const plural = (n, um, varios) => (n === 1 ? um : varios);

let v = null, desvio = 0, rede = null, geo = {}, escolha = false, cheia = false, treinando = false;
let perfil = guarda.ler('perfil', null) ?? { nome: '', bicho: Math.floor(Math.random() * 10) };
const lugares = new Map();        // adversários na mesa
let pilhaDescarte = [];           // descartes que passaram pela tela
let relogios = [];
const depois = (f, ms) => { const t = setTimeout(f, Math.max(0, ms)); relogios.push(t); return t; };

const euNaMesa = () => v?.jogadores.find((p) => p.id === v.eu);
const jogadorDe = (id, vis = v) => vis.jogadores.find((p) => p.id === id) ?? vis.resultado?.linhas.find((l) => l.id === id);
const minhaVez = () => v?.fase === 'jogando' && v.vez === v.eu;
const listar = (l) => l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : l[0] ?? '';
const emJogo = (x = v) => ['espiar', 'jogando', 'placar'].includes(x?.fase);

// ================= medidas: tudo cai em pixels inteiros da tela =================
const sonda = el('div'); sonda.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
document.body.append(sonda);
function medir() {
  if (document.activeElement?.id === 'nome') return; // teclado aberto não muda o tamanho das peças
  const s = getComputedStyle(sonda), cima = parseFloat(s.paddingTop) || 0, baixo = parseFloat(s.paddingBottom) || 0;
  const dpr = devicePixelRatio || 1, vw = innerWidth, vh = innerHeight;
  const cabe = (altura) => Math.floor(Math.min(vw / 190, (vh - cima - baixo) / altura) * dpr + 0.02);
  let k = cabe(318); if (k / dpr < 1.45) k = Math.max(Math.ceil(dpr), cabe(300));
  const px = k / dpr;
  document.documentElement.style.setProperty('--u', px + 'px');
  const W = Math.ceil(vw / px), H = Math.ceil(vh / px), largura = Math.min(W, 262), margem = Math.max(0, Math.floor((W - largura) / 2));
  document.documentElement.style.setProperty('--margem', margem * px + 'px');
  const topo = 22 + Math.round(cima / px), base = 36 + Math.round(baixo / px);
  geo = { px, W, H, largura, margem, topo, base, cx: W / 2 };
  geo.yMao = H - base - 74 - 8;
  geo.yFala = geo.yMao - 28;
  desenharPano();
  posicionar();
}
function desenharPano() {
  const c = $('pano'), naMesa = !!v?.eu;
  pintarMesa(c, geo.W, geo.H, naMesa ? { topo: geo.topo, base: geo.base, margem: geo.margem } : { topo: 6 + Math.max(0, geo.topo - 22), base: 6 + Math.max(0, geo.base - 36), margem: geo.margem });
  c.style.width = geo.W * geo.px + 'px'; c.style.height = geo.H * geo.px + 'px';
  c.dataset.modo = naMesa ? 'mesa' : 'porta';
}
// cadeiras em volta da mesa, no sentido horário a partir da minha esquerda
function cadeiras(n) {
  const { margem, largura, W, topo, yFala } = geo, y0 = topo + 5, e = margem + 25, d = W - margem - 25;
  const x = (t) => e + (d - e) * t, passo = Math.max(45, Math.min(64, (yFala - 6 - (y0 + 9) - 45) / 2));
  const L = (i) => ({ x: e, y: y0 + 9 + passo * i }), R = (i) => ({ x: d, y: y0 + 9 + passo * i }), T = (t, dy = 0) => ({ x: x(t), y: y0 + dy });
  const meio = Math.max(0.55, Math.min(1.1, 60 / passo));
  return {
    0: [], 1: [T(0.5)], 2: [T(0.27, 2), T(0.73, 2)], 3: [L(meio), T(0.5), R(meio)], 4: [L(meio), T(0.3, 1), T(0.7, 1), R(meio)],
    5: [L(1.25), L(0.1), T(0.5), R(0.1), R(1.25)], 6: [L(1.25), L(0.15), T(0.33, 1), T(0.67, 1), R(0.15), R(1.25)],
    7: [L(1.25), L(0.15), T(0.25, 2), T(0.5), T(0.75, 2), R(0.15), R(1.25)],
    8: [L(2), L(1), L(0), T(0.34), T(0.66), R(0), R(1), R(2)], 9: [L(2), L(1), L(0), T(0.25, 2), T(0.5), T(0.75, 2), R(0), R(1), R(2)],
  }[n];
}
const adversarios = (x = v) => { const l = x.jogadores, i = l.findIndex((p) => p.id === x.eu); return i < 0 ? l.slice(0, 9) : [...l.slice(i + 1), ...l.slice(0, i)]; };
function posicionar() {
  if (!v) return;
  const u = geo.px, lista = adversarios(), pos = cadeiras(lista.length) ?? [];
  lista.forEach((p, i) => { const e = lugares.get(p.id)?.raiz; if (e && pos[i]) { e.style.left = pos[i].x * u + 'px'; e.style.top = pos[i].y * u + 'px'; e.classList.toggle('esq', pos[i].x < geo.cx - 1); } });
  const tetoCentro = geo.topo + (lista.length ? 52 : 14), sobra = geo.yFala - 14 - tetoCentro - 74;
  geo.yCentro = tetoCentro + Math.max(sobra < 0 ? -2 : 1, Math.round(sobra * 0.5));
  $('centro').classList.toggle('apertado', sobra < 12);
  const esbarra = pos.some((p) => p.y < geo.topo + 12 && Math.min(Math.abs(p.x - geo.cx + 30), Math.abs(p.x - geo.cx - 30)) < 25);
  $('centro').classList.toggle('seta-baixa', esbarra && geo.yCentro - geo.topo - 57 < 20);
  $('entrada').classList.toggle('curta', geo.H < 322);
  const m = $('monte').style, d = $('descarte').style, c = $('comprada').style, cx = Math.round(geo.cx);
  m.left = (cx - 56) * u + 'px'; d.left = (cx + 4) * u + 'px'; m.top = d.top = geo.yCentro * u + 'px';
  c.left = (cx - 56) * u + 'px'; c.top = (geo.yCentro - 9) * u + 'px';
  $('fala').style.top = (geo.yMao - 5) * u + 'px'; $('mao').style.top = geo.yMao * u + 'px'; $('plateia').style.top = (geo.yMao + 14) * u + 'px';
  const r = $('recepcao').style; r.top = (tetoCentro + 2) * u + 'px';
}

// ================= peças fixas =================
const mao = [0, 1, 2].map((i) => {
  const c = carta(), b = el('button', '', c);
  b.addEventListener('click', () => tocarMao(i));
  $('mao').append(b);
  return { b, c };
});
const grossura = el('span', 'grossura'), cartaMonte = carta(), cartaDescarte = carta(null, true), vazioDescarte = el('span', 'vazio');
$('monte').prepend(grossura, cartaMonte); $('descarte').prepend(vazioDescarte, cartaDescarte);
$('abrir-opcoes').append(icone('engrenagem'));
$('monte').addEventListener('click', () => {
  if (!minhaVez() || ocupado) return;
  if (v.passo === 'comprar') { escolha = false; agir({ t: 'comprar' }); } else tremer($('monte'));
});
$('descarte').addEventListener('click', () => {
  if (!minhaVez() || ocupado) return;
  if (v.passo === 'escolher') return agir({ t: 'descartar' });
  if (v.passo === 'comprar' && v.topo) { escolha = !escolha; som.tocar('toque'); quicar(cartaDescarte, 0.7); mostrarEstado(); }
});
function tocarMao(i) {
  if (!minhaVez() || ocupado) return;
  if (v.passo === 'escolher') return agir({ t: 'trocar', pos: i });
  if (v.passo === 'comprar' && escolha) { escolha = false; return agir({ t: 'pegar', pos: i }); }
  if (v.passo === 'comprar') { tremer(mao[i].b); falar('Primeiro compre do monte ou pegue o descarte', true); }
}
let travado = 0;
function agir(m) { // evita toque duplo enquanto a mesa não responde
  if (Date.now() < travado) return;
  travado = Date.now() + 700; som.tocar('toque'); rede.mandar(m);
}

// ================= textos e relógio da vez =================
let ultimaFala = '';
function falar(txt, eu = false) {
  const a = $('aviso');
  a.classList.toggle('eu', eu);
  if (txt === ultimaFala) return;
  ultimaFala = txt; a.textContent = txt;
  if (txt) surgir(a, { rig: 320, am: 20 });
}
let barra = null;
function cronometrar(fim, total) {
  const t = $('tempo'), b = t.firstElementChild;
  barra?.cancel(); barra = null;
  const falta = fim - Date.now();
  t.classList.toggle('parado', falta <= 0 || !fim);
  if (falta <= 0 || !fim) return;
  const larg = 118;
  barra = b.animate([{ transform: `scaleX(${Math.min(1, falta / total)})` }, { transform: 'scaleX(0)' }], { duration: falta, easing: `steps(${Math.max(2, Math.round(larg * Math.min(1, falta / total)))})`, fill: 'forwards' });
  const cor = (c) => b.style.setProperty('--barra', c);
  cor('var(--verde-claro)');
  depois(() => cor('var(--amarelo)'), falta - total * 0.5);
  depois(() => cor('var(--rosa)'), falta - Math.min(total * 0.25, 6000));
  if (minhaVez() || v.fase === 'espiar') for (let i = 5; i >= 1; i--) if (falta > i * 1000) depois(() => { som.tocar('tique'); if (minhaVez()) quicar(t, 0.6); }, falta - i * 1000);
}

// ================= desenha o estado atual =================
function mostrarEstado() {
  const eu = euNaMesa(), minha = minhaVez(), passo = v.passo;
  $('jogo').hidden = !v.eu; $('entrada').hidden = !!v.eu;
  if (!v.eu) { if ($('pano').dataset.modo === 'mesa') { desenharPano(); relogios.forEach(clearTimeout); relogios = []; cronometrar(0); som.clima(true); } return mostrarEntrada(); }
  if ($('pano').dataset.modo !== 'mesa') desenharPano();

  $('rodada').textContent = treinando && !emJogo() ? 'Treino com robôs' : emJogo() ? `Rodada ${v.rodada}` : '';
  // cadeiras
  const lista = adversarios(), ids = new Set(lista.map((p) => p.id));
  for (const [id, l] of lugares) if (!ids.has(id)) { l.raiz.remove(); lugares.delete(id); }
  chegando = 0; for (const p of lista) mostrarLugar(p);
  mostrarEuNaEspera(eu);
  posicionar();

  // centro
  const jogando = v.fase === 'espiar' || v.fase === 'jogando';
  for (const id of ['monte', 'descarte']) $(id).hidden = !jogando;
  $('recepcao').hidden = v.fase !== 'espera' && v.fase !== 'contagem';
  if (!$('recepcao').hidden) mostrarRecepcao();
  if (jogando) {
    const h = Math.min(6, Math.ceil(v.monte / 8));
    if (grossura.childElementCount !== h) { grossura.replaceChildren(...Array.from({ length: h }, () => el('i'))); [...grossura.children].forEach((i, k) => { i.style.transform = `translateY(calc(var(--u) * ${h - k}))`; }); }
    cartaMonte.hidden = !v.monte;
    if (v.topo !== pilhaDescarte.at(-1)) pilhaDescarte = v.topo ? [v.topo] : [];
    mostrarCarta(cartaDescarte.lastChild, v.topo); cartaDescarte.hidden = !v.topo; vazioDescarte.hidden = !!v.topo;
    rotular('monte', minha && passo === 'escolher' ? '' : `${v.monte} ${plural(v.monte, 'carta', 'cartas')}`);
    rotular('descarte', minha && passo === 'escolher' ? 'Descartar' : 'Descarte', minha && passo === 'escolher');
  }
  const podeMonte = minha && passo === 'comprar' && !escolha, podeDescarte = minha && ((passo === 'comprar' && !!v.topo) || passo === 'escolher');
  apontar('monte', podeMonte); apontar('descarte', podeDescarte && !escolha);
  $('descarte').classList.toggle('escolhida', minha && escolha);
  $('monte').setAttribute('aria-label', podeMonte ? 'Comprar do monte' : `Monte com ${v.monte} cartas`);
  $('descarte').setAttribute('aria-label', !v.topo ? 'Descarte vazio' : passo === 'escolher' && minha ? 'Jogar a carta comprada no descarte' : `Descarte: ${nomeDaCarta(v.topo)}`);

  // carta comprada
  const comprada = $('comprada');
  if (minha && typeof v.naMao === 'string') { if (!comprada.firstChild) comprada.append(carta(v.naMao, true)); comprada.firstChild.setAttribute('aria-label', nomeDaCarta(v.naMao)); } else comprada.replaceChildren();

  // minha mão
  const tenho = !!eu?.cartas && emJogo(), alvo = minha && (passo === 'escolher' || escolha);
  $('mao').hidden = !tenho || v.fase === 'placar';
  $('plateia').hidden = tenho || !emJogo() || v.fase === 'placar';
  mao.forEach(({ b, c }, i) => {
    b.classList.toggle('alvo', alvo); c.hidden = false; c.style.visibility = '';
    const vista = v.fase === 'espiar' && v.espiar?.[i];
    b.setAttribute('aria-label', `Carta ${['da esquerda', 'do meio', 'da direita'][i]}${vista && c.classList.contains('aberta') ? `: ${nomeDaCarta(v.espiar[i])}` : ', virada para baixo'}`);
    if (v.fase !== 'espiar' && c.classList.contains('aberta') && !revelando) virar(c, false).then(() => mostrarCarta(c.lastChild, null));
    b.querySelector('.soma')?.remove();
  });
  mostrarFala(); mostrarBase();
}
function rotular(id, txt, acao = false) { const r = $(id).querySelector('.rotulo'); r.textContent = txt; r.hidden = !txt; r.classList.toggle('acao', acao); }
function apontar(id, sim) {
  const p = $(id); p.classList.toggle('alvo', sim);
  const s = p.querySelector('.seta');
  if (sim && !s) { const n = icone('seta'); n.classList.add('seta'); p.append(n); } else if (!sim) s?.remove();
}
let chegando = 0;
function mostrarLugar(p) {
  let l = lugares.get(p.id);
  if (!l) {
    const corpo = el('div', 'corpo'), nome = el('div', 'nome'), cartinhas = el('div', 'cartinhas'), raiz = el('div', 'lugar', corpo, nome, cartinhas);
    l = { raiz, corpo, nome, cartinhas, bicho: null };
    lugares.set(p.id, l); $('lugares').append(raiz); l.novo = true;
  }
  if (l.bicho !== p.bicho) { l.corpo.querySelector('.bicho')?.remove(); l.corpo.prepend(bicho(p.bicho)); l.bicho = p.bicho; }
  l.nome.textContent = p.nome;
  l.raiz.classList.toggle('vez', v.fase === 'jogando' && v.vez === p.id);
  l.raiz.classList.toggle('fora', !p.on);
  const espera = v.fase === 'espera' || v.fase === 'contagem';
  por(l, 'pts', !espera && (p.pontos > 0 || (p.cartas && v.rodada > 1)), () => el('span', 'pts'), (e) => { e.textContent = p.pontos; });
  por(l, 'selo', espera && p.pronto && p.on, () => el('span', 'selo', icone('certo')));
  por(l, 'estado', !p.on || (emJogo() && !p.cartas), () => el('span', 'estado'), (e) => { e.textContent = p.on ? 'próxima' : 'caiu'; });
  const n = p.cartas && emJogo() && v.fase !== 'placar' ? 3 : 0;
  if (l.cartinhas.childElementCount !== n || l.reveladas) { l.cartinhas.replaceChildren(...Array.from({ length: n }, () => micro())); l.reveladas = false; }
  l.corpo.querySelector('.segura')?.remove();
  if (v.fase === 'jogando' && v.vez === p.id && v.naMao) l.corpo.append(naMaoDele());
  l.raiz.querySelector('.soma')?.remove();
  if (l.novo) {
    l.novo = false; const atraso = p.robo && espera ? 260 + 170 * (chegando++ % 9) : 0;
    surgir(l.corpo, { atraso }); if (atraso) { surgir(l.nome, { atraso }); depoisSolto(() => som.tocar('entrou'), atraso); }
  }
}
let meuLugar = null;
function mostrarEuNaEspera(eu) {
  const sim = v.fase === 'espera' || v.fase === 'contagem';
  if (!sim) { meuLugar?.raiz.remove(); meuLugar = null; return; }
  if (!meuLugar) { const corpo = el('div', 'corpo'), nome = el('div', 'nome'); meuLugar = { raiz: el('div', 'lugar', corpo, nome), corpo, nome, bicho: null }; meuLugar.raiz.id = 'eu-espera'; $('mesa').append(meuLugar.raiz); surgir(corpo); }
  const l = meuLugar; if (l.bicho !== eu.bicho) { l.corpo.querySelector('.bicho')?.remove(); l.corpo.prepend(bicho(eu.bicho)); l.bicho = eu.bicho; }
  l.nome.textContent = eu.nome; l.raiz.style.top = (geo.H - geo.base - 58) * geo.px + 'px';
  por(l, 'selo', eu.pronto, () => el('span', 'selo', icone('certo')));
}
function por(l, classe, mostra, criar, ajustar) {
  let e = l.corpo.querySelector('.' + classe);
  if (!mostra) return e?.remove();
  if (!e) { e = criar(); l.corpo.append(e); saltar(e, (p) => ({ transform: getComputedStyle(e).transform === 'none' || classe !== 'estado' ? `scale(${p})` : `translateX(-50%) scale(${p})` })); }
  ajustar?.(e);
}
function micro(c = null) {
  const e = el('span', 'micro');
  if (c) { e.classList.add('virada'); e.style.setProperty('--col', FACES.indexOf(c.slice(1))); e.style.setProperty('--fam', 'co'.includes(c[0]) ? 0 : 1); }
  return e;
}
const naMaoDele = () => { const m = mini(); m.classList.add('segura'); return m; };

function mostrarFala() {
  const eu = euNaMesa(), quem = v.vez && jogadorDe(v.vez);
  relogios.forEach(clearTimeout); relogios = [];
  if (v.fase === 'espera' || v.fase === 'contagem' || v.fase === 'placar') { cronometrar(0); return falar(''); }
  if (v.fase === 'espiar') {
    const ini = v.inicio + desvio, fim = v.prazo + desvio, falta = ini - Date.now();
    const espiar = () => {
      if (!eu.cartas) { falar('Todos estão memorizando'); return cronometrar(fim, 10_000); }
      falar('Memorize as duas cartas dos cantos!', true); cronometrar(fim, 10_000);
      [0, 2].forEach((i) => { const { c, b } = mao[i]; if (c.classList.contains('aberta')) return; mostrarCarta(c.lastChild, v.espiar[i]); som.tocar('virar'); virar(c, true, { atraso: i * 70 }); b.setAttribute('aria-label', `Carta ${i ? 'da direita' : 'da esquerda'}: ${nomeDaCarta(v.espiar[i])}`); });
      depois(() => { [0, 2].forEach((i) => virar(mao[i].c, false, { atraso: i * 50 }).then(() => mostrarCarta(mao[i].c.lastChild, null))); som.tocar('virar'); falar('Guardou de cabeça?', true); }, fim - Date.now());
    };
    if (falta > 60) { falar('Prepare a memória…'); cronometrar(0); depois(espiar, falta); } else espiar();
    return;
  }
  cronometrar(v.prazo && v.prazo + desvio, 30_000); // sem prazo quando os robôs estão esperando a pessoa voltar
  if (minhaVez()) return falar({ comprar: escolha ? 'Toque na sua carta que vai sair' : 'Sua vez! Compre do monte ou pegue o descarte', escolher: 'Troque por uma das suas ou descarte', encerrar: 'Quer parar a rodada ou passar a vez?' }[v.passo], true);
  falar({ comprar: `Vez de ${quem.nome}`, escolher: `${quem.nome} comprou do monte`, encerrar: `${quem.nome} decide se para` }[v.passo]);
}
function mostrarBase() {
  const b = $('base'), eu = euNaMesa(), espera = v.fase === 'espera' || v.fase === 'contagem';
  const modo = espera ? 'pronto' + eu.pronto : minhaVez() && v.passo === 'encerrar' ? 'decidir' : 'eu' + eu.pontos + eu.nome + eu.bicho;
  if (b.dataset.modo === modo) return;
  b.dataset.modo = modo;
  if (espera) {
    const bt = el('button', 'botao ' + (eu.pronto ? 'preso' : 'verde'), icone('certo'), eu.pronto ? 'Pronto! Esperando' : 'Estou pronto!');
    bt.setAttribute('aria-pressed', eu.pronto);
    bt.onclick = () => { som.acordar(); som.tocar('toque'); rede.mandar({ t: 'pronto', v: !euNaMesa().pronto }); };
    b.replaceChildren(bt);
  } else if (modo === 'decidir') {
    const passar = el('button', 'botao passar', 'Passar'), parar = el('button', 'botao forte parar', icone('mao'), 'Quero parar');
    passar.onclick = () => agir({ t: 'passar' }); parar.onclick = () => { vibrar(40); agir({ t: 'parar' }); };
    b.replaceChildren(passar, parar);
    [passar, parar].forEach((x, i) => surgir(x, { atraso: i * 70, rig: 300, am: 17 }));
  } else {
    const t = el('div', 'trilho', el('b')); t.firstChild.style.setProperty('--p', Math.min(1, eu.pontos / v.limite));
    b.replaceChildren(el('div', 'meu', bicho(eu.bicho), el('div', 'quem', el('div', 'linha', el('span', '', eu.nome), el('span', '', `${eu.pontos} de ${v.limite}`)), t)));
  }
}
function mostrarRecepcao() {
  const r = $('recepcao'), on = v.jogadores.filter((p) => p.on), faltam = on.filter((p) => !p.pronto).length;
  if (v.fase === 'contagem') {
    if (r.dataset.modo === 'contagem') return;
    r.dataset.modo = 'contagem';
    const n = el('p', 'numero', '3'); r.replaceChildren(el('h2', '', 'Vai começar'), n);
    const fim = v.prazo + desvio;
    for (const k of [3, 2, 1]) depoisSolto(() => { if (r.dataset.modo !== 'contagem') return; n.textContent = k; som.tocar('conta'); surgir(n, { rig: 340, am: 14 }); }, fim - k * 1000 - Date.now());
    return;
  }
  const soEu = faltam === 1 && !euNaMesa().pronto;
  const texto = on.length < 2 ? 'Chame mais gente: precisa de pelo menos 2 pessoas' : faltam === 0 ? 'Todo mundo pronto!' : soEu ? 'Só falta você dar pronto' : plural(faltam, 'Falta 1 pessoa dar pronto', `Faltam ${faltam} darem pronto`);
  const chave = [on.length, faltam, soEu].join();
  if (r.dataset.modo === chave) return;
  r.dataset.modo = chave;
  const chamar = el('button', 'botao', icone('link'), 'Chamar amigos');
  chamar.onclick = () => convidar(chamar);
  r.replaceChildren(el('h2', '', `${on.length} de 10 na mesa`), el('p', '', texto), chamar);
}
const depoisSolto = (f, ms) => setTimeout(f, Math.max(0, ms));
async function convidar(b) {
  som.acordar(); som.tocar('toque');
  const dados = { title: 'Valete', text: 'Bora jogar Valete? Entra na mesa:', url: LINK };
  try { if (navigator.share) { await navigator.share(dados); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(LINK); b.lastChild.textContent = 'Link copiado!'; } catch { b.lastChild.textContent = LINK.replace(/^https:\/\//, '').replace(/\/$/, ''); }
  quicar(b, 0.5); setTimeout(() => { b.lastChild.textContent = 'Chamar amigos'; }, 2600);
}

// ================= animações de cada jogada =================
const ret = (e) => e.getBoundingClientRect();
const seguraDe = (id) => lugares.get(id)?.corpo.querySelector('.segura');
const assento = (id) => (id === v.eu ? $('base') : lugares.get(id)?.corpo ?? $('base'));
let revelando = false;

function soltarNoDescarte(c) { pilhaDescarte.push(c); cartaDescarte.hidden = false; vazioDescarte.hidden = true; mostrarCarta(cartaDescarte.lastChild, c); quicar(cartaDescarte, 0.45); }
function tirarDoDescarte() { pilhaDescarte.pop(); const c = pilhaDescarte.at(-1); mostrarCarta(cartaDescarte.lastChild, c ?? null); cartaDescarte.hidden = !c; vazioDescarte.hidden = !!c; }

const cenas = {
  entrou() { som.tocar('entrou'); },
  voltou() { som.tocar('entrou'); },
  caiu() { som.tocar('saiu'); },
  saiu() { som.tocar('saiu'); },
  pronto(e, n) { if (e.v) som.tocar('pronto'); const l = e.j === n.eu ? meuLugar : lugares.get(e.j); if (l) quicar(l.corpo); v = n; mostrarEstado(); },
  'contagem-parou'() { $('recepcao').dataset.modo = ''; },

  'trocou-robo'(e, n) {
    const eu = e.j.includes(n.eu), nomes = eu && e.nomes.length === 1 ? ['Você'] : e.nomes;
    if (nomes.length) recado(`${listar(nomes)} ${plural(nomes.length, 'entrou', 'entraram')} no lugar de ${listar(e.robos)}`);
  },

  async rodada(e, n) {
    fecharFolha('placar'); fecharFolha('podio');
    som.clima(false); som.tocar('ja');
    revelando = false; escolha = false; pilhaDescarte = []; ultimaFala = '';
    v = { ...n, topo: null, monte: 52, espiar: null, fase: 'espiar', inicio: Date.now() - desvio + 60_000, prazo: Date.now() - desvio + 70_000 };
    for (const m of mao) { m.c.classList.remove('aberta'); mostrarCarta(m.c.lastChild, null); }
    mostrarEstado(); falar(n.rodada === 1 ? 'Embaralhando…' : `Rodada ${n.rodada}`); cronometrar(0);
    mao.forEach((m) => { m.c.style.visibility = 'hidden'; }); lugares.forEach((l) => [...l.cartinhas.children].forEach((c) => { c.style.visibility = 'hidden'; }));
    await embaralhar(420);
    // distribui uma volta de cada vez, no sentido horário
    falar('Dando as cartas…');
    const quem = [...e.quem], de = ret(cartaMonte), voos = []; let k = 0, resta = 52;
    for (let c = 0; c < 3; c++) for (const id of quem) {
      const alvo = id === n.eu ? mao[c].c : lugares.get(id)?.cartinhas.children[c];
      if (!alvo) continue;
      const at = k++ * 100;
      voos.push(voar($('ar'), carta(), de, ret(alvo), { ms: 330, giro: id === n.eu ? 24 : -30, arco: 26, atraso: at, z: 60 - k }).then(() => { alvo.style.visibility = ''; if (id === n.eu) quicar(alvo, 0.4); }));
      depoisSolto(() => { som.tocar('carta'); rotular('monte', `${--resta} cartas`); }, (at + 120) / ritmo.v);
    }
    await Promise.all(voos);
    // primeira carta do descarte
    if (n.topo) { await voar($('ar'), carta(n.topo), de, ret(vazioDescarte), { ms: 320, virarPara: true, arco: 20 }); som.tocar('virar'); soltarNoDescarte(n.topo); }
  },

  async vez(e, n) {
    escolha = false;
    if (n.vez !== e.j) return;
    if (e.j === n.eu) { som.tocar('vez'); vibrar([30, 40, 30]); gritar('Sua vez!'); mao.forEach((m, i) => quicar(m.b, 0.5, { delay: i * 60 })); quicar($('base').firstElementChild ?? $('base'), 0.4); } else som.tocar('outra');
  },

  async comprou(e, n) {
    som.tocar('comprar');
    if (e.j === n.eu) {
      const c = carta(typeof n.naMao === 'string' ? n.naMao : null);
      apontar('monte', false); apontar('descarte', false);
      $('comprada').replaceChildren(c);
      saltar(c, (p) => ({ transform: `translateY(${(1 - p) * 9 * geo.px}px) scale(${1 + 0.05 * p})` }), { rig: 240, am: 15 });
      await pausa(120); som.tocar('virar'); await Promise.race([virar(c, true), pausa(330)]); // viu a carta, já pode tocar: a mola termina sozinha
    } else {
      const l = lugares.get(e.j); if (!l) return;
      const alvo = naMaoDele(); alvo.style.visibility = 'hidden'; l.corpo.append(alvo);
      await voar($('ar'), carta(), ret(cartaMonte), ret(alvo), { ms: 380, giro: -14 });
      alvo.style.visibility = ''; quicar(l.corpo, 0.5);
    }
  },

  async trocou(e, n) {
    const ar = $('ar'), doMonte = e.de === 'monte', eu = e.j === n.eu, l = lugares.get(e.j);
    const slot = eu ? mao[e.pos].c : l?.cartinhas.children[e.pos];
    if (!slot) return soltarNoDescarte(e.saiu);
    const origem = doMonte ? (eu ? $('comprada').firstChild : seguraDe(e.j)) : cartaDescarte;
    const deEntrada = ret(origem ?? cartaMonte), alvoSlot = ret(slot), alvoDescarte = ret(vazioDescarte.hidden ? cartaDescarte : vazioDescarte);
    const entra = eu && doMonte ? $('comprada').firstChild ?? carta() : carta(doMonte ? null : e.entrou, !doMonte);
    som.tocar('trocar'); apontar('monte', false); apontar('descarte', false);
    if (doMonte) { if (!eu) origem?.remove(); } else tirarDoDescarte();
    mao.forEach((m) => m.b.classList.remove('alvo')); $('descarte').classList.remove('escolhida');
    slot.style.visibility = 'hidden';
    const aberta = eu || !doMonte;
    await Promise.all([
      voar(ar, entra, deEntrada, alvoSlot, { ms: 460, giro: 10, arco: 30, virarPara: aberta ? false : null, z: 2 }).then(() => { slot.style.visibility = ''; quicar(eu ? mao[e.pos].b : l.corpo, 0.5); }),
      voar(ar, carta(e.saiu), alvoSlot, alvoDescarte, { ms: 520, giro: -16, arco: 58, virarPara: true, atraso: 60, z: 3 }).then(() => { som.tocar('descartar'); soltarNoDescarte(e.saiu); }),
    ]);
    await pausa(eu ? 120 : 320);
  },

  async descartou(e, n) {
    const eu = e.j === n.eu, origem = eu ? $('comprada').firstChild : seguraDe(e.j);
    const de = ret(origem ?? assento(e.j)), para = ret(vazioDescarte.hidden ? cartaDescarte : vazioDescarte);
    const peca = eu ? carta(e.carta, true) : carta(e.carta);
    origem?.remove(); apontar('descarte', false); mao.forEach((m) => m.b.classList.remove('alvo'));
    await voar($('ar'), peca, de, para, { ms: 400, giro: 12, arco: 34, virarPara: eu ? null : true });
    som.tocar('descartar'); soltarNoDescarte(e.carta);
    await pausa(eu ? 60 : 260);
  },

  async pulou(e) { const l = lugares.get(e.j); if (l) tremer(l.corpo); await pausa(260); },
  async estourou(e, n) {
    som.tocar('estourou');
    if (e.j === n.eu) { falar('Seu tempo acabou', true); tremer($('fala')); } else { const l = lugares.get(e.j); if (l) { const s = el('span', 'estado', 'tempo!'); l.corpo.append(s); tremer(l.corpo); await pausa(500); s.remove(); } }
    await pausa(350);
  },
  async embaralhou() {
    falar('Monte acabou: embaralhando o descarte'); const de = ret(cartaDescarte), para = ret($('monte'));
    await Promise.all([0, 1, 2, 3, 4].map((i) => voar($('ar'), carta(), de, para, { ms: 340, atraso: i * 60, giro: 20, arco: 40 })));
    cartaMonte.hidden = false; await embaralhar(380);
  },
  async parou(e, n) { await revelar(e.j, n); },
  encerrou(e) { fecharFolha('placar'); revelando = false; som.clima(true); if (e.motivo === 'faltou-gente') recado('A partida parou: sobrou pouca gente na mesa'); },
};
let tGrito = 0;
function gritar(txt) {
  if (calmo.matches) return;
  const g = $('grito'); g.textContent = txt; g.hidden = false; g.style.top = (geo.yFala - 13) * geo.px + 'px';
  $('fala').classList.add('calada'); clearTimeout(tGrito);
  g.getAnimations().forEach((a) => a.cancel());
  saltar(g, (p) => ({ transform: `scale(${0.2 + 0.8 * p}, ${1.7 - 0.7 * p})`, opacity: Math.min(1, p * 4) }), { rig: 260, am: 14 });
  tGrito = setTimeout(() => {
    g.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-40%) scale(.7, 1.2)', opacity: 0 }], { duration: 170, easing: 'ease-in' }).finished.then(() => { g.hidden = true; }).catch(() => {});
    $('fala').classList.remove('calada'); surgir($('aviso'), { rig: 320, am: 20 });
  }, 820);
}
async function embaralhar(ms) {
  som.tocar('carta'); const a = carta(), b = carta(), r = ret(cartaMonte), ar = $('ar'), u = geo.px;
  const desl = (dx, dy) => ({ left: r.left + dx * u, top: r.top + dy * u, width: r.width, height: r.height });
  await Promise.all([voar(ar, a, r, desl(-24, -4), { ms: ms * 0.45, arco: 14, giro: -10 }), voar(ar, b, r, desl(24, -4), { ms: ms * 0.45, arco: 14, giro: 10 })]);
  som.tocar('carta');
  await Promise.all([voar(ar, carta(), desl(-24, -4), r, { ms: ms * 0.45, arco: 10 }), voar(ar, carta(), desl(24, -4), r, { ms: ms * 0.45, arco: 10, atraso: 60 })]);
  quicar(cartaMonte, 0.7);
}

// "Fulano quer parar!": faixa, cartas virando para todo mundo e placar
async function revelar(id, n) {
  const res = n.resultado, quem = res.linhas.find((l) => l.id === id);
  relogios.forEach(clearTimeout); cronometrar(0); falar(''); $('base').dataset.modo = '';
  revelando = true;
  v = { ...v, vez: null, passo: null, naMao: null }; escolha = false; apontar('monte', false); apontar('descarte', false); mao.forEach((m) => m.b.classList.remove('alvo'));
  $('comprada').replaceChildren(); mostrarBase(); lugares.forEach((l) => l.raiz.classList.remove('vez'));
  await faixa(quem, id === n.eu ? 'Você parou a rodada!' : `${quem.nome} quis parar!`);
  // vira uma carta por vez, de todo mundo ao mesmo tempo
  for (let i = 0; i < 3; i++) {
    for (const l of res.linhas) {
      if (l.id === n.eu) { const { c, b } = mao[i]; mostrarCarta(c.lastChild, l.cartas[i]); b.setAttribute('aria-label', nomeDaCarta(l.cartas[i])); virar(c, true); } else {
        const s = lugares.get(l.id), velho = s?.cartinhas.children[i]; if (!velho) continue;
        velho.animate([{ transform: 'none' }, { transform: 'translateY(-10%) scaleX(.05)' }], { duration: 120 }).finished.then(() => { const novo = micro(l.cartas[i]); velho.replaceWith(novo); s.reveladas = true; saltar(novo, (p) => ({ transform: `scale(${0.05 + 0.95 * p}, ${1.2 - 0.2 * p})` })); }).catch(() => {});
      }
    }
    som.tocar('soma', i * 2); await pausa(520);
  }
  const ganhou = res.linhas.filter((l) => l.venceu);
  for (const l of [...res.linhas].reverse()) {
    const s = el('span', 'soma' + (l.venceu ? ' ganhou' : ''), String(l.soma));
    if (l.id === n.eu) { mao[1].b.append(s); s.style.background = l.venceu ? 'var(--amarelo)' : ''; s.style.color = l.venceu ? 'var(--preto)' : ''; } else lugares.get(l.id)?.cartinhas.append(s);
    surgir(s);
  }
  await pausa(380);
  const euGanhei = ganhou.some((l) => l.id === n.eu), jogo = res.linhas.some((l) => l.id === n.eu);
  som.tocar(euGanhei || !jogo ? 'venceu' : 'perdeu'); if (euGanhei) vibrar([40, 60, 40, 60, 90]);
  falar(euGanhei ? (ganhou.length > 1 ? 'Empate no topo: você também venceu!' : 'Você venceu a rodada!') : `${ganhou.map((l) => l.nome).join(' e ')} ${plural(ganhou.length, 'venceu', 'venceram')} a rodada`, euGanhei);
  for (const l of ganhou) {
    const a = l.id === n.eu ? mao[1].b : lugares.get(l.id)?.corpo; if (!a) continue;
    const r = ret(a); if (!calmo.matches) confete($('confete'), geo.px, { x: r.left + r.width / 2, y: r.top + r.height / 3, n: euGanhei ? 90 : 46 });
    quicar(a, 1.1); if (l.id === n.eu) mao.forEach((m, i) => quicar(m.b, 1, { delay: i * 90 }));
  }
  await pausa(res.linhas.length > 6 ? 2300 : 1800);
  if (v.eu === n.eu) await abrirPlacar(n);
  revelando = false;
}
async function faixa(p, texto) {
  const f = $('faixa'), tira = el('div', 'tira', el('div', 'desfile alto'), el('div', 'desfile baixo')), b = bicho(p.bicho), m = el('div', 'miolo', b, el('span', '', texto));
  f.replaceChildren(tira, m); f.hidden = false; som.tocar('parou'); vibrar(70);
  if (calmo.matches) { await pausa(1300); f.hidden = true; return; }
  tira.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.18)', offset: 0.6 }, { transform: 'scaleY(1)' }], { duration: 300, easing: 'ease-out' });
  saltar(m, (q) => ({ transform: `translateX(${(1 - q) * -innerWidth * 0.8}px) skewX(${(1 - q) * -20}deg)` }), { rig: 150, am: 15 });
  depoisSolto(() => quicar(b, 1.2), 520);
  await pausa(1500);
  m.animate([{ transform: 'none' }, { transform: `translateX(${innerWidth}px) skewX(-14deg)` }], { duration: 240, easing: 'ease-in', fill: 'forwards' });
  await tira.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: 220, delay: 90, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
  f.hidden = true;
}

// ================= placar da rodada =================
let relogioPlacar = 0;
async function abrirPlacar(n) {
  const res = n.resultado, p = $('placar'), ganhou = res.linhas.filter((l) => l.venceu), euGanhei = ganhou.some((l) => l.id === n.eu);
  const linhas = res.linhas.map((l) => {
    const trilho = el('div', 'trilho', el('b')), total = el('span', '', String(l.antes)), mais = el('div', 'mais', l.venceu ? '+0' : '');
    trilho.firstChild.style.setProperty('--p', Math.min(1, l.antes / n.limite)); trilho.firstChild.style.setProperty('--cor', l.venceu ? 'var(--amarelo-esc)' : 'var(--framboesa)');
    const rosto = el('div', 'rosto', bicho(l.bicho)); if (l.venceu) { const c = icone('coroa'); c.classList.add('coroa'); rosto.append(c); }
    const e = el('div', 'linha-placar' + (l.venceu ? ' ganhou' : ''), rosto, el('div', '', el('div', 'n', el('span', '', l.id === n.eu ? `${l.nome} (você)` : l.nome), total), trilho), el('div', 'leva', ...l.cartas.map((c) => mini(c))), mais);
    e.setAttribute('aria-label', `${l.nome}: ${l.soma} pontos na rodada, total ${l.total}`);
    return { l, e, trilho, total, mais };
  });
  const continuar = el('button', 'botao forte'), resto = el('div', 'rodape', continuar);
  p.replaceChildren(
    el('h2', 'titulo', euGanhei ? 'Você venceu a rodada!' : `${ganhou.map((l) => l.nome).join(' e ')} ${plural(ganhou.length, 'venceu', 'venceram')}!`),
    el('div', 'folha', el('div', 'linhas', ...linhas.map((x) => x.e))), resto);
  p.hidden = false; clearInterval(relogioPlacar);
  if (res.fim) {
    const cheios = res.linhas.filter((l) => l.total >= n.limite);
    resto.prepend(el('p', '', cheios.length === 1 ? `${cheios[0].id === n.eu ? 'Você chegou' : cheios[0].nome + ' chegou'} a ${n.limite} pontos: fim da partida!` : `${cheios.length} pessoas chegaram a ${n.limite} pontos: fim da partida!`));
    continuar.textContent = 'Ver quem venceu a partida'; continuar.onclick = () => { som.tocar('toque'); fecharFolha('placar'); abrirPodio(n); }; } else if (jogadorDe(n.eu, n)?.cartas) {
    const conta = () => { const { prazo } = v?.fase === 'placar' ? v : n; if (!continuar.disabled) continuar.textContent = prazo ? `Próxima rodada (${Math.max(0, Math.ceil((prazo + desvio - Date.now()) / 1000))})` : 'Próxima rodada'; };
    conta(); relogioPlacar = setInterval(conta, 500);
    continuar.onclick = () => { som.tocar('toque'); continuar.disabled = true; continuar.textContent = 'Esperando os outros…'; rede.mandar({ t: 'continuar' }); };
  } else { continuar.disabled = true; continuar.textContent = 'Você entra na próxima rodada'; }
  if (!calmo.matches) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
  linhas.forEach((x, i) => surgir(x.e, { atraso: 60 + i * 55, rig: 260, am: 19 }));
  await pausa(420 + linhas.length * 55);
  som.tocar('pontos');
  await Promise.all(linhas.map(({ l, trilho, total, mais }) => {
    if (l.venceu) return null;
    contar(mais, 0, l.soma, 600, (x) => '+' + x);
    const b = trilho.firstChild, de = Math.min(1, l.antes / n.limite), ate = Math.min(1, l.total / n.limite);
    b.style.setProperty('--p', ate); b.animate([{ width: de * 100 + '%' }, { width: ate * 100 + '%' }], { duration: calmo.matches ? 0 : 800, easing: 'cubic-bezier(.3, 1.3, .5, 1)' });
    return contar(total, l.antes, l.total, 800).then(() => { if (l.total >= n.limite) total.classList.add('estourou'); });
  }));
}
function abrirPodio(n) {
  const r = n.resultado.ranking, campeoes = r.filter((x) => x.lugar === 1), p = $('podio'), sou = campeoes.some((c) => c.id === n.eu);
  const bichos = campeoes.map((c) => el('div', 'grande', bicho(c.bicho), icone('coroa')));
  const de = el('button', 'botao verde', 'Jogar de novo'), volta = el('button', 'texto', 'Voltar para a mesa');
  de.onclick = () => { som.tocar('toque'); fecharFolha('podio'); rede.mandar({ t: 'pronto', v: true }); };
  volta.onclick = () => { som.tocar('toque'); fecharFolha('podio'); };
  p.replaceChildren(
    el('div', 'campeao', el('div', 'dupla', ...bichos), el('h2', '', sou ? 'Você venceu a partida!' : `${campeoes.map((c) => c.nome).join(' e ')} ${plural(campeoes.length, 'venceu', 'venceram')} a partida!`), el('p', '', `Menor placar: ${r[0].total} pontos`)),
    el('div', 'folha', el('ol', 'lista-final', ...r.map((x) => el('li', '', el('span', '', String(x.lugar)), bicho(x.bicho), el('span', '', x.id === n.eu ? `${x.nome} (você)` : x.nome), el('span', '', `${x.total} pts`))))),
    el('div', 'rodape', de, volta));
  p.hidden = false; som.clima(true); som.tocar('campeao'); if (sou) vibrar([60, 60, 60, 60, 160]);
  bichos.forEach((b, i) => { surgir(b, { atraso: i * 120, rig: 170, am: 11 }); saltar(b.lastChild, (q) => ({ transform: `translateY(${(1 - q) * -60 * geo.px}px) rotate(${(1 - q) * -30}deg)` }), { atraso: 420, rig: 190, am: 12 }); });
  [...p.querySelectorAll('li')].forEach((l, i) => surgir(l, { atraso: 500 + i * 70 }));
  if (!calmo.matches) for (let i = 0; i < 4; i++) depoisSolto(() => { if (!p.hidden) confete($('confete'), geo.px, { x: innerWidth * (0.2 + 0.2 * i), y: innerHeight * 0.42, n: 60 }); }, 300 + i * 420);
}
function fecharFolha(id) {
  const p = $(id); clearInterval(relogioPlacar);
  if (p.hidden) return;
  if (calmo.matches) { p.hidden = true; return; }
  p.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(30%)', opacity: 0 }], { duration: 190, easing: 'ease-in' }).finished.then(() => { p.hidden = true; }).catch(() => { p.hidden = true; });
}
let tRecado = 0;
function recado(txt, ms = 4200) {
  const r = $('rede'); r.textContent = txt; r.hidden = false; surgir(r, {}); clearTimeout(tRecado);
  tRecado = setTimeout(() => { r.hidden = true; }, ms);
}

// ================= fila: uma jogada animada de cada vez =================
const fila = [];
let ocupado = false, saindo = false, epoca = 0; // cada saída da mesa abre outra época: cenas da anterior não contam mais
function receber(m) {
  if (m.t === 'cheia') { cheia = true; return v && mostrarEntrada(); }
  if (m.t === 'outra-tela') return outraTela();
  if (m.t !== 'estado') return;
  m.chegou = Date.now(); travado = 0;
  fila.push(m); rodar();
}
async function rodar() {
  if (ocupado) return;
  ocupado = true; const minha = epoca;
  while (fila.length) {
    const m = fila.shift(), n = m.v;
    if (saindo && n.eu) continue; // ainda é a partida de onde acabei de sair
    saindo = false;
    const voltei = !v || !n.eu || v.eu !== n.eu || document.hidden; // quem está na porta de entrada não vê a partida dos outros
    ritmo.v = fila.length > 5 ? 6 : fila.length > 2 ? 2.4 : 1;
    desvio = m.chegou - n.agora;
    if (n.eu) cheia = false;
    try {
      if (v && !voltei) for (const e of m.ev) { await cenas[e.e]?.(e, n); if (minha !== epoca) return; }
      else if (n.fase === 'placar' && n.eu && n.resultado) { v = n; mostrarEstado(); await abrirPlacar(n); }
    } catch (erro) { if (minha === epoca) console.error(erro); }
    if (minha !== epoca) return; // saí da mesa no meio desta cena: outra volta da fila já cuida do resto
    const antes = v; v = n; revelando = false;
    if (n.fase !== 'placar' && antes?.fase === 'placar' && !n.resultado) fecharFolha('placar');
    mostrarEstado();
    if (!antes) som.clima(!emJogo());
  }
  ocupado = false;
}

// ================= entrada =================
function mostrarEntrada() {
  const s = $('entrada');
  if (!s.firstChild) {
    const nome = el('input'); Object.assign(nome, { id: 'nome', type: 'text', maxLength: 12, placeholder: 'Como te chamam?', value: perfil.nome, autocomplete: 'nickname', enterKeyHint: 'go' });
    const rotulo = el('label', '', 'Seu nome'); rotulo.htmlFor = 'nome';
    const bichos = el('div', 'bichos', ...BICHOS.map(([txt], i) => { const r = el('input'); Object.assign(r, { type: 'radio', name: 'bicho', value: i, checked: i === perfil.bicho }); r.setAttribute('aria-label', txt); r.onchange = () => { perfil.bicho = i; som.acordar(); som.tocar('toque'); }; return el('label', '', bicho(i), r); }));
    const leque = el('div', 'leque', el('i'), el('i'), el('i')), logo = el('h1', 'logo'); logo.setAttribute('aria-label', 'Valete');
    const entrar = el('button', 'botao forte', 'Sentar à mesa'), robos = el('button', 'botao robos', icone('robo'), el('span', '', 'Jogar\u00a0com robôs')), regras = el('button', 'redondo ajuda', icone('ajuda')); regras.setAttribute('aria-label', 'Como jogar'); entrar.type = robos.type = 'submit'; regras.type = 'button';
    regras.onclick = () => { som.tocar('toque'); abrirOpcoes('regras'); };
    const f = el('form', 'ficha painel', el('div', '', rotulo, nome), el('fieldset', '', el('legend', '', 'Seu bicho'), bichos)); f.id = 'ficha'; for (const b of [entrar, robos]) b.setAttribute('form', 'ficha');
    // o "ir" do teclado também clica no primeiro botão, só que sem toque: aí vale a última escolha
    let comRobos = false; robos.onclick = () => { comRobos = true; }; entrar.onclick = (e) => { if (e.detail) comRobos = false; };
    f.onsubmit = (e) => {
      e.preventDefault(); som.acordar();
      perfil.nome = nome.value.trim();
      if (!perfil.nome) { tremer(f); nome.focus(); nota.textContent = 'Escreva seu nome para sentar à mesa'; return; }
      nome.blur(); guarda.por('perfil', perfil); som.tocar('pronto'); saindo = false; rede.entrar(comRobos); comRobos = false; acordado();
    };
    const nota = el('p', 'nota'); nota.id = 'nota';
    const acoes = el('div', 'acoes', entrar, robos);
    s.append(el('div', 'capa', leque, logo), nota, f, acoes, regras);
    [...leque.children].forEach((c, i) => saltar(c, (p) => ({ transform: `translate(${(1 - p) * (40 - i * 40)}px, ${(1 - p) * 90}px) rotate(${(1 - p) * (i - 1) * 24}deg)`, opacity: Math.min(1, p * 3) }), { atraso: 120 + i * 90, rig: 150, am: 13 }));
    saltar(logo, (p) => ({ transform: `scale(${0.3 + 0.7 * p}, ${1.5 - 0.5 * p})`, opacity: Math.min(1, p * 3) }), { atraso: 420, rig: 200, am: 13 });
    [nota, f, acoes].forEach((x, i) => surgir(x, { atraso: 560 + i * 80 }));
    medir();
  }
  const l = v.jogadores.filter((p) => p.on && !p.robo), bots = v.jogadores.filter((p) => p.robo).length, nomes = l.map((p) => p.nome);
  const lista = nomes.length > 3 ? `${nomes.slice(0, 3).join(', ')} e mais ${nomes.length - 3}` : listar(nomes), robos = `${bots} ${plural(bots, 'robô', 'robôs')}`;
  // cada pessoa tem o seu bicho: os que já sentaram ficam apagados e o meu pula para o próximo livre, como a mesa faz
  const gente = v.jogadores.filter((p) => !p.robo), usados = new Set(l.length && gente.length < BICHOS.length ? gente.map((p) => p.bicho) : []);
  let livre = perfil.bicho; while (usados.has(livre)) livre = (livre + 1) % BICHOS.length;
  s.querySelectorAll('.bichos input').forEach((r, i) => { r.disabled = usados.has(i); r.checked = i === livre; r.setAttribute('aria-label', BICHOS[i][0] + (usados.has(i) ? ', já está na mesa' : '')); });
  // robôs só com a mesa vazia
  const b = s.querySelector('.robos'); b.disabled = !v.robos; b.setAttribute('aria-label', 'Jogar com robôs' + (v.robos ? '' : ', só com a mesa vazia'));
  $('nota').textContent = cheia ? 'Mesa cheia, 10 de 10. Assim que alguém sair, toque de novo'
    : !l.length ? (v.robos ? 'Mesa vazia: seja a primeira pessoa a sentar' : 'Esperando quem caiu voltar para a mesa')
    : emJogo() ? `Partida rolando com ${l.length} ${plural(l.length, 'pessoa', 'pessoas')}${bots ? ` e ${robos}` : ''}. Você entra na próxima rodada`
    : `${plural(l.length, 'Já está na mesa', 'Já estão na mesa')}: ${lista}${bots ? `, com ${robos}` : ''}`;
}

// ================= opções: som, regras e sair =================
$('abrir-opcoes').onclick = () => { som.acordar(); som.tocar('toque'); abrirOpcoes('menu'); };
$('opcoes').addEventListener('click', (e) => { if (e.target === $('opcoes')) fecharOpcoes(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharOpcoes(); });
function fecharOpcoes() { $('opcoes').hidden = true; }
function abrirOpcoes(qual) {
  const f = $('opcoes'), fechar = el('button', 'botao', 'Fechar'); fechar.onclick = () => { som.tocar('toque'); fecharOpcoes(); };
  const chave = (txt, k, ligar) => { const b = el('button', 'chave', el('span', '', txt), el('span', 'pino')); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', som[k]); b.onclick = () => { ligar(!som[k]); b.setAttribute('aria-checked', som[k]); som.acordar(); som.tocar('toque'); }; return b; };
  let c;
  if (qual === 'menu') {
    const regras = el('button', 'botao', icone('ajuda'), 'Como jogar'), sair = el('button', 'botao forte', icone('sair'), 'Sair da mesa');
    regras.onclick = () => { som.tocar('toque'); abrirOpcoes('regras'); };
    sair.onclick = () => { som.tocar('toque'); if (emJogo() && euNaMesa()?.cartas) abrirOpcoes('sair'); else sairDaMesa(); };
    c = [el('h2', '', 'Opções'), chave('Música', 'musica', (x) => som.ligarMusica(x)), chave('Efeitos', 'efeitos', (x) => som.ligarEfeitos(x)), regras, sair, fechar];
  } else if (qual === 'sair') {
    const fica = el('button', 'botao verde', 'Continuar jogando'), vai = el('button', 'botao forte', 'Sair da mesa');
    fica.onclick = () => { som.tocar('toque'); fecharOpcoes(); }; vai.onclick = sairDaMesa;
    c = [el('h2', '', 'Sair da mesa?'), el('p', '', 'Suas cartas voltam para o monte e você perde os pontos desta partida.'), fica, vai];
  } else {
    const vale = (cartas, txt) => el('div', '', el('span', 'leva', ...cartas.map((x) => mini(x))), el('span', '', txt));
    c = [el('h2', '', 'Como jogar'), el('ul', 'regras',
      el('li', '', 'Você recebe 3 cartas viradas e vê só as dos cantos, por 10 segundos. Guarde de cabeça!'),
      el('li', '', 'Na sua vez, compre do monte ou pegue o descarte e troque por uma das suas. São 30 segundos.'),
      el('li', '', 'Da segunda volta em diante, depois de jogar, dá para apertar “Quero parar” e todos mostram as cartas.'),
      el('li', '', 'A menor soma vence e não marca nada; os outros somam. No empate, vence quem parou ou, se não for o caso, quem tem a carta mais baixa.'),
      el('li', '', 'Alguém chegou a 200? Acabou: vence quem tem menos pontos.')),
    el('div', 'valores', vale(['cJ'], 'vale 0'), vale(['eA'], 'vale 1'), vale(['o7'], 'vale 7'), vale(['pQ', 'cK'], 'valem 10')), fechar];
  }
  const caixa = el('div', 'caixa painel', ...c); caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'true'); caixa.setAttribute('aria-label', c[0].textContent);
  f.replaceChildren(caixa); f.hidden = false; surgir(caixa, { rig: 280, am: 20 }); caixa.querySelector('button')?.focus({ preventScroll: true });
}
function sairDaMesa() { // a porta aparece na hora, sem esperar a animação que estiver no meio nem a resposta da mesa
  fecharOpcoes(); fecharFolha('placar'); fecharFolha('podio'); som.tocar('saiu');
  epoca++; saindo = true; ocupado = false; fila.length = 0; revelando = false;
  const ficam = v.jogadores.filter((p) => p.id !== v.eu);
  v = { ...v, eu: null, jogadores: ficam, fase: ficam.length < 2 ? 'espera' : v.fase }; mostrarEstado();
  rede.sair(); trava?.release().catch(() => {}); trava = null;
}
function outraTela() {
  const b = el('button', 'botao verde', 'Jogar nesta tela'); b.onclick = () => { fecharOpcoes(); rede.retomar(); };
  $('opcoes').replaceChildren(el('div', 'caixa painel', el('h2', '', 'Mesa aberta em outra tela'), el('p', '', 'Você entrou no Valete em outra aba ou aparelho.'), b)); $('opcoes').hidden = false;
}

// ================= celular acordado, tela e partida =================
let trava = null;
async function acordado() { try { trava = await navigator.wakeLock?.request('screen'); } catch { trava = null; } }
document.addEventListener('visibilitychange', () => { if (document.hidden) som.pausar(); else { som.acordar(); if (v?.eu) acordado(); } });
for (const t of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(t, () => som.acordar(), { passive: true, capture: true });

function conferirTela() {
  const ua = navigator.userAgent, toque = navigator.maxTouchPoints > 0;
  const computador = SO_CELULAR && !CONFERIR && (!toque || /Windows NT|CrOS/.test(ua));
  $('computador').hidden = !computador;
  if (computador && !$('computador').firstChild) { const q = el('img'); q.src = 'img/qr.png'; q.alt = `Código QR para ${LINK}`; $('computador').append(el('div', 'logo'), el('p', '', 'O Valete é só para celular e tablet. Aponte a câmera para entrar na mesa:'), q, el('p', '', LINK.replace('https://', ''))); }
  const deitado = !computador && innerWidth > innerHeight && innerHeight < 480;
  $('deitado').hidden = !deitado;
  if (deitado && !$('deitado').firstChild) $('deitado').append(el('div', 'logo'), el('p', '', 'Vire o celular em pé para jogar'));
  return !computador;
}
let tMedir = 0;
addEventListener('resize', () => { clearTimeout(tMedir); tMedir = setTimeout(() => { conferirTela(); medir(); }, 80); });

async function iniciar() {
  medir();
  await document.fonts.load('20px "Jersey 10"').catch(() => {});
  if (!conferirTela()) return;
  let token = CONFERIR ? null : guarda.ler('token', null);
  if (!token) { token = Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(16).padStart(2, '0')).join(''); if (!CONFERIR) guarda.por('token', token); }
  const LIGANDO = ['Conectando à mesa…', 'Reconectando…', 'Sem conexão com a mesa. Tentando de novo…'];
  const avisarRede = (t) => { clearTimeout(tRecado); $('rede').textContent = t; $('rede').hidden = !t; };
  const aoConectar = (ok) => { if (!ok) avisarRede(LIGANDO[v ? 1 : 2]); else if (v && LIGANDO.includes($('rede').textContent)) avisarRede(''); };
  const receberPrimeira = (m) => { if (m.t === 'estado' && LIGANDO.includes($('rede').textContent)) avisarRede(''); receber(m); };
  const op = { token, perfil: () => ({ nome: perfil.nome, bicho: perfil.bicho }), aoReceber: receberPrimeira, aoConectar };
  const m = location.hash.match(/^#treino-?(\d)?/);
  treinando = !!m || !SERVIDOR || globalThis.VALETE_TREINO === true;
  if (treinando) { const { treinar } = await import('./treino.js'); rede = treinar({ ...op, robos: Math.min(9, Math.max(1, Number(m?.[1] ?? 3))) }); } else { avisarRede(LIGANDO[0]); rede = conectar({ ...op, url: SERVIDOR }); }
}
iniciar();
globalThis.__valete = { get v() { return v; }, get geo() { return geo; }, get ocupado() { return ocupado; } };
