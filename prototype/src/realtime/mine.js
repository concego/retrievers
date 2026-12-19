// mine.js — Controlador da mina de treinamento em tempo real (Fatias 1-2).
// Liga as peças: input -> simulação da mina (passo fixo) -> desenho + áudio.
// O desenho é só uma janela: a verdade do jogo vive na simulação
// (mine-sim.js). Nível 1 do tutorial: escavar até achar a saída.
// Concluir o nível 1 carrega o nível 2 (quebrar e abrir, com o
// Armando ensinando), no mesmo motor e na mesma janela.

import {
  createMineState,
  update,
  scanPassagePoints,
  COLS,
  ROWS,
  CELL,
  WORLD_WIDTH,
  PLAYER_RADIUS,
  BREAKABLE_HP,
  CONTAINER_HP,
  OBJECT_REACH,
} from './mine-sim.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';

const SIM_DT = 1 / 60; // passo fixo da simulação (segundos)
const MAX_FRAME = 0.1; // trava picos de tempo entre quadros
const ANNOUNCE_MIN_INTERVAL = 350; // ms entre anúncios não urgentes

const canvas = document.getElementById('view');
const ctx2d = canvas.getContext('2d');
const announcer = document.getElementById('announcer');
const resetButton = document.getElementById('reset');

const SCALE = canvas.width / WORLD_WIDTH; // mundo -> pixels

let level = 1;
let state = createMineState(level);
// A primeira quebra do nível 2 rende uma fala do Armando — uma vez só.
let firstBreakDone = false;
// O aviso "você chegou à porta" do mapa 2: uma vez por nível, na
// primeira vez que o jogador entra no alcance do Enter da porta.
let doorAnnounced = false;
const input = createInput(window);
const audio = createAudio();

// Pré-carga do áudio já na abertura: busca e decodifica todos os
// WAVs agora, para o primeiro gesto não pagar a carga inteira —
// o jogo é app desktop (Tauri), não página web. O contexto continua
// suspenso até o gesto (política do webview), mas o unlock vira só
// um resume() e o primeiro som toca na hora.
audio.preload();

// Áudio só pode começar após gesto do usuário: destrava na 1ª tecla/clique.
let audioUnlocked = false;
async function unlockOnce() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  await audio.unlock();
  announce('Mina de treinamento. Cave até achar a saída.', true);
}
window.addEventListener('keydown', unlockOnce);
window.addEventListener('pointerdown', unlockOnce);

// ---- Anunciador (aria-live), com freio para não virar metralhadora ----
let lastAnnounceAt = 0;
let announceTimer = null;
function announce(text, urgent = false) {
  const now = performance.now();
  const wait = lastAnnounceAt + ANNOUNCE_MIN_INTERVAL - now;
  if (!urgent && wait > 0) {
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => announce(text, urgent), wait);
    return;
  }
  lastAnnounceAt = now;
  announcer.textContent = '';
  // Reatribuir em seguida garante que textos repetidos sejam relidos.
  requestAnimationFrame(() => {
    announcer.textContent = text;
  });
}

// Nomes falados dos objetos do mapa 2: a descoberta (near-object) e
// a batida anunciam o objeto por este nome, curto — é ponto final,
// não descrição. O baú aberto continua sendo "Baú.".
const OBJECT_NAMES = {
  crate: 'Caixa.',
  barrel: 'Barril.',
  chest: 'Baú.',
  'chest-open': 'Baú.',
  breakable: 'Parede rachada.',
};
// Freio do anúncio de batida: bater dez vezes na mesma caixa não vira
// dez "Caixa." — o nome se repete só ao trocar de célula OU depois
// de 2,5s desde o último anúncio de batida.
const BUMP_ANNOUNCE_INTERVAL = 2500; // ms
let lastBumpCellKey = null;
let lastBumpAnnounceAt = 0;

// Falas do Armando no mapa 2 (roteiro da Fatia 2, parte 3 do tutorial).
const ARMANDO_OPENING =
  'Armando: Mapa dois. Aqui a sorte prega as peças dela: caixa e barril guardam o que o mundo largou — quebrar é rápido, mas o que se quebra não se desquebra. E nem tudo que reluz precisa de força: baú se abre com a mão, não com a picareta.';
const ARMANDO_FIRST_BREAK =
  'Armando: Isso aí. O mundo larga tesouro em qualquer canto — caixa, barril, entulho. Quebrar é o jeito rápido de ver o que tem dentro; só não confunda pressa com talento.';

// ---- Efeitos visuais transitórios (só desenho; a verdade é a sim) ----
// Flash do golpe: um clarão breve sobre a célula acertada. Destroços:
// pedaços da cor do objeto voando para fora ao quebrar. Tampa do baú:
// o salto da tampa ao abrir. Tudo com vida curta, atualizado no laço.
const FLASH_TIME = 0.12; // segundos de clarão pós-golpe
const DEBRIS_TIME = 0.45; // segundos de voo dos destroços
const CHEST_POP_TIME = 0.3; // segundos da animação da tampa
let flashes = []; // { col, row, ttl }
let debris = []; // { x, y, vx, vy, ttl, color, size }
let chestPops = {}; // "col,row" -> tempo restante da tampa
// Cor-base de cada objeto quebrável, para os destroços combinarem.
const OBJECT_COLORS = {
  breakable: '#8a7358',
  crate: '#9c6b30',
  barrel: '#6f4a26',
};

function spawnDebris(ev) {
  const cx = (ev.cell.col + 0.5) * CELL;
  const cy = (ev.cell.row + 0.5) * CELL;
  const color = OBJECT_COLORS[ev.kind] || '#999';
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + Math.random() * 0.6;
    const speed = 2 + Math.random() * 3; // unidades de mundo por segundo
    debris.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      ttl: DEBRIS_TIME,
      color,
      size: 3 + Math.random() * 3, // pixels
    });
  }
}

function updateEffects(delta) {
  for (const f of flashes) f.ttl -= delta;
  flashes = flashes.filter((f) => f.ttl > 0);
  for (const d of debris) {
    d.x += d.vx * delta;
    d.y += d.vy * delta;
    d.ttl -= delta;
  }
  debris = debris.filter((d) => d.ttl > 0);
  for (const key of Object.keys(chestPops)) {
    chestPops[key] -= delta;
    if (chestPops[key] <= 0) delete chestPops[key];
  }
}

// Troca de nível: o estado novo entra inteiro (vida e energia
// restauradas) e as bordas de tecla recomeçam limpas.
function loadLevel(next) {
  level = next;
  state = createMineState(next);
  flashes = [];
  debris = [];
  chestPops = {};
  firstBreakDone = false;
  doorAnnounced = false;
  digWasHeld = false;
  swingWasHeld = false;
  interactWasHeld = false;
  statusWasHeld = false;
  beaconTimer = 0;
  objectBeaconClock = 0;
  objectBeaconPhases.clear();
  lastBumpCellKey = null;
  lastBumpAnnounceAt = 0;
  lastPassageCellKey = null;
  pendingPassageSet = null;
  pendingPassageCount = 0;
  lastAnnouncedPassageSet = new Set();
  lastPassageSweepAt = -Infinity;
  passageBeeps = [];
  passageSweepCount = 0;
  lastPassageSweep = null;
}

function handleEvents(events) {
  // Um golpe gera até três eventos no mesmo passo (swing, hit-object,
  // break-object): o SOM é um só, escolhido pelo desfecho — quebrou,
  // o som da quebra; acertou, o digTick subindo com o dano; errou, o
  // golpe no ar. Tocar os três duplicaria o dig.wav no mesmo instante.
  const hitEv = events.find((e) => e.type === 'hit-object');
  const breakEv = events.find((e) => e.type === 'break-object');
  for (const ev of events) {
    switch (ev.type) {
      case 'dig-tick':
        audio.digTick(ev.progress);
        break;
      case 'dig-canceled':
        // Interromper a escavação não anuncia nada: os ticks param e o
        // silêncio é o sinal. Anunciar cada parada viraria ruído.
        break;
      case 'block-break':
        audio.blockBreak();
        if (!ev.wasExit) announce('Buraco aberto.');
        break;
      case 'exit-revealed':
        audio.exitFound();
        announce('Você encontrou a saída!', true);
        break;
      case 'swing':
        // Golpe no ar: se acertou ou quebrou, quem soa é o desfecho.
        if (!hitEv && !breakEv) audio.swing();
        break;
      case 'hit-object':
        // Acertou sem quebrar: a batida sobe de tom com o dano, como
        // na escavação — o objeto está cedendo. E o clarão do golpe
        // marca a célula acertada por um instante.
        flashes.push({ col: ev.cell.col, row: ev.cell.row, ttl: FLASH_TIME });
        if (!breakEv) audio.digTick(ev.progress);
        break;
      case 'break-object': {
        // Quebrou: os destroços voam na cor do objeto.
        spawnDebris(ev);
        audio.breakObject();
        if (ev.coins > 0) audio.collect();
        if (level === 2 && !firstBreakDone) {
          firstBreakDone = true;
          announce(ARMANDO_FIRST_BREAK, true);
        }
        // Achou, anuncia; não achou, silêncio (regra do designer).
        if (ev.coins > 0) announce(`Você achou ${ev.coins} moedas.`);
        break;
      }
      case 'chest-opened':
        // A tampa salta por um instante antes de assentar aberta.
        chestPops[`${ev.cell.col},${ev.cell.row}`] = CHEST_POP_TIME;
        audio.chestOpened();
        announce(`Você abriu o baú e achou ${ev.coins} moedas.`, true);
        break;
      case 'level-complete':
        if (ev.level === 2) {
          // A saída do mapa 2 é uma PORTA: concluir é abri-la —
          // trava, giro e peso, no lugar do bip duplo. (A saída do
          // nível 1 é um buraco cavado, sem porta nenhuma: lá o
          // fechamento continua sendo o exitFound.)
          audio.doorExit();
          announce('Mapa dois concluído. O tatu aprova — por enquanto.', true);
        } else {
          audio.exitFound();
          // Fim do nível 1: o anúncio de conclusão sai e o mapa 2 já
          // entra com a fala de abertura do Armando (que o sucede no
          // aria-live, como uma cena que continua).
          announce('Nível concluído! Você achou a saída.', true);
          loadLevel(2);
          announce(ARMANDO_OPENING, true);
        }
        break;
      case 'exhausted':
        announce('Você está exausto. Pare para recuperar o fôlego.', true);
        break;
      case 'recovered':
        announce('Você recuperou o fôlego.');
        break;
      case 'player-step':
        // O terreno sob os pés muda o passo: pedra seca, terra por
        // cavar com baque de terra, buraco já aberto oco e fundo.
        if (ev.terrain === 'earth') audio.earthStep();
        else if (ev.terrain === 'dug') audio.dugStep();
        else audio.playerStep();
        break;
      case 'enter-diggable':
        // Confirmação da célula: este chão cava (uma vez por entrada).
        audio.diggableCue();
        break;
      case 'near-object':
        // O objeto entrou no CAMPO DE VISÃO: o toque suave do
        // material avisa que tem algo ali e, sendo a primeira vez
        // com aquele objeto, o nome dele é anunciado. Depois disso,
        // quem o mantém presente é o bip repetido dele (no laço).
        audio.objectCue(ev.kind);
        if (ev.firstTime && OBJECT_NAMES[ev.kind]) announce(OBJECT_NAMES[ev.kind]);
        break;
      case 'wall-bump': {
        // Bater em objeto soa pelo MATERIAL dele (madeira, metal,
        // pedra rachada), não pela batida genérica da parede — e o
        // nome do objeto é anunciado com o freio de repetição.
        // Parede comum ('wall') fica com a batida surda de sempre.
        const kind = ev.cellType || 'wall';
        if (kind === 'crate' || kind === 'barrel') audio.bumpWood();
        else if (kind === 'chest' || kind === 'chest-open') audio.bumpMetal();
        else if (kind === 'breakable') audio.bumpStone();
        else audio.wallBump();
        if (OBJECT_NAMES[kind]) {
          const key = `${ev.col},${ev.row}`;
          const now = performance.now();
          if (key !== lastBumpCellKey || now - lastBumpAnnounceAt >= BUMP_ANNOUNCE_INTERVAL) {
            lastBumpCellKey = key;
            lastBumpAnnounceAt = now;
            announce(OBJECT_NAMES[kind]);
          }
        }
        break;
      }
    }
  }
}

// ---- Cavar (Espaço): a simulação consome a BORDA do aperto ----
// Apertar uma vez começa a escavação (e ela segue sozinha); apertar
// de novo interrompe. Segurar a tecla NÃO pode virar "cavar sem
// parar": é a borda de subida que vale, como no status (H) abaixo.
let digWasHeld = false;

// ---- Golpe (Ctrl direito) e interagir (Enter): mesma regra ----
// Um aperto, uma ação: a borda de subida, nunca a tecla segurada.
let swingWasHeld = false;
let interactWasHeld = false;

// ---- Status (tecla H): anuncia na borda de subida, uma vez por aperto ----
let statusWasHeld = false;
function checkStatusKey(snapshot) {
  if (snapshot.status && !statusWasHeld) {
    const { player } = state;
    let text = `Vida ${Math.round(player.hp)}. Energia ${Math.round(player.energy)}.`;
    if (player.exhausted) text += ' Você está exausto.';
    if (state.complete) text += ' Nível concluído.';
    announce(text, true);
  }
  statusWasHeld = snapshot.status;
}

// ---- Desenho mínimo (não é a fonte da verdade) ----
function render() {
  const { player } = state;
  ctx2d.clearRect(0, 0, canvas.width, canvas.height);

  // Células por tipo: parede em marrom-acinzentado, chão aberto escuro;
  // terra escavável em marrom-claro terroso com borda mais clara
  // (destaque visual da área que cava); buraco aberto bem escuro;
  // a saída do nível 1, depois de revelada, é verde — a do mapa 2 é
  // uma PORTA de madeira, desenhada como porta logo abaixo.
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const cell = state.grid[row][col];
      const px = col * CELL * SCALE;
      const py = row * CELL * SCALE;
      const size = CELL * SCALE;
      if (cell.type === 'exit') ctx2d.fillStyle = level === 2 ? '#7a4a21' : '#2e7d32';
      else if (cell.type === 'wall') ctx2d.fillStyle = '#6e5a44';
      else if (cell.type === 'diggable') ctx2d.fillStyle = '#a67c52';
      else if (cell.type === 'dug') ctx2d.fillStyle = '#17100a';
      else if (cell.type === 'breakable') ctx2d.fillStyle = '#8a7358';
      else if (cell.type === 'crate') ctx2d.fillStyle = '#9c6b30';
      else if (cell.type === 'barrel') ctx2d.fillStyle = '#6f4a26';
      else if (cell.type === 'chest') ctx2d.fillStyle = '#b8860b';
      else if (cell.type === 'chest-open') ctx2d.fillStyle = '#777';
      else ctx2d.fillStyle = '#222';
      ctx2d.fillRect(px, py, size, size);
      if (cell.type === 'diggable') {
        ctx2d.strokeStyle = '#c49a6c';
        ctx2d.lineWidth = 2;
        ctx2d.strokeRect(px + 1, py + 1, size - 2, size - 2);
      } else if (cell.type === 'exit' && level === 2) {
        // A PORTA do mapa 2: moldura escura em volta do painel de
        // madeira e a maçaneta dourada — porta se reconhece como
        // porta, não como bloco colorido. (O farol sonoro da saída
        // não muda: o bip é o som, a porta é a ficção.)
        ctx2d.strokeStyle = '#4a2c10';
        ctx2d.lineWidth = 3;
        ctx2d.strokeRect(px + 3, py + 3, size - 6, size - 6);
        ctx2d.strokeStyle = '#5d3a17';
        ctx2d.lineWidth = 2;
        ctx2d.strokeRect(px + size * 0.18, py + size * 0.14, size * 0.64, size * 0.32);
        ctx2d.fillStyle = '#d9a441';
        ctx2d.beginPath();
        ctx2d.arc(px + size * 0.74, py + size * 0.52, Math.max(2, size * 0.07), 0, Math.PI * 2);
        ctx2d.fill();
      } else if (cell.type === 'crate') {
        ctx2d.strokeStyle = '#6e4a1f';
        ctx2d.lineWidth = 3;
        ctx2d.strokeRect(px + 3, py + 3, size - 6, size - 6);
      } else if (cell.type === 'barrel') {
        // Duas faixas horizontais, como os aros do barril.
        ctx2d.strokeStyle = '#3f2a14';
        ctx2d.lineWidth = 3;
        ctx2d.beginPath();
        ctx2d.moveTo(px + 2, py + size * 0.3);
        ctx2d.lineTo(px + size - 2, py + size * 0.3);
        ctx2d.moveTo(px + 2, py + size * 0.7);
        ctx2d.lineTo(px + size - 2, py + size * 0.7);
        ctx2d.stroke();
      } else if (cell.type === 'chest' || cell.type === 'chest-open') {
        // A linha da tampa, perto do topo do baú. Ao abrir, a tampa
        // salta para cima por um instante (chestPops) e assenta.
        const pop = chestPops[`${col},${row}`] || 0;
        const lift = pop > 0 ? (pop / CHEST_POP_TIME) * size * 0.22 : 0;
        ctx2d.strokeStyle = cell.type === 'chest' ? '#7a5a06' : '#555';
        ctx2d.lineWidth = 3;
        ctx2d.beginPath();
        ctx2d.moveTo(px + 2, py + size * 0.32 - lift);
        ctx2d.lineTo(px + size - 2, py + size * 0.32 - lift);
        ctx2d.stroke();
      }
      // Estágio de dano dos objetos quebráveis: as rachaduras contam
      // o quanto o objeto já cedeu — 1 linha abaixo de 50% de dano,
      // 2 linhas (um X) de 50% para cima. Objeto inteiro, sem linha.
      if (cell.type === 'breakable' || cell.type === 'crate' || cell.type === 'barrel') {
        const maxHp = cell.type === 'breakable' ? BREAKABLE_HP : CONTAINER_HP;
        const damage = 1 - Math.max(0, cell.hp) / maxHp;
        if (damage > 0) {
          ctx2d.strokeStyle = '#3a2d1c';
          ctx2d.lineWidth = 2;
          ctx2d.beginPath();
          ctx2d.moveTo(px + size * 0.15, py + size * 0.1);
          ctx2d.lineTo(px + size * 0.55, py + size * 0.6);
          if (damage >= 0.5) {
            ctx2d.moveTo(px + size * 0.85, py + size * 0.15);
            ctx2d.lineTo(px + size * 0.45, py + size * 0.7);
            ctx2d.moveTo(px + size * 0.55, py + size * 0.6);
            ctx2d.lineTo(px + size * 0.8, py + size * 0.9);
          }
          ctx2d.stroke();
        }
      }
      // Clarão do golpe sobre a célula acertada, desvanecendo.
      const flash = flashes.find((f) => f.col === col && f.row === row);
      if (flash) {
        ctx2d.fillStyle = `rgba(255, 255, 255, ${(0.55 * flash.ttl) / FLASH_TIME})`;
        ctx2d.fillRect(px, py, size, size);
      }
    }
  }

  // Destroços dos objetos quebrados: pedaços voando e desvanecendo.
  for (const d of debris) {
    ctx2d.globalAlpha = Math.max(0, d.ttl / DEBRIS_TIME);
    ctx2d.fillStyle = d.color;
    ctx2d.fillRect(d.x * SCALE - d.size / 2, d.y * SCALE - d.size / 2, d.size, d.size);
  }
  ctx2d.globalAlpha = 1;

  // Jogador + direção do olhar
  ctx2d.fillStyle = '#2196f3';
  ctx2d.beginPath();
  ctx2d.arc(player.x * SCALE, player.y * SCALE, PLAYER_RADIUS * SCALE, 0, Math.PI * 2);
  ctx2d.fill();
  ctx2d.strokeStyle = '#fff';
  ctx2d.lineWidth = 3;
  ctx2d.beginPath();
  ctx2d.moveTo(player.x * SCALE, player.y * SCALE);
  ctx2d.lineTo(
    (player.x + player.facing.x * 0.9) * SCALE,
    (player.y + player.facing.y * 0.9) * SCALE
  );
  ctx2d.stroke();
}

// ---- Scanner de passagens: bips nas BRECHAS, sem tagarelice ----
// O modelo é o do "vento assobiando pela fresta": a simulação
// (scanPassagePoints) devolve as células que são PASSAGEM de
// verdade — brecha flanqueada por sólidos em lados opostos (porta
// no muro, boca de corredor, fresta entre parede e obstáculo) —
// dentro do campo de visão. Chão aberto de sala NÃO é passagem e
// não bipa: é só o longe da parede, e disso o Buscador não precisa
// de aviso.
//
// QUANDO bipar é a outra metade do desenho (correção do designer:
// roçando a parede, a varredura antiga bipava quase a cada passo,
// porque o leque de aberturas piscava a cada célula). Duas travas:
// - ESTABILIDADE: a cada mudança de célula o conjunto de brechas é
//   avaliado, mas só vira anúncio quando o MESMO conjunto sai de
//   DUAS avaliações seguidas. Conjunto que pisca (ABAB ao deslizar
//   pela parede) nunca se repete em sequência — nunca anuncia.
//   Configuração nova de verdade (entrar numa sala, chegar a uma
//   boca de corredor) se repete já na célula seguinte e anuncia
//   UMA vez.
// - FÔLEGO: entre uma varredura e outra, pelo menos
//   PASSAGE_SWEEP_COOLDOWN ms. Varredura adiada pelo fôlego NÃO é
//   consumida: o conjunto continua pendente e dispara na primeira
//   avaliação depois do fôlego, se continuar estável e diferente
//   do anunciado.
// A varredura é um bip por brecha, NA POSIÇÃO da brecha, em ordem
// horária (na tela) a partir da direção do olhar.
const PASSAGE_BEEP_GAP = 110; // ms entre os bips de uma varredura
const PASSAGE_SWEEP_COOLDOWN = 800; // ms mínimos entre varreduras
let lastPassageCellKey = null; // última célula onde o scanner rodou
let pendingPassageSet = null; // conjunto candidato, à espera de estabilidade
let pendingPassageCount = 0; // avaliações seguidas com o conjunto candidato
let lastAnnouncedPassageSet = new Set(); // último conjunto anunciado (varrido)
let lastPassageSweepAt = -Infinity; // performance.now da última varredura
let passageBeeps = []; // { at, x, y } — bips agendados (performance.now)
// Observáveis da varredura para a suíte headless (ver testHooks no
// fim do arquivo): quantas varreduras dispararam e o conjunto da
// última.
let passageSweepCount = 0;
let lastPassageSweep = null;

function sameKeySet(a, b) {
  if (!a || !b || a.size !== b.size) return false;
  for (const key of a) if (!b.has(key)) return false;
  return true;
}

function passageScan() {
  const { player } = state;
  const cellKey = `${Math.floor(player.x / CELL)},${Math.floor(player.y / CELL)}`;
  if (cellKey === lastPassageCellKey) return;
  lastPassageCellKey = cellKey;

  const points = scanPassagePoints(state);
  const keys = new Set(points.map((p) => `${p.col},${p.row}`));

  // Estabilidade: o candidato precisa se repetir em duas avaliações
  // seguidas (duas células seguidas enxergando o mesmo leque).
  if (sameKeySet(keys, pendingPassageSet)) {
    pendingPassageCount++;
  } else {
    pendingPassageSet = keys;
    pendingPassageCount = 1;
  }
  if (pendingPassageCount < 2) return;
  if (sameKeySet(keys, lastAnnouncedPassageSet)) return;
  // Conjunto estável e novo — mas VAZIO (as brechas saíram de vista)
  // ou com o nível concluído, ele vira o anunciado EM SILÊNCIO:
  // voltar a enxergar o mesmo leque depois anuncia de novo.
  if (!keys.size || state.complete) {
    lastAnnouncedPassageSet = new Set(keys);
    return;
  }
  const now = performance.now();
  if (now - lastPassageSweepAt < PASSAGE_SWEEP_COOLDOWN) return; // adia, sem consumir
  lastAnnouncedPassageSet = new Set(keys);
  lastPassageSweepAt = now;
  // Ordem horária na tela a partir do olhar: com o y para baixo, o
  // ângulo atan2(dy, dx) CRESCE no sentido horário visto na tela —
  // ordenar pela diferença angular a partir do ângulo do olhar
  // varre frente → direita → trás → esquerda.
  const facingAngle = Math.atan2(player.facing.y, player.facing.x);
  const relAngle = (p) => {
    const a = Math.atan2(p.y - player.y, p.x - player.x) - facingAngle;
    return ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  };
  const ordered = [...points].sort((a, b) => relAngle(a) - relAngle(b));
  passageBeeps = ordered.map((p, i) => ({ at: now + i * PASSAGE_BEEP_GAP, x: p.x, y: p.y }));
  passageSweepCount++;
  lastPassageSweep = [...keys];
}

// ---- Laço principal: acumula tempo real, consome em passos fixos ----
const BEACON_INTERVAL = 1.2; // segundos entre bips do farol da saída
const OBJECT_BEACON_PERIOD = 1.8; // segundos entre bips de cada objeto em vista
let lastTime = performance.now();
let accumulator = 0;
let beaconTimer = 0;
// Bips repetidos dos objetos: relógio próprio + a fase do ciclo de
// cada objeto ("col,row" -> posição no ciclo). A fase de cada objeto
// é deslocada deterministicamente pela célula dele, para dois
// objetos vizinhos nunca biparem em sincronia.
let objectBeaconClock = 0;
const objectBeaconPhases = new Map();
function frame(now) {
  // Agenda o próximo quadro ANTES de qualquer trabalho: se algo no corpo
  // abaixo lançar um erro, o laço sobrevive em vez de congelar em silêncio.
  requestAnimationFrame(frame);

  let delta = (now - lastTime) / 1000;
  lastTime = now;
  if (delta > MAX_FRAME) delta = MAX_FRAME;
  accumulator += delta;

  const snapshot = input.snapshot();
  // As bordas (Espaço, Ctrl direito, Enter) valem para o PRIMEIRO
  // passo deste quadro; os demais passos do mesmo quadro recebem
  // false — um aperto nunca vira duas ações.
  let digPressed = snapshot.dig && !digWasHeld;
  digWasHeld = snapshot.dig;
  let swingPressed = snapshot.swing && !swingWasHeld;
  swingWasHeld = snapshot.swing;
  let interactPressed = snapshot.interact && !interactWasHeld;
  interactWasHeld = snapshot.interact;
  while (accumulator >= SIM_DT) {
    const simInput = {
      moveX: snapshot.moveX,
      moveY: snapshot.moveY,
      digPressed,
      swingPressed,
      interactPressed,
    };
    digPressed = false;
    swingPressed = false;
    interactPressed = false;
    handleEvents(update(state, simInput, SIM_DT));
    accumulator -= SIM_DT;
  }
  checkStatusKey(snapshot);

  audio.setListener(state.player);

  // Aviso da PORTA do mapa 2: a porta é sólida e não se abre pisando
  // — quem abre é o Enter, ao lado dela. Na PRIMEIRA vez que o
  // jogador entra no alcance do Enter (OBJECT_REACH do centro da
  // porta), o jogo avisa uma vez por nível; depois disso, quem fala
  // é o farol e o toque na porta. Informação de interface, anúncio
  // comum como os outros.
  if (level === 2 && !doorAnnounced && !state.complete) {
    const doorDist = Math.hypot(
      state.player.x - (state.exit.col + 0.5) * CELL,
      state.player.y - (state.exit.row + 0.5) * CELL
    );
    if (doorDist <= OBJECT_REACH) {
      doorAnnounced = true;
      announce('Você chegou à porta de saída. Aperte Enter para abrir.');
    }
  }

  // Farol da saída: enquanto a saída é CONHECIDA (revealed) e o
  // nível não concluiu, um bip curto nasce na posição dela a cada
  // BEACON_INTERVAL — dá para se afastar, explorar e voltar pelo
  // ouvido. No nível 1, "conhecida" é depois de cavar a saída; no
  // mapa 2, a saída nasce revelada, então o farol toca desde o
  // começo. O farol segue o "revealed", não o "buried": saída
  // conhecida tem farol, enterrada ou à vista.
  if (state.exit.revealed && !state.complete) {
    beaconTimer += delta;
    if (beaconTimer >= BEACON_INTERVAL) {
      beaconTimer = 0;
      audio.beaconCue(
        { x: (state.exit.col + 0.5) * CELL, y: (state.exit.row + 0.5) * CELL },
        state.player
      );
    }
  } else {
    beaconTimer = 0;
  }

  // Bips repetidos dos objetos em vista (o modelo do mod de PoE2):
  // enquanto um objeto interativo está no campo de visão, ele
  // reemite o toque do material dele a cada OBJECT_BEACON_PERIOD —
  // dá para ir até ele ou desviar, pelo ouvido. Cada objeto tem o
  // seu ciclo, deslocado pela célula ((col*7 + row*13) % 1800 ms):
  // quando a fase do ciclo dele vira (wrap), o bip sai. O bip de
  // DESCOBERTA (near-object) já cobriu a entrada em vista, então a
  // primeira volta do ciclo não dispara nada. Objeto que sai da
  // vista (ou quebra/abre) some da lista da simulação e o ciclo
  // dele é esquecido aqui.
  if (!state.complete) {
    objectBeaconClock += delta;
    const seen = new Set();
    for (const obj of state.objectsInView) {
      const key = `${obj.col},${obj.row}`;
      seen.add(key);
      const offset = ((obj.col * 7 + obj.row * 13) % 1800) / 1000;
      const cycle = (objectBeaconClock + offset) % OBJECT_BEACON_PERIOD;
      const last = objectBeaconPhases.get(key);
      if (last !== undefined && cycle < last) {
        audio.objectBeacon(obj.kind, { x: obj.x, y: obj.y }, state.player);
      }
      objectBeaconPhases.set(key, cycle);
    }
    for (const key of [...objectBeaconPhases.keys()]) {
      if (!seen.has(key)) objectBeaconPhases.delete(key);
    }
  }

  // Scanner de passagens: roda quando o jogador muda de célula e
  // agenda os bips se o leque de brechas se firmou (ver passageScan);
  // os bips agendados disparam nos seus horários, cada um nascendo
  // NA POSIÇÃO da brecha dele (posição guardada no agendamento: a
  // brecha não se move, então o bip também não).
  passageScan();
  if (state.complete) passageBeeps = [];
  const nowMs = performance.now();
  while (passageBeeps.length && passageBeeps[0].at <= nowMs) {
    const beep = passageBeeps.shift();
    audio.passageBeep({ x: beep.x, y: beep.y }, state.player);
  }

  updateEffects(delta);
  render();
}
requestAnimationFrame(frame);

// ---- Reiniciar: recomeça o nível ATUAL ----
resetButton.addEventListener('click', async () => {
  await unlockOnce();
  loadLevel(level);
  if (level === 2) announce('Mapa dois reiniciado.', true);
  else announce('Mina reiniciada. Cave até achar a saída.', true);
});

// ---- Costura da suíte headless (não é interface de jogo) ----
// A suíte dirige este controlador com um DOM falso (canvas, janela
// e relógio sintéticos), joga de verdade pelo teclado simulado e lê
// estes ganchos para afirmar o comportamento da varredura de
// passagens: quantas varreduras dispararam e o conjunto da última.
export const testHooks = {
  loadLevel,
  getState: () => state,
  getSweepCount: () => passageSweepCount,
  getLastSweep: () => lastPassageSweep,
};
