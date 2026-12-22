// Mesa de treino dentro do próprio celular, contra robôs. Usa as mesmas regras do servidor.
import { Sala } from '../servidor/src/sala.js';
import { Robo } from './robo.js';

const NOMES = ['Júlia', 'Caio', 'Bia', 'Téo', 'Lia', 'Davi', 'Nina', 'Rafa', 'Malu'];
export function treinar({ robos = 3, perfil, aoReceber, aoConectar }) {
  const sala = new Sala(), bots = new Map();
  let eu = null, relogio = 0;
  for (let i = 0; i < robos; i++) { const id = sala.entrar('robo' + i, NOMES[i], (i * 3 + 1) % 10); bots.set(id, { robo: new Robo(id), feito: '' }); }

  function publicar() {
    const ev = sala.tirarEventos();
    aoReceber(JSON.parse(JSON.stringify({ t: 'estado', v: sala.visao(eu), ev })));
    clearTimeout(relogio);
    const p = sala.proximo();
    if (p !== null) relogio = setTimeout(() => { sala.tique(); publicar(); }, Math.max(20, p - Date.now()));
    for (const [id, b] of bots) pensar(id, b);
  }
  function pensar(id, b) {
    const v = sala.visao(id), p = sala.j(id);
    if (!p) return;
    b.robo.ver(v);
    const passo = [v.fase, v.partida, v.rodada, v.vez === id ? v.passo + v.prazo : '', p.pronto].join();
    if (passo === b.feito) return;
    let acao = null, pausa = 0;
    if (v.fase === 'espera' && !p.pronto && eu) { acao = { t: 'pronto' }; pausa = 900 + Math.random() * 2200 + (v.resultado ? 9000 : 0); }
    else if (v.fase === 'placar' && !p.ok) { acao = { t: 'continuar' }; pausa = 9000 + Math.random() * 3000; }
    else if (v.fase === 'jogando' && v.vez === id) { acao = 'jogar'; pausa = { comprar: 1500, escolher: 1300, encerrar: 1000 }[v.passo] + Math.random() * 1100; }
    if (!acao) return;
    b.feito = passo;
    setTimeout(() => {
      const m = acao === 'jogar' ? b.robo.jogar(sala.visao(id)) : acao;
      if (m) { sala.mensagem(id, m); publicar(); }
    }, pausa);
  }
  globalThis.__sala = sala; globalThis.__publicar = publicar; // usado só nos testes
  setTimeout(() => { aoConectar(true); publicar(); }, 60);
  return {
    mandar(m) { if (eu) { sala.mensagem(eu, m); publicar(); } },
    entrar() { const { nome, bicho } = perfil(); eu = sala.entrar('eu', nome, bicho); publicar(); },
    sair() { sala.sair(eu); eu = null; publicar(); },
    retomar() {},
  };
}
