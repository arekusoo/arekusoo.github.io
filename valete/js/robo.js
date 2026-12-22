// Jogador automático do modo treino. Só usa o que uma pessoa veria na tela.
import { valor } from '../servidor/src/sala.js';
const MEDIA = 6;
export class Robo {
  constructor(id, acaso = Math.random) { this.id = id; this.acaso = acaso; this.memoria = [MEDIA, MEDIA, MEDIA]; this.rodada = 0; this.pressa = 0; this.ousadia = 4 + acaso() * 5; }
  ver(v) {
    if (v.espiar && this.rodada !== v.partida * 1000 + v.rodada) {
      this.rodada = v.partida * 1000 + v.rodada;
      this.memoria = [valor(v.espiar[0]), MEDIA, valor(v.espiar[2])];
      this.pressa = 0;
    }
  }
  pior() { return this.memoria.indexOf(Math.max(...this.memoria)); }
  jogar(v) {
    if (v.fase !== 'jogando' || v.vez !== this.id) return null;
    const p = this.pior(), pior = this.memoria[p];
    if (v.passo === 'comprar') {
      const topo = v.topo ? valor(v.topo) : 99;
      if (topo <= 3 && topo < pior - 1) { this.memoria[p] = topo; return { t: 'pegar', pos: p }; }
      return { t: 'comprar' };
    }
    if (v.passo === 'escolher') {
      const c = valor(v.naMao);
      if (c < pior) { this.memoria[p] = c; return { t: 'trocar', pos: p }; }
      return { t: 'descartar' };
    }
    if (v.passo === 'encerrar') {
      const soma = this.memoria.reduce((a, b) => a + b, 0);
      if (soma <= this.ousadia + this.pressa) return { t: 'parar' };
      this.pressa += 0.9; // a cada volta fica mais tentado a parar
      return { t: 'passar' };
    }
    return null;
  }
}
