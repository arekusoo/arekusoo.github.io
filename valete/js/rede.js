// Conexão com a mesa: reconecta sozinha quando a internet cai ou o celular é desbloqueado.
export function conectar({ url, token, perfil, aoReceber, aoConectar }) {
  let ws = null, viva = true, tentativas = 0, espera = 0, relogio = 0, sentado = false, deviaSair = false, comRobos = false;
  const cru = (m) => { if (ws?.readyState === 1) ws.send(typeof m === 'string' ? m : JSON.stringify(m)); };

  // os robôs só vêm se a mesa estiver vazia; se a partida expirou enquanto o celular dormia, voltam junto
  const pedirLugar = () => cru({ t: 'entrar', token, ...perfil(), ...(comRobos && { robos: true }) });

  function abrir() {
    clearTimeout(espera);
    if (!viva) return;
    const este = (ws = new WebSocket(url));
    este.onopen = () => {
      tentativas = 0;
      aoConectar(true);
      if (sentado) pedirLugar(); else cru({ t: 'ola', token });
      if (deviaSair) { cru({ t: 'sair' }); deviaSair = false; } // saiu enquanto estava sem internet
      vigiar();
    };
    este.onmessage = (e) => {
      vigiar();
      if (e.data === 'pong') return;
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === 'estado') { sentado = !!m.v.eu; if (sentado) comRobos = !!m.v.jogadores?.some((p) => p.robo); }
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
    entrar(robos = false) { sentado = true; deviaSair = false; comRobos = robos; pedirLugar(); },
    sair() { sentado = comRobos = false; deviaSair = ws?.readyState !== 1; cru({ t: 'sair' }); },
    retomar() { viva = true; abrir(); },
  };
}
