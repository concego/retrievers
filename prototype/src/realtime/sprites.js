// sprites.js — Os sprites dos Buscadores (fatia dos avatares).
// As receitas SVG moram em prototype/art/ e os PNGs em
// prototype/public/sprites/. O modelo é o CONJUNTO DE VISTAS
// clássico: três desenhos por avatar — FRENTE, COSTAS e PERFIL —
// cobrindo as 8 direções do facing (o modelo anterior, de rodar a
// vista de frente, deixava o personagem deitado de lado e de
// cabeça pra baixo; decisão do designer, 29/12/2026). Este módulo
// é a ponte: dado o avatar e a direção do olhar (o vetor facing
// da simulação), diz qual arquivo desenhar. Só funções puras — a
// suíte de testes importa daqui.

export const SPRITE_AVATARS = ['human', 'fox', 'dwarf', 'canary'];
export const SPRITE_DIRS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];

// Na tela, x cresce pra direita (leste) e y pra baixo (sul): o ângulo
// atan2(y, x) varre as 8 direções em passos de 45°, começando no leste.
const DIRS_BY_ANGLE = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne'];

// O nome da direção (n, ne, e, se, s, sw, w, nw) de um vetor facing
// unitário — os 8 valores que a simulação produz (4 cardinais e 4
// diagonais normalizadas).
export function facingDirName(facing) {
  const step = Math.round(Math.atan2(facing.y, facing.x) / (Math.PI / 4));
  return DIRS_BY_ANGLE[((step % 8) + 8) % 8];
}

// A VISTA de cada direção: as diagonais caem na vista cardeal mais
// próxima — quem vai pra cima (n, ne, nw) é visto de COSTAS; quem
// vai pra baixo (s, se, sw), de FRENTE; leste é o PERFIL e oeste é
// o espelho exato do perfil (feito no gerador, sem perda).
const VIEW_BY_DIR = {
  n: 'n', ne: 'n', nw: 'n',
  s: 's', se: 's', sw: 's',
  e: 'e', w: 'w',
};

// O caminho público do PNG de um avatar numa direção.
export function spritePath(avatar, dir) {
  const view = VIEW_BY_DIR[dir] || 's';
  return `sprites/${avatar}-${view}.png`;
}
