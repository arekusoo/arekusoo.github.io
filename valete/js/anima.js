// Movimento com física de mola: antecipa, passa do ponto e assenta, como num bom app de lição.
export const calmo = matchMedia('(prefers-reduced-motion: reduce)');
export const ritmo = { v: 1 }; // acelera quando há jogadas acumuladas para mostrar
export const pausa = (ms) => new Promise((r) => setTimeout(r, ms / ritmo.v));

const cache = new Map();
export function mola(rig = 210, am = 15) {
  const chave = rig + ':' + am;
  if (cache.has(chave)) return cache.get(chave);
  const pts = [], dt = 1 / 600; let x = 0, v = 0, t = 0, parado = 0;
  while (t < 1.6 && parado < 0.06) {
    if (pts.length <= t * 60) pts.push(x);
    v += (rig * (1 - x) - am * v) * dt; x += v * dt; t += dt;
    parado = Math.abs(1 - x) < 0.004 && Math.abs(v) < 0.06 ? parado + dt : 0;
  }
  pts.push(1);
  const r = { pts, ms: t * 1000 };
  cache.set(chave, r);
  return r;
}
// anima com mola: quadro(p) recebe 0 → 1 (passando um pouco de 1) e devolve o estilo
export function saltar(el, quadro, { rig, am, atraso = 0 } = {}) {
  if (calmo.matches) return el.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 160, delay: atraso / ritmo.v, fill: 'backwards' }).finished.catch(() => {});
  const m = mola(rig, am);
  return el.animate(m.pts.map(quadro), { duration: m.ms / ritmo.v, delay: atraso / ritmo.v, fill: 'backwards' }).finished.catch(() => {});
}
export const surgir = (el, op = {}) => saltar(el, (p) => ({ transform: `translateY(${(1 - p) * 24}px) scale(${0.6 + 0.4 * p}, ${0.45 + 0.55 * p})`, opacity: Math.min(1, p * 2.2) }), op);
export const quicar = (el, forca = 1, op = {}) => el.animate(
  [{ transform: 'none' }, { transform: `scale(${1 + 0.14 * forca}, ${1 - 0.16 * forca})`, offset: 0.18 }, { transform: `translateY(${-12 * forca}%) scale(${1 - 0.07 * forca}, ${1 + 0.1 * forca})`, offset: 0.45 }, { transform: `scale(${1 + 0.09 * forca}, ${1 - 0.09 * forca})`, offset: 0.72 }, { transform: 'none' }],
  { duration: 460 / ritmo.v, easing: 'ease-out', ...op }).finished.catch(() => {});
export const tremer = (el) => el.animate([0, -5, 5, -4, 4, -2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 340 / ritmo.v }).finished.catch(() => {});

// vira a carta no lugar: aperta na horizontal, troca a face e abre com mola
export async function virar(carta, aberta, { atraso = 0, ms = 130 } = {}) {
  if (carta.classList.contains('aberta') === aberta) return;
  if (atraso) await pausa(atraso);
  if (calmo.matches) { carta.classList.toggle('aberta', aberta); return; }
  await carta.animate([{ transform: 'none' }, { transform: 'translateY(-7%) scale(0.04, 1.08)' }], { duration: ms / ritmo.v, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
  carta.classList.toggle('aberta', aberta);
  carta.getAnimations().forEach((a) => a.cancel());
  await saltar(carta, (p) => ({ transform: `translateY(${-7 * (1 - p)}%) scale(${0.04 + 0.96 * p}, ${1.08 - 0.08 * p})` }), { rig: 260, am: 17 });
}

const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
// leva uma peça de um lugar da tela a outro, em arco, com giro e amassada na chegada
export async function voar(camada, peca, de, para, { ms = 430, giro = 0, arco = 46, virarPara = null, atraso = 0, z = 1 } = {}) {
  const caixa = document.createElement('div');
  caixa.className = 'voo'; caixa.style.zIndex = z;
  caixa.append(peca); camada.append(caixa);
  const w = peca.offsetWidth || 1;
  const a = { x: de.left + de.width / 2, y: de.top + de.height / 2, s: de.width / w }, b = { x: para.left + para.width / 2, y: para.top + para.height / 2, s: para.width / w };
  if (calmo.matches) { ms = Math.min(ms, 220); giro = 0; arco = 0; }
  const N = 18, q = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = suave(t), alto = 4 * p * (1 - p);
    const chega = t > 0.86 ? Math.sin(((t - 0.86) / 0.14) * Math.PI) * 0.1 : 0;
    const s = (a.s + (b.s - a.s) * p) * (1 + alto * 0.1);
    q.push({ transform: `translate(${a.x + (b.x - a.x) * p}px, ${a.y + (b.y - a.y) * p - alto * arco}px) translate(-50%, -50%) rotate(${giro * Math.sin(Math.PI * p)}deg) scale(${s * (1 + chega)}, ${s * (1 - chega)})` });
  }
  const voo = caixa.animate(q, { duration: ms / ritmo.v, delay: atraso / ritmo.v, fill: 'both' });
  if (virarPara !== null) setTimeout(() => {
    peca.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.03)' }, { transform: 'scaleX(1)' }], { duration: (ms * 0.46) / ritmo.v, easing: 'ease-in-out' });
    setTimeout(() => peca.classList.toggle('aberta', virarPara), (ms * 0.23) / ritmo.v);
  }, (atraso + ms * 0.22) / ritmo.v);
  await voo.finished.catch(() => {});
  caixa.remove();
}
// conta um número subindo ou descendo dentro de um elemento
export function contar(el, de, ate, ms = 700, fmt = (n) => n) {
  if (de === ate || calmo.matches) { el.textContent = fmt(ate); return Promise.resolve(); }
  return new Promise((fim) => {
    const t0 = performance.now(), d = ms / ritmo.v;
    const f = (t) => { const p = Math.min(1, (t - t0) / d), e = 1 - (1 - p) ** 3; el.textContent = fmt(Math.round(de + (ate - de) * e)); p < 1 ? requestAnimationFrame(f) : fim(); };
    requestAnimationFrame(f);
  });
}
