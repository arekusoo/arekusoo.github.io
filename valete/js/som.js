// Som 8-bit gerado na hora: ondas de pulso, triângulo e ruído, como num videogame antigo.
let ctx = null, saida, canalFx, canalMusica, pulso25, pulso12, ruido;
const ler = (k) => { try { return localStorage.getItem('valete.' + k) !== 'nao'; } catch { return true; } };
const gravar = (k, v) => { try { localStorage.setItem('valete.' + k, v ? 'sim' : 'nao'); } catch { /* sem armazenamento */ } };
const N = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const hz = (n) => 440 * 2 ** ((N[n.slice(0, -1)] + 12 * (Number(n.at(-1)) + 1) - 69) / 12);

function onda(d) { // onda de pulso com largura d
  const n = 40, re = new Float32Array(n), im = new Float32Array(n);
  for (let k = 1; k < n; k++) { re[k] = (2 / (k * Math.PI)) * Math.sin(2 * Math.PI * k * d); im[k] = (2 / (k * Math.PI)) * (1 - Math.cos(2 * Math.PI * k * d)); }
  return ctx.createPeriodicWave(re, im);
}
function ligar() {
  if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return true; }
  const AC = window.AudioContext ?? window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  saida = ctx.createDynamicsCompressor(); saida.connect(ctx.destination);
  canalFx = ctx.createGain(); canalFx.gain.value = som.efeitos ? 0.6 : 0; canalFx.connect(saida);
  canalMusica = ctx.createGain(); canalMusica.gain.value = 0; canalMusica.connect(saida);
  pulso25 = onda(0.25); pulso12 = onda(0.125);
  const b = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0, x = 1, v = 0; i < d.length; i++) { if (i % 3 === 0) { const bit = (x ^ (x >> 1)) & 1; x = (x >> 1) | (bit << 14); v = x & 1 ? 0.6 : -0.6; } d[i] = v; }
  ruido = b;
  ctx.resume().catch(() => {});
  return true;
}
function nota(f, t, dur, { w = 'p25', vol = 0.3, ate = null, canal = canalFx, solta = 0.05 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  if (w === 'p25') o.setPeriodicWave(pulso25); else if (w === 'p12') o.setPeriodicWave(pulso12); else o.type = w;
  o.frequency.setValueAtTime(f, t);
  if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006);
  g.gain.setValueAtTime(vol, t + Math.max(0.007, dur - solta)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.02);
  o.connect(g).connect(canal); o.start(t); o.stop(t + dur + 0.04);
}
function chiado(t, dur, { vol = 0.25, corte = 3000, tipo = 'highpass', canal = canalFx } = {}) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = ruido; f.type = tipo; f.frequency.value = corte;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(canal); s.start(t, Math.random() * 0.3, dur + 0.02);
}
const seq = (t, l, passo, op) => l.forEach((n, i) => n && nota(hz(n), t + i * passo, passo * 1.05, op));

const FX = {
  toque: (t) => nota(520, t, 0.05, { ate: 760, vol: 0.2 }),
  carta: (t) => { chiado(t, 0.07, { vol: 0.32, corte: 2600 }); nota(220, t, 0.04, { w: 'triangle', ate: 130, vol: 0.3 }); },
  virar: (t) => { chiado(t, 0.05, { vol: 0.22, corte: 4200 }); nota(620, t + 0.03, 0.05, { ate: 880, vol: 0.16 }); },
  comprar: (t) => { chiado(t, 0.08, { vol: 0.26 }); seq(t + 0.02, ['E5', 'A5'], 0.06, { vol: 0.2 }); },
  trocar: (t) => { chiado(t, 0.09, { vol: 0.28, corte: 2000 }); seq(t, ['A4', 'D5'], 0.07, { vol: 0.2 }); },
  descartar: (t) => { chiado(t, 0.1, { vol: 0.3, corte: 1500 }); nota(200, t, 0.08, { w: 'triangle', ate: 110, vol: 0.4 }); },
  vez: (t) => seq(t, ['G5', 'C6', 'E6'], 0.08, { vol: 0.26 }),
  outra: (t) => nota(330, t, 0.05, { w: 'triangle', vol: 0.3 }),
  tique: (t) => { nota(1100, t, 0.03, { vol: 0.16 }); chiado(t, 0.02, { vol: 0.12, corte: 6000 }); },
  conta: (t) => nota(hz('G4'), t, 0.12, { vol: 0.28 }),
  ja: (t) => { nota(hz('G5'), t, 0.26, { vol: 0.28 }); nota(hz('C5'), t, 0.26, { w: 'p12', vol: 0.2 }); },
  pronto: (t) => seq(t, ['C5', 'G5'], 0.07, { vol: 0.24 }),
  entrou: (t) => seq(t, ['E5', 'G5', 'B5'], 0.055, { w: 'p12', vol: 0.18 }),
  saiu: (t) => seq(t, ['G4', 'D4'], 0.09, { w: 'triangle', vol: 0.34 }),
  estourou: (t) => seq(t, ['D4', 'C#4'], 0.12, { vol: 0.24 }),
  parou: (t) => { for (const [n, k] of [['E4', 0], ['A#4', 0], ['E5', 0]]) nota(hz(n), t + k, 0.5, { vol: 0.17 }); chiado(t, 0.4, { vol: 0.4, corte: 700, tipo: 'lowpass' }); nota(150, t, 0.45, { w: 'triangle', ate: 48, vol: 0.7 }); },
  soma: (t, i = 0) => nota(hz('C5') * 2 ** ((i * 2) / 12), t, 0.09, { vol: 0.2 }),
  pontos: (t) => { for (let i = 0; i < 8; i++) nota(700 + i * 60, t + i * 0.06, 0.03, { vol: 0.1 }); },
  venceu: (t) => { seq(t, ['C5', 'E5', 'G5', 'C6', null, 'G5', 'C6'], 0.09, { vol: 0.24 }); seq(t, ['E4', 'G4', 'C5', 'E5', null, 'E5', 'E5'], 0.09, { w: 'p12', vol: 0.16 }); },
  perdeu: (t) => seq(t, ['E4', 'D#4', 'D4'], 0.13, { w: 'triangle', vol: 0.4 }),
  campeao: (t) => {
    seq(t, ['G4', 'C5', 'E5', 'G5', 'G5', null, 'E5', 'G5', 'C6', 'C6', 'C6'], 0.11, { vol: 0.24 });
    seq(t, ['E4', 'G4', 'C5', 'E5', 'E5', null, 'C5', 'E5', 'G5', 'G5', 'G5'], 0.11, { w: 'p12', vol: 0.16 });
    seq(t, ['C3', null, 'G3', 'C3', null, null, 'G3', null, 'C4', null, 'C3'], 0.11, { w: 'triangle', vol: 0.5 });
  },
};

// ---------- música: uma bossa de fliperama ----------
const ACORDES = [
  ['C3', 'G3', 'E4', 'B4'], ['A2', 'E3', 'C#4', 'G4'], ['D3', 'A3', 'F4', 'C5'], ['G2', 'D3', 'B3', 'F4'],
  ['E3', 'B3', 'G4', 'D5'], ['A2', 'E3', 'C#4', 'G4'], ['D3', 'A3', 'F4', 'C5'], ['G2', 'D3', 'B3', 'F4'],
  ['C3', 'G3', 'E4', 'A#4'], ['F2', 'C3', 'A3', 'E4'], ['F2', 'C3', 'G#3', 'D4'], ['E3', 'G3', 'C4', 'G4'],
  ['D3', 'A3', 'F#4', 'C5'], ['G2', 'D3', 'B3', 'F4'], ['C3', 'G3', 'E4', 'B4'], ['G2', 'D3', 'B3', 'F4'],
];
const MELODIA = [
  'G4 . E5 - D5 C5 . B4', 'A4 - - C#5 - E5 - .', 'F5 . D5 - C5 A4 . F4', 'B4 - - D5 - F5 - .',
  'E5 . G5 - E5 B4 . G4', 'C#5 - - E5 - G5 - .', 'F5 E5 D5 - A4 - D5 -', 'B4 - D5 - G4 - . .',
  'E5 . A#4 - C5 E5 . G5', 'A5 - - G5 - F5 - C5', 'G#4 . C5 - F5 G#5 . G5', 'G5 - - E5 - C5 - .',
  'F#5 . A4 - C5 D5 . F#5', 'F5 - - D5 - B4 - G4', 'C5 - - E5 - G5 - E5', 'D5 - . . G4 A4 B4 D5',
].map((c) => c.split(' '));
const COLCHEIA = 60 / 116 / 2;
let relogio = 0, passo = 0, quando = 0, animada = true;
function agendar() {
  while (quando < ctx.currentTime + 0.3) {
    const comp = Math.floor(passo / 8) % 16, i = passo % 8, volta = Math.floor(passo / 128), t = quando, a = ACORDES[comp], prox = ACORDES[(comp + 1) % 16];
    const op = { canal: canalMusica };
    if (i === 0) nota(hz(a[0]), t, COLCHEIA * 2.7, { ...op, w: 'triangle', vol: 0.62 });
    if (i === 3) nota(hz(a[1]), t, COLCHEIA * 0.8, { ...op, w: 'triangle', vol: 0.5 });
    if (i === 4) nota(hz(a[1]), t, COLCHEIA * 2.6, { ...op, w: 'triangle', vol: 0.56 });
    if (i === 7) nota(hz(prox[0]), t, COLCHEIA * 0.8, { ...op, w: 'triangle', vol: 0.46 });
    if ((comp % 2 ? [1, 4, 6] : [0, 3, 5]).includes(i)) for (const n of [a[2], a[3]]) nota(hz(n), t, COLCHEIA * 0.7, { ...op, w: 'p12', vol: 0.11 });
    chiado(t, 0.03, { ...op, vol: i % 2 ? 0.05 : 0.09, corte: 7000 });
    chiado(t + COLCHEIA / 2, 0.02, { ...op, vol: 0.035, corte: 7500 });
    if (animada || volta % 2 === 1) {
      const m = MELODIA[comp], n = m[i];
      if (n !== '.' && n !== '-') { let d = 1; while (i + d < 8 && m[i + d] === '-') d++; nota(hz(n), t, COLCHEIA * d * 0.92, { ...op, w: 'p25', vol: animada ? 0.2 : 0.13, solta: 0.08 }); }
    }
    passo = (passo + 1) % 256; quando += COLCHEIA * (i % 2 ? 0.94 : 1.06); // leve balanço
  }
}
function volume() { if (ctx) canalMusica.gain.setTargetAtTime(som.musica ? 0.13 : 0, ctx.currentTime, 0.15); }

export const som = {
  efeitos: ler('efeitos'), musica: ler('musica'),
  // precisa ser chamado dentro de um toque na tela
  acordar() {
    if (!ligar()) return;
    volume();
    if (!relogio && som.musica) { quando = ctx.currentTime + 0.1; relogio = setInterval(agendar, 90); }
  },
  tocar(nome, i) { if (ctx && som.efeitos && ctx.state === 'running') FX[nome]?.(ctx.currentTime + 0.005, i); },
  clima(alegre) { animada = alegre; }, // na espera a melodia toca sempre; durante o jogo, uma volta sim, outra não
  ligarEfeitos(v) { som.efeitos = v; gravar('efeitos', v); if (ctx) canalFx.gain.value = v ? 0.6 : 0; },
  ligarMusica(v) { som.musica = v; gravar('musica', v); if (!v) { clearInterval(relogio); relogio = 0; volume(); } else som.acordar(); },
  pausar() { if (ctx) ctx.suspend().catch(() => {}); clearInterval(relogio); relogio = 0; },
  _teste() { ligar(); return { ctx, FX }; },
};
export const vibrar = (p) => { try { navigator.vibrate?.(p); } catch { /* sem vibração */ } };
