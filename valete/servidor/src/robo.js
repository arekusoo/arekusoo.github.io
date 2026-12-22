// A cabeça dos robôs que completam a mesa. Eles só sabem o que uma pessoa saberia:
// as duas cartas dos cantos no começo, a carta que compram na própria vez e a de cima do descarte.
// Aqui as cartas já chegam em pontos. A "cabeça" é um objeto simples porque fica guardada junto com a mesa.
const PALPITE = 6; // quanto ele imagina que vale uma carta que nunca viu

export const cabecaNova = (acaso) => ({ lembra: [PALPITE, PALPITE, PALPITE], ousadia: 4 + acaso * 5, pressa: 0 });

export function memorizar(cabeca, esquerda, direita) {
  cabeca.lembra = [esquerda, PALPITE, direita];
  cabeca.pressa = 0;
}

// Devolve a jogada no mesmo formato que o celular de uma pessoa mandaria.
export function jogada(cabeca, { passo, topo, naMao }) {
  const { lembra } = cabeca, pior = Math.max(...lembra), pos = lembra.indexOf(pior);
  if (passo === 'comprar') {
    if (topo !== null && topo <= 3 && topo < pior - 1) { lembra[pos] = topo; return { t: 'pegar', pos }; }
    return { t: 'comprar' };
  }
  if (passo === 'escolher') {
    if (naMao < pior) { lembra[pos] = naMao; return { t: 'trocar', pos }; }
    return { t: 'descartar' };
  }
  if (lembra.reduce((a, b) => a + b, 0) <= cabeca.ousadia + cabeca.pressa) return { t: 'parar' };
  cabeca.pressa += 0.9; // a cada volta fica mais tentado a parar
  return { t: 'passar' };
}
