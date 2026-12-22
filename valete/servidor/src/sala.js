// Regras do Valete e controle da mesa.
// Não sabe nada de rede nem de tela: o servidor (Cloudflare) e o modo treino usam este mesmo arquivo.
import { cabecaNova, memorizar, jogada } from './robo.js';

export const REGRAS = {
  minimo: 2,            // pessoas para começar
  maximo: 10,           // lugares na mesa
  limite: 200,          // a partida acaba quando alguém chega aqui
  espiar: 10_000,       // tempo vendo as cartas dos cantos
  vez: 30_000,          // tempo de cada jogada
  decidir: 8_000,       // tempo mínimo para escolher entre parar e passar
  contagem: 3_000,      // 3, 2, 1 antes de dar as cartas
  placar: 30_000,       // o placar segue sozinho depois disto
  queda: 6_000,         // espera quem caiu bem na própria vez
  ausente: 25_000,      // na sala de espera, tira quem caiu e não voltou
  sozinho: 40_000,      // encerra a partida se sobrar só uma pessoa conectada
  vazia: 600_000,       // sem ninguém conectado a partida congela; depois disto a mesa zera
  robos: 3,             // quantos sentam quando a pessoa escolhe "jogar com robôs"
  pensar: { comprar: 900, escolher: 900, encerrar: 400 }, // robô "pensando" antes de cada passo
  hesitar: 800,         // e mais um tanto sorteado, até isto
};
export const ROBOS = ['Mola', 'Pilha', 'Lata']; // o desenho de cada um vem depois dos 10 bichos: 10, 11 e 12
export const NAIPES = ['c', 'o', 'e', 'p']; // copas, ouros, espadas, paus
export const FACES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const PONTOS = { A: 1, J: 0, Q: 10, K: 10 };

export const valor = (carta) => PONTOS[carta.slice(1)] ?? Number(carta.slice(1));
export const somar = (mao) => mao.reduce((t, c) => t + valor(c), 0);
export const baralho = () => NAIPES.flatMap((n) => FACES.map((f) => n + f));
export const tempoDeDar = (pessoas) => 900 + pessoas * 3 * 110 + 500; // animação de distribuir

// Quem vence: menor soma. No empate, quem parou; senão, a carta mais baixa; senão, todos os empatados.
export function vencedores(maos, paradaPor) {
  const linhas = maos.map((m) => ({ id: m.id, soma: somar(m.cartas), baixa: Math.min(...m.cartas.map(valor)) }));
  const menor = Math.min(...linhas.map((l) => l.soma));
  let topo = linhas.filter((l) => l.soma === menor);
  if (topo.length > 1) {
    const quemParou = topo.find((l) => l.id === paradaPor);
    if (quemParou) topo = [quemParou];
    else { const b = Math.min(...topo.map((l) => l.baixa)); topo = topo.filter((l) => l.baixa === b); }
  }
  return topo.map((l) => l.id);
}

export const limparNome = (nome) =>
  String(nome ?? '').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim() || 'Jogador';

const sorteioSeguro = (n) => {
  const teto = Math.floor(0x1_0000_0000 / n) * n, b = new Uint32Array(1);
  do crypto.getRandomValues(b); while (b[0] >= teto);
  return b[0] % n;
};

const VERSAO = 1; // muda quando o formato guardado muda: mesas antigas são descartadas
const mesaNova = () => ({
  versao: VERSAO,
  fase: 'espera', // espera | contagem | espiar | jogando | placar
  partida: 0, rodada: 0, seq: 0,
  jogadores: [], monte: [], descarte: [],
  vez: null, primeiro: null, passo: null, naMao: null,
  inicio: 0, prazo: 0, paradaPor: null, resultado: null,
  sozinhoDesde: 0, vaziaDesde: 0,
  comRobos: 0, roboEm: 0, // tamanho da mesa que os robôs completam; hora do próximo passo do robô da vez
});

export class Sala {
  constructor({ estado, agora = Date.now, sorteio = sorteioSeguro } = {}) {
    this.s = estado?.versao === VERSAO ? estado : mesaNova();
    this.agora = agora;
    this.sorteio = sorteio;
    this.eventos = [];
  }

  // ---------- quem está na mesa ----------
  j(id) { return this.s.jogadores.find((p) => p.id === id); }
  naRodada() { return this.s.jogadores.filter((p) => p.mao); }
  conectados() { return this.s.jogadores.filter((p) => p.on); }
  robos() { return this.s.jogadores.filter((p) => p.robo); }
  presentes() { return this.s.jogadores.filter((p) => p.on && !p.robo); } // pessoas de verdade, conectadas
  abandonada() { return !!this.s.vaziaDesde && this.agora() - this.s.vaziaDesde > REGRAS.ausente; }
  cabemRobos() { return !this.s.jogadores.length || this.abandonada(); } // robôs só sentam com a mesa vazia
  emJogo() { return this.s.fase === 'espiar' || this.s.fase === 'jogando' || this.s.fase === 'placar'; }
  avisar(e, dados) { this.eventos.push({ e, ...dados }); }

  voltar(token) {
    const p = this.s.jogadores.find((q) => q.token === token);
    if (!p) return null;
    if (!p.on) this.avisar('voltou', { j: p.id });
    p.on = true; p.caiuEm = 0; p.parado = 0;
    this.conferirPresenca();
    this.conferirProntos();
    return p.id;
  }

  // robos: quantos sentam junto, se a mesa estiver vazia
  entrar(token, nome, bicho, robos = 0) {
    const antigo = this.voltar(token);
    if (antigo) {
      if (!this.emJogo()) this.perfil(antigo, nome, bicho);
      return antigo;
    }
    // mesa abandonada: quem chega começa do zero; mesa cheia: ocupa o lugar de um robô ou de quem caiu faz tempo
    const t = this.agora();
    if (this.abandonada()) this.esvaziar();
    if (this.s.jogadores.length >= REGRAS.maximo) {
      const sumido = this.s.jogadores.filter((p) => !p.on && t - p.caiuEm > REGRAS.ausente).sort((a, b) => a.caiuEm - b.caiuEm)[0];
      const cede = this.robos().at(-1) ?? sumido;
      if (cede) this.sair(cede.id);
    }
    const vazia = !this.s.jogadores.length;
    const { s } = this;
    if (s.jogadores.length >= REGRAS.maximo) return null;
    const id = 'j' + ++s.seq;
    s.jogadores.push({
      id, token, nome: '', bicho: 0, on: true, caiuEm: 0, pronto: false, ok: true,
      pontos: 0, mao: null, turnos: 0,
    });
    this.perfil(id, nome, bicho);
    this.avisar('entrou', { j: id });
    if (robos && vazia) this.sentarRobos(robos);
    else if (!this.emJogo()) this.trocarRobos([id]);
    this.conferirPresenca();
    this.conferirProntos();
    return id;
  }

  sentarRobos(n) {
    const { s } = this;
    s.comRobos = 1 + n;
    for (let i = 0; i < n && s.jogadores.length < REGRAS.maximo; i++) {
      const id = 'j' + ++s.seq, k = i % ROBOS.length;
      s.jogadores.push({
        id, token: null, robo: true, nome: this.nomeLivre(ROBOS[k], s.jogadores), bicho: 10 + k, on: true, caiuEm: 0, pronto: true, ok: true,
        pontos: 0, mao: null, turnos: 0, cabeca: cabecaNova(this.sorteio(1000) / 1000),
      });
      this.avisar('entrou', { j: id });
    }
  }

  // cada amigo que chega entra no lugar de um robô: 1 pessoa joga com 3, 2 com 2, 3 com 1 e, de 4 em diante, nenhum
  trocarRobos(chegaram) {
    const robos = this.robos(), sobram = robos.length - Math.max(0, this.s.comRobos - this.presentes().length);
    if (!robos.length || sobram <= 0) return;
    const saem = robos.slice(-sobram);
    for (const r of saem) this.retirar(r.id);
    this.avisar('trocou-robo', { j: chegaram, nomes: chegaram.map((id) => this.j(id).nome), robos: saem.map((r) => r.nome) });
  }

  nomeLivre(base, outros) {
    let n = base, k = 2;
    while (outros.some((q) => q.nome.toLowerCase() === n.toLowerCase())) n = base.slice(0, 10) + ' ' + k++;
    return n;
  }

  perfil(id, nome, bicho) {
    const p = this.j(id), outros = this.s.jogadores.filter((q) => q.id !== id);
    p.nome = this.nomeLivre(limparNome(nome), outros);
    // cada pessoa com um bicho diferente enquanto houver bicho livre
    const usados = new Set(outros.map((q) => q.bicho));
    let b = Number.isInteger(bicho) && bicho >= 0 && bicho < 10 ? bicho : this.sorteio(10);
    for (let i = 0; i < 10 && usados.has(b); i++) b = (b + 1) % 10;
    p.bicho = b;
  }

  caiu(id) {
    const p = this.j(id);
    if (!p || !p.on) return;
    p.on = false; p.caiuEm = this.agora();
    this.avisar('caiu', { j: id });
    const { s } = this;
    this.conferirPresenca();
    if (s.fase === 'jogando' && s.vez === id && !s.vaziaDesde) s.prazo = Math.min(s.prazo || Infinity, this.agora() + REGRAS.queda);
    this.conferirProntos();
    this.conferirContinuar();
  }

  sair(id) {
    const { s } = this, i = s.jogadores.findIndex((p) => p.id === id);
    if (i < 0) return;
    const p = s.jogadores[i], estavaJogando = !!p.mao, eraVez = s.vez === id && s.fase === 'jogando';
    const seguinte = eraVez ? this.proximoDe(id) : null;
    if (estavaJogando && s.fase !== 'placar') {
      if (eraVez && s.naMao) { s.monte.unshift(s.naMao); s.naMao = null; }
      s.monte.unshift(...p.mao); // as cartas de quem sai voltam para o fundo do monte
    }
    this.retirar(id);
    this.avisar('saiu', { j: id, nome: p.nome });
    if (s.jogadores.every((q) => q.robo)) return this.esvaziar(); // sem gente, os robôs vão embora junto
    this.conferirPresenca();
    if (estavaJogando && (s.fase === 'espiar' || s.fase === 'jogando')) {
      if (this.naRodada().length < 2) return this.encerrar('faltou-gente');
      // só sobrou robô na rodada e tem gente esperando para entrar: não faz a pessoa assistir
      if (this.presentes().length && this.naRodada().every((q) => q.robo)) return this.novaRodada();
      if (eraVez) this.comecarVez(seguinte);
    }
    this.conferirProntos();
    this.conferirContinuar();
  }

  retirar(id) {
    const { s } = this, i = s.jogadores.findIndex((p) => p.id === id);
    if (s.primeiro === id) s.primeiro = s.jogadores[(i - 1 + s.jogadores.length) % s.jogadores.length].id;
    s.jogadores.splice(i, 1);
  }

  esvaziar() { this.s = { ...mesaNova(), seq: this.s.seq }; }

  conferirPresenca() {
    const { s } = this, gente = this.presentes().length, t = this.agora();
    if (!gente && s.jogadores.length) s.vaziaDesde ||= t;
    else if (s.vaziaDesde) { const parada = t - s.vaziaDesde; s.vaziaDesde = 0; this.descongelar(parada); }
    s.sozinhoDesde = gente === 1 && this.conectados().length === 1 && this.emJogo() ? s.sozinhoDesde || t : 0;
    // chegou mais alguém: o relógio, que esperava uma pessoa só, volta a andar
    if (gente > 1 && this.emJogo() && !s.prazo) this.darPrazo(s.fase === 'placar' ? REGRAS.placar : REGRAS.vez);
  }

  // a partida ficou parada enquanto não tinha ninguém conectado: continua de onde estava
  descongelar(ms) {
    const { s } = this;
    if (s.inicio) s.inicio += ms;
    if (s.roboEm) s.roboEm += ms;
    if (s.prazo) s.prazo = Math.max(s.prazo + ms, s.fase === 'jogando' ? this.agora() + REGRAS.decidir : 0);
  }

  darPrazo(ms) { this.s.inicio = this.agora(); this.s.prazo = this.s.inicio + ms; }

  // jogando só com robôs, quem deixa o tempo acabar não perde outra vez: os robôs esperam a pessoa voltar
  semPressa() { const g = this.presentes(); return g.length === 1 && g[0].parado > 0 && this.robos().length > 0 ? g[0].id : null; }

  // ---------- começo ----------
  conferirProntos() {
    const { s } = this;
    if (s.fase !== 'espera' && s.fase !== 'contagem') return;
    const on = this.conectados();
    const todos = this.presentes().length > 0 && on.length >= REGRAS.minimo && on.every((p) => p.pronto);
    if (todos && s.fase === 'espera') {
      s.fase = 'contagem'; s.inicio = this.agora(); s.prazo = s.inicio + REGRAS.contagem;
      this.avisar('contagem');
    } else if (!todos && s.fase === 'contagem') {
      s.fase = 'espera'; s.prazo = 0;
      this.avisar('contagem-parou');
    }
  }

  novaPartida() {
    const { s } = this;
    s.jogadores = s.jogadores.filter((p) => p.on);
    s.partida++; s.rodada = 0; s.primeiro = null; s.resultado = null;
    for (const p of s.jogadores) { p.pontos = 0; p.pronto = !!p.robo; }
    this.novaRodada();
  }

  novaRodada() {
    const { s } = this;
    this.trocarRobos(this.presentes().filter((p) => !p.mao).map((p) => p.id));
    for (const p of s.jogadores) { p.mao = null; p.turnos = 0; p.ok = !!p.robo; }
    const joga = this.conectados();
    if (joga.length < REGRAS.minimo || !this.presentes().length) return this.encerrar('faltou-gente');
    const m = baralho();
    for (let i = m.length - 1; i > 0; i--) { const k = this.sorteio(i + 1); [m[i], m[k]] = [m[k], m[i]]; }
    for (const p of joga) p.mao = [];
    for (let c = 0; c < 3; c++) for (const p of joga) p.mao.push(m.pop());
    s.descarte = [m.pop()]; s.monte = m;
    for (const p of joga) if (p.robo) memorizar(p.cabeca, valor(p.mao[0]), valor(p.mao[2]));
    s.rodada++;
    // o primeiro é sorteado; nas rodadas seguintes, roda na ordem da mesa
    s.primeiro = s.primeiro ? this.proximoDe(s.primeiro) : joga[this.sorteio(joga.length)].id;
    s.vez = null; s.passo = null; s.naMao = null; s.roboEm = 0; s.paradaPor = null; s.resultado = null;
    s.fase = 'espiar';
    s.inicio = this.agora() + tempoDeDar(joga.length);
    s.prazo = s.inicio + REGRAS.espiar;
    this.avisar('rodada', { n: s.rodada, quem: joga.map((p) => p.id), primeiro: s.primeiro });
  }

  // ---------- vez de cada um ----------
  proximoDe(id) {
    const l = this.s.jogadores, i = l.findIndex((p) => p.id === id);
    for (let k = 1; k <= l.length; k++) { const p = l[(i + k) % l.length]; if (p.mao && p.id !== id) return p.id; }
    return id;
  }

  comecarVez(id, atraso = 0) {
    const { s } = this;
    // quem está fora do ar é pulado (a menos que todo mundo esteja)
    for (let n = this.naRodada().length; n > 0 && this.conectados().some((p) => p.mao) && !this.j(id).on; n--) {
      this.avisar('pulou', { j: id });
      this.j(id).turnos++;
      id = this.proximoDe(id);
    }
    s.fase = 'jogando'; s.vez = id; s.passo = 'comprar'; s.naMao = null;
    s.inicio = this.agora() + atraso; s.prazo = this.semPressa() === id ? 0 : s.inicio + REGRAS.vez;
    this.avisar('vez', { j: id });
    this.marcarRobo();
  }

  // o robô da vez leva um tempinho antes de cada passo, para dar para acompanhar
  marcarRobo() {
    const { s } = this;
    s.roboEm = s.fase === 'jogando' && this.j(s.vez).robo ? Math.max(this.agora(), s.inicio) + REGRAS.pensar[s.passo] + this.sorteio(REGRAS.hesitar) : 0;
  }

  jogarRobo() {
    const { s } = this, p = this.j(s.vez), topo = s.descarte.at(-1);
    s.roboEm = 0;
    this.mensagem(p.id, jogada(p.cabeca, { passo: s.passo, topo: topo ? valor(topo) : null, naMao: s.naMao ? valor(s.naMao) : null }));
  }

  passar(atraso = 700) {
    const { s } = this;
    this.j(s.vez).turnos++;
    this.comecarVez(this.proximoDe(s.vez), atraso);
  }

  // "Quero parar" só depois de uma volta em que todos participaram
  podeParar() { const p = this.j(this.s.vez); return !!p && p.turnos >= 1; }

  fimDaJogada() {
    const { s } = this;
    s.naMao = null;
    if (!this.podeParar()) return this.passar();
    s.passo = 'encerrar';
    s.prazo = Math.max(s.prazo, this.agora() + REGRAS.decidir);
    this.marcarRobo();
  }

  mensagem(id, m) {
    const { s } = this, p = this.j(id);
    if (!p || !m || typeof m.t !== 'string') return;
    const minhaVez = s.fase === 'jogando' && s.vez === id;
    p.parado = 0;
    if (minhaVez && !s.prazo) this.darPrazo(REGRAS.vez); // voltou a jogar: o tempo volta a contar
    const pos = Number.isInteger(m.pos) && m.pos >= 0 && m.pos <= 2 ? m.pos : null;
    switch (m.t) {
      case 'pronto':
        if (s.fase !== 'espera' && s.fase !== 'contagem') return;
        p.pronto = m.v !== false;
        this.avisar('pronto', { j: id, v: p.pronto });
        this.conferirProntos();
        break;
      case 'perfil':
        if (!this.emJogo()) this.perfil(id, m.nome, m.bicho);
        break;
      case 'comprar':
        if (!minhaVez || s.passo !== 'comprar') return;
        if (!s.monte.length) this.reembaralhar();
        s.naMao = s.monte.pop(); s.passo = 'escolher';
        this.avisar('comprou', { j: id });
        this.marcarRobo();
        break;
      case 'trocar': { // carta comprada entra na mão
        if (!minhaVez || s.passo !== 'escolher' || pos === null) return;
        const sai = p.mao[pos]; p.mao[pos] = s.naMao; s.descarte.push(sai);
        this.avisar('trocou', { j: id, pos, saiu: sai, de: 'monte' });
        this.fimDaJogada();
        break;
      }
      case 'descartar':
        if (!minhaVez || s.passo !== 'escolher') return;
        s.descarte.push(s.naMao);
        this.avisar('descartou', { j: id, carta: s.naMao });
        this.fimDaJogada();
        break;
      case 'pegar': { // carta de cima do descarte entra na mão
        if (!minhaVez || s.passo !== 'comprar' || pos === null || !s.descarte.length) return;
        const entra = s.descarte.pop(), sai = p.mao[pos];
        p.mao[pos] = entra; s.descarte.push(sai);
        this.avisar('trocou', { j: id, pos, saiu: sai, entrou: entra, de: 'descarte' });
        this.fimDaJogada();
        break;
      }
      case 'passar':
        if (minhaVez && s.passo === 'encerrar') this.passar(250);
        break;
      case 'parar':
        if (minhaVez && s.passo === 'encerrar') this.parar(id);
        break;
      case 'continuar':
        if (s.fase !== 'placar') return;
        p.ok = true;
        this.conferirContinuar();
        break;
      case 'sair':
        this.sair(id);
        break;
    }
  }

  reembaralhar() {
    const { s } = this, topo = s.descarte.pop(), m = s.descarte;
    for (let i = m.length - 1; i > 0; i--) { const k = this.sorteio(i + 1); [m[i], m[k]] = [m[k], m[i]]; }
    s.monte = m; s.descarte = [topo];
    this.avisar('embaralhou');
  }

  // ---------- fim da rodada e da partida ----------
  parar(id) {
    const { s } = this, quem = this.naRodada();
    const ganham = vencedores(quem.map((p) => ({ id: p.id, cartas: p.mao })), id);
    const linhas = quem.map((p) => {
      const soma = somar(p.mao), venceu = ganham.includes(p.id), antes = p.pontos;
      if (!venceu) p.pontos += soma; // quem vence não acumula nada
      return { id: p.id, nome: p.nome, bicho: p.bicho, cartas: [...p.mao], soma, venceu, antes, total: p.pontos };
    });
    linhas.sort((a, b) => b.venceu - a.venceu || a.soma - b.soma || a.total - b.total);
    const fim = linhas.some((l) => l.total >= REGRAS.limite);
    s.paradaPor = id; s.vez = null; s.passo = null; s.naMao = null; s.roboEm = 0;
    s.resultado = { rodada: s.rodada, por: id, linhas, fim };
    if (fim) {
      const ordem = [...linhas].sort((a, b) => a.total - b.total);
      s.resultado.ranking = ordem.map((l) => ({ id: l.id, nome: l.nome, bicho: l.bicho, total: l.total, lugar: 1 + ordem.filter((o) => o.total < l.total).length }));
      s.fase = 'espera'; s.prazo = 0; s.sozinhoDesde = 0;
      for (const p of s.jogadores) { p.mao = null; p.pronto = !!p.robo; }
    } else {
      s.fase = 'placar'; s.inicio = this.agora();
      s.prazo = this.semPressa() ? 0 : s.inicio + 4_000 + quem.length * 700 + REGRAS.placar;
    }
    this.avisar('parou', { j: id });
  }

  conferirContinuar() {
    if (this.s.fase !== 'placar') return;
    const gente = this.presentes();
    if (gente.length && !gente.some((p) => p.mao && !p.ok)) this.novaRodada();
  }

  encerrar(motivo) {
    const { s } = this;
    s.fase = 'espera'; s.vez = null; s.passo = null; s.naMao = null; s.prazo = 0; s.roboEm = 0; s.resultado = null; s.sozinhoDesde = 0;
    s.monte = []; s.descarte = [];
    for (const p of s.jogadores) { p.mao = null; p.pronto = !!p.robo; p.pontos = 0; }
    this.avisar('encerrou', { motivo });
  }

  // ---------- relógio ----------
  proximo() {
    const { s } = this, l = [];
    if (s.vaziaDesde) { // ninguém conectado: só espera voltar, avisar a porta que a mesa ficou livre e, no fim, zerar
      l.push(s.vaziaDesde + REGRAS.vazia);
      if (!this.abandonada()) l.push(s.vaziaDesde + REGRAS.ausente + 1);
    } else {
      if (s.fase !== 'espera' && s.prazo) l.push(s.prazo);
      if (s.roboEm) l.push(s.roboEm);
      if (s.sozinhoDesde) l.push(s.sozinhoDesde + REGRAS.sozinho);
    }
    if (!this.emJogo()) for (const p of s.jogadores) if (!p.on) l.push(p.caiuEm + REGRAS.ausente);
    return l.length ? Math.min(...l) : null;
  }

  tique() {
    const { s } = this, t = this.agora();
    if (s.vaziaDesde && t >= s.vaziaDesde + REGRAS.vazia) return this.esvaziar();
    if (s.sozinhoDesde && t >= s.sozinhoDesde + REGRAS.sozinho) { this.encerrar('faltou-gente'); }
    if (!this.emJogo()) for (const p of [...s.jogadores]) if (!p.on && t >= p.caiuEm + REGRAS.ausente) this.sair(p.id);
    if (this.s !== s || s.vaziaDesde) return;
    if (s.roboEm && t >= s.roboEm) return this.jogarRobo();
    if (s.fase === 'espera' || !s.prazo || t < s.prazo) return;
    if (s.fase === 'contagem') this.novaPartida();
    else if (s.fase === 'espiar') this.comecarVez(s.primeiro, 700);
    else if (s.fase === 'placar') this.novaRodada();
    else if (s.fase === 'jogando') {
      const p = this.j(s.vez);
      if (p.on) p.parado = (p.parado ?? 0) + 1;
      if (s.passo !== 'encerrar') this.avisar(p.on ? 'estourou' : 'pulou', { j: s.vez });
      if (s.naMao) { s.descarte.push(s.naMao); this.avisar('descartou', { j: s.vez, carta: s.naMao }); s.naMao = null; }
      this.passar();
    }
  }

  // ---------- o que cada pessoa pode ver ----------
  visao(id) {
    const { s } = this, eu = this.j(id);
    return {
      fase: s.fase, partida: s.partida, rodada: s.rodada, limite: REGRAS.limite,
      agora: this.agora(), inicio: s.inicio, prazo: s.prazo,
      robos: this.cabemRobos(), // dá para escolher "jogar com robôs" agora?
      eu: eu ? id : null, vez: s.vez, passo: s.passo, primeiro: s.primeiro,
      podeParar: s.fase === 'jogando' && this.podeParar(),
      monte: s.monte.length, topo: s.descarte.at(-1) ?? null, descarte: s.descarte.length,
      naMao: s.naMao ? (s.vez === id ? s.naMao : true) : null,
      espiar: s.fase === 'espiar' && eu?.mao ? [eu.mao[0], null, eu.mao[2]] : null,
      jogadores: s.jogadores.map((p) => ({
        id: p.id, nome: p.nome, bicho: p.bicho, robo: !!p.robo, on: p.on, pronto: p.pronto, pontos: p.pontos, cartas: !!p.mao, ok: p.ok,
      })),
      resultado: s.resultado,
    };
  }

  tirarEventos() { const e = this.eventos; this.eventos = []; return e; }
}
