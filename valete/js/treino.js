// Mesa de treino dentro do próprio celular, sem internet: mesmas regras e mesmos robôs da mesa online.
import { Sala } from '../servidor/src/sala.js';

export function treinar({ robos = 3, perfil, aoReceber, aoConectar }) {
  const sala = new Sala();
  let eu = null, relogio = 0;
  function publicar() {
    const ev = sala.tirarEventos();
    aoReceber(JSON.parse(JSON.stringify({ t: 'estado', v: sala.visao(eu), ev })));
    clearTimeout(relogio);
    const p = sala.proximo();
    if (p !== null) relogio = setTimeout(() => { sala.tique(); publicar(); }, Math.max(20, p - Date.now()));
  }
  globalThis.__sala = sala; globalThis.__publicar = publicar; // usado só nos testes
  setTimeout(() => { aoConectar(true); publicar(); }, 60);
  return {
    mandar(m) { if (eu) { sala.mensagem(eu, m); publicar(); } },
    entrar() { const { nome, bicho } = perfil(); eu = sala.entrar('eu', nome, bicho, robos); publicar(); },
    sair() { sala.sair(eu); eu = null; publicar(); },
    retomar() {},
  };
}
