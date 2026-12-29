# Arte dos Buscadores — sprites

As receitas SVG dos sprites dos personagens moram aqui; os PNGs que
o jogo carrega ficam em `prototype/public/sprites/`.

## Regra da casa (decisão do Anderson, 29/12/2026)

Do jogo antigo (por turnos) vêm só os **conceitos** dos personagens —
identidade, paleta, traços que definem cada um. Os **moldes** de lá
(os desenhos e caminhos do `character-art.js`, o formato de retrato)
**não** são reusados: cada sprite é um desenho novo, na linguagem
vetorial modular da Retro Forge.

## O modelo: conjunto de vistas (decisão do Anderson, 29/12/2026)

O primeiro modelo rodava a vista de frente em 45° em 45° pra fazer
as 8 direções — e deixava o personagem **deitado** de lado e **de
cabeça pra baixo** pra cima. Aposentado. O modelo vigente é o
**conjunto de vistas** clássico: **três desenhos por avatar**
cobrindo as 8 direções do `facing`:

- **FRENTE** (`<avatar>-front.svg`) — usada nas direções sul, sudeste
  e sudoeste.
- **COSTAS** (`<avatar>-back.svg`) — norte, nordeste e noroeste: a
  parte de trás da cabeça (sem rosto), a mochila do traje inteira,
  a picareta na mão direita (que de costas aparece do lado direito
  de quem vê) e os marcadores de cada avatar por trás (a cauda da
  raposa, as asas do canário…).
- **PERFIL** (`<avatar>-profile.svg`) — o leste: o rosto de lado
  apontando pra direita (nariz/focinho/barba/bico), a picareta à
  frente. O **oeste** é o **espelho exato** do perfil: o gerador
  espelha o PNG do leste na horizontal — operação sem perda (os
  pixels só trocam de ordem). Espelhar o vetor foi tentado antes e
  medido: o librsvg não rasteriza o vetor espelhado como espelho
  exato do raster (~3–4% dos pixels diferem, franja de
  antialiasing); o detalhe está no `gerar-sprites.py`.

Quem traduz direção → vista é `prototype/src/realtime/sprites.js`
(`facingDirName` dá a direção de 8 ventos; `spritePath` resolve a
vista: `n/ne/nw → -n`, `s/se/sw → -s`, `e → -e`, `w → -w`).

## Arquivos

- `<avatar>-front.svg`, `<avatar>-back.svg`, `<avatar>-profile.svg`
  — as três receitas de cada avatar. Avatares: `human`, `fox`,
  `dwarf`, `canary`.
- `gerar-sprites.py` — gera os PNGs com a rota da Retro Forge
  (`retroforge.imagens.png_bytes` — resvg/librsvg, a mesma função
  do `gerar-sprites-palco`; o comando da Forge em si só opera
  dentro dos projetos dela, aqui ela entra como biblioteca) e
  **remove** os PNGs diagonais do modelo de rotação.

## Saída

`prototype/public/sprites/<avatar>-<vista>.png`, 256×256, com
`<vista>` em `n, e, s, w` — 16 arquivos.

## Uso no jogo

O sprite é desenhado centrado na posição do jogador, com **1,4u de
largura** (o corpo de colisão tem 0,7u). O conjunto carregado é o do
avatar da ficha de criação (`loadPlayerSprites` em `mine.js`, com o
humano pré-carregado no boot como padrão/retaguarda); a tela de
criação mostra a vista de frente (`<avatar>-s.png`) de cada avatar.
