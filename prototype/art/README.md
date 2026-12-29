# Arte dos Buscadores — sprites

As receitas SVG dos sprites dos personagens moram aqui; os PNGs que
o jogo carrega ficam em `prototype/public/sprites/`.

## Regra da casa (decisão do Anderson, 29/12/2026)

Do jogo antigo (por turnos) vêm só os **conceitos** dos personagens —
identidade, paleta, traços que definem cada um. Os **moldes** de lá
(os desenhos e caminhos do `character-art.js`, o formato de retrato)
**não** são reusados: cada sprite é um desenho novo, em vista de
cima, na linguagem vetorial modular da Retro Forge.

## Arquivos

- `<avatar>.svg` — a receita base de cada avatar, olhando para o
  **sul**. Avatares: `human`, `fox`, `dwarf`, `canary`.
- `gerar-sprites.py` — gera os PNGs: envolve a base em rotações
  vetoriais de 45° em 45° e rasteriza com a rota da Retro Forge
  (`retroforge.imagens.png_bytes` — resvg/librsvg, a mesma função do
  `gerar-sprites-palco`; o comando da Forge em si só opera dentro
  dos projetos dela, aqui ela entra como biblioteca).

## Saída

`prototype/public/sprites/<avatar>-<direcao>.png`, 256×256, com
`<direcao>` em `n, ne, e, se, s, sw, w, nw` — 32 arquivos. No jogo,
quem traduz o vetor `facing` da simulação pro nome da direção é
`prototype/src/realtime/sprites.js` (`facingDirName`).

## Uso no jogo

O sprite é desenhado centrado na posição do jogador, com **1,0u de
largura** (o corpo de colisão tem 0,7u). Hoje só o conjunto do
**humano** é ligado (em `mine.js`); os outros três entram quando a
criação de personagem os oferecer.
