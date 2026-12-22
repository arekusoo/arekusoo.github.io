# Valete

Jogo de cartas online em pixel art, para 2 a 10 pessoas, em celular (em pé) e tablet.

- **Página do jogo:** esta pasta, publicada pelo GitHub Pages.
- **Mesa online:** o servidor na Cloudflare (Worker + Durable Object, plano grátis), em `valete.aleexsoouza.workers.dev`. É ele que embaralha, guarda as cartas de cada um e conecta os celulares.

## Como as partes se ligam

- O endereço do servidor fica em `config.js`. Com `SERVIDOR` vazio, o link abre em modo treino, contra robôs, sem internet.
- O servidor é publicado a partir do repositório `arekusoo/valete`: cada mudança enviada para lá entra no ar sozinha. A pasta `servidor/` daqui é a mesma coisa, e o que está em `servidor/src/` (menos `index.js`) também é usado pelo treino. Mudou uma regra? Mude nos dois lugares.
- `#treino` no fim do link abre uma mesa contra robôs. `#teste` abre a mesa online também no computador, só para conferência.

## Regras

- Baralho de 52 cartas, sem coringas. Ás vale 1, números valem o que mostram, J vale 0, Q e K valem 10.
- Cada pessoa recebe 3 cartas viradas e vê só as dos cantos por 10 segundos.
- Na vez (30 segundos): compra do monte e decide se troca ou descarta, ou pega a carta de cima do descarte e troca.
- Da segunda volta em diante, depois de jogar, dá para apertar "Quero parar". Todas as cartas são reveladas.
- Menor soma vence e não acumula nada; os outros somam. No empate, vence quem parou; senão, quem tem a carta mais baixa; se ainda empatar, todos os empatados vencem.
- Quando alguém chega a 200 pontos a partida acaba e vence o menor placar.
- Quem começa é sorteado e depois roda na ordem da mesa. Se o monte acabar, o descarte é embaralhado.
- Quem cai é pulado e volta pelo mesmo link. Quem chega no meio assiste e entra na rodada seguinte com 0.

## Robôs

- "Jogar com robôs", na entrada, senta a pessoa com a Mola, a Pilha e a Lata. Só funciona com a mesa vazia; com alguém sentado, fica desligado.
- Cada amigo que chega entra no lugar de um robô na rodada seguinte: 1 pessoa joga com 3, 2 com 2, 3 com 1 e, de 4 em diante, sem nenhum. Sem gente na mesa, eles vão embora.
- Eles só sabem o que uma pessoa saberia: as cartas dos cantos no começo, a que compram e a de cima do descarte.
- Se todo mundo fechar o jogo, a partida congela e espera até 10 minutos (depois de 25 segundos, quem chegar já pode começar outra). Jogando só com robôs, quem perde uma vez não perde a seguinte: eles esperam.

Os tempos e limites ficam no começo de `servidor/src/sala.js`.

## Arquivos

| Pasta | O que tem |
|---|---|
| `img/` | Sprites em PNG, no tamanho original dos pixels (dá para editar no Aseprite ou Photoshop) |
| `arte/` | Scripts em Python que desenham os sprites; `python3 exporta.py` refaz a pasta `img/` |
| `js/` | Telas, animações, som e conexão |
| `servidor/src/sala.js` | Regras do jogo, usadas pelo servidor e pelo treino |
| `servidor/src/robo.js` | Como os robôs decidem cada jogada |

Fonte: Jersey 10, de Sarah Cadigan-Fried, licença SIL Open Font (`fonte/OFL.txt`).
