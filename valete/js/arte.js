// Peças visuais: cartas, bichos, ícones e o pano da mesa, tudo em pixels de arte.
export const FACES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const NAIPES = 'coep';
const NOME_FACE = { A: 'Ás', J: 'Valete', Q: 'Dama', K: 'Rei' };
const NOME_NAIPE = { c: 'copas', o: 'ouros', e: 'espadas', p: 'paus' };
export const nomeDaCarta = (c) => `${NOME_FACE[c.slice(1)] ?? c.slice(1)} de ${NOME_NAIPE[c[0]]}`;

export const BICHOS = [
  ['Onça', '#ffe6b8'], ['Arara', '#ffd0d8'], ['Boto', '#c9ecf7'], ['Capivara', '#d6efc4'], ['Preguiça', '#ffd9ae'],
  ['Tucano', '#fff0a8'], ['Jacaré', '#ffd3e2'], ['Mico-leão', '#c6ebdc'], ['Tatu', '#ffe0d0'], ['Lobo-guará', '#e4d6f7'],
];
// robôs da mesa, desenhados em img/robos.png; no jogo o número deles vem depois dos bichos: 10, 11 e 12
const ROBO = 10, FUNDO_ROBO = '#5b4a7d';
const ICONES = {
  robo: 'M5 0h2v1h-2zM5 1h2v1h-2zM2 2h8v1h-8zM1 3h10v1h-10zM0 4h2v1h-2zM4 4h4v1h-4zM10 4h2v1h-2zM0 5h2v1h-2zM4 5h4v1h-4zM10 5h2v1h-2zM0 6h12v1h-12zM0 7h12v1h-12zM1 8h2v1h-2zM9 8h2v1h-2zM1 9h10v1h-10zM2 10h8v1h-8z',
  engrenagem: 'M4 0h4v1h-4zM1 1h2v1h-2zM4 1h4v1h-4zM9 1h2v1h-2zM1 2h10v1h-10zM2 3h8v1h-8zM0 4h4v1h-4zM8 4h4v1h-4zM0 5h3v1h-3zM9 5h3v1h-3zM0 6h3v1h-3zM9 6h3v1h-3zM0 7h4v1h-4zM8 7h4v1h-4zM2 8h8v1h-8zM1 9h10v1h-10zM1 10h2v1h-2zM4 10h4v1h-4zM9 10h2v1h-2zM4 11h4v1h-4z',
  som: 'M6 0h1v1h-1zM5 1h2v1h-2zM10 1h1v1h-1zM4 2h3v1h-3zM11 2h1v1h-1zM0 3h6v1h-6zM8 3h1v1h-1zM11 3h1v1h-1zM0 4h6v1h-6zM9 4h1v1h-1zM11 4h1v1h-1zM0 5h6v1h-6zM9 5h1v1h-1zM11 5h1v1h-1zM0 6h6v1h-6zM9 6h1v1h-1zM11 6h1v1h-1zM0 7h6v1h-6zM9 7h1v1h-1zM11 7h1v1h-1zM0 8h6v1h-6zM8 8h1v1h-1zM11 8h1v1h-1zM4 9h3v1h-3zM11 9h1v1h-1zM5 10h2v1h-2zM10 10h1v1h-1zM6 11h1v1h-1z',
  mudo: 'M6 0h1v1h-1zM5 1h2v1h-2zM4 2h3v1h-3zM0 3h6v1h-6zM0 4h6v1h-6zM7 4h1v1h-1zM11 4h1v1h-1zM0 5h6v1h-6zM8 5h1v1h-1zM10 5h1v1h-1zM0 6h6v1h-6zM9 6h1v1h-1zM0 7h6v1h-6zM8 7h1v1h-1zM10 7h1v1h-1zM0 8h6v1h-6zM7 8h1v1h-1zM11 8h1v1h-1zM4 9h3v1h-3zM5 10h2v1h-2zM6 11h1v1h-1z',
  nota: 'M4 0h8v1h-8zM4 1h8v1h-8zM4 2h1v1h-1zM11 2h1v1h-1zM4 3h1v1h-1zM11 3h1v1h-1zM4 4h1v1h-1zM11 4h1v1h-1zM4 5h1v1h-1zM11 5h1v1h-1zM4 6h1v1h-1zM11 6h1v1h-1zM1 7h4v1h-4zM8 7h4v1h-4zM0 8h5v1h-5zM7 8h5v1h-5zM0 9h5v1h-5zM7 9h5v1h-5zM1 10h3v1h-3zM8 10h3v1h-3z',
  sair: 'M0 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM0 2h1v1h-1zM6 2h1v1h-1zM9 2h1v1h-1zM0 3h1v1h-1zM6 3h1v1h-1zM9 3h2v1h-2zM0 4h1v1h-1zM0 5h1v1h-1zM4 5h7v1h-7zM0 6h1v1h-1zM4 6h8v1h-8zM0 7h1v1h-1zM4 7h7v1h-7zM0 8h1v1h-1zM9 8h2v1h-2zM0 9h1v1h-1zM6 9h1v1h-1zM9 9h1v1h-1zM0 10h1v1h-1zM6 10h1v1h-1zM0 11h7v1h-7z',
  coroa: 'M5 1h2v1h-2zM5 2h2v1h-2zM0 3h2v1h-2zM4 3h4v1h-4zM10 3h2v1h-2zM0 4h2v1h-2zM3 4h6v1h-6zM10 4h2v1h-2zM0 5h12v1h-12zM0 6h12v1h-12zM0 7h12v1h-12zM1 8h10v1h-10zM1 10h10v1h-10z',
  certo: 'M10 1h2v1h-2zM9 2h3v1h-3zM8 3h3v1h-3zM7 4h3v1h-3zM0 5h2v1h-2zM6 5h3v1h-3zM0 6h3v1h-3zM5 6h3v1h-3zM1 7h6v1h-6zM2 8h4v1h-4zM3 9h2v1h-2z',
  mao: 'M4 0h2v1h-2zM7 0h2v1h-2zM1 1h2v1h-2zM4 1h2v1h-2zM7 1h2v1h-2zM1 2h2v1h-2zM4 2h2v1h-2zM7 2h2v1h-2zM10 2h2v1h-2zM1 3h2v1h-2zM4 3h2v1h-2zM7 3h2v1h-2zM10 3h2v1h-2zM1 4h2v1h-2zM4 4h2v1h-2zM7 4h2v1h-2zM10 4h2v1h-2zM1 5h11v1h-11zM1 6h11v1h-11zM0 7h12v1h-12zM0 8h12v1h-12zM1 9h10v1h-10zM2 10h8v1h-8zM3 11h6v1h-6z',
  seta: 'M4 0h4v1h-4zM4 1h4v1h-4zM4 2h4v1h-4zM4 3h4v1h-4zM4 4h4v1h-4zM0 5h12v1h-12zM1 6h10v1h-10zM2 7h8v1h-8zM3 8h6v1h-6zM4 9h4v1h-4zM5 10h2v1h-2z',
  link: 'M6 0h4v1h-4zM5 1h2v1h-2zM9 1h2v1h-2zM4 2h2v1h-2zM10 2h2v1h-2zM4 3h1v1h-1zM7 3h1v1h-1zM11 3h1v1h-1zM2 4h2v1h-2zM6 4h2v1h-2zM10 4h2v1h-2zM1 5h2v1h-2zM5 5h2v1h-2zM9 5h2v1h-2zM0 6h2v1h-2zM4 6h2v1h-2zM8 6h2v1h-2zM0 7h1v1h-1zM4 7h1v1h-1zM7 7h1v1h-1zM0 8h2v1h-2zM6 8h2v1h-2zM1 9h2v1h-2zM5 9h2v1h-2zM2 10h4v1h-4z',
  fechar: 'M0 0h2v1h-2zM10 0h2v1h-2zM0 1h3v1h-3zM9 1h3v1h-3zM1 2h3v1h-3zM8 2h3v1h-3zM2 3h3v1h-3zM7 3h3v1h-3zM3 4h6v1h-6zM4 5h4v1h-4zM4 6h4v1h-4zM3 7h6v1h-6zM2 8h3v1h-3zM7 8h3v1h-3zM1 9h3v1h-3zM8 9h3v1h-3zM0 10h3v1h-3zM9 10h3v1h-3zM0 11h2v1h-2zM10 11h2v1h-2z',
  ajuda: 'M3 0h6v1h-6zM2 1h8v1h-8zM1 2h3v1h-3zM8 2h3v1h-3zM1 3h2v1h-2zM9 3h2v1h-2zM7 4h4v1h-4zM6 5h4v1h-4zM5 6h3v1h-3zM5 7h2v1h-2zM5 9h2v1h-2zM5 10h2v1h-2z',
  relogio: 'M3 0h6v1h-6zM2 1h2v1h-2zM8 1h2v1h-2zM1 2h2v1h-2zM5 2h2v1h-2zM9 2h2v1h-2zM0 3h2v1h-2zM5 3h2v1h-2zM10 3h2v1h-2zM0 4h1v1h-1zM5 4h2v1h-2zM11 4h1v1h-1zM0 5h1v1h-1zM5 5h2v1h-2zM11 5h1v1h-1zM0 6h1v1h-1zM5 6h4v1h-4zM11 6h1v1h-1zM0 7h1v1h-1zM6 7h3v1h-3zM11 7h1v1h-1zM0 8h2v1h-2zM10 8h2v1h-2zM1 9h2v1h-2zM9 9h2v1h-2zM2 10h2v1h-2zM8 10h2v1h-2zM3 11h6v1h-6z',
  olho: 'M3 1h6v1h-6zM1 2h2v1h-2zM9 2h2v1h-2zM0 3h2v1h-2zM4 3h4v1h-4zM10 3h2v1h-2zM0 4h1v1h-1zM3 4h2v1h-2zM7 4h2v1h-2zM11 4h1v1h-1zM0 5h1v1h-1zM3 5h1v1h-1zM8 5h1v1h-1zM11 5h1v1h-1zM0 6h1v1h-1zM3 6h2v1h-2zM7 6h2v1h-2zM11 6h1v1h-1zM0 7h2v1h-2zM4 7h4v1h-4zM10 7h2v1h-2zM1 8h2v1h-2zM9 8h2v1h-2zM3 9h6v1h-6z',
};

export function el(tag, classe, ...filhos) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  for (const f of filhos) if (f !== null && f !== undefined) e.append(f);
  return e;
}
export function icone(nome) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), c = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  s.setAttribute('viewBox', '0 0 12 12'); s.setAttribute('class', 'icone'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('shape-rendering', 'crispEdges');
  c.setAttribute('d', ICONES[nome]); c.setAttribute('fill', 'currentColor'); s.append(c);
  return s;
}

export function mostrarCarta(frente, c) {
  if (!c) { frente.style.visibility = 'hidden'; return; }
  frente.style.visibility = '';
  frente.style.setProperty('--col', FACES.indexOf(c.slice(1)));
  frente.style.setProperty('--lin', NAIPES.indexOf(c[0]));
}
// carta grande com frente e verso; aberta = mostrando a frente
export function carta(c = null, aberta = false) {
  const frente = el('span', 'frente'), verso = el('span', 'verso');
  const e = el('span', 'carta', verso, frente);
  mostrarCarta(frente, c);
  e.classList.toggle('aberta', aberta);
  return e;
}
export function mini(c = null) {
  const e = el('span', 'mini');
  if (c) { e.classList.add('virada'); e.style.setProperty('--col', FACES.indexOf(c.slice(1))); e.style.setProperty('--lin', NAIPES.indexOf(c[0])); }
  return e;
}
export function bicho(n) {
  const robo = n >= ROBO, e = el('span', robo ? 'bicho robo' : 'bicho', el('b'));
  e.style.setProperty('--b', robo ? n - ROBO : n); e.style.setProperty('--fundo', robo ? FUNDO_ROBO : BICHOS[n][1]);
  return e;
}

// ---------- pano ----------
const COR = {
  chao: '#17402f',
  couro: '#a3163f', couroClaro: '#c92450', couroEsc: '#7d1033', couroFio: '#560a25', brilho: '#ef6f92', costura: '#e8879f',
  sombra: '#1b5c45', linha: '#55b68f',
};
const FELTRO = ['#3aa27c', '#349872', '#2f8f6b', '#2b8563', '#277b5b'];

function arredondado(x, y, w, h, r) {
  // recuo de cada linha para um canto redondo em pixels
  const rec = [];
  for (let j = 0; j < r; j++) rec.push(Math.round(r - Math.sqrt(Math.max(0, r * r - (r - j - 0.5) ** 2))));
  return (px, py) => {
    if (px < x || py < y || px >= x + w || py >= y + h) return false;
    const j = Math.min(py - y, y + h - 1 - py), n = j < r ? rec[j] : 0;
    return px >= x + n && px < x + w - n;
  };
}

export function pintarMesa(canvas, W, H, { topo, base, lado = 5, margem = 0 }) {
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d'), img = g.createImageData(W, H), d = img.data;
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const C = Object.fromEntries(['chao', 'couro', 'couroClaro', 'couroEsc', 'couroFio', 'brilho', 'costura', 'sombra', 'linha'].map((k) => [k, rgb(COR[k])])), F = FELTRO.map(rgb);
  const largura = W - margem * 2;
  const fora = margem ? arredondado(margem, 1, largura, H - 2, 20) : () => true;
  const borda = margem ? arredondado(margem + 1, 2, largura - 2, H - 4, 19) : () => true;
  const fx = margem + lado, fy = topo, fw = largura - lado * 2, fh = H - topo - base;
  const pano = arredondado(fx, fy, fw, fh, 13), quina = arredondado(fx - 1, fy - 1, fw + 2, fh + 2, 14), fio = arredondado(fx - 2, fy - 2, fw + 4, fh + 4, 15);
  const l1 = arredondado(fx + 4, fy + 4, fw - 8, fh - 8, 10), l0 = arredondado(fx + 5, fy + 5, fw - 10, fh - 10, 9);
  const cx = W / 2, cy = fy + fh * 0.44;
  let s = 9301; const acaso = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c;
    if (pano(x, y)) {
      // poça de luz em degraus, inclinada como o brilho da referência
      const dx = (x + (y - cy) * 0.18 - cx) / (fw * 0.62), dy = (y - cy) / (fh * 0.6), r = Math.sqrt(dx * dx + dy * dy);
      let n = r < 0.42 ? 0 : r < 0.66 ? 1 : r < 0.92 ? 2 : r < 1.16 ? 3 : 4;
      const q = acaso();
      if (q < 0.045 && n > 0) n--; else if (q > 0.955 && n < 4) n++;
      c = F[n];
      if (y < fy + 3 || (x < fx + 1) || x >= fx + fw - 1) c = C.sombra;
      else if (l1(x, y) && !l0(x, y)) c = C.linha;
    } else if (quina(x, y)) c = C.couroFio;
    else if (fora(x, y)) {
      c = !borda(x, y) ? C.couroFio : C.couro;
      if (borda(x, y)) {
        if (y < 3 || x < margem + 2) c = C.couroClaro;
        else if (y >= H - 4 || x >= W - margem - 2) c = C.couroEsc;
        if (fio(x, y) && y < fy) c = C.couroEsc;
        if (y >= fy + fh && y < fy + fh + 2) c = C.couroClaro;
        // costura do estofado
        if ((y === topo - 4 || y === H - base + 4) && x > fx + 8 && x < fx + fw - 8 && x % 4 < 2) c = C.costura;
      }
    } else c = C.chao;
    const i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // riscos de brilho no couro
  g.fillStyle = COR.brilho;
  for (const [x, y, w, h] of [[margem + 8, 4, 14, 1], [margem + 24, 4, 3, 1], [margem + 6, 5, 2, 3], [W - margem - 30, 4, 8, 1]]) g.fillRect(x, y, w, h);
}

// ---------- confete em pixels ----------
export function confete(canvas, px, { x, y, n = 90, cores = ['#d22754', '#f07c9f', '#fff6ef', '#ffcf5c', '#6fd3a8', '#302935'] }) {
  const W = Math.ceil(innerWidth / px), H = Math.ceil(innerHeight / px), g = canvas.getContext('2d');
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; canvas.style.width = W * px + 'px'; canvas.style.height = H * px + 'px'; }
  canvas._p = (canvas._p ?? []).concat(Array.from({ length: n }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.1, v = 90 + Math.random() * 170;
    return { x: x / px, y: y / px, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 2 + ((Math.random() * 3) | 0), h: 2 + ((Math.random() * 2) | 0), c: cores[(Math.random() * cores.length) | 0], t: Math.random() * 6, vida: 1.6 + Math.random() * 1.2 };
  }));
  if (canvas._r) return;
  let ant = performance.now();
  const passo = (agora) => {
    const dt = Math.min(0.04, (agora - ant) / 1000); ant = agora;
    g.clearRect(0, 0, canvas.width, canvas.height);
    canvas._p = canvas._p.filter((p) => (p.vida -= dt) > 0 && p.y < canvas.height + 6);
    for (const p of canvas._p) {
      p.vy += 260 * dt; p.vx *= 1 - 1.4 * dt; p.vy *= 1 - 0.9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.t += dt * 9;
      const w = Math.max(1, Math.round(p.w * Math.abs(Math.cos(p.t))));
      g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), w, p.h);
    }
    canvas._r = canvas._p.length ? requestAnimationFrame(passo) : 0;
  };
  canvas._r = requestAnimationFrame(passo);
}
