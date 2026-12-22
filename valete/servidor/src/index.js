// Servidor do Valete na Cloudflare: um Worker na porta e um Durable Object que é a mesa.
import { DurableObject } from 'cloudflare:workers';
import { Sala, REGRAS } from './sala.js';

export default {
  async fetch(pedido, env) {
    const { pathname } = new URL(pedido.url);
    if (pathname === '/mesa' && pedido.headers.get('Upgrade') === 'websocket') {
      return env.MESA.get(env.MESA.idFromName('unica')).fetch(pedido); // um link, uma mesa só
    }
    return new Response('Servidor do Valete no ar.', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
  },
};

export class Mesa extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => {
      this.sala = new Sala({ estado: await ctx.storage.get('sala') });
      // se o servidor reiniciou, quem não está mais conectado conta como caído
      const vivos = new Set(ctx.getWebSockets().map((ws) => this.id(ws)));
      for (const p of [...this.sala.s.jogadores]) if (p.on && !p.robo && !vivos.has(p.id)) this.sala.caiu(p.id);
    });
  }

  id(ws) { return ws.deserializeAttachment()?.id ?? null; }

  async fetch() {
    const { 0: cliente, 1: servidor } = new WebSocketPair();
    this.ctx.acceptWebSocket(servidor);
    return new Response(null, { status: 101, webSocket: cliente });
  }

  async webSocketMessage(ws, texto) {
    if (typeof texto !== 'string' || texto.length > 400) return;
    let m;
    try { m = JSON.parse(texto); } catch { return; }
    if (!m || typeof m !== 'object') return;

    if (m.t === 'ola' || m.t === 'entrar') {
      const token = typeof m.token === 'string' && /^[\w-]{16,64}$/.test(m.token) ? m.token : null;
      if (!token) return;
      this.passarTempo();
      const id = m.t === 'entrar' ? this.sala.entrar(token, m.nome, m.bicho, m.robos === true ? REGRAS.robos : 0) : this.sala.voltar(token);
      if (id) {
        ws.serializeAttachment({ id });
        for (const outro of this.ctx.getWebSockets()) if (outro !== ws && this.id(outro) === id) { outro.serializeAttachment(null); outro.close(4001, 'aberto em outra tela'); }
      } else if (m.t === 'entrar') {
        ws.send(JSON.stringify({ t: 'cheia' }));
      }
      return this.publicar();
    }

    const id = this.id(ws);
    if (!id) return;
    this.passarTempo();
    this.sala.mensagem(id, m);
    if (m.t === 'sair') ws.serializeAttachment(null);
    return this.publicar();
  }

  async webSocketClose(ws) { return this.caiu(ws); }
  async webSocketError(ws) { return this.caiu(ws); }
  async caiu(ws) {
    const id = this.id(ws);
    if (!id) return;
    ws.serializeAttachment(null);
    if (this.ctx.getWebSockets().some((o) => o !== ws && this.id(o) === id)) return;
    this.passarTempo();
    this.sala.caiu(id);
    return this.publicar();
  }

  async alarm() { this.passarTempo(); return this.publicar(); }

  passarTempo() {
    for (let i = 0; i < 30; i++) { const p = this.sala.proximo(); if (p === null || p > Date.now()) break; this.sala.tique(); }
  }

  async publicar() {
    const ev = this.sala.tirarEventos();
    for (const ws of this.ctx.getWebSockets()) {
      try { ws.send(JSON.stringify({ t: 'estado', v: this.sala.visao(this.id(ws)), ev })); } catch { /* já fechou */ }
    }
    const p = this.sala.proximo();
    await Promise.all([
      this.ctx.storage.put('sala', this.sala.s),
      p === null ? this.ctx.storage.deleteAlarm() : this.ctx.storage.setAlarm(Math.max(p, Date.now() + 20)),
    ]);
  }
}
