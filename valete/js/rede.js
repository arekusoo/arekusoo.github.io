// Conexão com a mesa: reconecta sozinha quando a internet cai ou o celular é desbloqueado.
export function conectar({ url, token, perfil, aoReceber, aoConectar }) {
  let ws = null, viva = true, tentativas = 0, espera = 0, relogio = 0, sentado = false, deviaSair = false;
  const cru = (m) => { if (ws?.readyState === 1) ws.send(typeof m === 'string' ? m : JSON.stringify(m)); };

  function abrir() {
    clearTimeout(espera);
    if (!viva) return;
    const este = (ws = new WebSocket(url));
    este.onopen = () => {
      tentativas = 0;
      aoConectar(true);
      cru(sentado ? { t: 'entrar', token, ...perfil() } : { t: 'ola', token });
      if (deviaSair) { cru({ t: 'sair' }); deviaSair = false; } // saiu enquanto estava sem internet
      vigiar();
    };
    este.onmessage = (e) => {
      vigiar();
      if (e.data === 'pong') return;
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === 'estado') sentado = !!m.v.eu;
      aoReceber(m);
    };
    este.onclose = (e) => {
      if (este !== ws) return;
      clearTimeout(relogio);
      if (e.code === 4001) { viva = false; return aoReceber({ t: 'outra-tela' }); }
      if (!viva) return;
      aoConectar(false);
      espera = setTimeout(abrir, Math.min(6000, 400 * 2 ** tentativas++) * (0.8 + Math.random() * 0.4));
    };
  }
  // manda um "ping" de tempos em tempos; sem resposta, troca de conexão
  function vigiar(pausa = 20_000) {
    clearTimeout(relogio);
    relogio = setTimeout(() => { cru('ping'); relogio = setTimeout(renovar, 6000); }, pausa);
  }
  function renovar() { const velho = ws; ws = null; try { velho?.close(); } catch { /* já fechou */ } aoConectar(false); abrir(); }
  const acordar = () => { if (document.visibilityState !== 'visible' || !viva) return; if (ws?.readyState === 1) vigiar(0); else renovar(); };
  document.addEventListener('visibilitychange', acordar);
  addEventListener('online', acordar);
  abrir();
  return {
    mandar: cru,
    entrar() { sentado = true; deviaSair = false; cru({ t: 'entrar', token, ...perfil() }); },
    sair() { sentado = false; deviaSair = ws?.readyState !== 1; cru({ t: 'sair' }); },
    retomar() { viva = true; abrir(); },
  };
}
