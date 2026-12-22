# Valete

Jogo de cartas online em pixel art, para 2 a 10 pessoas, em celular (em pé) e tablet.

- **Página do jogo:** esta pasta, publicada pelo GitHub Pages.
- **Mesa online:** `servidor/`, publicada na Cloudflare (Worker + Durable Object, plano grátis). É ela que embaralha, guarda as cartas de cada um e conecta os celulares.

## Ligar a mesa online

1. Crie uma conta grátis em <https://dash.cloudflare.com/sign-up>.
2. Abra este link e siga os passos na tela (ele pede para conectar o GitHub):
   <https://deploy.workers.cloudflare.com/?url=https://github.com/arekusoo/arekusoo.github.io/tree/main/valete/servidor>
3. No fim aparece um endereço parecido com `valete.SEU-NOME.workers.dev`.
4. Coloque esse endereço em `config.js`, assim:
   `export const SERVIDOR = 'wss://valete.SEU-NOME.workers.dev/mesa';`

Enquanto `SERVIDOR` estiver vazio, o link abre em modo treino, contra robôs. O treino também abre com `#treino` no fim do link.

Quem preferir o terminal: `cd servidor`, `npm install`, `npx wrangler deploy`.

## Regras

- Baralho de 52 cartas, sem coringas. Ás vale 1, números valem o que mostram, J vale 0, Q e K valem 10.
- Cada pessoa recebe 3 cartas viradas e vê só as dos cantos por 10 segundos.
- Na vez (30 segundos): compra do monte e decide se troca ou descarta, ou pega a carta de cima do descarte e troca.
- Da segunda volta em diante, depois de jogar, dá para apertar "Quero parar". Todas as cartas são reveladas.
- Menor soma vence e não acumula nada; os outros somam. No empate, vence quem parou; senão, quem tem a carta mais baixa; se ainda empatar, todos os empatados vencem.
- Quando alguém chega a 200 pontos a partida acaba e vence o menor placar.
- Quem começa é sorteado e depois roda na ordem da mesa. Se o monte acabar, o descarte é embaralhado.
- Quem cai é pulado e volta pelo mesmo link. Quem chega no meio assiste e entra na rodada seguinte com 0.

Os tempos e limites ficam no começo de `servidor/src/sala.js`.

## Arquivos

| Pasta | O que tem |
|---|---|
| `img/` | Sprites em PNG, no tamanho original dos pixels (dá para editar no Aseprite ou Photoshop) |
| `arte/` | Scripts em Python que desenham os sprites; `python3 exporta.py` refaz a pasta `img/` |
| `js/` | Telas, animações, som e conexão |
| `servidor/src/sala.js` | Regras do jogo, usadas pelo servidor e pelo treino |

Fonte: Jersey 10, de Sarah Cadigan-Fried, licença SIL Open Font (`fonte/OFL.txt`).
