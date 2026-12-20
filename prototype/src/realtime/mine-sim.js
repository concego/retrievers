// mine-sim.js — Simulação pura da mina em tempo real (Fatias 1, 2 e 3
// da integração). Sem DOM, sem áudio, sem relógio: só dados e regras.
// NÍVEL 1 (Fatia 1): espaço ABERTO com ÁREAS ESCAVÁVEIS no chão —
// manchas de terra onde o Buscador pode cavar o chão sob os próprios
// pés (aperta o Espaço uma vez e a escavação segue sozinha até abrir
// o buraco). A saída está enterrada numa dessas áreas: cavar a célula
// dela a revela, e pisar nela (depois de sair e voltar) conclui.
// NÍVEL 2 (Fatia 2): salas e corredores com os verbos novos — QUEBRAR
// (Ctrl direito) parede quebrável, caixas e barris (contêineres:
// quebrou, o conteúdo cai; vazio fica em silêncio) e ABRIR (Enter) o
// baú, que não quebra. A saída do mapa 2 é uma PORTA visível desde o
// começo: célula SÓLIDA enquanto fechada (não se pisa numa porta) —
// abre com o Enter, como o baú, e abrir a porta conclui o nível.
// NÍVEL 3 (Fatia 3): o mapa de SISTEMAS — escavação com CONTEÚDO no
// chão e na ROCHA (moedas, elixires, armadilhas, sítios de tesouro),
// as cinco ARMADILHAS redesenhadas como SITUAÇÕES COM DURAÇÃO (fogo
// que queima a área, veneno que fica tóxico, gelo que congela,
// tremor que se espalha em onda e detona outras armadilhas), os
// ELIXIRES como decisão estratégica (teclas 1/2/3) e o MINIGAME de
// desenterrar tesouro (modelo Pokémon Reborn: cavar em volta expõe
// a peça; bater nela a danifica; o sítio pode desmoronar). As
// dimensões do mapa 3 são maiores (18×14): cada estado carrega as
// próprias dimensões (state.cols/rows/worldW/worldH).
// NÍVEL 4 (o EXAME, parte 4): o remix de tudo — escavação com
// conteúdo, atalho quebrável × corredor com contêineres, rochas,
// um sítio fora da rota, a situação do veneno na rota e, no fundo,
// a sala do guardião: o SLIME GRANDE (porte do combate da arena),
// o baú com A CHAVE e a PORTA DE SAÍDA TRANCADA. Sem aula nenhuma:
// é a prova. E aqui o combate morde de verdade — o dano de contato
// do slime pode zerar a vida (state.dead), e cair é reprovar.
// O estado é um objeto simples (plain data) e update() avança um
// passo fixo, devolvendo os eventos do passo.

// ---- Constantes de teste (valores v1 do documento de design) ----
export const COLS = 16; // células no eixo X (níveis 1 e 2)
export const ROWS = 12; // células no eixo Y (níveis 1 e 2)
export const CELL = 2; // unidades de mundo por célula
export const WORLD_WIDTH = COLS * CELL; // 32 unidades
export const WORLD_HEIGHT = ROWS * CELL; // 24 unidades

export const HARDNESS = 40; // dureza de cada célula escavável de chão
export const ROCK_HARDNESS = 60; // dureza da rocha (parede): mais funda
export const DIG_POWER = 10; // dureza removida por segundo cavando
export const DIG_DRAIN = 5; // energia por segundo enquanto cava
export const DIG_TICK_INTERVAL = 0.25; // segundos de escavação por "batida" sonora

export const PLAYER_MAX_HP = 100;
export const ENERGY_MAX = 100;
export const ENERGY_REGEN = 12; // energia por segundo descansando
export const REGEN_DELAY = 1.5; // segundos sem gastar até a energia voltar
export const EXHAUSTED_RECOVER = 30; // energia mínima para sair da exaustão
export const PLAYER_SPEED = 6; // unidades por segundo
export const PLAYER_SPEED_EXHAUSTED = 3; // exausto anda pela metade
export const PLAYER_RADIUS = 0.35;
export const PLAYER_STEP_DISTANCE = 1.1; // distância percorrida por passo
export const WALL_BUMP_COOLDOWN = 0.35; // segundos entre avisos de batida
export const SCRAPE_DISTANCE = 0.9; // distância DESLIZANDO por arrasto sonoro (o deslize se ouve)
const CONTACT_EPS = 0.03; // folga que ainda conta como ENCOSTADO (a mesma do 'object-touch')

// Golpe da picareta (Fatia 2; números v1 do documento de design):
export const SWING_DAMAGE = 10; // dano por golpe que acerta um objeto
export const SWING_COOLDOWN = 0.35; // segundos entre golpes
export const SWING_COST = 4; // energia por golpe (acertando ou não)
export const BREAKABLE_HP = 30; // parede quebrável: 3 golpes
export const CONTAINER_HP = 10; // caixa e barril: 1 golpe

// ---- O exame (parte 4): o SLIME GRANDE, porte da arena ----
// O comportamento é o da arena VALIDADA (sim.js): o ciclo de pulos
// pausa → avanço em direção ao Buscador, o passo sonoro por
// distância percorrida e o dano de contato com o fôlego dele. Os
// valores são os números v1 de combate do documento de design, na
// escala da mina: o golpe tira 10 (SWING_DAMAGE), o contato tira
// 12 e a vida do Buscador é 100. O guardião é a versão GRANDE do
// slime básico (30 de vida): 60 de vida = 6 golpes — provisório,
// é o guardião do exame. Diferente das armadilhas (que têm o piso
// de 1 do tutorial), o dano de COMBATE pode zerar a vida: cair no
// exame é reprovar — o mapa recomeça (quem consome a morte e
// recarrega o nível é o controlador).
export const SLIME_MAX_HP = 60; // o guardião: 6 golpes de 10
export const SLIME_SPEED = 2.4; // unidades por segundo ao avançar (o da arena)
export const SLIME_RADIUS = 0.7; // o corpo GRANDE do guardião
export const SLIME_PAUSE_TIME = 0.7; // segundos parado antes de avançar
export const SLIME_MOVE_TIME = 0.6; // segundos avançando (o "pulo")
export const SLIME_STEP_DISTANCE = 0.9; // distância percorrida por passo sonoro
export const SLIME_SIGHT_RANGE = 9; // distância em que o guardião acorda (a da arena)
export const SLIME_POST_ARRIVE = 0.15; // a esta distância do posto, ele encosta e dorme
export const CONTACT_DAMAGE = 12; // dano de contato (números v1)
export const CONTACT_COOLDOWN = 0.8; // segundos entre danos de contato

// ---- Fatia 3: armadilhas, elixires e o minigame de tesouro ----
// Danos-base das armadilhas: os do jogo antigo (dano 18, fogo 14,
// tremor 10 por acerto). O veneno e o fogo cobram POR SEGUNDO dentro
// da zona — são situações com duração, não eventos instantâneos.
export const TRAP_DAMAGE = 18; // armadilha de dano: instantâneo
export const TRAP_FIRE_BURST = 14; // fogo: a explosão inicial
export const TRAP_TREMOR_HIT = 10; // tremor: por célula que a onda acerta COM o jogador nela
export const FIRE_ZONE_SECONDS = 20; // quanto tempo a área fica queimando
export const FIRE_ZONE_DPS = 7; // vida por segundo dentro do fogo
export const FIRE_BURN_AT = 10; // aos 10s o fogo destrói o conteúdo das células da zona
export const POISON_ZONE_SECONDS = 20; // quanto tempo a área fica tóxica
export const POISON_ZONE_DPS = 3; // vida por segundo dentro do veneno
export const ICE_FREEZE_SECONDS = 30; // quanto tempo as células ficam congeladas
export const ICE_ENERGY_DPS = 4; // energia por segundo pisando em célula congelada
export const TREMOR_WAVE_STEP = 0.35; // segundos entre uma célula e outra da onda
export const TREMOR_CHAIN_DELAY = 0.3; // atraso da armadilha detonada pela onda
export const ELIXIR_DURATION = 15; // segundos de efeito de cada elixir
export const COLLAPSE_WALL_DAMAGE = 15; // desmoronamento de sítio de parede cai em quem cava
// Valores do tesouro por tier (os do jogo antigo): comum 10–15,
// incomum 25–35, raro 60–80.
export const TREASURE_VALUES = {
  1: { min: 10, spread: 6 },
  2: { min: 25, spread: 11 },
  3: { min: 60, spread: 21 },
};

// Tipos de célula:
// 'wall'       — parede sólida (a borda do mundo); bloqueia o movimento.
// 'floor'      — chão aberto, pisável, não escavável.
// 'diggable'   — terra escavável: pisável, e cavar em cima abre um buraco.
// 'dug'        — buraco já aberto: pisável, não cava de novo.
// 'exit'       — a saída (enterrada no nível 1, onde é um buraco que
//                se pisa; no nível 2 é uma PORTA: a célula carrega
//                isDoor e é SÓLIDA enquanto fechada — ver isSolid).
// 'breakable'  — parede quebrável (nível 2): sólida, tem HP, vira chão.
// 'crate'      — caixa (nível 2): contêiner quebrável, sólida, tem HP.
// 'barrel'     — barril (nível 2): contêiner quebrável, sólido, tem HP.
// 'chest'      — baú (nível 2): sólido, NÃO quebra; abre com Enter.
// 'chest-open' — baú já aberto: continua sólido, não abre de novo.
// 'rock'       — ROCHA (nível 3): célula de parede ESCAVÁVEL com o
//                Espaço, encostado nela — é sólida (ninguém pisa numa
//                parede), tem dureza própria (60) e pode esconder
//                conteúdo como o chão escavável. Cavada até o fim,
//                vira 'dug': uma ALCOVA pisável na linha do muro.
// Tipos sólidos para o movimento (encostou, o círculo para tocando):
const SOLID_TYPES = new Set(['wall', 'breakable', 'crate', 'barrel', 'chest', 'chest-open', 'rock']);
// Tipos que o golpe da picareta danifica (o baú está fora de propósito):
const BREAKABLE_TYPES = new Set(['breakable', 'crate', 'barrel']);
// Tipos INTERATIVOS que se anunciam por proximidade (evento
// 'near-object'): entrar no CAMPO DE VISÃO do Buscador com um deles
// merece um toque do material e, na primeira vez, o nome. Baú
// ABERTO está fora — já foi descoberto e esvaziado; parede comum
// também — ela se anuncia pela batida, como sempre.
const INTERACTIVE_TYPES = new Set(['breakable', 'crate', 'barrel', 'chest']);
// Tipos que disparam 'object-touch' ao encostar: os interativos e
// também o baú já aberto (continua sendo um objeto no caminho).
const TOUCH_TYPES = new Set([...INTERACTIVE_TYPES, 'chest-open']);
// Campo de visão do Buscador: distância do centro do jogador ao
// centro da célula do objeto (unidades de mundo). É o modelo do mod
// de PoE2 que o designer aprovou: tudo que é interativo se anuncia
// na BORDA do campo de visão — o jogador pode ir até o objeto ou
// desviar dele, sabendo que ele está lá. Dentro desse raio, a
// simulação também mantém state.objectsInView (a lista viva dos
// objetos visíveis), que o controlador usa para os bips repetidos.
export const VIEW_RADIUS = 6.0;
// Histerese do ANÚNCIO de proximidade (correção A, 19/12/2026):
// entrar a VIEW_RADIUS anuncia — TODA entrada, não só a primeira
// (regra do designer: "se o jogador quiser ficar saindo e voltando
// pra ouvir algo, é escolha do jogador"). O rearme é sair de
// verdade: o alvo só sai do conjunto de anunciados além de
// VIEW_RADIUS + ANNOUNCE_HYSTERESIS, para a borda do raio não
// virar metralhadora de anúncios a cada passo de vai-e-volta.
export const ANNOUNCE_HYSTERESIS = 0.3;
// Alcance do Enter para o baú: baú é GRANDE — estando a até esta
// distância do centro dele, o Enter abre, de qualquer direção.
export const CHEST_REACH = 1.9;
// Alcance do golpe contra OBJETOS: a picareta procura o objeto
// quebrável mais próximo dentro deste raio — nada de exigir a
// célula exata na mira para quebrar uma caixa (o baú continua fora:
// baú não quebra, e golpe nele é golpe no vazio).
export const OBJECT_REACH = 1.9;

const DIGGABLE_PATCHES = [
  // Manchas de terra escavável (col, row), em quatro cantos do nível.
  { col: 2, row: 9 }, { col: 3, row: 9 }, { col: 2, row: 10 }, { col: 3, row: 10 }, // A: ensino, perto do nascimento
  { col: 6, row: 5 }, { col: 7, row: 5 }, { col: 8, row: 5 }, { col: 6, row: 6 }, { col: 7, row: 6 }, { col: 8, row: 6 }, // B
  { col: 11, row: 7 }, { col: 12, row: 7 }, { col: 13, row: 7 }, { col: 11, row: 8 }, { col: 12, row: 8 }, { col: 13, row: 8 }, { col: 11, row: 9 }, { col: 12, row: 9 }, { col: 13, row: 9 }, // C
  { col: 12, row: 2 }, { col: 13, row: 2 }, { col: 14, row: 2 }, { col: 12, row: 3 }, { col: 13, row: 3 }, { col: 14, row: 3 }, // D: guarda a saída
];
// A saída está enterrada na célula (13, 2), dentro da mancha D.
const EXIT_CELL = { col: 13, row: 2 };
// Nascimento: chão aberto na coluna 1 (x = 3), ao lado da mancha A.
const SPAWN = { x: 3, y: 20 };

// ---- Nível 2: salas, corredores e contêineres (mapa em dados) ----
// Três salas separadas por dois muros verticais (colunas 5 e 10):
// - Muro A (coluna 5): a PAREDE QUEBRÁVEL na linha 2 é o atalho entre
//   o nascimento e a sala do meio; a passagem aberta fica no sul
//   (linha 9) — quebrar é rápido, rodear é o caminho longo.
// - Muro B (coluna 10): passagem aberta no norte (linha 1).
// Conteúdos FIXOS do mapa (decisão da fatia): caixa A = 12 moedas,
// barril A = 15 moedas, baú = 30 moedas; os outros três contêineres
// estão vazios (e vazio, pela regra do designer, fica em silêncio).
const LEVEL2 = {
  spawn: { x: 3, y: 5 }, // sala oeste, olhando para o leste
  facing: { x: 1, y: 0 },
  exit: { col: 14, row: 6 }, // visível desde o começo, no fim da sala leste
  walls: [
    // Muro A (coluna 5), exceto a quebrável (linha 2) e a passagem (linha 9):
    { col: 5, row: 1 }, { col: 5, row: 3 }, { col: 5, row: 4 }, { col: 5, row: 5 },
    { col: 5, row: 6 }, { col: 5, row: 7 }, { col: 5, row: 8 }, { col: 5, row: 10 },
    // Muro B (coluna 10), exceto a passagem no norte (linha 1):
    { col: 10, row: 2 }, { col: 10, row: 3 }, { col: 10, row: 4 }, { col: 10, row: 5 },
    { col: 10, row: 6 }, { col: 10, row: 7 }, { col: 10, row: 8 }, { col: 10, row: 9 },
    { col: 10, row: 10 },
    // O recanto do baú, no canto sul da sala do meio:
    { col: 8, row: 9 }, { col: 9, row: 9 },
  ],
  breakables: [{ col: 5, row: 2 }],
  crates: [
    { col: 7, row: 3, coins: 12 }, // caixa A — sala do meio
    { col: 2, row: 9, coins: 0 }, // caixa B — sala oeste, vazia
    { col: 8, row: 7, coins: 0 }, // caixa C — sala do meio, vazia
  ],
  barrels: [
    { col: 12, row: 3, coins: 15 }, // barril A — sala leste
    { col: 3, row: 4, coins: 0 }, // barril B — sala oeste, vazio
  ],
  chest: { col: 9, row: 10, coins: 30 },
  diggable: [
    { col: 12, row: 9 }, { col: 13, row: 9 }, { col: 12, row: 10 }, { col: 13, row: 10 },
  ],
};

// ---- Criação do estado ----

function createCell(col, row, cols = COLS, rows = ROWS) {
  // hp: resistência dos objetos quebráveis; coins: conteúdo dos contêineres.
  // isDoor: a célula é uma porta fechada (a saída dos mapas 2 e 3) —
  // sólida para o movimento e flanco de parede para o scanner.
  // maxHardness: a dureza cheia da célula escavável (chão 40, rocha
  // 60) — o progresso da escavação se mede contra ela.
  // content (Fatia 3): o que a escavação esconde — null ou
  // { type:'coins', amount } / { type:'elixir', elixir } /
  // { type:'trap', trap, triggered } / { type:'site', tier } /
  // { type:'empty' }. Só existe em células escaváveis do mapa 3.
  // revealed: o tremor já mostrou o conteúdo desta célula.
  // frozenUntil: instante (state.time) até o qual a célula está
  // congelada pela armadilha de gelo; 0 = não está.
  // site/siteResolved: o sítio de tesouro aberto nesta célula e se
  // ele já se resolveu (extraído ou desmoronado).
  const base = {
    hardness: 0, maxHardness: HARDNESS, hp: 0, coins: 0,
    isExit: false, isDoor: false, content: null, revealed: false,
    frozenUntil: 0, site: null, siteResolved: false,
    hasKey: false, // o baú guarda A CHAVE (só o do exame, mapa 4)
  };
  const isBorder = col === 0 || row === 0 || col === cols - 1 || row === rows - 1;
  if (isBorder) return { ...base, type: 'wall' };
  return { ...base, type: 'floor' };
}

function createPlayer(spawn, facing) {
  return {
    x: spawn.x,
    y: spawn.y,
    // A característica do Buscador: o TRAJE de mineiro (suit).
    // É ele que troca o congelamento em chão gelado pela
    // DRENAGEM DE ENERGIA — o traje segura o frio, não o esforço
    // (ver o bloco do frio em update). Criatura sem traje e sem
    // ser nativa do gelo CONGELA no lugar: enemyFrozenByGround.
    traits: { suit: true },
    hp: PLAYER_MAX_HP,
    energy: ENERGY_MAX,
    exhausted: false,
    facing: { x: facing.x, y: facing.y },
    stepAccum: 0, // distância acumulada rumo ao próximo passo
    scrapeAccum: 0, // distância acumulada DESLIZANDO rumo ao próximo arrasto
    sliding: false, // está deslizando neste passo? (contato + avanço tangencial)
    bumpTimer: 0, // tempo restante até poder avisar outra batida
    sinceSpend: REGEN_DELAY, // tempo desde o último gasto de energia
    digging: null, // escavação em andamento ({ col, row }) ou null
    digAccum: 0, // tempo acumulado cavando a célula atual (para os ticks)
    swingTimer: 0, // tempo restante do intervalo entre golpes
    touchKey: null, // célula de objeto em contato ("col,row") ou null
    cell: cellOf(spawn.x, spawn.y), // célula ocupada (para detectar entradas)
  };
}

function emptyGrid(cols = COLS, rows = ROWS) {
  const grid = [];
  for (let row = 0; row < rows; row++) {
    const line = [];
    for (let col = 0; col < cols; col++) line.push(createCell(col, row, cols, rows));
    grid.push(line);
  }
  return grid;
}

// Campos comuns da Fatia 3 em TODOS os níveis (nos mapas 1 e 2 eles
// nascem zerados e inertes): as dimensões próprias do nível, os
// elixires do Buscador, os efeitos ativos, as zonas de armadilha em
// curso, as ondas de tremor, as detonações em cadeia agendadas, o
// nível da picareta (fixo em 1 por enquanto) e o minigame aberto.
function systemsBase(cols, rows) {
  return {
    cols,
    rows,
    worldW: cols * CELL,
    worldH: rows * CELL,
    elixirs: { salamander: 0, bear: 0, horse: 0 },
    effects: { salamander: 0, bear: 0, horse: 0 }, // instante em que cada efeito acaba (0 = inativo)
    zones: [], // { kind:'fire'|'poison', cells:[{col,row}], expiresAt, burnAt?, burned? }
    zoneAccum: { fire: 0, poison: 0 }, // dano fracionado acumulado das zonas (no Buscador)
    enemyZoneAccum: { fire: 0, poison: 0 }, // o mesmo acúmulo, para o guardião nas zonas
    tremorWaves: [], // { cells:[{col,row}], index, nextAt }
    pendingTraps: [], // { at, col, row } — detonações em cadeia do tremor
    pickaxeLevel: 1,
    minigame: null, // { col, row, cursor:{c,r} } enquanto o minigame roda
    // O exame (mapa 4): o inimigo do nível (o slime grande) ou null
    // nos mapas sem combate; a chave da porta no bolso do Buscador;
    // e a morte em combate (só o combate zera a vida — ver
    // hurtPlayerCombat). Nos mapas 1–3 os três nascem inertes.
    enemy: null, // { x, y, hp, alive, awake, killMode, postX, postY, phase, phaseTimer, contactTimer, stepAccum, traits, frozen }
    hasKey: false,
    dead: false,
    // Rochas escaváveis dentro do campo de visão NESTE passo:
    // [{ col, row, x, y }] — a lista viva paralela à objectsInView,
    // recalculada a cada update(); é ela que alimenta os bips
    // repetidos da rocha no controlador, e a ENTRADA da rocha no
    // conjunto state.announcedRocks é o evento 'near-rock'.
    rocksInView: [],
  };
}

// Cria o estado de um nível do tutorial: 1 = a mina escavável da
// Fatia 1 (layout intocado); 2 = o mapa de quebrar e abrir da Fatia 2;
// 3 = o mapa de sistemas da Fatia 3.
export function createMineState(level = 1) {
  if (level === 2) return createLevel2State();
  if (level === 3) return createLevel3State();
  if (level === 4) return createLevel4State();
  const grid = emptyGrid();
  for (const { col, row } of DIGGABLE_PATCHES) {
    grid[row][col].type = 'diggable';
    grid[row][col].hardness = HARDNESS;
  }
  const exitCell = grid[EXIT_CELL.row][EXIT_CELL.col];
  exitCell.isExit = true; // nasce 'diggable' como as vizinhas; cavar a revela

  return {
    level: 1,
    time: 0,
    complete: false,
    coins: 0, // moedas recolhidas no nível
    ...systemsBase(COLS, ROWS),
    grid,
    exit: { col: EXIT_CELL.col, row: EXIT_CELL.row, revealed: false, armed: false, buried: true },
    player: createPlayer(SPAWN, { x: 0, y: -1 }), // nasce olhando para o norte
    // Descoberta de objetos (Fatia 2): o que já foi descoberto nesta
    // corrida do nível — chaves "nível:col,row", para nunca vazar
    // entre níveis.
    discoveredObjects: {},
    // Conjuntos de proximidade JÁ anunciados (objetos e rochas):
    // a chave entra ao cruzar VIEW_RADIUS (e o anúncio dispara) e
    // só sai além de VIEW_RADIUS + ANNOUNCE_HYSTERESIS — é o que
    // faz o anúncio se repetir a cada ENTRADA, sem travar na
    // primeira vez (ver os blocos de campo de visão no update()).
    announcedObjects: {},
    announcedRocks: {},
    // Objetos interativos dentro do campo de visão NESTE passo:
    // [{ kind, col, row, x, y }] — recalculado a cada update(); o
    // controlador o lê para os bips repetidos de proximidade.
    objectsInView: [],
  };
}

// Compatibilidade com a Fatia 1: createState() é o nível 1.
export function createState() {
  return createMineState(1);
}

function createLevel2State() {
  const grid = emptyGrid();
  for (const { col, row } of LEVEL2.walls) grid[row][col].type = 'wall';
  for (const { col, row } of LEVEL2.breakables) {
    grid[row][col].type = 'breakable';
    grid[row][col].hp = BREAKABLE_HP;
  }
  for (const { col, row, coins } of LEVEL2.crates) {
    grid[row][col].type = 'crate';
    grid[row][col].hp = CONTAINER_HP;
    grid[row][col].coins = coins;
  }
  for (const { col, row, coins } of LEVEL2.barrels) {
    grid[row][col].type = 'barrel';
    grid[row][col].hp = CONTAINER_HP;
    grid[row][col].coins = coins;
  }
  const chest = grid[LEVEL2.chest.row][LEVEL2.chest.col];
  chest.type = 'chest';
  chest.coins = LEVEL2.chest.coins;
  for (const { col, row } of LEVEL2.diggable) {
    grid[row][col].type = 'diggable';
    grid[row][col].hardness = HARDNESS;
  }
  const exitCell = grid[LEVEL2.exit.row][LEVEL2.exit.col];
  exitCell.type = 'exit';
  exitCell.isExit = true;
  exitCell.isDoor = true; // a saída do mapa 2 é uma PORTA (ver isSolid)

  return {
    level: 2,
    time: 0,
    complete: false,
    coins: 0,
    ...systemsBase(COLS, ROWS),
    grid,
    // Saída visível desde o começo: nasce REVELADA (conhecida), então
    // o farol sonoro dela toca desde o começo: o farol segue o
    // "revealed", não o "buried" — saída conhecida tem farol, esteja
    // ela enterrada ou à vista. Mas pisar NÃO conclui mais: a célula
    // é uma porta sólida, e quem conclui é o Enter ao lado dela (ver
    // o bloco de interagir). O campo "armed" segue a regra do nível 1
    // e aqui fica inerte — ninguém fica em pé em cima de uma porta.
    exit: { col: LEVEL2.exit.col, row: LEVEL2.exit.row, revealed: true, armed: true, buried: false },
    player: createPlayer(LEVEL2.spawn, LEVEL2.facing),
    discoveredObjects: {},
    announcedObjects: {},
    announcedRocks: {},
    objectsInView: [],
  };
}

// ---- Nível 3: o mapa de SISTEMAS (Fatia 3) ----
// Mapa maior (18×14) e SINUOSO: três faixas de salas separadas por
// dois muros verticais (colunas 6 e 12) e um muro horizontal (linha
// 9), com brechas que obrigam o caminho em zigue-zague. Os bolsões
// vêm em sequência, um sistema por vez:
// 1. SALA DE ENTRADA (oeste, norte): o Armando entrega o kit de
//    elixires (1 de cada — o estado nasce com eles).
// 2. BOLSO DO CHÃO (oeste, meio): mancha escavável de três células —
//    moedas, armadilha de DANO e uma vazia. A aula do conteúdo: cavar
//    agora ESCONDE coisas, e nem toda coisa é boa.
// 3. BOLSO DA ROCHA (sala do meio): três ROCHAS na linha do Muro B —
//    elixir do urso, armadilha de TREMOR (a onda revela as rochas
//    vizinhas) e moedas. Parede também se cava, encostado nela.
// 4. BOLSO DO FOGO (leste, norte): mancha com a armadilha de FOGO e,
//    VIZINHA dela (dentro da futura zona), um elixir do cavalo e
//    moedas — vale correr contra a queima (10s) ou gastar a
//    salamandra do kit.
// 5. BOLSO DO GELO (leste, sul): armadilha de GELO ao lado da célula
//    boa (moedas): disparou, a boa congela junto — é o elixir do
//    urso (o do kit ou o da rocha) que destrava a escavação.
// 6. BOLSO DO VENENO (centro, sul): a mancha fica na rota direta
//    para a antecâmara da porta; a armadilha de VENENO no meio dela
//    deixa a área tóxica por 20s — esperar, dar a volta ou cruzar
//    com o elixir do cavalo.
// 7. O SÍTIO (sudoeste): a célula de TESOURO garantida (tier 1, sítio
//    de chão 4×4) — a aula do minigame — com moedas e uma vazia ao
//    lado.
// 8. A PORTA (sudoeste, sul): a saída é uma porta como a do mapa 2 —
//    sólida, Enter ao lado abre, abrir conclui.
const LEVEL3_COLS = 18;
const LEVEL3_ROWS = 14;
const LEVEL3 = {
  spawn: { x: 3, y: 3 }, // centro da célula (1,1), sala de entrada
  facing: { x: 1, y: 0 },
  exit: { col: 4, row: 12 }, // a porta, no sul da sala do sítio
  walls: [
    // Muro A (coluna 6), exceto as brechas nas linhas 6 e 10:
    ...[1, 2, 3, 4, 5, 7, 8, 9, 11, 12].map((row) => ({ col: 6, row })),
    // Muro B (coluna 12), exceto as brechas nas linhas 2, 8 e 11 e
    // as ROCHAS nas linhas 4, 5 e 6 (elas entram como 'rock' abaixo):
    ...[1, 3, 7, 9, 10, 12].map((row) => ({ col: 12, row })),
    // O reforço atrás das rochas (coluna 13, linhas 3–7): cavar a
    // rocha abre uma ALCOVA na linha do muro, nunca uma passagem —
    // atrás da alcova continua parede.
    ...[3, 4, 5, 6, 7].map((row) => ({ col: 13, row })),
    // Muro horizontal (linha 9), exceto a brecha na coluna 14:
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16].map((col) => ({ col, row: 9 })),
  ],
  // Rochas do Muro B (conteúdo escondido, como no chão):
  rocks: [
    { col: 12, row: 4, content: { type: 'elixir', elixir: 'bear' } },
    { col: 12, row: 5, content: { type: 'trap', trap: 'tremor' } },
    { col: 12, row: 6, content: { type: 'coins' } },
  ],
  // Manchas de chão escavável com conteúdo (bolsões 2, 4, 5, 6 e 7):
  patches: [
    // Bolso do chão (oeste):
    { col: 2, row: 6, content: { type: 'coins' } },
    { col: 3, row: 6, content: { type: 'trap', trap: 'damage' } },
    { col: 4, row: 6, content: { type: 'empty' } },
    // Bolso do fogo (leste, norte):
    { col: 14, row: 4, content: { type: 'trap', trap: 'fire' } },
    { col: 15, row: 4, content: { type: 'elixir', elixir: 'horse' } },
    { col: 14, row: 5, content: { type: 'empty' } },
    { col: 15, row: 5, content: { type: 'coins' } },
    // Bolso do gelo (leste, sul):
    { col: 13, row: 11, content: { type: 'empty' } },
    { col: 14, row: 11, content: { type: 'trap', trap: 'ice' } },
    { col: 15, row: 11, content: { type: 'coins' } },
    // Bolso do veneno (centro, sul):
    { col: 9, row: 10, content: { type: 'coins' } },
    { col: 9, row: 11, content: { type: 'trap', trap: 'poison' } },
    { col: 9, row: 12, content: { type: 'empty' } },
    // O sítio (sudoeste):
    { col: 2, row: 11, content: { type: 'site', tier: 1 } },
    { col: 3, row: 11, content: { type: 'coins' } },
    { col: 4, row: 11, content: { type: 'empty' } },
  ],
};

function makeContent(spec) {
  // Materializa o conteúdo de uma célula do mapa 3: as moedas rolam
  // o valor na criação (3 + 0..5, a faixa do jogo antigo); a
  // armadilha nasce desarmada e sem ter disparado.
  if (!spec) return null;
  if (spec.type === 'coins') return { type: 'coins', amount: 3 + Math.floor(Math.random() * 6) };
  if (spec.type === 'trap') return { type: 'trap', trap: spec.trap, triggered: false, chainQueued: false };
  if (spec.type === 'elixir') return { type: 'elixir', elixir: spec.elixir };
  if (spec.type === 'site') return { type: 'site', tier: spec.tier };
  return { type: 'empty' };
}

function createLevel3State() {
  const grid = emptyGrid(LEVEL3_COLS, LEVEL3_ROWS);
  for (const { col, row } of LEVEL3.walls) grid[row][col].type = 'wall';
  for (const { col, row, content } of LEVEL3.rocks) {
    const cell = grid[row][col];
    cell.type = 'rock';
    cell.hardness = ROCK_HARDNESS;
    cell.maxHardness = ROCK_HARDNESS;
    cell.content = makeContent(content);
  }
  for (const { col, row, content } of LEVEL3.patches) {
    const cell = grid[row][col];
    cell.type = 'diggable';
    cell.hardness = HARDNESS;
    cell.maxHardness = HARDNESS;
    cell.content = makeContent(content);
  }
  const exitCell = grid[LEVEL3.exit.row][LEVEL3.exit.col];
  exitCell.type = 'exit';
  exitCell.isExit = true;
  exitCell.isDoor = true; // a saída do mapa 3 também é uma PORTA

  const state = {
    level: 3,
    time: 0,
    complete: false,
    coins: 0,
    ...systemsBase(LEVEL3_COLS, LEVEL3_ROWS),
    grid,
    // Porta conhecida desde o começo (como no mapa 2): farol desde o
    // começo, conclusão pelo Enter ao lado dela.
    exit: { col: LEVEL3.exit.col, row: LEVEL3.exit.row, revealed: true, armed: true, buried: false },
    player: createPlayer(LEVEL3.spawn, LEVEL3.facing),
    discoveredObjects: {},
    announcedObjects: {},
    announcedRocks: {},
    objectsInView: [],
  };
  // O kit do Armando: um elixir de cada, entregue na abertura.
  state.elixirs = { salamander: 1, bear: 1, horse: 1 };
  return state;
}

// ---- Nível 4: o EXAME (parte 4 do tutorial) ----
// Um REMIX de tudo que os mapas 1–3 ensinaram, SEM aula nenhuma:
// é a prova. O mapa corre de oeste a leste em três faixas, como o
// mapa 2, com os sistemas da Fatia 3 misturados no caminho:
// 1. ENTRADA (oeste): a mancha de chão de sempre — moedas, um
//    elixir e uma armadilha de dano. O elixir é o do CAVALO, e ele
//    é ACHADO aqui, não entregue: elixir no exame é conteúdo de
//    escavação, como no jogo de verdade.
// 2. O ATALHO E O CAMINHO LONGO (Muro A, coluna 5): a parede
//    QUEBRÁVEL na linha 5 é o atalho — quebrou, atravessou. A
//    passagem aberta no sul (linha 9) é o caminho longo, e o
//    corredor sul da faixa do meio tem caixas e barris: risco e
//    recompensa, a lição do mapa 2 cobrada sem repetir a aula.
// 3. AS ROCHAS (faixa do meio, norte): uma linha de muro com
//    respaldo — três rochas, UMA com moedas e duas vazias. Parede
//    também se cava no exame, encostado nela, como no mapa 3.
// 4. O SÍTIO (leste, norte): um tesouro tier 1 FORA da rota —
//    recompensa de quem explora, não pedágio de quem passa.
// 5. A SITUAÇÃO (rota sul do leste): a mancha na rota da sala do
//    guardião guarda a armadilha de VENENO — cavou, a área fica
//    tóxica por 20s bem na boca da sala. O elixir do cavalo achado
//    na entrada é a ferramenta; esperar o ar clarear é a outra.
// 6. A SALA DO GUARDIÃO (leste, sul): o SLIME GRANDE espera
//    COLADO NO BAÚ — o posto dele é a célula ao lado do baú, para
//    o baú não ser saqueado sem enfrentá-lo (apresentação do
//    guardião, 20/12/2026). Lá dentro estão o BAÚ (com A CHAVE,
//    não moedas) e a PORTA DE SAÍDA TRANCADA. Combate, interação
//    e saída trancada, juntos: matar o guardião, abrir o baú,
//    destrancar a porta.
// A porta nasce TRANCADA (exit.locked): o Enter ao lado dela sem a
// chave só ouve a trava (evento 'door-locked'); com a chave, o
// Enter destranca e conclui (evento 'door-unlocked'). A vida e a
// energia restauram ao entrar, como entre todos os mapas — e os
// elixires NÃO: o exame não entrega kit nenhum.
const LEVEL4 = {
  spawn: { x: 3, y: 7 }, // centro da célula (1,3), faixa de entrada
  facing: { x: 1, y: 0 },
  exit: { col: 14, row: 9 }, // a porta trancada, na sala do guardião
  slime: { col: 12, row: 10 }, // o guardião, COLADO no baú: sem enfrentá-lo, sem chave
  walls: [
    // Muro A (coluna 5), exceto a quebrável (linha 5) e a passagem (linha 9):
    ...[1, 2, 3, 4, 6, 7, 8, 10].map((row) => ({ col: 5, row })),
    // Muro B (coluna 10), exceto a passagem no meio (linha 5):
    ...[1, 2, 3, 4, 6, 7, 8, 9, 10].map((row) => ({ col: 10, row })),
    // O respaldo das rochas (linha 2, colunas 6–9): cavar a rocha
    // abre uma ALCOVA na linha do muro, nunca uma passagem.
    ...[6, 7, 8, 9].map((col) => ({ col, row: 2 })),
    // A ponta leste da linha das rochas (linha 3) é parede comum:
    { col: 9, row: 3 },
    // A parede norte da sala do guardião (linha 8), exceto a boca
    // da sala na coluna 11:
    { col: 12, row: 8 }, { col: 13, row: 8 }, { col: 14, row: 8 },
  ],
  breakables: [{ col: 5, row: 5 }],
  crates: [
    { col: 7, row: 9, coins: 12 }, // o corredor longo paga: caixa com moedas
    { col: 9, row: 9, coins: 0 }, // caixa vazia — vazio fica em silêncio
  ],
  barrels: [
    { col: 8, row: 8, coins: 15 }, // barril com moedas, no corredor sul
  ],
  // O baú do exame guarda A CHAVE da porta (hasKey), não moedas.
  chest: { col: 11, row: 10, coins: 0 },
  // Rochas da linha 3 (conteúdo escondido, como no mapa 3):
  rocks: [
    { col: 6, row: 3, content: { type: 'empty' } },
    { col: 7, row: 3, content: { type: 'coins' } },
    { col: 8, row: 3, content: { type: 'empty' } },
  ],
  // Manchas de chão escavável com conteúdo:
  patches: [
    // A entrada: moedas, o elixir do cavalo e a armadilha de dano.
    { col: 2, row: 2, content: { type: 'coins' } },
    { col: 3, row: 2, content: { type: 'elixir', elixir: 'horse' } },
    { col: 2, row: 3, content: { type: 'trap', trap: 'damage' } },
    // O recanto do sítio (leste, norte): o tesouro e a companhia dele.
    { col: 12, row: 2, content: { type: 'site', tier: 1 } },
    { col: 13, row: 2, content: { type: 'coins' } },
    { col: 13, row: 3, content: { type: 'empty' } },
    // A situação na rota do guardião: moedas de isca, o VENENO e uma vazia.
    { col: 12, row: 6, content: { type: 'coins' } },
    { col: 12, row: 7, content: { type: 'trap', trap: 'poison' } },
    { col: 13, row: 7, content: { type: 'empty' } },
  ],
};

function createLevel4State() {
  const grid = emptyGrid();
  for (const { col, row } of LEVEL4.walls) grid[row][col].type = 'wall';
  for (const { col, row } of LEVEL4.breakables) {
    grid[row][col].type = 'breakable';
    grid[row][col].hp = BREAKABLE_HP;
  }
  for (const { col, row, coins } of LEVEL4.crates) {
    grid[row][col].type = 'crate';
    grid[row][col].hp = CONTAINER_HP;
    grid[row][col].coins = coins;
  }
  for (const { col, row, coins } of LEVEL4.barrels) {
    grid[row][col].type = 'barrel';
    grid[row][col].hp = CONTAINER_HP;
    grid[row][col].coins = coins;
  }
  const chest = grid[LEVEL4.chest.row][LEVEL4.chest.col];
  chest.type = 'chest';
  chest.coins = LEVEL4.chest.coins;
  chest.hasKey = true; // o baú do exame guarda a chave da porta
  for (const { col, row, content } of LEVEL4.rocks) {
    const cell = grid[row][col];
    cell.type = 'rock';
    cell.hardness = ROCK_HARDNESS;
    cell.maxHardness = ROCK_HARDNESS;
    cell.content = makeContent(content);
  }
  for (const { col, row, content } of LEVEL4.patches) {
    const cell = grid[row][col];
    cell.type = 'diggable';
    cell.hardness = HARDNESS;
    cell.maxHardness = HARDNESS;
    cell.content = makeContent(content);
  }
  const exitCell = grid[LEVEL4.exit.row][LEVEL4.exit.col];
  exitCell.type = 'exit';
  exitCell.isExit = true;
  exitCell.isDoor = true; // a saída do exame também é uma PORTA

  const slimePos = cellToWorld(LEVEL4.slime.col, LEVEL4.slime.row);
  return {
    level: 4,
    time: 0,
    complete: false,
    coins: 0,
    ...systemsBase(COLS, ROWS),
    grid,
    // Porta conhecida desde o começo (farol, como nos mapas 2 e 3)
    // — mas TRANCADA: abrir pede a chave do baú da sala do guardião.
    exit: {
      col: LEVEL4.exit.col, row: LEVEL4.exit.row,
      revealed: true, armed: true, buried: false, locked: true,
    },
    player: createPlayer(LEVEL4.spawn, LEVEL4.facing),
    // O guardião: o slime grande da arena, na escala da mina —
    // nasce dormindo COLADO no baú da sala dele e acorda quando o
    // Buscador entra no alcance da vista dele (SLIME_SIGHT_RANGE).
    enemy: {
      x: slimePos.x,
      y: slimePos.y,
      hp: SLIME_MAX_HP,
      alive: true,
      awake: false,
      phase: 'pause',
      phaseTimer: SLIME_PAUSE_TIME,
      contactTimer: 0,
      stepAccum: 0,
      // O POSTO e o MODO KILL (o comportamento da guardiã,
      // especificação do designer — ver updateEnemy): o posto é a
      // célula onde ele nasce, a que ele guarda — perdido o
      // Buscador de vista, é para cá que ele volta e dorme de
      // novo. O modo kill nasce desligado: liga quando o Buscador
      // pega a chave do baú (ver o bloco do baú em update).
      postX: slimePos.x,
      postY: slimePos.y,
      killMode: false,
      // As CARACTERÍSTICAS da criatura (o princípio do designer):
      // o guardião NÃO é nativo do gelo — em chão congelado ele
      // congela no lugar (enemyFrozenByGround). Um inimigo nativo
      // do gelo nasce com iceNative: true e é imune pela MESMA
      // checagem. frozen é o estado vivo: está congelado agora?
      traits: { iceNative: false },
      frozen: false,
    },
    discoveredObjects: {},
    announcedObjects: {},
    announcedRocks: {},
    objectsInView: [],
  };
}

// ---- Utilidades internas ----

function cellAt(grid, col, row) {
  if (col < 0 || row < 0 || row >= grid.length || col >= grid[0].length) return null;
  return grid[row][col];
}

function cellOf(x, y) {
  return { col: Math.floor(x / CELL), row: Math.floor(y / CELL) };
}

// A ÚNICA conversão de célula para mundo: o centro da célula em
// unidades de mundo. TODA posição que sai da simulação nasce aqui —
// e no controlador, toda posição entregue à camada de áudio passa
// por ela. Coordenada de célula crua (col, row) entregue como se
// fosse mundo nasceria no lugar errado do mapa e o som apontaria
// para onde não deve (auditoria de áudio da rodada de correções A,
// 19/12/2026: a varredura de TODOS os pontos de chamada confirmou
// que é esta a conversão certa — centro da célula, vezes CELL).
export function cellToWorld(col, row) {
  return { x: (col + 0.5) * CELL, y: (row + 0.5) * CELL };
}

function isSolid(grid, col, row) {
  const cell = cellAt(grid, col, row);
  // Fora da grade conta como parede; a PORTA fechada (isDoor) também
  // é sólida — porta não é chão, não se atravessa nem se pisa nela.
  return !cell || SOLID_TYPES.has(cell.type) || cell.isDoor;
}

// ---- Linha de visão: o som NÃO atravessa parede (Correção B) ----
// Regra do designer: "os sons atravessando paredes atrapalham
// bastante — aconteceu com tudo". A camada de DESCOBERTA (anúncios
// de proximidade, bips repetidos, farol da saída, pontos de
// passagem) e a PROCURA de alvos (golpe, escavação de rocha) só
// enxergam o que tem linha de visão desobstruída. Quem bloqueia a
// vista é a ARQUITETURA: parede comum, parede quebrável e a PORTA
// fechada. Objetos (caixa, barril, baú) e ROCHAS são mobília — não
// escondem o que está atrás deles para o ouvido. Sons de EVENTO
// (batidas, quebras, crepitar de zona, disparo de armadilha) NÃO
// passam por este filtro: aconteceram, se ouvem — oclusão é regra
// da descoberta, não do mundo.
function isStructural(grid, col, row) {
  const cell = cellAt(grid, col, row);
  if (!cell) return true; // fora do mundo é parede
  return cell.type === 'wall' || cell.type === 'breakable' || cell.isDoor;
}

// Tem linha de visão de `from` (posição de mundo {x, y}) até a
// célula `toCell` ({col, row})? O segmento até o CENTRO da célula
// é amostrado a cada 0.25u; qualquer amostra dentro de uma célula
// ESTRUTURAL bloqueia — exceto a própria célula-alvo (a parede
// rachada é alvo e descoberta ao mesmo tempo: ela não se oclui).
// Alvo ENCOSTADO sempre passa: a célula de quem olha e as 8
// vizinhas dela (a diagonal inclusa) têm o segmento livre por
// construção — o canto da parede não oclui o que está tocando.
export function hasLineOfSight(state, from, toCell) {
  const { grid } = state;
  const fromCell = cellOf(from.x, from.y);
  if (
    Math.abs(fromCell.col - toCell.col) <= 1 &&
    Math.abs(fromCell.row - toCell.row) <= 1
  ) {
    return true;
  }
  const target = cellToWorld(toCell.col, toCell.row);
  const dx = target.x - from.x;
  const dy = target.y - from.y;
  const dist = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(dist / 0.25));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const c = cellOf(from.x + dx * t, from.y + dy * t);
    if (c.col === toCell.col && c.row === toCell.row) continue;
    if (isStructural(grid, c.col, c.row)) return false;
  }
  return true;
}

// O círculo do jogador encosta numa célula de parede?
function circleHitsSolid(grid, x, y, radius) {
  const minCol = Math.floor((x - radius) / CELL);
  const maxCol = Math.floor((x + radius) / CELL);
  const minRow = Math.floor((y - radius) / CELL);
  const maxRow = Math.floor((y + radius) / CELL);
  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      if (!isSolid(grid, col, row)) continue;
      // Ponto da célula mais próximo do centro do círculo.
      const nearX = Math.max(col * CELL, Math.min(x, col * CELL + CELL));
      const nearY = Math.max(row * CELL, Math.min(y, row * CELL + CELL));
      if (Math.hypot(x - nearX, y - nearY) < radius) return true;
    }
  }
  return false;
}

// Qual célula sólida barra o círculo nesta posição? Devolve
// { type, col, row } da célula sólida MAIS PERTO que o círculo
// encostaria — é ela que dá nome e material à batida (madeira da
// caixa não soa como a pedra da parede). Fora da grade, a célula é
// nula e o tipo é 'wall': o mundo acaba em parede.
function blockingCell(grid, x, y, radius) {
  const minCol = Math.floor((x - radius) / CELL);
  const maxCol = Math.floor((x + radius) / CELL);
  const minRow = Math.floor((y - radius) / CELL);
  const maxRow = Math.floor((y + radius) / CELL);
  let best = null;
  let bestDist = Infinity;
  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      if (!isSolid(grid, col, row)) continue;
      const nearX = Math.max(col * CELL, Math.min(x, col * CELL + CELL));
      const nearY = Math.max(row * CELL, Math.min(y, row * CELL + CELL));
      const d = Math.hypot(x - nearX, y - nearY);
      if (d < radius && d < bestDist) {
        bestDist = d;
        const cell = cellAt(grid, col, row);
        best = { type: cell ? cell.type : 'wall', col, row };
      }
    }
  }
  return best || { type: 'wall', col: -1, row: -1 };
}

// O contato MAIS PRÓXIMO do círculo com um sólido, com a geometria
// do encontro: devolve { type, col, row, nearX, nearY, d, vertex }
// ou null se nada está dentro do raio dado. nearX/nearY é o ponto
// da célula mais perto do centro; 'vertex' diz se esse ponto é um
// CANTO da célula (o centro está fora das faixas das duas faces) —
// é a distinção entre "encostei numa face" (para seco) e "encostei
// numa quina" (quina se contorna: ver a deflexão no movimento).
// Fora da grade conta como parede de tipo 'wall', como no resto.
function contactInfo(grid, x, y, radius) {
  const minCol = Math.floor((x - radius) / CELL);
  const maxCol = Math.floor((x + radius) / CELL);
  const minRow = Math.floor((y - radius) / CELL);
  const maxRow = Math.floor((y + radius) / CELL);
  let best = null;
  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      if (!isSolid(grid, col, row)) continue;
      const left = col * CELL;
      const right = left + CELL;
      const top = row * CELL;
      const bottom = top + CELL;
      const nearX = Math.max(left, Math.min(x, right));
      const nearY = Math.max(top, Math.min(y, bottom));
      const d = Math.hypot(x - nearX, y - nearY);
      if (d < radius && (!best || d < best.d)) {
        const cell = cellAt(grid, col, row);
        best = {
          type: cell ? cell.type : 'wall',
          col,
          row,
          nearX,
          nearY,
          d,
          vertex: (x < left || x > right) && (y < top || y > bottom),
        };
      }
    }
  }
  return best;
}

// O terreno sob os pés, para o som do passo, em três valores:
// 'earth' — terra escavável por cavar; 'dug' — buraco já aberto;
// 'stone' — qualquer outro chão. Cada um tem um passo próprio.
function terrainAt(grid, x, y) {
  const { col, row } = cellOf(x, y);
  const cell = cellAt(grid, col, row);
  if (cell && cell.type === 'diggable') return 'earth';
  if (cell && cell.type === 'dug') return 'dug';
  return 'stone';
}

// ---- Fatia 3: sistemas (armadilhas, elixires, minigame) ----

// As 8 células vizinhas de (col,row), dentro da grade, na ordem
// HORÁRIA a partir do norte — é a ordem em que a onda do tremor se
// espalha: o Buscador ouve a onda girar em volta da armadilha.
const NEIGHBOR_ORDER = [
  { dc: 0, dr: -1 }, { dc: 1, dr: -1 }, { dc: 1, dr: 0 }, { dc: 1, dr: 1 },
  { dc: 0, dr: 1 }, { dc: -1, dr: 1 }, { dc: -1, dr: 0 }, { dc: -1, dr: -1 },
];
function neighbors8(grid, col, row) {
  const out = [];
  for (const { dc, dr } of NEIGHBOR_ORDER) {
    const c = col + dc;
    const r = row + dr;
    if (cellAt(grid, c, r)) out.push({ col: c, row: r });
  }
  return out;
}

// A célula e as 8 vizinhas (a área 3×3 das zonas de fogo e veneno).
function areaAround(grid, col, row) {
  const cells = [{ col, row }];
  for (const n of neighbors8(grid, col, row)) cells.push(n);
  return cells;
}

function effectActive(state, type) {
  return state.effects[type] > state.time;
}

// Dano de armadilha/ambiente no tutorial: a vida NUNCA zera por
// armadilha — o piso é 1 (ainda não existe sistema de morte; quem
// define a consequência da morte é o design da guilda, não esta
// fatia). O corte é SILENCIOSO: devolve o dano que passou de fato.
function hurtPlayer(state, amount) {
  const before = state.player.hp;
  state.player.hp = Math.max(1, before - amount);
  return before - state.player.hp;
}

// Dano de COMBATE (o contato do slime): este PODE zerar a vida —
// cair em combate é a reprovação do exame, e quem define a
// consequência (o mapa recomeça do zero) é o controlador, ao
// receber o evento 'player-died'. O piso de 1 acima é só das
// armadilhas e do ambiente: situação de tutorial não mata, o
// guardião mata. Devolve o dano que passou de fato.
function hurtPlayerCombat(state, amount) {
  const before = state.player.hp;
  state.player.hp = Math.max(0, before - amount);
  return before - state.player.hp;
}

// O caminho ÚNICO de dano do guardião: o golpe de picareta e o
// dano das ZONAS passam por aqui. Zerou, ele cai — 'enemy-died',
// o mesmo evento do golpe, que é o que devolve a música das fases
// no controlador e toca o som da morte na posição dele. O acerto
// do golpe sai como 'hit-enemy'; o ponto de zona sai como
// 'enemy-zone-damage' (o controlador freia esse som a ~1/s, senão
// o veneno viraria metralhadora de acertos). Devolve o dano que
// passou de fato.
function hurtEnemy(state, events, amount, zoneCause = null) {
  const enemy = state.enemy;
  if (!enemy || !enemy.alive) return 0;
  const before = enemy.hp;
  enemy.hp = Math.max(0, before - amount);
  const dealt = before - enemy.hp;
  if (dealt <= 0) return 0;
  if (zoneCause) {
    events.push({ type: 'enemy-zone-damage', cause: zoneCause, amount: dealt, x: enemy.x, y: enemy.y });
  } else {
    events.push({ type: 'hit-enemy', enemyHp: enemy.hp, x: enemy.x, y: enemy.y });
  }
  if (enemy.hp <= 0) {
    enemy.alive = false;
    events.push({ type: 'enemy-died', x: enemy.x, y: enemy.y });
  }
  return dealt;
}

function isFrozen(state, cell) {
  return cell.frozenUntil > state.time;
}

// ---- Características: o mundo se aplica ATRAVÉS delas ----
// O princípio do designer (20/12/2026): criaturas e personagem
// têm características — natureza elementar/de habitat e
// equipamento (o traje) — e os sistemas do mundo (zonas,
// terreno) se aplicam ATRAVÉS dessas características, nunca por
// caso especial de espécie. As instâncias vivas:
// - o Buscador, de TRAJE (player.traits.suit): em chão gelado
//   NÃO congela — paga energia (o bloco do frio em update);
// - a criatura NÃO nativa do gelo em chão congelado: CONGELA;
// - a criatura NATIVA do gelo (traits.iceNative): imune, pela
//   checagem abaixo — um inimigo de gelo futuro nasce com a
//   característica e passa pela mesma porta.
function isIceNative(creature) {
  return !!(creature && creature.traits && creature.traits.iceNative);
}

// O guardião está congelado pelo TERRENO? Pés numa célula
// congelada E sem ser nativo do gelo. Congelar, por enquanto, é
// SÓ imobilizar: sem pulo, sem dano de contato — e sem dano
// extra nenhum (quebrar o gelo não foi pedido).
function enemyFrozenByGround(state) {
  const enemy = state.enemy;
  if (!enemy || !enemy.alive || isIceNative(enemy)) return false;
  const c = cellOf(enemy.x, enemy.y);
  const cell = cellAt(state.grid, c.col, c.row);
  return !!cell && isFrozen(state, cell);
}

// Nome da direção de uma célula a outra (8 ventos), para os
// anúncios do tremor: "revelou moedas ao nordeste".
const DIRECTION_NAMES = {
  '0,-1': 'norte', '1,-1': 'nordeste', '1,0': 'leste', '1,1': 'sudeste',
  '0,1': 'sul', '-1,1': 'sudoeste', '-1,0': 'oeste', '-1,-1': 'noroeste',
  '0,0': 'aqui mesmo',
};
function directionName(fromCol, fromRow, toCol, toRow) {
  const dc = Math.sign(toCol - fromCol);
  const dr = Math.sign(toRow - fromRow);
  return DIRECTION_NAMES[`${dc},${dr}`] || 'aqui mesmo';
}

// Resumo falável de um conteúdo, para o tremor anunciar o que
// revelou: moedas, um elixir (com o tipo), uma armadilha, um brilho.
function contentSummary(content) {
  if (!content) return null;
  if (content.type === 'coins') return { kind: 'coins' };
  if (content.type === 'elixir') return { kind: 'elixir', elixir: content.elixir };
  if (content.type === 'trap') return { kind: 'trap' };
  if (content.type === 'site') return { kind: 'site', tier: content.tier };
  return null; // 'empty': revelar o vazio é marca silenciosa
}

// Dispara a armadilha escondida numa célula (a célula já foi cavada
// — foi a escavação que a acordou — ou a onda do tremor a detonou).
function triggerTrap(state, events, col, row) {
  const { grid } = state;
  const cell = cellAt(grid, col, row);
  const content = cell && cell.content;
  if (!content || content.type !== 'trap' || content.triggered) return;
  content.triggered = true;
  const at = { col, row };
  // O dano DIRETO de uma armadilha acerta quem está NA célula dela
  // (quem a cavou, no disparo comum). Detonada em cadeia pelo
  // tremor, ela dispara no vazio se ninguém estiver lá — os EFEITOS
  // de área (zona, onda, congelamento) acontecem de qualquer jeito.
  const pCell = cellOf(state.player.x, state.player.y);
  const onCell = pCell.col === col && pCell.row === row;
  if (content.trap === 'damage') {
    const dealt = onCell ? hurtPlayer(state, TRAP_DAMAGE) : 0;
    events.push({ type: 'trap', trap: 'damage', damage: dealt, cell: at });
  } else if (content.trap === 'fire') {
    // A explosão fere quem cavou (a salamandra anula); a ÁREA fica
    // queimando por FIRE_ZONE_SECONDS — e na metade do tempo o fogo
    // consome o conteúdo do que ainda estiver por cavar na zona.
    const prevented = onCell && effectActive(state, 'salamander');
    const dealt = onCell && !prevented ? hurtPlayer(state, TRAP_FIRE_BURST) : 0;
    state.zones.push({
      kind: 'fire',
      cells: areaAround(grid, col, row),
      expiresAt: state.time + FIRE_ZONE_SECONDS,
      burnAt: state.time + FIRE_BURN_AT,
      burned: false,
    });
    events.push({ type: 'trap', trap: 'fire', damage: dealt, prevented, cell: at });
  } else if (content.trap === 'poison') {
    state.zones.push({
      kind: 'poison',
      cells: areaAround(grid, col, row),
      expiresAt: state.time + POISON_ZONE_SECONDS,
    });
    events.push({ type: 'trap', trap: 'poison', damage: 0, cell: at });
  } else if (content.trap === 'ice') {
    // Congela as 8 vizinhas (a célula da armadilha já foi cavada):
    // célula congelada não cava sem o efeito do urso, e pisar nela
    // drena energia — o frio cobra esforço, não congela o Buscador.
    for (const n of neighbors8(grid, col, row)) {
      cellAt(grid, n.col, n.row).frozenUntil = state.time + ICE_FREEZE_SECONDS;
    }
    events.push({ type: 'trap', trap: 'ice', damage: 0, cell: at });
  } else if (content.trap === 'tremor') {
    // A onda nasce e se espalha uma célula por vez: quem estiver
    // numa célula quando a onda a alcança toma o acerto; o que a
    // onda alcança, ela REVELA; armadilha alcançada, ela DETONA.
    state.tremorWaves.push({
      cells: neighbors8(grid, col, row),
      index: 0,
      nextAt: state.time + TREMOR_WAVE_STEP,
    });
    events.push({ type: 'trap', trap: 'tremor', damage: 0, cell: at });
  }
  cell.content = null; // disparou: o conteúdo se consumiu
}

// A rocha que o Espaço alcança: a célula 'rock' de centro MAIS
// PRÓXIMO dentro de OBJECT_REACH — a régua do golpe, sem exceção:
// encostou, o verbo acha o alvo. (A versão anterior dava uma
// preferência forte ao hemisfério do olhar, com penalidade de +100
// para a rocha "atrás" do olhar: andando AO LONGO do muro — o
// jeito natural de chegar às rochas do Muro B —, a rocha ao lado
// caía no hemisfério errado e o Espaço não a achava nunca. Foi o
// "só consegui escavar a primeira rocha; as outras não dá para
// interagir" do playtest. Correção A, 19/12/2026.)
function findRockTarget(state) {
  const { player, grid } = state;
  let best = null;
  let bestDist = Infinity;
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      const cell = grid[row][col];
      if (cell.type !== 'rock') continue;
      const c = cellToWorld(col, row);
      const d = Math.hypot(player.x - c.x, player.y - c.y);
      // Linha de visão (Correção B): rocha atrás de parede não é
      // alvo — o Espaço não cava através do muro.
      if (d <= OBJECT_REACH && d < bestDist && hasLineOfSight(state, player, { col, row })) {
        bestDist = d;
        best = { col, row, cell };
      }
    }
  }
  return best;
}

// Reentrar num sítio já aberto (o Esc o deixou no meio): o minigame
// retoma com o cursor no canto e o sítio EXATAMENTE como ficou.
function enterMinigame(state, events, cell, col, row) {
  state.minigame = { col, row, cursor: { c: 0, r: 0 } };
  events.push({
    type: 'enter-minigame',
    tier: cell.site.tier,
    surface: cell.site.surface,
    cell: { col, row },
    resumed: true,
  });
}

// O desfecho de uma escavação concluída (chão ou rocha): a célula
// vira buraco/alcova e o CONTEÚDO dela se resolve — achou, anuncia
// (evento); não achou (vazio), silêncio. Sítio de tesouro é o caso
// especial: ou a picareta já passou do tier dele (extração direta),
// ou o jogo entra no MINIGAME e a célula fica como está até o
// sítio se resolver (extraído ou desmoronado).
function resolveDig(state, events, cell, col, row) {
  const content = cell.content;
  if (content && content.type === 'site' && state.pickaxeLevel <= content.tier) {
    cell.site = createSite(content.tier, cell.type === 'rock' ? 'wall' : 'floor');
    cell.siteFound = true;
    state.minigame = { col, row, cursor: { c: 0, r: 0 } };
    events.push({
      type: 'enter-minigame',
      tier: content.tier,
      surface: cell.site.surface,
      cell: { col, row },
    });
    return; // a célula NÃO vira 'dug' enquanto o sítio está aberto
  }
  const wasExit = cell.isExit;
  cell.type = wasExit ? 'exit' : 'dug';
  // O DESFECHO viaja no evento: é ele que escolhe o SOM da
  // resolução no controlador (moedas, item, tesouro, vazio...) —
  // um som por resultado, e a voz só entra quando achou. 'exit'
  // soa pelo 'exit-revealed'; 'trap', pelo som da própria
  // armadilha; 'empty' (e conteúdo nulo, dos mapas 1 e 2) soa o
  // vazio — som sim, anúncio não.
  let outcome = 'empty';
  if (wasExit) outcome = 'exit';
  else if (content) {
    if (content.type === 'coins') outcome = 'coins';
    else if (content.type === 'elixir') outcome = 'elixir';
    else if (content.type === 'trap') outcome = 'trap';
    else if (content.type === 'site') outcome = 'site-auto';
  }
  events.push({ type: 'block-break', cell: { col, row }, wasExit, outcome });
  if (wasExit) {
    state.exit.revealed = true;
    state.exit.armed = false; // só arma depois que o jogador sair dela
    events.push({ type: 'exit-revealed' });
  }
  if (!content) return;
  if (content.type === 'coins') {
    state.coins += content.amount;
    events.push({ type: 'content-coins', amount: content.amount, cell: { col, row } });
  } else if (content.type === 'elixir') {
    state.elixirs[content.elixir] += 1;
    events.push({ type: 'content-elixir', elixir: content.elixir, cell: { col, row } });
  } else if (content.type === 'trap') {
    triggerTrap(state, events, col, row);
  } else if (content.type === 'site') {
    // Picareta acima do tier: sem minigame — extração direta, valor
    // cheio da raridade. O tesouro vira moedas na hora (a economia
    // de inventário/venda é sistema da guilda, fatia futura).
    const value = rollTreasureValue(content.tier);
    state.coins += value;
    events.push({ type: 'treasure-auto', value, tier: content.tier, cell: { col, row } });
  }
  // 'empty': nada — a ausência de evento é a informação.
  cell.content = null;
}

function rollTreasureValue(tier) {
  const { min, spread } = TREASURE_VALUES[tier] || TREASURE_VALUES[1];
  return min + Math.floor(Math.random() * spread);
}

// ---- O minigame de desenterrar (modelo Pokémon Reborn) ----
// O sítio é uma grade pequena (chão 4×4, parede 4×3). Cada ponto tem
// CAMADA: 2 (rocha grossa), 1 (rocha fina), 0 (aberto). O tesouro
// ocupa uma forma conexa de tier+1 pontos. Cavar um ponto comum
// tira a camada dele E faz a camada dos pontos de tesouro vizinhos
// (ortogonais) desmoronar em 1 — é cavando EM VOLTA que a peça se
// expõe sem apanhar. Cavar direto no tesouro: com a camada grossa,
// ela só afina (e o tique metálico avisa o que há embaixo); com a
// camada fina ou já exposto, é PANCADA: a peça perde 25% do valor
// e o medidor de colapso salta. Colapso em 100: o sítio desmorona.
export function createSite(tier, surface) {
  const cols = 4;
  const rows = surface === 'wall' ? 3 : 4;
  const layers = [];
  for (let r = 0; r < rows; r++) layers.push(new Array(cols).fill(2));
  // A forma do tesouro: nasce num ponto e cresce por vizinhos
  // ortogonais até ter tier+1 pontos — uma peça só, conexa.
  const count = tier + 1;
  const treasure = new Set();
  const startC = Math.floor(Math.random() * cols);
  const startR = Math.floor(Math.random() * rows);
  treasure.add(`${startC},${startR}`);
  while (treasure.size < count) {
    const frontier = [];
    for (const key of treasure) {
      const [c, r] = key.split(',').map(Number);
      for (const { dc, dr } of [{ dc: 1, dr: 0 }, { dc: -1, dr: 0 }, { dc: 0, dr: 1 }, { dc: 0, dr: -1 }]) {
        const nc = c + dc;
        const nr = r + dr;
        if (nc >= 0 && nr >= 0 && nc < cols && nr < rows && !treasure.has(`${nc},${nr}`)) {
          frontier.push(`${nc},${nr}`);
        }
      }
    }
    if (!frontier.length) break;
    treasure.add(frontier[Math.floor(Math.random() * frontier.length)]);
  }
  const value = rollTreasureValue(tier);
  return {
    tier, surface, cols, rows, layers, treasure,
    value, baseValue: value, collapse: 0, resolved: false,
  };
}

// A descrição falada do ponto sob o cursor: a camada manda — e
// "brilho exposto" só quando um ponto DE TESOURO chegou à camada 0.
export function sitePointDesc(site, c, r) {
  const layer = site.layers[r][c];
  if (layer === 0 && site.treasure.has(`${c},${r}`)) return 'brilho exposto';
  if (layer === 2) return 'rocha grossa';
  if (layer === 1) return 'rocha fina';
  return 'aberto';
}

function exposedCount(site) {
  let n = 0;
  for (const key of site.treasure) {
    const [c, r] = key.split(',').map(Number);
    if (site.layers[r][c] === 0) n++;
  }
  return n;
}

// Fecha o sítio (extraído ou desmoronado): a célula vira buraco
// cavado e o minigame sai de cena.
function closeSite(state, cell) {
  cell.type = 'dug';
  cell.content = null;
  cell.site.resolved = true;
  cell.siteResolved = true;
  state.minigame = null;
}

// Cursor do minigame: WASD/setas movem um ponto por vez (o
// controlador entrega as bordas); o evento devolve a descrição do
// ponto novo — mover É ler o sítio pelo ouvido.
export function minigameMove(state, dx, dy) {
  const events = [];
  const mg = state.minigame;
  if (!mg) return events;
  const cell = cellAt(state.grid, mg.col, mg.row);
  const site = cell && cell.site;
  if (!site) { state.minigame = null; return events; }
  mg.cursor.c = Math.max(0, Math.min(site.cols - 1, mg.cursor.c + dx));
  mg.cursor.r = Math.max(0, Math.min(site.rows - 1, mg.cursor.r + dy));
  events.push({
    type: 'mg-cursor',
    desc: sitePointDesc(site, mg.cursor.c, mg.cursor.r),
    cursor: { ...mg.cursor },
  });
  return events;
}

// Esc abandona o minigame: o sítio fica EXATAMENTE como está
// (camadas, colapso, dano) — cavar a célula de novo reentra nele.
export function minigameAbandon(state) {
  const events = [];
  if (!state.minigame) return events;
  state.minigame = null;
  events.push({ type: 'mg-abandon' });
  return events;
}

// Uma cavada do minigame (Espaço sobre o ponto do cursor).
export function minigameDig(state) {
  const events = [];
  const mg = state.minigame;
  if (!mg) return events;
  const cell = cellAt(state.grid, mg.col, mg.row);
  const site = cell && cell.site;
  if (!site) { state.minigame = null; return events; }
  const { c, r } = mg.cursor;
  const key = `${c},${r}`;
  const isTreasure = site.treasure.has(key);
  const layer = site.layers[r][c];

  if (!isTreasure && layer === 0) {
    // Ponto comum JÁ ABERTO: cavar o vazio não muda NADA — nem
    // camada, nem desmoronamento vizinho, nem medidor de colapso.
    // Só o evento do baque oco, para o controlador soar o "aqui
    // não há mais rocha" e o jogador não insistir no ponto.
    events.push({ type: 'mg-dig-open', cursor: { c, r } });
    return events;
  }

  if (isTreasure && layer === 2) {
    // Cavar o tesouro sob a rocha grossa: a camada só afina — e o
    // tique metálico entrega que tem peça bem embaixo da fina.
    site.layers[r][c] = 1;
    site.collapse += 8;
    events.push({ type: 'mg-warning', desc: sitePointDesc(site, c, r), collapse: site.collapse, cursor: { c, r } });
  } else if (isTreasure) {
    // PANCADA (camada fina ou peça exposta): a peça trinca — perde
    // 25% do valor — e o sítio range: colapso +25.
    site.value = Math.floor(site.value * 0.75);
    site.collapse += 25;
    events.push({ type: 'mg-strike', value: site.value, collapse: site.collapse, cursor: { c, r } });
  } else {
    // Ponto comum: perde a própria camada e faz DESMORONAR em 1 a
    // camada dos pontos de tesouro ortogonais — o caminho seguro
    // de expor a peça sem tocar nela.
    if (layer > 0) site.layers[r][c] = layer - 1;
    site.collapse += 8;
    events.push({ type: 'mg-dig', layer: site.layers[r][c], desc: sitePointDesc(site, c, r), collapse: site.collapse, cursor: { c, r } });
    for (const { dc, dr } of [{ dc: 1, dr: 0 }, { dc: -1, dr: 0 }, { dc: 0, dr: 1 }, { dc: 0, dr: -1 }]) {
      const nc = c + dc;
      const nr = r + dr;
      if (nc < 0 || nr < 0 || nc >= site.cols || nr >= site.rows) continue;
      const nKey = `${nc},${nr}`;
      if (!site.treasure.has(nKey)) continue;
      if (site.layers[nr][nc] > 0) {
        site.layers[nr][nc] -= 1;
        if (site.layers[nr][nc] === 0) {
          events.push({ type: 'mg-exposed', done: exposedCount(site), total: site.treasure.size, cursor: { c: nc, r: nr } });
        }
      }
    }
  }

  // Extração: TODOS os pontos da peça na camada 0 — ela sai inteira
  // pelo valor que sobrou das pancadas. (A extração ganha do
  // colapso quando os dois acontecem na mesma cavada: quem expôs a
  // peça inteira a desenterrou antes de o sítio cair.)
  if (exposedCount(site) === site.treasure.size) {
    const value = site.value;
    state.coins += value;
    events.push({ type: 'mg-extracted', value, tier: site.tier });
    closeSite(state, cell);
    return events;
  }
  // Colapso: no chão, o sítio é SOTERRADO e o tesouro se perde; na
  // parede, o alvo desmorona PARA FORA — quem está cavando encostado
  // toma o desabamento (15, com o piso de 1 do tutorial).
  if (site.collapse >= 100) {
    const surface = site.surface;
    let damage = 0;
    if (surface === 'wall') damage = hurtPlayer(state, COLLAPSE_WALL_DAMAGE);
    events.push({ type: 'mg-collapse', surface, damage });
    closeSite(state, cell);
    return events;
  }
  return events;
}

// ---- O guardião: o slime grande, porte da arena ----
// O ciclo é o da arena validada (sim.js): PAUSA (parado) → AVANÇO
// (se aproxima do alvo por SLIME_MOVE_TIME) → pausa de novo.
// O papel dele é GUARDAR A ÁREA (o comportamento da guardiã,
// especificação do designer, 20/12/2026): é brincadeira de pega
// em volta do baú, em quatro estados:
// - DORMINDO no POSTO (a célula ao lado do baú, onde ele nasce)
//   até o Buscador entrar no alcance da vista dele
//   (SLIME_SIGHT_RANGE) — longe dele, o ciclo nem roda;
// - PERSEGUINDO: acordado e com o Buscador à vista, o alvo do
//   ciclo é o Buscador. A entrada no alcance é o DESPERTAR
//   ('enemy-woke'), que levanta a música da luta no controlador;
// - VOLTANDO: acordado, sem o Buscador à vista e sem a chave
//   tomada, o alvo do ciclo vira o POSTO — ele volta pulando
//   para a célula ao lado do baú; encostando nela
//   (SLIME_POST_ARRIVE), DORME DE NOVO ('enemy-slept': a música
//   da luta desce no controlador) e o despertar REARMA — uma
//   nova aproximação acorda de novo, 'enemy-woke' de novo, e o
//   tema do boss vai e volta com o ciclo;
// - MODO KILL: o Buscador PEGOU A CHAVE do baú — aí não tem
//   perdão: sem limite de vista, sem volta ao posto, sem dormir
//   de novo. Ele persegue o Buscador onde ele estiver até o
//   nível acabar (a conclusão ou a queda de um dos dois). Pegar
//   a chave com ele dormindo (na surdina) acorda direto no modo
//   kill — ver o bloco do baú em update().
// A lentidão é de propósito (ele é "meio lento", nas palavras do
// designer): os números do ciclo NÃO mudam — fugir dele é
// atraí-lo para longe do posto e voltar correndo antes que ele
// retome a guarda, a corrida que o desenho pede.
// O corpo dele é um círculo no mundo da mina: o avanço respeita
// a colisão das células sólidas (vetor cheio → um eixo → o
// outro) e contorna QUINA por DEFLEXÃO, como o Buscador:
// deslocamento zero com contato só por VÉRTICE projeta o passo
// na tangente do canto (contactInfo) — sem isso ele agarra nas
// quinas que a investigação provou (a do baú, a da boca leste
// da sala, a da rocha (6,3)). Face continua parando ele seco, e
// o rastejo assintótico ao longo da parede segue sendo o jeito
// dele de insistir: é o personagem, não um bug.
// O passo sonoro sai por distância percorrida (SLIME_STEP_DISTANCE),
// como na arena — 'enemy-step' carrega a posição para o som nascer
// onde o guardião está (ouvinte relativo ao MAPA, como tudo aqui).
// O CONTATO é a outra metade: encostou no corpo dele
// (PLAYER_RADIUS + SLIME_RADIUS), o dano de combate cai — com o
// fôlego CONTACT_COOLDOWN entre um encosto e outro. E o dano de
// combate NÃO tem o piso de 1 das armadilhas: zerou, o Buscador
// caiu — 'player-died', state.dead, e o controlador recomeça o
// exame.
function updateEnemy(state, events, dt) {
  const enemy = state.enemy;
  if (!enemy || !enemy.alive) return;
  const { player, grid } = state;
  // O GELO do terreno: congelado, o guardião é uma estátua — o
  // ciclo inteiro para (não desperta, não anda a fase, não pula
  // e NÃO encosta dano nenhum), pelo tempo que o chão sob ele
  // ficar congelado. Descongelou, ele retoma de onde estava.
  // A TRANSIÇÃO de congelar sai em evento ('enemy-froze', uma
  // vez por transição): é ela que dá ao instante o seu tique
  // cristalino no controlador — sem o evento, virar estátua era
  // silencioso. O DEGELO não emite nada: descongelar não tem som.
  const wasFrozen = enemy.frozen;
  enemy.frozen = enemyFrozenByGround(state);
  if (enemy.frozen && !wasFrozen) {
    events.push({ type: 'enemy-froze', x: enemy.x, y: enemy.y });
  }
  if (enemy.frozen) return;
  if (enemy.contactTimer > 0) enemy.contactTimer -= dt;

  const dist = Math.hypot(player.x - enemy.x, player.y - enemy.y);
  const inSight = dist <= SLIME_SIGHT_RANGE;

  // O DESPERTAR (pela vista): a entrada no alcance levanta a
  // bandeira e sai em evento ('enemy-woke') — é ele que o
  // controlador usa para trocar a música para o tema da LUTA (a
  // boss fight do designer). Como ele agora pode DORMIR DE NOVO
  // ao retomar o posto, o despertar não é "uma vez só": cada
  // volta a dormir REARMA o próximo 'enemy-woke'.
  if (inSight && !enemy.awake) {
    enemy.awake = true;
    events.push({ type: 'enemy-woke', x: enemy.x, y: enemy.y });
  }

  // O ALVO do ciclo, pelo estado (a máquina da guardiã, no
  // cabeçalho): MODO KILL → o Buscador, sempre, onde ele estiver;
  // à vista → o Buscador (a perseguição); acordado e sem vista →
  // o POSTO (a volta); dormindo → alvo nenhum, o ciclo nem roda.
  let targetX = null;
  let targetY = null;
  let toPost = false;
  if (enemy.killMode || inSight) {
    targetX = player.x;
    targetY = player.y;
  } else if (enemy.awake) {
    targetX = enemy.postX;
    targetY = enemy.postY;
    toPost = true;
  }

  if (targetX !== null) {
    const tDist = Math.hypot(targetX - enemy.x, targetY - enemy.y);
    if (toPost && tDist <= SLIME_POST_ARRIVE) {
      // CHEGOU: encosta no posto e volta a DORMIR — a fase nasce
      // como no nascimento do mapa (pausa cheia), o passo zera, e
      // o 'enemy-slept' desce a música da luta no controlador. O
      // próximo Buscador que entrar na vista acorda ele de novo.
      enemy.x = enemy.postX;
      enemy.y = enemy.postY;
      enemy.awake = false;
      enemy.phase = 'pause';
      enemy.phaseTimer = SLIME_PAUSE_TIME;
      enemy.stepAccum = 0;
      events.push({ type: 'enemy-slept', x: enemy.x, y: enemy.y });
    } else {
      enemy.phaseTimer -= dt;
      if (enemy.phaseTimer <= 0) {
        if (enemy.phase === 'pause') {
          enemy.phase = 'move';
          enemy.phaseTimer = SLIME_MOVE_TIME;
        } else {
          enemy.phase = 'pause';
          enemy.phaseTimer = SLIME_PAUSE_TIME;
        }
      }
      if (enemy.phase === 'move' && tDist > 0.001) {
        const step = SLIME_SPEED * dt;
        const stepX = ((targetX - enemy.x) / tDist) * step;
        const stepY = ((targetY - enemy.y) / tDist) * step;
        const wantX = enemy.x + stepX;
        const wantY = enemy.y + stepY;
        let nextX = enemy.x;
        let nextY = enemy.y;
        if (!circleHitsSolid(grid, wantX, wantY, SLIME_RADIUS)) {
          nextX = wantX;
          nextY = wantY;
        } else if (!circleHitsSolid(grid, wantX, enemy.y, SLIME_RADIUS)) {
          nextX = wantX;
        } else if (!circleHitsSolid(grid, enemy.x, wantY, SLIME_RADIUS)) {
          nextY = wantY;
        }
        if (nextX === enemy.x && nextY === enemy.y) {
          // A DEFLEXÃO DE QUINA (a mesma do Buscador): barrado
          // por inteiro, se o contato é uma QUINA (e só ela), o
          // passo é projetado na tangente do canto e o corpo
          // contorna o ponto em vez de agarrar nele — com a
          // saída por um eixo se a tangente cheia bater, como no
          // avanço normal dele. Contato de FACE não deflete:
          // face é parada, para ele como para o Buscador.
          // A JANELA da procura é mais larga que a do Buscador
          // (raio + folga + UM PASSO): o Buscador estaciona no
          // contato exato pela busca binária do deslize, mas o
          // avanço do guardião é tudo-ou-nada — ele pode ficar
          // parado a até um passo CURTO do canto que o barra, e
          // a quina tem que ser enxergada dessa distância. O
          // contato MAIS PRÓXIMO manda: uma face encostada nele
          // (mais perto que a quina) segue vencendo — sem deflexão.
          const contact = contactInfo(grid, enemy.x, enemy.y, SLIME_RADIUS + CONTACT_EPS + step);
          if (contact && contact.vertex) {
            const nvx = enemy.x - contact.nearX;
            const nvy = enemy.y - contact.nearY;
            const nl = Math.hypot(nvx, nvy);
            if (nl > 1e-6) {
              let tx = -nvy / nl;
              let ty = nvx / nl;
              let proj = stepX * tx + stepY * ty;
              if (proj < 0) {
                tx = -tx;
                ty = -ty;
                proj = -proj;
              }
              if (proj > 1e-9) {
                const dx = tx * proj;
                const dy = ty * proj;
                if (!circleHitsSolid(grid, enemy.x + dx, enemy.y + dy, SLIME_RADIUS)) {
                  nextX = enemy.x + dx;
                  nextY = enemy.y + dy;
                } else if (!circleHitsSolid(grid, enemy.x + dx, enemy.y, SLIME_RADIUS)) {
                  nextX = enemy.x + dx;
                } else if (!circleHitsSolid(grid, enemy.x, enemy.y + dy, SLIME_RADIUS)) {
                  nextY = enemy.y + dy;
                }
              }
            }
          }
        }
        const moved = Math.hypot(nextX - enemy.x, nextY - enemy.y);
        if (moved > 0) {
          enemy.x = nextX;
          enemy.y = nextY;
          enemy.stepAccum += moved;
          while (enemy.stepAccum >= SLIME_STEP_DISTANCE) {
            enemy.stepAccum -= SLIME_STEP_DISTANCE;
            events.push({ type: 'enemy-step', x: enemy.x, y: enemy.y });
          }
        }
      }
    }
  }

  // O contato: o corpo do guardião contra o corpo do Buscador.
  if (dist <= PLAYER_RADIUS + SLIME_RADIUS && enemy.contactTimer <= 0) {
    enemy.contactTimer = CONTACT_COOLDOWN;
    const dealt = hurtPlayerCombat(state, CONTACT_DAMAGE);
    events.push({ type: 'player-hurt', damage: dealt, playerHp: player.hp });
    if (player.hp <= 0) {
      state.dead = true;
      events.push({ type: 'player-died' });
    }
  }
}

// ---- Passo de simulação ----
// input: { moveX, moveY, digPressed, swingPressed, interactPressed,
// elixir } — eixos em -1..1; os três *Pressed são a BORDA do aperto
// (true só no passo do aperto): Espaço = cavar (toggle), Ctrl
// direito = golpear, Enter = interagir. elixir é o nome do elixir
// cuja tecla (1/2/3) foi apertada neste passo, ou null. Retorna a
// lista de eventos gerados neste passo.
export function update(state, input, dt) {
  const events = [];
  const { player, grid } = state;
  if (state.complete) return events; // nível concluído: o mundo para.
  if (state.dead) return events; // caiu no exame: o mundo para até o mapa recomeçar.
  // Minigame aberto: o mundo PAUSA — quem avança é o minigame, pelas
  // funções minigameMove/minigameDig/minigameAbandon, chamadas pelo
  // controlador. Nem o relógio anda: zona nenhuma expira enquanto o
  // Buscador está debruçado no sítio.
  if (state.minigame) return events;
  state.time += dt;

  if (player.bumpTimer > 0) player.bumpTimer -= dt;
  if (player.swingTimer > 0) player.swingTimer -= dt;
  player.sinceSpend += dt;

  // --- Elixires (teclas 1/2/3): beber é decisão, não remédio ---
  // Um aperto bebe SE houver o elixir e o efeito dele não estiver
  // ativo: contar com o efeito já rodando não gasta outro. O fim de
  // cada efeito é anunciado uma vez (elixir-expired).
  if (input.elixir) {
    const t = input.elixir;
    if (effectActive(state, t)) {
      events.push({ type: 'elixir-refused', elixir: t, reason: 'active' });
    } else if (state.elixirs[t] <= 0) {
      events.push({ type: 'elixir-refused', elixir: t, reason: 'none' });
    } else {
      state.elixirs[t] -= 1;
      state.effects[t] = state.time + ELIXIR_DURATION;
      events.push({ type: 'elixir-drank', elixir: t });
    }
  }
  for (const t of ['salamander', 'bear', 'horse']) {
    if (state.effects[t] > 0 && state.time >= state.effects[t]) {
      state.effects[t] = 0;
      events.push({ type: 'elixir-expired', elixir: t });
    }
  }

  // --- Escavação: aperta para começar, aperta para parar (toggle) ---
  // Decisão do designer por acessibilidade: segurar o Espaço inunda o
  // leitor de tela de repetições da tecla e o anúncio do resultado se
  // perde. Então: UM aperto começa a escavação do chão sob os pés e o
  // processo segue sozinho, sem segurar nada; apertar de novo — ou
  // tentar andar — interrompe. A dureza já removida FICA na célula:
  // buraco cavado pela metade continua pela metade, e recomeçar na
  // mesma célula retoma de onde parou. Regra que continua valendo:
  // "quer andar, para de cavar; quer cavar, para de andar" — enquanto
  // a escavação roda, o movimento fica suspenso (ver abaixo).
  const here = cellOf(player.x, player.y);
  const hereCell = cellAt(grid, here.col, here.row);
  const wantsMove = Math.hypot(input.moveX, input.moveY) > 0;

  // Interromper: aperto de novo, ou tentar andar. O cancelamento não
  // apaga o progresso: a dureza restante está guardada na célula.
  let canceledDig = false;
  if (player.digging && (input.digPressed || wantsMove)) {
    player.digging = null;
    player.digAccum = 0;
    canceledDig = true;
    events.push({ type: 'dig-canceled' });
  }

  // Começar: um aperto, com energia e sem exaustão. (Se o aperto
  // serviu para cancelar, não recomeça no mesmo passo.) O ALVO da
  // escavação, por prioridade (correção A do playtest, 19/12/2026:
  // a ROCHA ao alcance passou à frente do chão — a rocha é sólida,
  // cava-se ENCOSTADO nela como se golpeia um objeto, e era a
  // prioridade antiga, chão primeiro, que a tornava inalcançável
  // quando havia terra escavável sob os pés):
  // 1. um SÍTIO aberto e não resolvido sob os pés — o Espaço reentra
  //    no minigame dele, sem cavar de novo;
  // 2. a ROCHA dentro de OBJECT_REACH (a mais próxima) — o mesmo
  //    verbo (Espaço em toggle) cavando a face da parede, encostado
  //    nela; sítio aberto na rocha também reentra no minigame;
  // 3. o CHÃO escavável sob os pés (a escavação da Fatia 1).
  // Célula CONGELADA (gelo) não cava sem o efeito do urso ativo:
  // o aperto é recusado com evento próprio, uma vez por aperto.
  if (!player.digging && !canceledDig && input.digPressed && !player.exhausted && player.energy > 0) {
    const startDig = (col, row) => {
      player.digging = { col, row };
      player.digAccum = 0;
      events.push({ type: 'dig-started', cell: { col, row } });
    };
    const refuseFrozen = (col, row) => {
      events.push({ type: 'dig-frozen', cell: { col, row } });
    };
    if (hereCell && hereCell.site && !hereCell.siteResolved) {
      enterMinigame(state, events, hereCell, here.col, here.row);
    } else {
      const rock = findRockTarget(state);
      if (rock) {
        if (rock.cell.site && !rock.cell.siteResolved) {
          enterMinigame(state, events, rock.cell, rock.col, rock.row);
        } else if (isFrozen(state, rock.cell) && !effectActive(state, 'bear')) {
          refuseFrozen(rock.col, rock.row);
        } else {
          startDig(rock.col, rock.row);
        }
      } else if (hereCell && hereCell.type === 'diggable') {
        if (isFrozen(state, hereCell) && !effectActive(state, 'bear')) refuseFrozen(here.col, here.row);
        else startDig(here.col, here.row);
      }
    }
  }

  // Progresso: roda sozinho enquanto a escavação estiver ativa.
  let digging = false;
  if (player.digging) {
    digging = true;
    const { col, row } = player.digging;
    const cell = cellAt(grid, col, row);
    cell.hardness -= DIG_POWER * dt;
    player.energy = Math.max(0, player.energy - DIG_DRAIN * dt);
    player.sinceSpend = 0;
    player.digAccum += dt;
    while (player.digAccum >= DIG_TICK_INTERVAL) {
      player.digAccum -= DIG_TICK_INTERVAL;
      events.push({
        type: 'dig-tick',
        progress: 1 - Math.max(0, cell.hardness) / cell.maxHardness,
        cell: { col, row },
      });
    }
    if (cell.hardness <= 0) {
      cell.hardness = 0;
      player.digging = null;
      player.digAccum = 0;
      resolveDig(state, events, cell, col, row);
    }
    if (player.energy <= 0 && !player.exhausted) {
      player.exhausted = true;
      player.digging = null;
      player.digAccum = 0;
      events.push({ type: 'exhausted' });
    }
  }

  // --- Golpe da picareta (Ctrl direito): QUEBRAR, o verbo rápido ---
  // Um aperto, um golpe — e o golpe PROCURA o alvo: o objeto
  // quebrável MAIS PRÓXIMO dentro de OBJECT_REACH leva a pancada,
  // esteja o Buscador olhando para ele ou não. (A mira exata de
  // célula punia quem joga pelo ouvido: encostou na caixa, tentou
  // bater e errava porque já tinha passado dela.) Acertar parede
  // quebrável, caixa ou barril tira SWING_DAMAGE do HP do objeto;
  // zerar o HP destrói a célula e ela vira chão aberto, com o
  // conteúdo (se houver) recolhido na hora. O BAÚ NÃO QUEBRA e nem
  // entra na procura: golpe perto dele, sem outro objeto no alcance,
  // é golpe no vazio — baú se abre com a mão (Enter, abaixo). Golpe
  // no vazio também custa energia: a picareta pesa de todo jeito.
  // Intervalo entre golpes e exaustão seguem as mesmas regras da
  // escavação (zerou, só volta aos 30). Com uma escavação em
  // andamento o golpe nem sai: quem está cavando não está golpeando.
  if (input.swingPressed && !player.digging) {
    if (player.swingTimer <= 0 && !player.exhausted && player.energy > 0) {
      player.swingTimer = SWING_COOLDOWN;
      player.energy = Math.max(0, player.energy - SWING_COST);
      player.sinceSpend = 0;
      events.push({ type: 'swing' });
      // Procura do alvo: o quebrável de centro mais próximo dentro
      // do alcance. Empate impossível de importar aqui: o primeiro
      // mais próximo na varredura fica.
      let target = null;
      let targetDist = Infinity;
      for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[0].length; col++) {
          const cell = grid[row][col];
          if (!BREAKABLE_TYPES.has(cell.type)) continue;
          const d = Math.hypot(player.x - (col + 0.5) * CELL, player.y - (row + 0.5) * CELL);
          // Linha de visão (Correção B): o golpe nunca escolhe um
          // alvo ocluído por parede — era o "barril que não
          // acontece nada": ele era anunciado através do muro e o
          // golpe procurava onde não devia. Alvo encostado sempre
          // passa (a régua do hasLineOfSight).
          if (d <= OBJECT_REACH && d < targetDist && hasLineOfSight(state, player, { col, row })) {
            targetDist = d;
            target = { col, row, cell };
          }
        }
      }
      // O SLIME entra na MESMA procura (o exame): o alvo do golpe é
      // o de centro MAIS PRÓXIMO dentro do alcance, seja objeto
      // quebrável, seja o guardião — uma régua só, como o designer
      // pediu para o combate ("encostou, o golpe acha"). O alcance
      // do guardião soma o raio do corpo dele: a picareta acerta a
      // BORDA do corpo grande, não precisa tocar o centro dele. E a
      // linha de visão vale para ele como para os objetos
      // (Correção B): o golpe não atravessa parede para acertar o
      // que dorme do outro lado do muro.
      let enemyTarget = false;
      if (state.enemy && state.enemy.alive) {
        const ed = Math.hypot(player.x - state.enemy.x, player.y - state.enemy.y);
        if (
          ed - SLIME_RADIUS <= OBJECT_REACH &&
          ed < targetDist &&
          hasLineOfSight(state, player, cellOf(state.enemy.x, state.enemy.y))
        ) {
          enemyTarget = true;
        }
      }
      if (enemyTarget) {
        hurtEnemy(state, events, SWING_DAMAGE);
      } else if (target) {
        const { col, row, cell } = target;
        const kind = cell.type;
        const maxHp = kind === 'breakable' ? BREAKABLE_HP : CONTAINER_HP;
        cell.hp -= SWING_DAMAGE;
        events.push({
          type: 'hit-object',
          kind,
          progress: 1 - Math.max(0, cell.hp) / maxHp, // 0 = inteiro, 1 = quebrou
          cell: { col, row },
        });
        if (cell.hp <= 0) {
          const coins = cell.coins;
          cell.type = 'floor';
          cell.hp = 0;
          cell.coins = 0;
          state.coins += coins;
          events.push({ type: 'break-object', kind, coins, cell: { col, row } });
        }
      }
      if (player.energy <= 0 && !player.exhausted) {
        player.exhausted = true;
        events.push({ type: 'exhausted' });
      }
    }
  }

  // --- Interagir (Enter): ABRIR, o verbo cuidadoso ---
  // O baú é GRANDE: não faz sentido exigir a célula exata na mira
  // para abri-lo. Estando a até CHEST_REACH do centro de um baú
  // fechado — de frente, de lado ou na diagonal — o Enter abre o
  // mais próximo, uma vez só, e o conteúdo é recolhido. Baú aberto
  // ou longe demais: nada acontece (nem som, nem custo).
  // A PORTA de saída do mapa 2 segue a mesma régua, com o alcance
  // dos objetos (OBJECT_REACH): estando ao lado dela, o Enter a
  // abre — e abrir a porta É concluir o nível (o controlador toca o
  // som da porta sobre o evento 'level-complete'). Porta fora do
  // alcance: o Enter cai na regra de sempre (o baú, abaixo).
  if (input.interactPressed) {
    const exitCell = cellAt(grid, state.exit.col, state.exit.row);
    if (exitCell && exitCell.isDoor) {
      const doorDist = Math.hypot(
        player.x - (state.exit.col + 0.5) * CELL,
        player.y - (state.exit.row + 0.5) * CELL
      );
      if (doorDist <= OBJECT_REACH) {
        if (state.exit.locked) {
          // A PORTA TRANCADA do exame: sem a chave, o Enter só ouve
          // a trava (o evento 'door-locked' — o controlador anuncia
          // e soa a fechadura); com a chave no bolso, o mesmo Enter
          // destranca E abre — destrancar é concluir o exame.
          if (state.hasKey) {
            state.exit.locked = false;
            state.complete = true;
            events.push({ type: 'door-unlocked', cell: { col: state.exit.col, row: state.exit.row } });
            events.push({ type: 'level-complete', level: state.level });
          } else {
            events.push({ type: 'door-locked', cell: { col: state.exit.col, row: state.exit.row } });
          }
        } else {
          state.complete = true;
          events.push({ type: 'level-complete', level: state.level });
        }
      }
    }
    if (!state.complete) {
      let best = null;
      let bestDist = Infinity;
      for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[0].length; col++) {
          const cell = grid[row][col];
          if (cell.type !== 'chest') continue;
          const d = Math.hypot(player.x - (col + 0.5) * CELL, player.y - (row + 0.5) * CELL);
          if (d <= CHEST_REACH && d < bestDist) {
            bestDist = d;
            best = { col, row, cell };
          }
        }
      }
      if (best) {
        const coins = best.cell.coins;
        // O baú do exame guarda A CHAVE (hasKey): abrir é pegá-la —
        // ela vai para o bolso (state.hasKey) e o evento a carrega,
        // para o controlador anunciar a chave, não moedas.
        const key = best.cell.hasKey;
        best.cell.type = 'chest-open';
        best.cell.coins = 0;
        best.cell.hasKey = false;
        state.coins += coins;
        if (key) {
          state.hasKey = true;
          // PEGOU A CHAVE: acabou o perdão — o guardião, se vivo,
          // entra no MODO KILL (ver updateEnemy): sem limite de
          // vista, sem volta ao posto, sem dormir de novo, até o
          // nível acabar. Se ele estava DORMINDO (a chave pega na
          // surdina), abrir o baú acorda ele direto no modo kill:
          // o 'enemy-woke' sai daqui, e o tema da luta levanta no
          // controlador como em qualquer despertar. (Este bloco
          // roda ANTES do updateEnemy no passo, então ele já
          // persegue no modo kill neste mesmo passo.)
          const enemy = state.enemy;
          if (enemy && enemy.alive && !enemy.killMode) {
            enemy.killMode = true;
            if (!enemy.awake) {
              enemy.awake = true;
              events.push({ type: 'enemy-woke', x: enemy.x, y: enemy.y });
            }
          }
        }
        events.push({ type: 'chest-opened', coins, key, cell: { col: best.col, row: best.row } });
      }
    }
  }

  // --- Movimento contínuo: DESLIZE POR EIXOS ---
  // O modelo (decisão do designer, 20/12/2026): o Buscador desliza
  // como a slime — tenta o vetor cheio; barrado, resolve por EIXOS
  // (X a partir da posição, depois Y a partir do resultado), cada
  // avanço com a sua fração livre por busca binária, até ENCOSTAR
  // no bloqueio. Diagonal contra a parede escorrega ao longo dela;
  // de frente numa face, para seco. E a QUINA arredonda: se nada
  // avançou e o único contato é um VÉRTICE, o passo é projetado na
  // tangente do canto e ele contorna a quina em vez de agarrar
  // nela (a armadilha do canto da investigação: 140/140 cantos
  // prendiam o vetor único antigo).
  // CORREÇÃO DE REGISTRO: o "sem deslize" do modelo anterior NUNCA
  // foi decisão do designer — era um traço da implementação (o
  // vetor único que encurtava até tocar). Quem anda com duas
  // teclas anda na diagonal naturalmente; deslizar é o esperado.
  // O DESLIZE SE OUVE (condição do designer): deslizando — vetor
  // cheio barrado, avanço real e o corpo ENCOSTADO num sólido — o
  // corpo ARRASTA na parede ('wall-scrape' por distância deslizada,
  // nascendo no ponto do contato) e os passos continuam saindo
  // pelo deslocamento REAL, deslize incluso. A BATIDA ('wall-bump')
  // só existe quando o passo é barrado POR INTEIRO: deslocamento
  // zero com comando dado. Batida não mente mais: soou, ele parou.
  // Com uma escavação em andamento, o movimento nem é tentado:
  // deslocamento zero (tentar andar cancela a escavação, acima, e aí
  // o movimento deste passo acontece normalmente).
  if (!player.digging) {
    const len = Math.hypot(input.moveX, input.moveY);
    player.sliding = false;
    if (len > 0) {
      const nx = input.moveX / len;
      const ny = input.moveY / len;
      const speed = player.exhausted ? PLAYER_SPEED_EXHAUSTED : PLAYER_SPEED;
      player.facing = { x: nx, y: ny }; // encara a última direção de movimento

      const stepX = nx * speed * dt;
      const stepY = ny * speed * dt;
      const fullX = player.x + stepX;
      const fullY = player.y + stepY;
      const blockedAt = (x, y) =>
        x - PLAYER_RADIUS < 0 ||
        y - PLAYER_RADIUS < 0 ||
        x + PLAYER_RADIUS > state.worldW ||
        y + PLAYER_RADIUS > state.worldH ||
        circleHitsSolid(grid, x, y, PLAYER_RADIUS);
      // A maior fração de (dx, dy) que continua livre a partir de
      // (x, y): 1 se o destino inteiro cabe; senão, a busca binária
      // para o círculo TOCANDO o bloqueio, sem tunelar.
      const freeFrac = (x, y, dx, dy) => {
        if (dx === 0 && dy === 0) return 0;
        if (!blockedAt(x + dx, y + dy)) return 1;
        let lo = 0;
        let hi = 1;
        for (let i = 0; i < 6; i++) {
          const mid = (lo + hi) / 2;
          if (blockedAt(x + dx * mid, y + dy * mid)) hi = mid;
          else lo = mid;
        }
        return lo;
      };

      const startX = player.x;
      const startY = player.y;
      let tookFull = false;
      if (freeFrac(startX, startY, stepX, stepY) >= 1) {
        player.x = fullX;
        player.y = fullY;
        tookFull = true;
      } else {
        // Por eixos: X até encostar, depois Y a partir do resultado.
        const fx = freeFrac(startX, startY, stepX, 0);
        player.x = startX + stepX * fx;
        const fy = freeFrac(player.x, startY, 0, stepY);
        player.y = startY + stepY * fy;
      }
      let moved = Math.hypot(player.x - startX, player.y - startY);

      if (moved <= 1e-9) {
        // Nada avançou: se o contato é uma QUINA (e só ela), o
        // corpo contorna — o passo vira a sua componente tangente
        // ao canto e ele desliza ao redor do ponto em vez de
        // agarrar. Contato de FACE não deflete: face é parada.
        const contact = contactInfo(grid, player.x, player.y, PLAYER_RADIUS + CONTACT_EPS);
        if (contact && contact.vertex) {
          const nvx = player.x - contact.nearX;
          const nvy = player.y - contact.nearY;
          const nl = Math.hypot(nvx, nvy);
          if (nl > 1e-6) {
            let tx = -nvy / nl;
            let ty = nvx / nl;
            let proj = stepX * tx + stepY * ty;
            if (proj < 0) {
              tx = -tx;
              ty = -ty;
              proj = -proj;
            }
            if (proj > 1e-9) {
              const dx = tx * proj;
              const dy = ty * proj;
              const f = freeFrac(player.x, player.y, dx, dy);
              if (f > 0) {
                player.x += dx * f;
                player.y += dy * f;
                moved = Math.hypot(player.x - startX, player.y - startY);
              }
            }
          }
        }
      }

      if (moved > 1e-9) {
        // Passos do jogador: um a cada PLAYER_STEP_DISTANCE
        // percorrida — pelo DESLOCAMENTO REAL, deslize incluso —,
        // com o terreno sob os pés (terra soa diferente de pedra).
        player.stepAccum += moved;
        while (player.stepAccum >= PLAYER_STEP_DISTANCE) {
          player.stepAccum -= PLAYER_STEP_DISTANCE;
          events.push({ type: 'player-step', terrain: terrainAt(grid, player.x, player.y) });
        }
        // O deslize: vetor cheio barrado, avanço real e o corpo
        // ENCOSTADO num sólido — o arrasto soa no ponto do contato,
        // um a cada SCRAPE_DISTANCE deslizada.
        if (!tookFull) {
          const contact = contactInfo(grid, player.x, player.y, PLAYER_RADIUS + CONTACT_EPS);
          if (contact) {
            player.sliding = true;
            player.scrapeAccum += moved;
            while (player.scrapeAccum >= SCRAPE_DISTANCE) {
              player.scrapeAccum -= SCRAPE_DISTANCE;
              events.push({
                type: 'wall-scrape',
                cellType: contact.type,
                col: contact.col,
                row: contact.row,
                x: contact.nearX,
                y: contact.nearY,
              });
            }
          }
        }
      } else if (player.bumpTimer <= 0) {
        // Parado POR INTEIRO com comando dado: a batida — e só ela.
        // A batida diz EM QUÊ bateu: o tipo da célula que barrou o
        // passo (e onde ela está) — o controlador escolhe o som do
        // material e, para objetos, anuncia o nome. Sair do mundo
        // conta como parede, como sempre.
        player.bumpTimer = WALL_BUMP_COOLDOWN;
        const outOfWorld =
          fullX - PLAYER_RADIUS < 0 ||
          fullY - PLAYER_RADIUS < 0 ||
          fullX + PLAYER_RADIUS > state.worldW ||
          fullY + PLAYER_RADIUS > state.worldH;
        const blocked = outOfWorld
          ? { type: 'wall', col: -1, row: -1 }
          : blockingCell(grid, fullX, fullY, PLAYER_RADIUS);
        events.push({ type: 'wall-bump', cellType: blocked.type, col: blocked.col, row: blocked.row });
      }
    }
  }

  // --- Contato com objeto: encostou, o objeto se faz presente ---
  // 'object-touch' dispara UMA vez quando o círculo passa a tocar
  // uma célula de objeto (quebrável, caixa, barril, baú fechado ou
  // aberto) e só rearma depois que o jogador SAI do contato com
  // aquela célula — ficar empurrando não repete. É o par físico do
  // 'wall-bump': a batida é o impacto, o toque é a presença.
  {
    const contact = blockingCell(grid, player.x, player.y, PLAYER_RADIUS + 0.03);
    if (contact && TOUCH_TYPES.has(contact.type)) {
      const key = `${contact.col},${contact.row}`;
      if (player.touchKey !== key) {
        player.touchKey = key;
        events.push({ type: 'object-touch', kind: contact.type, col: contact.col, row: contact.row });
      }
    } else {
      player.touchKey = null;
    }
  }

  // --- Entrada em célula escavável: um aviso por entrada ---
  // Cavar é só sob os pés (intencional), então pisar numa célula que
  // cava merece confirmação própria: o evento dispara UMA vez quando o
  // jogador muda para uma célula 'diggable' — andar dentro da mesma
  // célula não repete; sair e voltar dispara de novo.
  {
    const nowCell = cellOf(player.x, player.y);
    if (nowCell.col !== player.cell.col || nowCell.row !== player.cell.row) {
      player.cell = nowCell;
      const entered = cellAt(grid, nowCell.col, nowCell.row);
      if (entered && entered.type === 'diggable') {
        events.push({ type: 'enter-diggable', cell: { col: nowCell.col, row: nowCell.row } });
      }
    }
  }

  // --- O guardião (só o exame tem um): o ciclo de pulos e o contato ---
  // Roda depois do movimento do Buscador, com as posições finais do
  // passo: o slime avança para onde o Buscador ESTÁ, e o contato se
  // mede sobre o encontro dos dois corpos neste passo.
  updateEnemy(state, events, dt);

  // --- Fatia 3: o mundo continua perigoso depois do disparo ---
  // Detonações em cadeia agendadas, a onda do tremor andando, as
  // zonas cobrando por segundo e o frio drenando quem pisa nele.
  {
    // Cadeia: a onda do tremor detonou outra armadilha — ela dispara
    // TREMOR_CHAIN_DELAY depois de a onda a alcançar.
    for (let i = state.pendingTraps.length - 1; i >= 0; i--) {
      const pending = state.pendingTraps[i];
      if (state.time >= pending.at) {
        state.pendingTraps.splice(i, 1);
        triggerTrap(state, events, pending.col, pending.row);
      }
    }

    // A onda do tremor: uma célula a cada TREMOR_WAVE_STEP, na
    // ordem horária gravada na criação. Acertar a célula: flash
    // (tremor-cell), dano se o Buscador estiver nela, REVELAÇÃO do
    // conteúdo escondido e detonação em cadeia do que for armadilha.
    for (let wi = state.tremorWaves.length - 1; wi >= 0; wi--) {
      const wave = state.tremorWaves[wi];
      while (wave.index < wave.cells.length && state.time >= wave.nextAt) {
        const target = wave.cells[wave.index];
        wave.index += 1;
        wave.nextAt += TREMOR_WAVE_STEP;
        const cell = cellAt(grid, target.col, target.row);
        events.push({ type: 'tremor-cell', cell: { col: target.col, row: target.row } });
        const pCell = cellOf(player.x, player.y);
        if (pCell.col === target.col && pCell.row === target.row) {
          const dealt = hurtPlayer(state, TRAP_TREMOR_HIT);
          events.push({ type: 'tremor-hit', damage: dealt, cell: { col: target.col, row: target.row } });
        }
        if (cell && (cell.type === 'diggable' || cell.type === 'rock') && cell.content && !cell.revealed) {
          cell.revealed = true;
          const summary = contentSummary(cell.content);
          if (summary) {
            events.push({
              type: 'tremor-reveal',
              content: summary,
              cell: { col: target.col, row: target.row },
              dir: directionName(pCell.col, pCell.row, target.col, target.row),
            });
          }
        }
        if (
          cell && cell.content && cell.content.type === 'trap' &&
          !cell.content.triggered && !cell.content.chainQueued
        ) {
          cell.content.chainQueued = true;
          state.pendingTraps.push({ at: state.time + TREMOR_CHAIN_DELAY, col: target.col, row: target.row });
        }
      }
      if (wave.index >= wave.cells.length) state.tremorWaves.splice(wi, 1);
    }

    // Zonas (fogo e veneno): expiram no relógio; a de fogo, na
    // metade da vida, QUEIMA o conteúdo do que ainda estiver por
    // cavar dentro dela — em silêncio, salvo o que o tremor já
    // tinha revelado (aí a perda se anuncia: era patrimônio sabido).
    const pCellNow = cellOf(player.x, player.y);
    const eCellNow = state.enemy && state.enemy.alive
      ? cellOf(state.enemy.x, state.enemy.y)
      : null;
    let inFire = false;
    let inPoison = false;
    let enemyInFire = false;
    let enemyInPoison = false;
    for (let zi = state.zones.length - 1; zi >= 0; zi--) {
      const zone = state.zones[zi];
      if (state.time >= zone.expiresAt) {
        state.zones.splice(zi, 1);
        events.push({ type: 'zone-ended', kind: zone.kind });
        continue;
      }
      if (zone.kind === 'fire' && !zone.burned && state.time >= zone.burnAt) {
        zone.burned = true;
        for (const zc of zone.cells) {
          const zCell = cellAt(grid, zc.col, zc.row);
          if (!zCell || (zCell.type !== 'diggable' && zCell.type !== 'rock') || !zCell.content) continue;
          if (zCell.revealed) {
            const summary = contentSummary(zCell.content);
            if (summary) {
              events.push({
                type: 'content-burned',
                content: summary,
                cell: { col: zc.col, row: zc.row },
                dir: directionName(pCellNow.col, pCellNow.row, zc.col, zc.row),
              });
            }
          }
          zCell.content = null;
        }
      }
      const inside = zone.cells.some((zc) => zc.col === pCellNow.col && zc.row === pCellNow.row);
      if (inside) {
        if (zone.kind === 'fire') inFire = true;
        else inPoison = true;
      }
      // A zona não é só do Buscador: a célula do guardião entra na
      // MESMA conta (o perigo é do mundo — ver o dano dele, abaixo).
      if (eCellNow && zone.cells.some((zc) => zc.col === eCellNow.col && zc.row === eCellNow.row)) {
        if (zone.kind === 'fire') enemyInFire = true;
        else enemyInPoison = true;
      }
    }
    // O preço de ficar: fogo cobra vida (a salamandra anula), veneno
    // cobra vida (o cavalo anula). O dano fracionado acumula e cai
    // em pontos inteiros, um evento por ponto.
    if (inFire && !effectActive(state, 'salamander')) {
      state.zoneAccum.fire += FIRE_ZONE_DPS * dt;
      while (state.zoneAccum.fire >= 1) {
        state.zoneAccum.fire -= 1;
        const dealt = hurtPlayer(state, 1);
        if (dealt > 0) events.push({ type: 'zone-damage', cause: 'fire', amount: dealt });
      }
    } else {
      state.zoneAccum.fire = 0;
    }
    if (inPoison && !effectActive(state, 'horse')) {
      state.zoneAccum.poison += POISON_ZONE_DPS * dt;
      while (state.zoneAccum.poison >= 1) {
        state.zoneAccum.poison -= 1;
        const dealt = hurtPlayer(state, 1);
        if (dealt > 0) events.push({ type: 'zone-damage', cause: 'poison', amount: dealt });
      }
    } else {
      state.zoneAccum.poison = 0;
    }
    // O preço de ficar vale para o GUARDIÃO também (regra do
    // designer, 20/12/2026: "zonas machucam todo mundo, inclusive
    // a slime"). Mesmas taxas do Buscador (fogo 7/s, veneno 3/s),
    // pelo mesmo acúmulo fracionado — mas sem elixir que o proteja
    // e sem a IA aprender a desviar: ele pula atrás do Buscador
    // ATRAVÉS da zona, e é exatamente isso que faz atraí-lo para
    // o veneno ou para o fogo ser uma estratégia. O dano corre
    // pelo hurtEnemy, o caminho único: cair na zona é cair como
    // no golpe — 'enemy-died', música de volta, som de morte.
    if (enemyInFire) {
      state.enemyZoneAccum.fire += FIRE_ZONE_DPS * dt;
      while (state.enemyZoneAccum.fire >= 1 && state.enemy && state.enemy.alive) {
        state.enemyZoneAccum.fire -= 1;
        hurtEnemy(state, events, 1, 'fire');
      }
    } else {
      state.enemyZoneAccum.fire = 0;
    }
    if (enemyInPoison) {
      state.enemyZoneAccum.poison += POISON_ZONE_DPS * dt;
      while (state.enemyZoneAccum.poison >= 1 && state.enemy && state.enemy.alive) {
        state.enemyZoneAccum.poison -= 1;
        hurtEnemy(state, events, 1, 'poison');
      }
    } else {
      state.enemyZoneAccum.poison = 0;
    }

    // O frio: pisar em célula congelada drena energia (o efeito do
    // urso anula) — e drenar até o fim exaure como qualquer gasto.
    // O Buscador NÃO congela nesse chão: é o TRAJE dele
    // (player.traits.suit) segurando o frio e convertendo o
    // congelamento em esforço. A mesma célula, sob uma criatura
    // sem traje e sem natureza de gelo, IMOBILIZA — ver
    // enemyFrozenByGround.
    const underCell = cellAt(grid, pCellNow.col, pCellNow.row);
    if (underCell && isFrozen(state, underCell) && !effectActive(state, 'bear')) {
      player.energy = Math.max(0, player.energy - ICE_ENERGY_DPS * dt);
      player.sinceSpend = 0;
      if (player.energy <= 0 && !player.exhausted) {
        player.exhausted = true;
        if (player.digging) {
          player.digging = null;
          player.digAccum = 0;
        }
        events.push({ type: 'exhausted' });
      }
    }
  }

  // --- Energia: descansa, volta; exausto só sai do chão aos 30 ---
  if (!digging && player.sinceSpend >= REGEN_DELAY && player.energy < ENERGY_MAX) {
    player.energy = Math.min(ENERGY_MAX, player.energy + ENERGY_REGEN * dt);
    if (player.exhausted && player.energy >= EXHAUSTED_RECOVER) {
      player.exhausted = false;
      events.push({ type: 'recovered' });
    }
  }

  // --- Campo de visão: o que é interativo se anuncia de LONGE ---
  // O modelo é o do mod de PoE2 do designer: tudo que é interativo
  // emite aviso para o jogador poder ir até ele OU desviar. Quando o
  // centro do jogador ENTRA a VIEW_RADIUS do centro de uma célula
  // interativa (caixa, barril, baú fechado, parede rachada),
  // 'near-object' dispara — e dispara a CADA entrada, não só na
  // primeira da corrida (correção A do designer, 19/12/2026: o
  // anúncio de proximidade travado em "uma vez" estava errado;
  // sair e voltar para ouvir de novo é escolha do jogador). O
  // rearme é a SAÍDA de verdade: o objeto só sai do conjunto de
  // anunciados (state.announcedObjects) além de VIEW_RADIUS +
  // ANNOUNCE_HYSTERESIS, ou quando deixa de ser interativo
  // (quebrou, abriu). O campo firstTime segue no evento pelo nome:
  // para o controlador, toda entrada é "a vez de anunciar o nome".
  // A MESMA varredura mantém state.objectsInView: a lista viva de
  // TODOS os interativos dentro do campo de visão neste passo, com
  // a posição do centro da célula (via cellToWorld) — é ela que
  // alimenta os bips repetidos de proximidade no controlador.
  // Objeto destruído ou baú aberto muda de tipo e sai da lista
  // sozinho no passo seguinte.
  // E "campo de visão" agora é literal (Correção B, 20/12/2026):
  // dentro do raio E com linha de visão (hasLineOfSight) — parede
  // entre o Buscador e o objeto tira o objeto da vista, dos bips e
  // dos anúncios, e rearma o anúncio para quando ele reaparecer.
  {
    const inView = [];
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[0].length; col++) {
        const cell = grid[row][col];
        const key = `${col},${row}`;
        if (!INTERACTIVE_TYPES.has(cell.type)) {
          delete state.announcedObjects[key];
          continue;
        }
        const c = cellToWorld(col, row);
        const d = Math.hypot(player.x - c.x, player.y - c.y);
        // Linha de visão (Correção B, 20/12/2026): dentro do raio
        // não basta — objeto atrás de parede NÃO está em vista:
        // não entra na lista dos bips, não é anunciado e, se estava
        // anunciado, o anúncio REARMA (reaparecer de trás do muro é
        // uma entrada nova no campo de visão, como sair do raio).
        const los = d <= VIEW_RADIUS + ANNOUNCE_HYSTERESIS
          ? hasLineOfSight(state, player, { col, row })
          : false;
        if (d <= VIEW_RADIUS && los) {
          inView.push({ kind: cell.type, col, row, x: c.x, y: c.y });
          if (!state.announcedObjects[key]) {
            state.announcedObjects[key] = true;
            state.discoveredObjects[`${state.level}:${col},${row}`] = true;
            events.push({ type: 'near-object', kind: cell.type, col, row, firstTime: true });
          }
        } else if (d > VIEW_RADIUS + ANNOUNCE_HYSTERESIS || !los) {
          delete state.announcedObjects[key];
        }
      }
    }
    state.objectsInView = inView;
  }

  // --- A ROCHA no campo de visão: ela também se anuncia de longe ---
  // Correção do designer: só o CHÃO escavável tinha aviso sonoro —
  // a rocha, não; quem joga pelo ouvido não sabia onde ela estava.
  // A rocha entra na MESMA disciplina dos objetos interativos: a
  // lista viva state.rocksInView alimenta os bips repetidos dela no
  // controlador, e a ENTRADA no raio dispara 'near-rock' — a CADA
  // entrada (correção A, 19/12/2026: a mesma regra dos objetos;
  // o controlador toca o toque dela e anuncia "Rocha escavável.").
  // O rearme é a saída além de VIEW_RADIUS + ANNOUNCE_HYSTERESIS,
  // ou a rocha virar 'dug' (alcova) ao ser cavada — aí ela sai das
  // duas listas sozinha: não é mais escavável.
  {
    const inViewRocks = [];
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[0].length; col++) {
        const cell = grid[row][col];
        const key = `${col},${row}`;
        if (cell.type !== 'rock') {
          delete state.announcedRocks[key];
          continue;
        }
        const c = cellToWorld(col, row);
        const d = Math.hypot(player.x - c.x, player.y - c.y);
        // Linha de visão (Correção B): a rocha segue a mesma régua
        // dos objetos — atrás de parede, ela não está em vista.
        const los = d <= VIEW_RADIUS + ANNOUNCE_HYSTERESIS
          ? hasLineOfSight(state, player, { col, row })
          : false;
        if (d <= VIEW_RADIUS && los) {
          inViewRocks.push({ col, row, x: c.x, y: c.y });
          if (!state.announcedRocks[key]) {
            state.announcedRocks[key] = true;
            events.push({ type: 'near-rock', col, row });
          }
        } else if (d > VIEW_RADIUS + ANNOUNCE_HYSTERESIS || !los) {
          delete state.announcedRocks[key];
        }
      }
    }
    state.rocksInView = inViewRocks;
  }

  // --- Saída: revelada ao cavar; conclui ao SAIR dela e pisar de novo ---
  // Quem cava a saída está em cima dela na revelação, então ela só
  // "arma" depois que o jogador sai da célula uma vez.
  if (state.exit.revealed) {
    const here = cellOf(player.x, player.y);
    const onExit = here.col === state.exit.col && here.row === state.exit.row;
    if (!onExit) {
      state.exit.armed = true;
    } else if (state.exit.armed) {
      state.complete = true;
      events.push({ type: 'level-complete', level: state.level });
    }
  }

  return events;
}

// ---- Scanner de passagens: onde estão as BRECHAS de verdade? ----
// Correção do designer: o modelo antigo (raio livre em 8 direções)
// bipava o chão aberto longe da parede — e chão aberto de sala NÃO
// é passagem, é só distância da parede; disso o Buscador não precisa
// de aviso. PASSAGEM é brecha de verdade: uma célula LIVRE FLANQUEADA
// por PAREDES em lados OPOSTOS — a porta no muro, a boca do corredor.
// É o "vento assobiando pela fresta" de outros jogos, só que aqui é
// um bip.
//
// Uma célula livre é PONTO DE PASSAGEM quando um destes pares vale:
// - PAREDES ao NORTE e ao SUL, com LESTE e OESTE livres (brecha em
//   muro VERTICAL — o muro corre de norte a sul e a travessia é
//   leste-oeste);
// - PAREDES a LESTE e a OESTE, com NORTE e SUL livres (brecha em
//   muro HORIZONTAL);
// - diagonais: PAREDES a NE e SO com NO e SE livres, ou PAREDES a
//   NO e SE com NE e SO livres (a fresta na diagonal).
// FLANCO É SÓ PAREDE (regra final do designer): contam 'wall' — as
// células estruturais, incluindo o anel da borda do mundo —, a
// 'breakable' ENQUANTO INTEIRA (quebrada, ela vira chão e a brecha
// some — ou melhor, a brecha passa a ser onde ela estava) e a PORTA
// fechada do mapa 2 (isDoor): ela é célula estrutural na linha do
// muro, não um objeto encostado. Objeto
// NUNCA é flanco: "se você não entra na passagem usando o objeto,
// não é passagem — se você quebra o barril, acabou a suposta
// passagem". A fresta entre um barril e o muro NÃO bipa; caixa e
// barril já têm o sistema de bipes próprio deles.
// As células de TRAVESSIA (o par livre) seguem outra régua: precisam
// estar livres de TUDO (parede E objeto, teste isSolid negado) e
// dentro do mundo — fora do mundo é sólido, então nunca conta como
// travessia: a brecha tem que dar para atravessar de verdade.
// A célula CANDIDATA também é régua isSolid: chão livre, sem parede
// e sem objeto. Dentro de uma sala, célula nenhuma é flanqueada por
// paredes: o scanner devolve vazio, como tem que ser.
// Função pura: lê o estado, não muda nada. Devolve os pontos dentro
// do campo de visão (VIEW_RADIUS, distância do jogador ao CENTRO da
// célula, em unidades de mundo): [{ col, row, x, y }] — x, y são o
// centro da célula, onde o bip nasce. Quem decide QUANDO bipar é
// o controlador: o gatilho é o ALINHAMENTO (a célula do Buscador
// na mesma linha ou coluna da brecha), não a proximidade — ver
// passageScan em mine.js.
// Flanco de passagem: só PAREDE conta — 'wall' (estrutura, incluindo
// o anel da borda), 'breakable' enquanto inteira e a porta fechada
// (isDoor). Fora do mundo conta como parede, como no isSolid. Objeto
// (caixa, barril, baú) NÃO entra aqui de propósito: ver a regra no
// comentário do scanner.
const WALL_FLANK_TYPES = new Set(['wall', 'breakable', 'rock']);
function isWallFlank(grid, col, row) {
  const cell = cellAt(grid, col, row);
  return !cell || WALL_FLANK_TYPES.has(cell.type) || cell.isDoor;
}

export function scanPassagePoints(state) {
  const { player, grid } = state;
  const points = [];
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      if (isSolid(grid, col, row)) continue; // a brecha é uma célula livre
      const c = cellToWorld(col, row);
      if (Math.hypot(c.x - player.x, c.y - player.y) > VIEW_RADIUS) continue;
      // Linha de visão (Correção B): brecha atrás de outro muro não
      // assobia para quem não a pode ver — o bip nascia na posição
      // dela e atravessava a parede que a escondia, apontando para
      // uma passagem que, daquele lado, não existe para o jogador.
      if (!hasLineOfSight(state, player, { col, row })) continue;
      // Flancos: só parede (isWallFlank).
      const fn = isWallFlank(grid, col, row - 1);
      const fs = isWallFlank(grid, col, row + 1);
      const fe = isWallFlank(grid, col + 1, row);
      const fw = isWallFlank(grid, col - 1, row);
      const fne = isWallFlank(grid, col + 1, row - 1);
      const fnw = isWallFlank(grid, col - 1, row - 1);
      const fse = isWallFlank(grid, col + 1, row + 1);
      const fsw = isWallFlank(grid, col - 1, row + 1);
      // Travessia: livre de parede E de objeto (isSolid negado).
      const te = !isSolid(grid, col + 1, row);
      const tw = !isSolid(grid, col - 1, row);
      const tn = !isSolid(grid, col, row - 1);
      const ts = !isSolid(grid, col, row + 1);
      const tne = !isSolid(grid, col + 1, row - 1);
      const tnw = !isSolid(grid, col - 1, row - 1);
      const tse = !isSolid(grid, col + 1, row + 1);
      const tsw = !isSolid(grid, col - 1, row + 1);
      const flanked =
        (fn && fs && te && tw) || // brecha em muro vertical
        (fe && fw && tn && ts) || // brecha em muro horizontal
        (fne && fsw && tnw && tse) || // fresta diagonal NE-SO
        (fnw && fse && tne && tsw); // fresta diagonal NO-SE
      if (flanked) points.push({ col, row, x: c.x, y: c.y });
    }
  }
  return points;
}
