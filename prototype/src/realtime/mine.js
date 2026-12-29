// mine.js — Controlador da mina de treinamento em tempo real (Fatias 1-2).
// Liga as peças: input -> simulação da mina (passo fixo) -> desenho + áudio.
// O desenho é só uma janela: a verdade do jogo vive na simulação
// (mine-sim.js). Nível 1 do tutorial: escavar até achar a saída.
// Concluir o nível 1 carrega o nível 2 (quebrar e abrir, com o
// Armando ensinando), no mesmo motor e na mesma janela.
// O jogo ABRE na tela inicial (menu/criação/opções/créditos/saída
// como telas irmãs, no fluxo de uma página do jogo antigo); a mina
// só entra pela entrada única startNewGame(), que a criação de
// personagem confirmada chama — ver a seção das telas.

import {
  createMineState,
  update,
  scanPassagePoints,
  hasLineOfSight,
  minigameMove,
  minigameDig,
  minigameAbandon,
  sitePointDesc,
  cellToWorld,
  CELL,
  PLAYER_RADIUS,
  SLIME_RADIUS,
  BREAKABLE_HP,
  CONTAINER_HP,
  OBJECT_REACH,
} from './mine-sim.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { SPRITE_DIRS, facingDirName, spritePath } from './sprites.js';
import {
  AVATARS,
  DEFAULT_AVATAR,
  DEFAULT_GENDER,
  avatarInfo,
  createCharacter,
} from './character.js';

const SIM_DT = 1 / 60; // passo fixo da simulação (segundos)
const MAX_FRAME = 0.1; // trava picos de tempo entre quadros
const ANNOUNCE_MIN_INTERVAL = 350; // ms entre anúncios não urgentes

const canvas = document.getElementById('view');
const ctx2d = canvas.getContext('2d');
const announcer = document.getElementById('announcer');
const resetButton = document.getElementById('reset');
// A caixa de diálogo (fatia de diálogos): nome + fala na parte de
// baixo da tela. Os guardas de existência são para a página nunca
// quebrar se um elemento faltar — o anúncio (aria-live) segue
// sendo o canal garantido da fala.
const dialogueBox = document.getElementById('dialogue');
const dialogueName = document.getElementById('dialogue-name');
const dialogueText = document.getElementById('dialogue-text');
// As TELAS (fatia da tela inicial): o jogo nasce no menu — título,
// opções, créditos e saída são divs irmãs da tela de jogo, e o
// fluxo é o de uma página só, como no jogo antigo (showScreen
// esconde todas e mostra uma). Os controles são elementos nativos
// (botões, sliders, caixas de marcar): quem lê é o próprio leitor
// de telas, pela semântica dele — nada de widget caseiro.
const screenEls = {
  title: document.getElementById('screen-title'),
  creation: document.getElementById('screen-creation'),
  options: document.getElementById('screen-options'),
  credits: document.getElementById('screen-credits'),
  exit: document.getElementById('screen-exit'),
  game: document.getElementById('screen-game'),
};
const menuNewButton = document.getElementById('menu-new');
const menuOptionsButton = document.getElementById('menu-options');
const menuCreditsButton = document.getElementById('menu-credits');
const menuQuitButton = document.getElementById('menu-quit');
const optionsBackButton = document.getElementById('options-back');
const creditsBackButton = document.getElementById('credits-back');
const exitBackButton = document.getElementById('exit-back');
const musicVolumeInput = document.getElementById('options-music-volume');
const sfxVolumeInput = document.getElementById('options-sfx-volume');
const soundCuesInput = document.getElementById('options-sound-cues');
const screenReaderInput = document.getElementById('options-screen-reader');
// Os controles da CRIAÇÃO (fatia da criação de personagem): o
// formulário inteiro é de elementos nativos — campo de texto,
// rádios de gênero e os botões de avatar que o controlador monta.
const creationForm = document.getElementById('creation-form');
const creationNameInput = document.getElementById('creation-name');
const creationNameError = document.getElementById('creation-name-error');
const creationGenderFemale = document.getElementById('creation-gender-female');
const creationGenderMale = document.getElementById('creation-gender-male');
const creationAvatarsEl = document.getElementById('creation-avatars');
const creationAvatarDesc = document.getElementById('creation-avatar-description');
const creationBackButton = document.getElementById('creation-back');

// A escala mundo -> pixels sai das dimensões do NÍVEL atual (o
// mapa 3 é maior que os mapas 1 e 2): quem desenha calcula a sua a
// cada quadro, a partir do estado.

let level = 1;
// O estado nasce criado, mas DORMENTE: o jogo abre na tela
// inicial e o mundo só anda dentro da tela de jogo (o portão no
// frame()). O Novo jogo o recria do zero pelo loadLevel(1).
let state = createMineState(level);
// A primeira quebra do nível 2 rende uma fala do Armando — uma vez só.
let firstBreakDone = false;
// O aviso "você chegou à porta": dispara a CADA entrada no
// alcance do Enter da porta (correção A, 19/12/2026 — a mesma
// regra dos anúncios de proximidade da simulação: anunciar uma
// vez só estava errado). doorInReach é o estado "está dentro
// agora"; o rearme é sair além de OBJECT_REACH + 0.3 (histerese).
let doorInReach = false;
// O portão da entrada: o teclado do jogo só captura na tela de
// jogo; nos menus (título, criação, opções, créditos), as teclas
// são dos controles — ver isFormTarget/isEnabled em input.js e o
// bug do campo do nome (29/12/2026). A seta consulta `screen`,
// declarada logo abaixo: ela só roda quando uma tecla chega, com
// o módulo já inteiro de pé.
const input = createInput(window, { isEnabled: () => screen === 'game' });
const audio = createAudio();

// Os sprites do Buscador (fatia dos avatares): o conjunto do HUMANO
// é pré-carregado já na abertura, no mesmo espírito do preload dos
// sons — enquanto a imagem de uma direção não chega, o desenho cai
// no círculo de sempre. A CRIAÇÃO DE PERSONAGEM troca o conjunto:
// confirmar a criação chama loadPlayerSprites com o avatar da
// ficha, e o desenho passa a usar o conjunto de vistas DELE (o
// sprites.js resolve cada direção pra vista — frente, costas ou
// perfil; o círculo cobre qualquer uma que ainda esteja a caminho).
const playerSprites = {};
function loadPlayerSprites(avatar) {
  for (const dir of SPRITE_DIRS) {
    const img = new Image();
    img.src = spritePath(avatar, dir);
    playerSprites[dir] = img;
  }
}
loadPlayerSprites('human');

// Pré-carga do áudio já na abertura: busca e decodifica todos os
// WAVs agora, para o primeiro gesto não pagar a carga inteira —
// o jogo é app desktop (Tauri), não página web. O contexto continua
// suspenso até o gesto (política do webview), mas o unlock vira só
// um resume() e o primeiro som toca na hora.
audio.preload();

// Acessibilidade (dicas sonoras e leitor de telas): a resolução
// dos valores efetivos pergunta ao anfitrião (Tauri) se há um
// leitor de telas ativo — UMA vez, no boot, SEM esperar por ela
// (a detecção nunca trava o jogo; quando resolve, os campos não
// escolhidos acompanham). Os campos salvos no registro mandam
// sobre a detecção; a semeadura é só na memória (ver audio.js).
audio.initAccessibility();

// ---- As telas: título, opções, créditos, saída e o jogo ----
// O jogo NASCE na tela inicial (o estado da mina criado acima
// fica dormente: com o menu na tela, o laço não roda o mundo —
// ver o portão no frame()). O fluxo é o do jogo antigo: uma
// página, telas que se escondem e se mostram, e cada tela que
// abre pousa o foco no primeiro controle dela — quem navega por
// teclado/leitor de telas cai DENTRO do menu, não no vazio.
// Mostrar uma tela NÃO anuncia nada pelo aria-live: o anúncio é
// o canal de voz DO JOGO; nos menus, quem lê os botões é o
// próprio leitor, pela semântica nativa deles. Os sons de
// interface são os de sempre: ui-move (o tique) a cada mudança
// de foco dentro dos menus, ui-confirm a cada ativação.
let screen = 'title';
const SCREEN_FOCUS = {
  title: menuNewButton,
  creation: creationNameInput, // a criação abre no campo do nome, como no antigo
  options: musicVolumeInput,
  credits: creditsBackButton,
  exit: exitBackButton,
  game: null, // no jogo, o foco é do teclado global (as teclas do jogo)
};
function showScreen(name) {
  screen = name;
  for (const [key, el] of Object.entries(screenEls)) {
    if (el) el.hidden = key !== name;
  }
  const target = SCREEN_FOCUS[name];
  if (target && target.focus) target.focus();
}
// O tique de navegação: foco que muda dentro de um menu se ouve.
// Antes do desbloqueio do áudio, o playUi cala sozinho (sem
// contexto, sem som) — o gesto que destrava já é navegação.
for (const key of ['title', 'creation', 'options', 'credits', 'exit']) {
  const el = screenEls[key];
  if (el && el.addEventListener) el.addEventListener('focusin', () => audio.uiTick());
}

// ---- Criação de personagem: o Novo jogo passa por aqui ----
// Porte da criação do jogo antigo, nos mesmos campos e padrões:
// nome (obrigatório), gênero (feminino/masculino) e o avatar entre
// os quatro. A FICHA (character.js) vive só na sessão — persistir
// é a fatia do save/load. Abrir a criação REINICIA o formulário
// nos padrões (nome vazio, feminino, raposa), como no antigo; o
// Voltar não grava nada nem começa nada. Confirmar grava a ficha,
// carrega o conjunto de sprites do avatar escolhido e entra no
// jogo pela entrada única (startNewGame, logo abaixo).
// O gênero mora SÓ na ficha: os sprites têm UMA versão por avatar
// e a tela não promete versão por gênero em texto nenhum.
// E a ficha NÃO entra no status (H): decisão do designer — quanto
// mais verbosidade no status, menos chance de a informação ser
// usada a tempo. O H segue exatamente como era.
const character = createCharacter();
let creationAvatar = DEFAULT_AVATAR;
const creationAvatarButtons = {};
function renderCreationAvatars() {
  if (!creationAvatarsEl) return;
  creationAvatarsEl.replaceChildren();
  for (const info of AVATARS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'avatar-option';
    button.dataset.avatar = info.id;
    const selected = creationAvatar === info.id;
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute(
      'aria-label',
      `${info.name}. ${info.description}${selected ? '. Selecionado' : ''}`
    );
    const img = document.createElement('img');
    img.src = spritePath(info.id, 's');
    img.alt = '';
    button.append(img);
    const name = document.createElement('strong');
    name.textContent = info.name;
    button.append(name);
    const desc = document.createElement('span');
    desc.textContent = info.description;
    button.append(desc);
    button.addEventListener('click', () => {
      creationAvatar = info.id;
      renderCreationAvatars();
      const again = creationAvatarButtons[info.id];
      if (again && again.focus) again.focus();
    });
    creationAvatarButtons[info.id] = button;
    creationAvatarsEl.append(button);
  }
  const info = avatarInfo(creationAvatar);
  if (creationAvatarDesc) {
    creationAvatarDesc.textContent = `${info.name}. ${info.description}`;
  }
}
function openCreation() {
  audio.uiConfirm();
  creationAvatar = DEFAULT_AVATAR;
  if (creationNameInput) creationNameInput.value = '';
  if (creationNameError) creationNameError.hidden = true;
  if (creationGenderFemale) creationGenderFemale.checked = DEFAULT_GENDER === 'female';
  if (creationGenderMale) creationGenderMale.checked = DEFAULT_GENDER === 'male';
  renderCreationAvatars();
  showScreen('creation');
}
function submitCreation(event) {
  if (event && event.preventDefault) event.preventDefault();
  const name = creationNameInput ? creationNameInput.value.trim() : '';
  if (!name) {
    // Nome vazio NÃO avança: a mensagem é a do jogo antigo, no
    // alerta da própria tela, e o foco volta ao campo.
    if (creationNameError) creationNameError.hidden = false;
    if (creationNameInput) creationNameInput.focus();
    return;
  }
  if (creationNameError) creationNameError.hidden = true;
  character.name = name;
  character.gender =
    creationGenderMale && creationGenderMale.checked ? 'male' : DEFAULT_GENDER;
  character.avatar = creationAvatar;
  loadPlayerSprites(character.avatar);
  startNewGame();
}
if (creationForm) creationForm.addEventListener('submit', submitCreation);
if (creationBackButton) {
  creationBackButton.addEventListener('click', () => {
    audio.uiConfirm();
    showScreen('title');
  });
}

// ---- Novo jogo: A entrada única do jogo ----
// Quem chama é a CRIAÇÃO confirmada (menu → criação → jogo):
// troca a música para o tema das fases (corte seco na fronteira)
// e carrega o mapa 1 exatamente como ele sempre nasceu.
function startNewGame() {
  audio.uiConfirm();
  audio.startMusic('levelTheme');
  loadLevel(1);
  showScreen('game');
  announce('Mina de treinamento. Cave até achar a saída.', true);
}

// ---- Opções: Áudio e Acessibilidade, ligados na API do motor ----
// Abrir as opções SINCRONIZA os controles com os valores atuais
// (volumes das prefs, interruptores pelos valores EFETIVOS); cada
// mudança aplica NA HORA e persiste pelos setters — é o menu que
// o designer especificou: Opções → Acessibilidade muda os dois
// interruptores a qualquer hora, quantas vezes quiser.
function syncOptionsControls() {
  const prefsNow = audio.getPrefs();
  if (musicVolumeInput) musicVolumeInput.value = String(prefsNow.musicVolume);
  if (sfxVolumeInput) sfxVolumeInput.value = String(prefsNow.sfxVolume);
  const a11y = audio.getAccessibility();
  if (soundCuesInput) soundCuesInput.checked = a11y.soundCues;
  if (screenReaderInput) screenReaderInput.checked = a11y.screenReader;
}
function openOptions() {
  audio.uiConfirm();
  syncOptionsControls();
  showScreen('options');
}
// A detecção do boot resolve DEPOIS da abertura do jogo (a
// pergunta ao anfitrião tem o tempo dela): se ela pousar com as
// opções abertas, os interruptores se sincronizam de novo — a
// tela nunca mostra um padrão velho como se fosse escolha.
audio.initAccessibility().then(() => {
  if (screen === 'options') syncOptionsControls();
});
if (musicVolumeInput) {
  musicVolumeInput.addEventListener('input', () => audio.setMusicVolume(Number(musicVolumeInput.value)));
}
if (sfxVolumeInput) {
  sfxVolumeInput.addEventListener('input', () => audio.setSfxVolume(Number(sfxVolumeInput.value)));
}
if (soundCuesInput) {
  soundCuesInput.addEventListener('change', () => {
    audio.setSoundCues(soundCuesInput.checked);
    audio.uiConfirm();
  });
}
if (screenReaderInput) {
  screenReaderInput.addEventListener('change', () => {
    audio.setScreenReader(screenReaderInput.checked);
    audio.uiConfirm();
  });
}

// ---- Sair: fecha pela ponte, ou cai na tela de saída ----
// Com a ponte do Tauri presente, o Sair pede o fechamento da
// janela pela própria ponte. Sem ponte (navegador puro) ou com a
// ponte recusando o comando, o jogo mostra a TELA DE SAÍDA — o
// estado honesto do jogo antigo ("você pode fechar esta janela
// para sair"). Nada de fingir um fechamento que não houve.
async function quitGame() {
  audio.uiConfirm();
  const internals =
    (typeof window !== 'undefined' && window.__TAURI_INTERNALS__) || null;
  if (internals && typeof internals.invoke === 'function') {
    try {
      await internals.invoke('plugin:window|close');
      return; // a janela fechou: nada mais a mostrar
    } catch {
      // a ponte recusou (permissão, plataforma): tela de saída
    }
  }
  showScreen('exit');
}

// A fiação do menu. O Carregar NÃO ganha handler nenhum: o botão
// nasce DESLIGADO no HTML (o save em tempo real é um item
// posterior da fila) e é impossível de ativar — sem fingir carga.
if (menuNewButton) menuNewButton.addEventListener('click', openCreation);
if (menuOptionsButton) menuOptionsButton.addEventListener('click', openOptions);
if (menuCreditsButton) {
  menuCreditsButton.addEventListener('click', () => {
    audio.uiConfirm();
    showScreen('credits');
  });
}
if (menuQuitButton) menuQuitButton.addEventListener('click', quitGame);
if (optionsBackButton) {
  optionsBackButton.addEventListener('click', () => {
    audio.uiConfirm();
    showScreen('title');
  });
}
if (creditsBackButton) {
  creditsBackButton.addEventListener('click', () => {
    audio.uiConfirm();
    showScreen('title');
  });
}
if (exitBackButton) {
  exitBackButton.addEventListener('click', () => {
    audio.uiConfirm();
    showScreen('title');
  });
}
// O boot pousa na tela inicial (o HTML já nasce assim; a chamada
// fixa o estado e pousa o foco no primeiro botão do menu).
showScreen('title');

// Áudio só pode começar após gesto do usuário: destrava na 1ª tecla/clique.
let audioUnlocked = false;
async function unlockOnce() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  await audio.unlock();
  // A música nasce com o desbloqueio, na faixa da TELA atual
  // (ver startMusic em audio.js): nos menus, o tema do TÍTULO;
  // dentro do jogo, o tema das fases — UMA presença contínua por
  // faixa, que as transições de fase não reiniciam e os diálogos
  // e o minigame não param. A arena não pede: lá não há fase.
  audio.startMusic(screen === 'game' ? 'levelTheme' : 'titleTheme');
}
window.addEventListener('keydown', unlockOnce);
window.addEventListener('pointerdown', unlockOnce);
// Sair do contexto da mina (fechar/esconder a página) é a única
// parada da música no fluxo do protótipo.
window.addEventListener('pagehide', () => audio.stopMusic());

// ---- Anunciador (aria-live), com freio para não virar metralhadora ----
let lastAnnounceAt = 0;
let announceTimer = null;
function announce(text, urgent = false) {
  // O interruptor do LEITOR DE TELAS (acessibilidade): desligado,
  // o aria-live não recebe NADA — nem anúncio de proximidade, nem
  // status (H), nem evento, nem as linhas de diálogo (que passam
  // por aqui). A caixa de diálogo NÃO é este canal: ela continua
  // desenhando o texto na tela (quem lê presentDialogueLine sabe).
  // O gate fica na PORTA do announce para valer também para o
  // anúncio adiado pelo freio (a chamada adiada reentra aqui).
  if (!audio.getAccessibility().screenReader) return;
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

// ---- Diálogos (modelo dos anos 90): o mundo PARA para ler ----
// Um diálogo é uma fila de linhas { speaker, text } — speaker é o
// nome de quem fala ('Armando') ou null para linha de SISTEMA
// (instrução de comando, narração curta). Com o diálogo ABERTO:
// a simulação não anda (zonas, ondas e temporizadores congelam
// junto — só o desenho continua), a caixa de diálogo mostra nome
// e fala na parte de baixo da tela, a linha atual também vai para
// o aria-live ("Nome: fala", ou só o texto nas linhas de sistema)
// e o Enter AVANÇA — na última linha, fecha e o mundo retoma.
// Com o diálogo aberto, o Enter é DELE: nunca interage com o
// mundo, e as demais teclas de ação/movimento são ignoradas (as
// bordas são sincronizadas no laço, para nenhuma tecla segurada
// vazar para o mundo quando a caixa fecha).
// Diálogo nunca abre DURANTE o minigame: quem disparar um com o
// sítio aberto entra na FILA e abre quando o minigame fechar.
// A exceção desenhada é a LIÇÃO do primeiro sítio: ela dispara na
// DESCOBERTA, ANTES de o minigame abrir — a entrada fica segurada
// (pendingSiteEntry) até a lição fechar (correção de sequência,
// 20/12/2026: ensinar a operar o minigame depois de jogá-lo não
// ensinava nada).
let dialogue = null; // { lines, index } do diálogo aberto
let dialogueQueue = []; // diálogos esperando a vez (arrays de linhas)
let dialogueEnterWasHeld = false; // borda do Enter dentro do diálogo
// Instruções de comando: UMA vez por tópico por sessão de jogo.
// As bandeiras vivem no controlador (não renascem com o nível);
// recarregar a página é que zera.
let doorInstructionDone = false;
let trapInstructionDone = false;
let siteInstructionDone = false;
// A entrada no minigame SEGURADA pela lição do primeiro sítio:
// { col, row } da célula descoberta enquanto a caixa está aberta.
// A simulação já criou o sítio e marcou state.minigame no passo da
// descoberta; quem espera é a CENA — o painel não desenha, o ramo
// do minigame não roda e a leitura do cursor não é anunciada até
// closeDialogue soltar a entrada (ver o caso 'enter-minigame').
let pendingSiteEntry = null;

function startDialogue(lines) {
  if (lines && lines.length) dialogueQueue.push(lines);
}
function isDialogueOpen() {
  return dialogue !== null;
}
function openDialogue(lines, interactHeld) {
  dialogue = { lines, index: 0 };
  // O Enter que disparou a cena (ex.: o Enter que abriu a porta e
  // concluiu o nível) pode ainda estar segurado: a borda nasce
  // "já segurada" para ele não pular a primeira linha.
  dialogueEnterWasHeld = interactHeld;
  presentDialogueLine();
}
function presentDialogueLine() {
  if (!dialogue) return;
  const line = dialogue.lines[dialogue.index];
  if (dialogueBox) {
    dialogueBox.hidden = false;
    if (dialogueName) {
      dialogueName.textContent = line.speaker || '';
      dialogueName.style.display = line.speaker ? '' : 'none';
    }
    if (dialogueText) dialogueText.textContent = line.text;
  }
  announce(line.speaker ? `${line.speaker}: ${line.text}` : line.text, true);
}
function advanceDialogue() {
  if (!dialogue) return;
  dialogue.index++;
  if (dialogue.index >= dialogue.lines.length) closeDialogue();
  else presentDialogueLine();
}
function closeDialogue() {
  dialogue = null;
  if (dialogueBox) dialogueBox.hidden = true;
  // A lição do primeiro sítio segurava a entrada no minigame: a
  // caixa fechou (e não há outra cena na fila), o sítio entra de
  // verdade — a leitura do ponto inicial do cursor é o anúncio da
  // entrada, e o ramo do minigame assume no quadro seguinte.
  if (pendingSiteEntry && dialogueQueue.length === 0) {
    const { col, row } = pendingSiteEntry;
    pendingSiteEntry = null;
    const cell = state.grid[row] && state.grid[row][col];
    const desc = cell && cell.site ? sitePointDesc(cell.site, 0, 0) : '';
    if (desc) announce(`Cursor: ${desc}.`);
  }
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

// Falas do Armando no mapa 2 (roteiro da Fatia 2, parte 3 do
// tutorial) — agora LINHAS DE DIÁLOGO: a caixa mostra o nome dele
// na plaquinha e o aria-live lê "Armando: ..." (o prefixo nasce na
// apresentação, não no texto).
const ARMANDO_OPENING_LINES = [
  {
    speaker: 'Armando',
    text: 'Mapa dois. Aqui a sorte prega as peças dela: caixa e barril guardam o que o mundo largou — quebrar é rápido, mas o que se quebra não se desquebra. E nem tudo que reluz precisa de força: baú se abre com a mão, não com a picareta.',
  },
];
const ARMANDO_FIRST_BREAK_LINES = [
  {
    speaker: 'Armando',
    text: 'Isso aí. O mundo larga tesouro em qualquer canto — caixa, barril, entulho. Quebrar é o jeito rápido de ver o que tem dentro; só não confunda pressa com talento.',
  },
];
// A despedida do mapa 2 vira a primeira linha da cena de transição
// para o mapa 3: o tatu aprova — falando em primeira pessoa, como
// quem está em cena.
const ARMANDO_MAP2_DONE_LINE = {
  speaker: 'Armando',
  text: 'Mapa dois concluído, Buscador. Eu aprovo — por enquanto.',
};

// Falas do Armando no mapa 3 (Fatia 3): a abertura entrega o kit de
// elixires e a filosofia da escavação com conteúdo, em três linhas
// (o kit, a filosofia do elixir, a paciência do tesouro); o
// fechamento despede o aluno e provoca o exame. Como sempre: o
// Armando fala do MUNDO e do ofício — som e interface são assunto
// dos anúncios e das linhas de sistema.
const ARMANDO_MAP3_OPENING_LINES = [
  {
    speaker: 'Armando',
    text: 'Mapa três, Buscador — e agora a mina morde de volta. No seu cinto vai um kit meu: um elixir de salamandra, um de urso e um de cavalo.',
  },
  {
    speaker: 'Armando',
    text: 'Elixir não é remédio: é decisão tomada ANTES do problema, porque depois dele não há cabeça fria que chegue. Cave com a cabeça: o chão cobra pedágio de quem cava sem pensar, e parede guarda o que o chão não guarda.',
  },
  {
    speaker: 'Armando',
    text: 'E se brilhar grande, desenterre com paciência — tesouro não se arranca na pancada; quem bate na peça, quebra a peça.',
  },
];
const ARMANDO_MAP3_CLOSING_LINES = [
  {
    speaker: 'Armando',
    text: 'Passou, Buscador. Gastou elixir onde valia, guardou onde não valia — e o brilho saiu inteiro, ou quase. Descansa: o próximo mapa não tem aula nenhuma. Aí a gente vê se aprendeu.',
  },
];

// Falas do Armando no EXAME (mapa 4) — PLACEHOLDERS MÍNIMOS, de
// propósito: a abertura avisa do guardião (só mundo, como sempre)
// e o fechamento encerra a prova. A voz definitiva do Armando é
// uma fatia própria, do designer — aqui ninguém inventa
// personalidade por ele; estas linhas só seguram o lugar da cena.
// E são as ÚNICAS falas do mapa: exame não tem diálogo de
// instrução nem pausa para ensinar (ver loadLevel).
const ARMANDO_EXAM_OPENING_LINES = [
  {
    speaker: 'Armando',
    text: 'O exame, Buscador. Tudo junto, sem aula: o que você aprendeu é o que você tem.',
  },
  {
    speaker: 'Armando',
    text: 'No fundo, guardando o tesouro, está o que o Felix invocou sem saber bem o quê. Vá com fibra.',
  },
];
const ARMANDO_EXAM_CLOSING_LINES = [
  {
    speaker: 'Armando',
    text: 'Passou no exame, Buscador. Depois a gente conversa sobre o que vem a seguir.',
  },
];

// Nomes falados dos elixires (anúncios da camada de interface).
const ELIXIR_NAMES = {
  salamander: 'elixir da salamandra',
  bear: 'elixir do urso',
  horse: 'elixir do cavalo',
};
// Nome falável de um conteúdo revelado/destruído (tremor e fogo).
function contentName(summary) {
  if (!summary) return 'algo';
  if (summary.kind === 'coins') return 'moedas';
  if (summary.kind === 'elixir') return `um ${ELIXIR_NAMES[summary.elixir] || 'elixir'}`;
  if (summary.kind === 'trap') return 'uma armadilha';
  if (summary.kind === 'site') return 'um brilho maior que moedas';
  return 'algo';
}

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
  const { x: cx, y: cy } = cellToWorld(ev.cell.col, ev.cell.row);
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
  // Nível novo, cena limpa: diálogo aberto ou enfileirado morre
  // aqui (as transições enfileiram a fala NOVA depois de carregar).
  dialogue = null;
  dialogueQueue = [];
  pendingSiteEntry = null; // a entrada segurada era do nível morto
  if (dialogueBox) dialogueBox.hidden = true;
  firstBreakDone = false;
  doorInReach = false;
  digWasHeld = false;
  swingWasHeld = false;
  interactWasHeld = false;
  statusWasHeld = false;
  beaconTimer = 0;
  objectBeaconClock = 0;
  objectBeaconPhases.clear();
  lastBumpCellKey = null;
  lastBumpAnnounceAt = 0;
  alignedPassageKeys = new Set();
  passageBeeps = [];
  passageTriggerCount = 0;
  lastAlignment = null;
  elixirWasHeld = { salamander: false, bear: false, horse: false };
  escapeWasHeld = false;
  clearPendingEdges(); // borda pendente do nível morto não entra no novo
  prevMgMove = { x: 0, y: 0 };
  fireCrackleTimer = 0.3;
  poisonZoneTimer = 2.0;
  iceZoneTimer = ICE_ZONE_PERIOD - 0.15;
  lastHurtAt = 0;
  enemyInVision = false;
  enemyInRange = false;
  enemyInDanger = false;
  // O EXAME não ensina: nenhuma lição de sistema nasce no mapa 4
  // (nem a da porta, nem a da armadilha, nem a do sítio) — entrar
  // nele aposenta os três tópicos da sessão. As falas do Armando
  // de abertura e fechamento são as únicas caixas do mapa.
  if (next === 4) {
    doorInstructionDone = true;
    trapInstructionDone = true;
    siteInstructionDone = true;
  }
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
        // O desfecho da escavação se conta pelo SOM, um por
        // resultado (correção do designer: o anúncio "Buraco
        // aberto." morreu — ele não dizia nada que o som não diga
        // melhor). Achou moedas, o som de moedas; achou item, o
        // som de item; tesouro direto (picareta acima do tier), o
        // som do tesouro; NÃO achou, o som do vazio — e a voz cala
        // (a regra "achou anuncia, não achou silêncio" continua:
        // quem anuncia o achado são os eventos de conteúdo, logo
        // abaixo). Saída soa pelo 'exit-revealed' e armadilha pelo
        // som dela mesma — aqui, nada.
        if (ev.outcome === 'coins') audio.digCoins();
        else if (ev.outcome === 'elixir') audio.digItem();
        else if (ev.outcome === 'site-auto') audio.digTreasure();
        else if (ev.outcome === 'empty') audio.digEmpty();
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
          // A primeira quebra rende uma CENA: o Armando comenta em
          // diálogo (o mundo pausa para ler), não em anúncio solto.
          startDialogue(ARMANDO_FIRST_BREAK_LINES);
        }
        // Achou, anuncia; não achou, silêncio (regra do designer).
        if (ev.coins > 0) announce(`Você achou ${ev.coins} moedas.`);
        break;
      }
      case 'chest-opened':
        // A tampa salta por um instante antes de assentar aberta.
        chestPops[`${ev.cell.col},${ev.cell.row}`] = CHEST_POP_TIME;
        audio.chestOpened(cellToWorld(ev.cell.col, ev.cell.row));
        if (ev.key) {
          // O baú do exame guarda A CHAVE: o anúncio é a chave no
          // bolso — é ela que destranca a porta de saída.
          announce('Você abriu o baú e pegou a chave.', true);
        } else {
          announce(`Você abriu o baú e achou ${ev.coins} moedas.`, true);
        }
        break;
      case 'level-complete':
        if (ev.level === 4) {
          // Fim do EXAME: a porta destrancada se abre (o som dela)
          // e o Armando encerra a prova em diálogo — placeholder
          // mínimo, como a abertura (a voz dele é fatia própria).
          // Se o Buscador concluiu SEM matar o guardião (pegou a
          // chave e correu), a luta também acabou: o tema dela não
          // fica tocando sobre o encerramento — volta o das fases
          // (se o guardião caiu, a troca já houve e isto é no-op).
          audio.doorExit();
          audio.startMusic('levelTheme');
          startDialogue(ARMANDO_EXAM_CLOSING_LINES);
        } else if (ev.level === 3) {
          // Fim do mapa 3: a porta se abre (o som dela) e a cena
          // emenda — a despedida do mapa 3 e a abertura do EXAME
          // são um diálogo só, como nas transições anteriores.
          audio.doorExit();
          loadLevel(4);
          startDialogue([...ARMANDO_MAP3_CLOSING_LINES, ...ARMANDO_EXAM_OPENING_LINES]);
        } else if (ev.level === 2) {
          // A saída do mapa 2 é uma PORTA: concluir é abri-la —
          // trava, giro e peso, no lugar do bip duplo. (A saída do
          // nível 1 é um buraco cavado, sem porta nenhuma: lá o
          // fechamento continua sendo o exitFound.) E a cena já
          // emenda: a despedida do tatu vira a primeira linha do
          // diálogo e a abertura do mapa 3 vem logo atrás dela.
          audio.doorExit();
          loadLevel(3);
          startDialogue([ARMANDO_MAP2_DONE_LINE, ...ARMANDO_MAP3_OPENING_LINES]);
        } else {
          audio.exitFound();
          // Fim do nível 1: a conclusão é a linha de sistema que
          // abre a cena, e a fala de abertura do Armando no mapa 2
          // é a linha seguinte do mesmo diálogo.
          loadLevel(2);
          startDialogue([
            { speaker: null, text: 'Nível concluído! Você achou a saída.' },
            ...ARMANDO_OPENING_LINES,
          ]);
        }
        break;
      // ---- Fatia 3: conteúdo, armadilhas, elixires, zonas ----
      case 'content-coins':
        // Moedas desenterradas: o SOM (digCoins) saiu no
        // 'block-break' pelo desfecho; aqui só o anúncio do ganho,
        // curto, na forma da especificação ("+N moedas").
        announce(`+${ev.amount} moedas.`);
        break;
      case 'content-elixir':
        // O som de item saiu no 'block-break'; aqui, o anúncio.
        announce(`Você achou o ${ELIXIR_NAMES[ev.elixir]}.`);
        break;
      case 'treasure-auto':
        // Picareta acima do tier: o tesouro sai direto, sem
        // minigame — a recompensa de ter subido a ferramenta. O som
        // do tesouro saiu no 'block-break' (desfecho 'site-auto').
        announce(
          `Você desenterrou o tesouro inteiro, sem minigame — a picareta está acima do tier dele. Vale ${ev.value} moedas.`,
          true
        );
        break;
      case 'trap': {
        // Cada armadilha tem som e anúncio próprios: disparou, o
        // jogador sabe QUAL foi e o que ela está fazendo.
        if (ev.trap === 'damage') {
          // O acerto da armadilha de dano tem voz PRÓPRIA (o
          // estalo do mecanismo e a mordida) — e só quando
          // ACERTA: detonada em cadeia no vazio, nada acertou
          // ninguém e nenhum som de acerto toca (antes o hurt
          // genérico soava até no disparo longe, mentindo um
          // ferimento que não houve).
          if (ev.damage > 0) audio.damageTrapHit();
          announce(
            ev.damage > 0
              ? `Armadilha! Você sofreu ${ev.damage} de dano.`
              : 'Uma armadilha de dano disparou longe de você.',
            true
          );
        } else if (ev.trap === 'fire') {
          audio.trapFire();
          announce(
            ev.prevented
              ? 'Armadilha de fogo! A salamandra segurou a explosão — mas a área está em chamas.'
              : ev.damage > 0
                ? `Armadilha de fogo! Você sofreu ${ev.damage} de dano — e a área está em chamas.`
                : 'Uma armadilha de fogo disparou — a área está em chamas.',
            true
          );
        } else if (ev.trap === 'poison') {
          audio.trapPoison();
          announce('Armadilha de veneno! A área ao redor está tóxica.', true);
        } else if (ev.trap === 'ice') {
          audio.trapIce();
          announce('Armadilha de gelo! Tudo ao redor congelou.', true);
        } else if (ev.trap === 'tremor') {
          audio.trapTremor();
          announce('Armadilha de tremor! O chão está tremendo.', true);
        }
        // A PRIMEIRA armadilha da sessão rende a lição de sistema,
        // uma vez só: de onde as armadilhas vêm. O diálogo abre no
        // quadro seguinte (a fila), para o anúncio da armadilha
        // acima ter o quadro dele antes da caixa tomar a tela.
        if (!trapInstructionDone) {
          trapInstructionDone = true;
          startDialogue([
            { speaker: null, text: 'Armadilhas moram dentro das células escaváveis.' },
          ]);
        }
        break;
      }
      case 'tremor-cell':
        // A onda passando: um clarão breve na célula alcançada.
        flashes.push({ col: ev.cell.col, row: ev.cell.row, ttl: FLASH_TIME });
        break;
      case 'tremor-hit':
        // A onda acertando o Buscador: o baque grave próprio do
        // tremor (o chão pelo corpo) — não o hurt genérico.
        audio.tremorDamage();
        announce(`O tremor te acertou: ${ev.damage} de dano.`);
        break;
      case 'tremor-reveal':
        announce(`O tremor revelou ${contentName(ev.content)} ao ${ev.dir}.`);
        break;
      case 'content-burned':
        // O fogo consumiu um conteúdo que o tremor tinha revelado:
        // patrimônio sabido, perda anunciada.
        announce(`O fogo destruiu ${contentName(ev.content)} ao ${ev.dir}.`, true);
        break;
      case 'zone-damage': {
        // O preço por segundo das zonas NO BUSCADOR: o som de
        // dano roteado PELA CAUSA que a simulação emite — fogo
        // queima com labareda, veneno ferve com o chiado ácido
        // (fase 2 dos sons de armadilha; antes era o hurt
        // genérico para tudo). Com freio: anunciar/point a ponto
        // viraria metralhadora no ouvido e no leitor.
        const nowHurt = performance.now();
        if (nowHurt - lastHurtAt >= 450) {
          lastHurtAt = nowHurt;
          if (ev.cause === 'fire') audio.fireDamage();
          else audio.poisonDamage();
        }
        break;
      }
      case 'zone-ended':
        if (ev.kind === 'fire') announce('O fogo se apagou.');
        else announce('O ar clareou: a área não está mais tóxica.');
        break;
      case 'dig-frozen':
        announce('Congelado demais para cavar. O elixir do urso destrava a escavação.', true);
        break;
      case 'elixir-drank':
        audio.elixirDrink();
        announce(`Você bebeu o ${ELIXIR_NAMES[ev.elixir]}. 15 segundos de efeito.`, true);
        break;
      case 'elixir-expired':
        announce(`O efeito do ${ELIXIR_NAMES[ev.elixir]} acabou.`);
        break;
      case 'elixir-refused':
        if (ev.reason === 'active') announce(`O ${ELIXIR_NAMES[ev.elixir]} já está fazendo efeito.`);
        else announce(`Você não tem o ${ELIXIR_NAMES[ev.elixir]}.`);
        break;
      case 'enter-minigame': {
        // O BRILHO da descoberta e o tique de confirmação da
        // entrada soam juntos; depois, o anúncio curto da
        // descoberta e a leitura do ponto inicial do cursor.
        // A PRIMEIRA descoberta tem um passo a mais (correção de
        // sequência, 20/12/2026): a LIÇÃO do minigame é um diálogo
        // de sistema, uma vez por sessão, e abre ANTES de o
        // minigame entrar — a versão anterior enfileirava a lição
        // para abrir quando o sítio FECHASSE, ensinando a operar
        // o minigame depois de ele já ter sido jogado. A
        // simulação já criou o sítio e marcou state.minigame
        // neste passo; o controlador SEGURA a entrada
        // (pendingSiteEntry): a lição abre no topo do quadro
        // seguinte, o mundo fica pausado na caixa, e só quando ela
        // fecha é que o minigame abre (closeDialogue solta a
        // entrada e anuncia a leitura do cursor). Da segunda vez
        // em diante — e nas REENTRADAS (resumed) — a entrada é
        // imediata, como sempre foi; e NENHUM diálogo nasce ao
        // SAIR do sítio (extração, colapso ou Esc): a lição já foi.
        audio.glint(0);
        audio.uiConfirm();
        const mgCell = state.grid[ev.cell.row][ev.cell.col];
        const desc = mgCell && mgCell.site ? sitePointDesc(mgCell.site, 0, 0) : '';
        if (ev.resumed) {
          announce('De volta ao sítio, do jeito que você o deixou.', true);
        } else {
          announce('Um brilho maior que moedas!', true);
          if (!siteInstructionDone) {
            siteInstructionDone = true;
            pendingSiteEntry = { col: ev.cell.col, row: ev.cell.row };
            startDialogue([
              {
                speaker: null,
                text: 'Desenterre com paciência: cave EM VOLTA do brilho para expor a peça sem bater nela — pancada direta trinca o tesouro, e cada cavada faz o sítio rachar mais. Setas ou WASD movem o cursor, Espaço cava o ponto, Esc sai.',
              },
            ]);
          }
        }
        // A leitura do cursor é o anúncio da ENTRADA: com a
        // entrada segurada pela lição, ela espera a caixa fechar
        // (quem a faz é o closeDialogue, ao soltar a entrada).
        if (desc && !pendingSiteEntry) announce(`Cursor: ${desc}.`);
        break;
      }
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
        // O objeto ENTROU no campo de visão: o toque suave do
        // material — ESPACIALIZADO na posição dele (correção A:
        // o primeiro som já aponta para o objeto) — avisa que tem
        // algo ali, e o nome dele é anunciado. O evento dispara a
        // cada entrada no raio (a simulação rearma na saída), e
        // quem mantém o objeto presente em vista é o bip repetido
        // dele (no laço).
        audio.objectCue(ev.kind, cellToWorld(ev.col, ev.row));
        if (ev.firstTime && OBJECT_NAMES[ev.kind]) announce(OBJECT_NAMES[ev.kind]);
        break;
      case 'near-rock':
        // A ROCHA escavável entrou no campo de visão (correção do
        // designer: ela não tinha indicação sonora nenhuma — só o
        // chão tinha). O toque suave dela soa ESPACIALIZADO na
        // posição dela e o nome é anunciado — a cada entrada no
        // raio, como os objetos. Quem a mantém presente em vista é
        // o bip repetido dela, no laço.
        audio.rockCue(cellToWorld(ev.col, ev.row));
        announce('Rocha escavável.');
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
        else if (kind === 'rock') audio.rockBump();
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
      case 'wall-scrape':
        // O deslize SE OUVE: o corpo arrastando na parede enquanto
        // avança, nascendo no ponto do contato que a simulação
        // mediu — é a prova sonora de que ele continua andando
        // (a batida, agora, só soa com ele parado por inteiro).
        audio.wallScrape({ x: ev.x, y: ev.y });
        break;
      // ---- O exame: combate, a chave e a porta trancada ----
      case 'enemy-woke':
        // O guardião ACORDOU: a música troca para o tema da LUTA
        // (a boss fight do designer — o candidato D do Genny).
        // Corte seco na fronteira, como toda troca do canal; o
        // tema das fases volta quando a luta acaba (o guardião
        // cai, o Buscador cai ou o exame conclui) — ou quando ele
        // VOLTA A DORMIR no posto ('enemy-slept', logo abaixo).
        audio.startMusic('bossTheme');
        break;
      case 'enemy-slept':
        // O guardião retomou o posto e DORMIU de novo: a luta
        // acabou sem ninguém cair — a música volta ao tema das
        // fases. O ciclo é de pega: um novo despertar volta a
        // levantar o tema do boss pelo 'enemy-woke' de sempre.
        audio.startMusic('levelTheme');
        break;
      case 'enemy-step':
        // O passo do guardião nasce onde ele está: o pulo se ouve
        // se aproximando (ouvinte relativo ao mapa, como tudo).
        audio.enemyStep({ x: ev.x, y: ev.y });
        break;
      case 'hit-enemy':
        // A picareta acertou o guardião: o som do acerto nasce
        // nele. (O clarão do golpe marca a célula dele, como marca
        // a dos objetos.)
        audio.enemyHit({ x: ev.x, y: ev.y });
        flashes.push({
          col: Math.floor(ev.x / CELL),
          row: Math.floor(ev.y / CELL),
          ttl: FLASH_TIME,
        });
        break;
      case 'enemy-zone-damage': {
        // A zona cobrando do guardião, ponto a ponto (3/s no
        // veneno, 7/s no fogo): o som de dano DA CAUSA, nascendo
        // na posição dele, com freio de 1s — o Buscador OUVE a
        // isca funcionando sem a metralhadora de pontos. É a
        // fase 2 dos sons de armadilha que mata a mentira
        // antiga: isto NÃO é mais o enemyHit (o som da picareta
        // acertando) — zona não é golpe, e era esse disfarce que
        // lia como "alguém batendo nela". A morte em si chega
        // pelo 'enemy-died' de sempre, logo abaixo.
        const nowEz = performance.now();
        if (nowEz - lastEnemyZoneHurtAt >= 1000) {
          lastEnemyZoneHurtAt = nowEz;
          if (ev.cause === 'fire') audio.fireDamage({ x: ev.x, y: ev.y });
          else audio.poisonDamage({ x: ev.x, y: ev.y });
        }
        break;
      }
      case 'enemy-froze':
        // O guardião virou estátua no chão congelado: o tique
        // cristalino do congelar, UMA vez por transição (a
        // simulação só emite na borda), nascendo na posição
        // dele. O degelo não tem som — descongelar é silêncio.
        audio.iceFreeze({ x: ev.x, y: ev.y });
        break;
      case 'enemy-died':
        audio.enemyDied({ x: ev.x, y: ev.y });
        // A luta acabou: a música volta ao tema das fases.
        audio.startMusic('levelTheme');
        announce('O guardião caiu!', true);
        break;
      case 'player-hurt':
        // O contato do slime: som de dano e a vida nova no anúncio
        // — no exame, saber quanto de vida sobrou É a informação.
        audio.hurt();
        announce(`Você sofreu ${ev.damage} de dano. Vida: ${ev.playerHp}.`);
        break;
      case 'player-died': {
        // Caiu no exame: REPROVOU — o mapa recomeça do zero (vida,
        // energia, slime, baú e porta como nasceram). O resto do
        // lote de eventos era do mapa morto: descarta e sai. E a
        // música do recomeço é a das fases: o tema da luta morre
        // com a tentativa.
        audio.hurt();
        audio.startMusic('levelTheme');
        loadLevel(4);
        announce('Você caiu. O exame recomeça.', true);
        return;
      }
      case 'door-locked':
        // A trava da porta trancada: o baque de metal da fechadura
        // (o WAV de toque de metal, na posição da porta) e o
        // anúncio curto — sem chave, o Enter não abre nada.
        audio.doorLocked(cellToWorld(ev.cell.col, ev.cell.row));
        announce('Trancada. Precisa de uma chave.', true);
        break;
      case 'door-unlocked':
        // Destrancou: o anúncio curto — o SOM da porta abrindo e o
        // fechamento do exame vêm no 'level-complete' logo atrás.
        announce('Você destrancou a porta.', true);
        break;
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

// ---- Elixires (1/2/3) e Esc: bordas por tecla, como os demais ----
let elixirWasHeld = { salamander: false, bear: false, horse: false };
let escapeWasHeld = false;

// ---- Bordas PENDENTES: o aperto detectado espera quem o consome ----
// Correção (20/12/2026) do bug latente achado na fatia do exame: a
// borda era amostrada e sincronizada por QUADRO (os *WasHeld
// acima), mas consumida por PASSO de simulação — num quadro em
// que o acumulador não completava um passo (delta < 1/60s: jitter
// comum, e metade dos quadros num monitor de 120Hz), a borda
// nascia e MORRIA sem passo que a consumisse: o aperto se perdia.
// Agora a borda detectada entra neste cofre e só sai quando o
// PRIMEIRO passo que a consome a recebe — exatamente uma vez,
// tenha o quadro um passo, três ou (ainda) nenhum. Os *WasHeld
// continuam sincronizando por quadro: é a sincronia que separa
// "borda nova" de "tecla segurada" e impede vazamento entre
// modos. Os ramos que NÃO rodam em passos (diálogo e minigame
// consomem as bordas deles quadro a quadro, sem perda possível)
// ZERAM o cofre ao sincronizar: pendente é assunto do ramo do
// mundo, e borda detectada antes de uma caixa abrir não pode
// vazar para o mundo quando ela fecha.
let pendingDig = false;
let pendingSwing = false;
let pendingInteract = false;
let pendingElixir = null;
function clearPendingEdges() {
  pendingDig = false;
  pendingSwing = false;
  pendingInteract = false;
  pendingElixir = null;
}

// ---- O minigame de desenterrar: eventos vindos da simulação ----
// Enquanto o minigame roda, o mundo está pausado e quem fala é
// esta camada: sons e anúncios cobrem tudo o que o visual mostra
// (camadas, brilho exposto, trinca, medidor de colapso).
let prevMgMove = { x: 0, y: 0 };
function currentSite() {
  const mg = state.minigame;
  if (!mg) return null;
  const cell = state.grid[mg.row][mg.col];
  return cell ? cell.site : null;
}
function handleMinigameEvents(events) {
  for (const ev of events) {
    switch (ev.type) {
      case 'mg-cursor':
        // Mover o cursor É ler o ponto: a descrição dele é o
        // anúncio — e cada passo do cursor tem o tique suave dele,
        // para o movimento se ouvir, não só se ler.
        audio.uiTick();
        announce(ev.desc);
        break;
      case 'mg-dig':
        // A cavada soa pela camada que SOBROU no ponto: grossa
        // cava grave, fina cava mais alto, aberto é o fim da rocha.
        audio.digTick((2 - ev.layer) / 2);
        announce(ev.desc);
        break;
      case 'mg-dig-open':
        // Cavar um ponto já ABERTO: o baque oco diz "aqui não há
        // mais rocha" — sem custo, sem efeito, sem anúncio.
        audio.emptyThock();
        break;
      case 'mg-warning':
        // O tique metálico: tem peça bem embaixo da camada fina —
        // cavar ESTE ponto de novo é pancada nela.
        audio.treasureTick();
        announce('Tique metálico: tem tesouro bem embaixo desta camada fina.', true);
        break;
      case 'mg-strike':
        audio.treasureCrack();
        announce(`Você bateu no tesouro! A peça perdeu valor. Colapso em ${ev.collapse}%.`, true);
        break;
      case 'mg-exposed': {
        // O brilho nasce com pan na coluna do ponto exposto.
        const site = currentSite();
        const pan = site && site.cols > 1 ? (ev.cursor.c / (site.cols - 1)) * 2 - 1 : 0;
        audio.glint(pan);
        announce(`Parte do tesouro exposta (${ev.done} de ${ev.total}).`);
        break;
      }
      case 'mg-extracted':
        // A extração soa com o som de TESOURO do jogo antigo — o
        // mesmo da extração direta por tier: desenterrou, é ele.
        audio.digTreasure();
        announce(`Você desenterrou o tesouro! Vale ${ev.value} moedas.`, true);
        break;
      case 'mg-collapse':
        // O desmoronamento tem som PRÓPRIO, alto: o estrondo do
        // sítio caindo — soterrado no chão, desabando na parede.
        audio.collapse();
        if (ev.surface === 'wall') {
          announce(`A parede desmoronou! Você sofreu ${ev.damage} de dano — e o tesouro se perdeu.`, true);
        } else {
          announce('O sítio desmoronou e o tesouro foi soterrado. Perdeu-se.', true);
        }
        break;
      case 'mg-abandon':
        // Sair do minigame soa como voltar: o tique do cursor um
        // tom abaixo, e o anúncio de que o sítio espera.
        audio.uiTickDown();
        announce('Você se afastou do sítio. Ele fica como está, esperando.');
        break;
    }
  }
}

// ---- Status (tecla H): anuncia na borda de subida, uma vez por aperto ----
let statusWasHeld = false;
const ELIXIR_SHORT = { salamander: 'salamandra', bear: 'urso', horse: 'cavalo' };
function checkStatusKey(snapshot) {
  if (snapshot.status && !statusWasHeld) {
    const { player } = state;
    let text = `Vida ${Math.round(player.hp)}. Energia ${Math.round(player.energy)}.`;
    if (player.exhausted) text += ' Você está exausto.';
    if (level === 4) {
      // O bolso do exame, numa linha: a chave está ou não está.
      text += ` Chave: ${state.hasKey ? 'sim' : 'não'}.`;
    }
    if (level >= 3) {
      text += ` Elixires: salamandra ${state.elixirs.salamander}, urso ${state.elixirs.bear}, cavalo ${state.elixirs.horse}.`;
      for (const t of ['salamander', 'bear', 'horse']) {
        if (state.effects[t] > state.time) {
          text += ` Efeito ativo: ${ELIXIR_SHORT[t]}, mais ${Math.ceil(state.effects[t] - state.time)} segundos.`;
        }
      }
    }
    if (state.complete) text += ' Nível concluído.';
    announce(text, true);
  }
  statusWasHeld = snapshot.status;
}

// ---- Desenho mínimo (não é a fonte da verdade) ----
function render() {
  const { player } = state;
  const SCALE = Math.min(canvas.width / state.worldW, canvas.height / state.worldH);
  ctx2d.clearRect(0, 0, canvas.width, canvas.height);

  // Conjuntos das zonas ativas (fogo/veneno), para os véus de cor.
  const fireCells = new Set();
  const poisonCells = new Set();
  for (const zone of state.zones) {
    const set = zone.kind === 'fire' ? fireCells : poisonCells;
    for (const c of zone.cells) set.add(`${c.col},${c.row}`);
  }

  // Células por tipo: parede em marrom-acinzentado, chão aberto escuro;
  // terra escavável em marrom-claro terroso com borda mais clara
  // (destaque visual da área que cava); buraco aberto bem escuro;
  // a saída do nível 1, depois de revelada, é verde — a dos mapas 2
  // e 3 é uma PORTA de madeira, desenhada como porta logo abaixo.
  for (let row = 0; row < state.rows; row++) {
    for (let col = 0; col < state.cols; col++) {
      const cell = state.grid[row][col];
      const px = col * CELL * SCALE;
      const py = row * CELL * SCALE;
      const size = CELL * SCALE;
      if (cell.type === 'exit') ctx2d.fillStyle = level >= 2 ? '#7a4a21' : '#2e7d32';
      else if (cell.type === 'wall') ctx2d.fillStyle = '#6e5a44';
      else if (cell.type === 'rock') ctx2d.fillStyle = '#7a7264';
      else if (cell.type === 'diggable') ctx2d.fillStyle = '#a67c52';
      else if (cell.type === 'dug') ctx2d.fillStyle = '#17100a';
      else if (cell.type === 'breakable') ctx2d.fillStyle = '#8a7358';
      else if (cell.type === 'crate') ctx2d.fillStyle = '#9c6b30';
      else if (cell.type === 'barrel') ctx2d.fillStyle = '#6f4a26';
      else if (cell.type === 'chest') ctx2d.fillStyle = '#b8860b';
      else if (cell.type === 'chest-open') ctx2d.fillStyle = '#777';
      else ctx2d.fillStyle = '#222';
      ctx2d.fillRect(px, py, size, size);
      // Véus das zonas ativas: o fogo tremula laranja/vermelho; o
      // veneno é um verde doentio parado.
      const cellKey = `${col},${row}`;
      if (fireCells.has(cellKey)) {
        ctx2d.fillStyle = `rgba(255, ${90 + Math.floor(Math.random() * 70)}, 20, 0.5)`;
        ctx2d.fillRect(px, py, size, size);
      } else if (poisonCells.has(cellKey)) {
        ctx2d.fillStyle = 'rgba(110, 200, 90, 0.35)';
        ctx2d.fillRect(px, py, size, size);
      }
      // Célula congelada: o véu azul-gelo por cima de tudo o que ela for.
      if (cell.frozenUntil > state.time) {
        ctx2d.fillStyle = 'rgba(165, 215, 255, 0.45)';
        ctx2d.fillRect(px, py, size, size);
      }
      // Conteúdo REVELADO pelo tremor: uma moldura dourada fina —
      // a célula já contou o que esconde.
      if (cell.revealed && cell.content) {
        ctx2d.strokeStyle = '#ffd54f';
        ctx2d.lineWidth = 2;
        ctx2d.strokeRect(px + 3, py + 3, size - 6, size - 6);
      }
      // Sítio já aberto e não resolvido: um losango dourado marca o
      // brilho esperando — dá para achar o caminho de volta a ele.
      if (cell.site && !cell.siteResolved) {
        ctx2d.fillStyle = '#ffd54f';
        ctx2d.beginPath();
        ctx2d.moveTo(px + size / 2, py + size * 0.25);
        ctx2d.lineTo(px + size * 0.72, py + size / 2);
        ctx2d.lineTo(px + size / 2, py + size * 0.75);
        ctx2d.lineTo(px + size * 0.28, py + size / 2);
        ctx2d.closePath();
        ctx2d.fill();
      }
      if (cell.type === 'diggable') {
        ctx2d.strokeStyle = '#c49a6c';
        ctx2d.lineWidth = 2;
        ctx2d.strokeRect(px + 1, py + 1, size - 2, size - 2);
      } else if (cell.type === 'exit' && level >= 2) {
        // A PORTA dos mapas 2 em diante: moldura escura em volta do
        // painel de madeira e a maçaneta dourada — porta se
        // reconhece como porta, não como bloco colorido. (O farol
        // sonoro da saída não muda: o bip é o som, a porta é a
        // ficção.) A porta do EXAME nasce TRANCADA: o cadeado é um
        // quadrado dourado no centro do painel — destrancou, ele
        // some junto com a trava.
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
        if (state.exit.locked) {
          ctx2d.fillStyle = '#ffd54f';
          const lockSize = size * 0.3;
          ctx2d.fillRect(px + (size - lockSize) / 2, py + (size - lockSize) / 2, lockSize, lockSize);
          ctx2d.strokeStyle = '#7a5a06';
          ctx2d.lineWidth = 2;
          ctx2d.strokeRect(px + (size - lockSize) / 2, py + (size - lockSize) / 2, lockSize, lockSize);
        }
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
      // A ROCHA entra na mesma língua: a "vida" dela é a dureza que
      // falta cavar — rachou, a escavação está andando.
      if (cell.type === 'breakable' || cell.type === 'crate' || cell.type === 'barrel' || cell.type === 'rock') {
        const damage = cell.type === 'rock'
          ? 1 - Math.max(0, cell.hardness) / cell.maxHardness
          : 1 - Math.max(0, cell.hp) / (cell.type === 'breakable' ? BREAKABLE_HP : CONTAINER_HP);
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

  // O guardião (só o exame tem um): um blob verde GRANDE — o
  // corpo dele no raio dele, com o contorno mais escuro. Arte
  // placeholder declarada, como todo o visual desta fase: o que
  // importa é o tamanho se ler de relance — ele é maior que o
  // Buscador, e o desenho diz isso.
  if (state.enemy && state.enemy.alive) {
    ctx2d.fillStyle = '#4caf50';
    ctx2d.beginPath();
    ctx2d.arc(state.enemy.x * SCALE, state.enemy.y * SCALE, SLIME_RADIUS * SCALE, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.strokeStyle = '#2e7d32';
    ctx2d.lineWidth = 2;
    ctx2d.stroke();
  }

  // Jogador: o sprite do Buscador (o avatar da criação) na direção
  // do olhar — a VISTA da direção (frente, costas ou perfil, pelo
  // sprites.js) de public/sprites/, centrada na posição e desenhada
  // com 1,4u de largura (o corpo de colisão tem 0,7u: o desenho é
  // maior que o corpo, pra ler como personagem no mapa inteiro).
  // Se a imagem da direção ainda não carregou, o círculo com a
  // linha do olhar (o desenho de antes da fatia) segura o lugar.
  const spriteImg = playerSprites[facingDirName(player.facing)];
  if (spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0) {
    const spriteSize = 1.4 * SCALE;
    ctx2d.drawImage(
      spriteImg,
      player.x * SCALE - spriteSize / 2,
      player.y * SCALE - spriteSize / 2,
      spriteSize,
      spriteSize
    );
  } else {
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

  // ---- O painel do MINIGAME de desenterrar ----
  // Com o minigame aberto, o mundo escurece e o sítio vira um
  // painel centrado: pontos sombreados pela CAMADA (grossa escura,
  // fina mais clara, aberto quase no osso), o tesouro dourado onde
  // já está exposto, o cursor contornado de branco e, acima, a
  // barra do medidor de colapso enchendo de vermelho. Com a entrada
  // SEGURADA pela lição do primeiro sítio (pendingSiteEntry), o
  // painel ainda não existe: quem está em cena é a caixa de
  // diálogo sobre o mundo, e o painel só nasce quando ela fecha.
  if (state.minigame && !pendingSiteEntry) {
    const site = currentSite();
    if (site) {
      const mg = state.minigame;
      ctx2d.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx2d.fillRect(0, 0, canvas.width, canvas.height);
      const cs = 46; // pixels por ponto do sítio
      const pw = site.cols * cs;
      const ph = site.rows * cs;
      const ox = (canvas.width - pw) / 2;
      const oy = (canvas.height - ph) / 2 + 12;
      for (let r = 0; r < site.rows; r++) {
        for (let c = 0; c < site.cols; c++) {
          const layer = site.layers[r][c];
          const isTreasure = site.treasure.has(`${c},${r}`);
          if (isTreasure && layer === 0) ctx2d.fillStyle = '#ffd54f';
          else if (layer === 2) ctx2d.fillStyle = '#4a3826';
          else if (layer === 1) ctx2d.fillStyle = '#7d6242';
          else ctx2d.fillStyle = '#241a10';
          ctx2d.fillRect(ox + c * cs + 1, oy + r * cs + 1, cs - 2, cs - 2);
        }
      }
      // O cursor: contorno branco sobre o ponto atual.
      ctx2d.strokeStyle = '#fff';
      ctx2d.lineWidth = 3;
      ctx2d.strokeRect(ox + mg.cursor.c * cs + 1, oy + mg.cursor.r * cs + 1, cs - 2, cs - 2);
      // O medidor de colapso: fundo escuro, vermelho pelo risco.
      ctx2d.fillStyle = '#333';
      ctx2d.fillRect(ox, oy - 24, pw, 10);
      ctx2d.fillStyle = '#c62828';
      ctx2d.fillRect(ox, oy - 24, (pw * Math.min(100, site.collapse)) / 100, 10);
      // A legenda sob o painel: colapso e progresso da exposição.
      let exposed = 0;
      for (const key of site.treasure) {
        const [c, r] = key.split(',').map(Number);
        if (site.layers[r][c] === 0) exposed++;
      }
      ctx2d.fillStyle = '#eee';
      ctx2d.font = '14px sans-serif';
      ctx2d.fillText(
        `Sítio de tesouro — colapso ${site.collapse}% · exposto ${exposed} de ${site.treasure.size}`,
        ox,
        oy + ph + 24
      );
    }
  }
}

// ---- Scanner de passagens: o bip é o ALINHAMENTO ----
// O modelo é o do "vento assobiando pela fresta": a simulação
// (scanPassagePoints) devolve as células que são PASSAGEM de
// verdade — brecha flanqueada por paredes em lados opostos (porta
// no muro, boca de corredor, fresta diagonal) — dentro do campo de
// visão e com linha de visão. Chão aberto de sala NÃO é passagem e
// não bipa: é só o longe da parede, e disso o Buscador não precisa
// de aviso.
//
// QUANDO bipar é a outra metade do desenho, e quem a ditou foi o
// designer (20/12/2026), nas palavras dele: "estou andando numa
// direção e se houverem caminhos disponíveis à medida em que
// ando, os beeps devem indicar essa possibilidade assim que eu
// estiver alinhado a essas passagens". O bip NÃO é de
// proximidade: com bip só de proximidade, não dá pra saber quando
// se está apenas PERTO de uma passagem e quando se CHEGOU ao
// ponto onde dá pra virar nela. O bip do alinhamento marca o
// ponto ACIONÁVEL — "dá pra virar AQUI"; a proximidade só diz que
// existe uma passagem em algum lugar por perto. (O gatilho antigo
// — o leque de brechas precisava se firmar em duas avaliações
// seguidas, com fôlego entre varreduras — bipava "um pouco antes"
// do caminho de verdade e morreu aqui.)
//
// ALINHADO, para uma brecha, é: a célula do Buscador está na
// MESMA LINHA ou na MESMA COLUNA da brecha (alinhamento de grade),
// com a brecha dentro do campo de visão e com linha de visão (as
// portas de sempre, dentro do scanPassagePoints). O bip dispara
// na BORDA DE ENTRADA do alinhamento — uma vez por entrada;
// continuar andando alinhado NÃO repete. O rearme é a SAÍDA do
// alinhamento: sair da linha E da coluna da brecha, ou perdê-la
// de vista (raio ou linha de visão) — voltar a alinhar bipa de
// novo, como em toda entrada. A avaliação roda a cada quadro
// contra o conjunto alinhado do quadro anterior: quem dispara é a
// DIFERENÇA entre os dois conjuntos, então a brecha que NASCE
// alinhada (a parede quebrável que vira passagem com o Buscador
// já parado na linha dela) também bipa, no quadro em que aparece.
// Várias brechas alinhando no MESMO quadro (o Buscador pisando
// num cruzamento): todas bipam, em sequência rápida — um bip a
// cada PASSAGE_BEEP_GAP ms, nunca um acorde — na ordem FIXA NO
// MAPA de sempre: sentido HORÁRIO a partir do NORTE (nada é
// relativo ao olhar). A posição de cada bip é a da brecha.
const PASSAGE_BEEP_GAP = 110; // ms entre bips alinhados no mesmo quadro
let alignedPassageKeys = new Set(); // brechas alinhadas no quadro anterior
let passageBeeps = []; // { at, x, y } — bips agendados (performance.now)
// Observáveis do gatilho para a suíte headless (ver testHooks no
// fim do arquivo): quantos quadros dispararam bips de alinhamento
// e as brechas do disparo mais recente.
let passageTriggerCount = 0;
let lastAlignment = null;

function passageScan() {
  // Nível concluído: nenhum bip novo, e o conjunto alinhado zera
  // (o loadLevel do próximo nível também o reinicia).
  if (state.complete) {
    alignedPassageKeys = new Set();
    return;
  }
  const { player } = state;
  const pCol = Math.floor(player.x / CELL);
  const pRow = Math.floor(player.y / CELL);
  // O scan já devolve só brecha dentro do raio e com linha de
  // visão; o alinhamento é o filtro daqui: mesma linha ou mesma
  // coluna da célula do Buscador. Brecha diagonal continua sendo
  // só uma célula — a régua é a mesma.
  const aligned = scanPassagePoints(state).filter(
    (p) => p.col === pCol || p.row === pRow
  );
  // Borda de entrada: bipa a brecha alinhada que NÃO estava
  // alinhada no quadro anterior. O conjunto do quadro vira a
  // referência do próximo — sair do alinhamento (linha E coluna,
  // ou raio/linha de visão) tira a chave daqui e rearma a brecha.
  const fresh = aligned.filter((p) => !alignedPassageKeys.has(`${p.col},${p.row}`));
  alignedPassageKeys = new Set(aligned.map((p) => `${p.col},${p.row}`));
  if (!fresh.length) return;
  // Ordem FIXA NO MAPA (regra final do designer, 20/12/2026:
  // "nada deve ser relativo ao olhar"): a sequência corre em
  // sentido HORÁRIO a partir do NORTE do mapa — norte → leste →
  // sul → oeste — venha o último passo de onde vier. Com o y
  // crescendo para o sul, o ângulo polar horário a partir do
  // norte é atan2(dx, -dy): norte = 0, leste = π/2, sul = π,
  // oeste = 3π/2. A POSIÇÃO de cada bip continua sendo a da
  // brecha; o que é do mapa é a SEQUÊNCIA. Empate no mesmo raio
  // (duas brechas na mesma direção): a mais perto bipa primeiro.
  const mapAngle = (p) => {
    const a = Math.atan2(p.x - player.x, -(p.y - player.y));
    return ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  };
  const dist = (p) => Math.hypot(p.x - player.x, p.y - player.y);
  const ordered = [...fresh].sort((a, b) => mapAngle(a) - mapAngle(b) || dist(a) - dist(b));
  const now = performance.now();
  passageBeeps = ordered.map((p, i) => ({ at: now + i * PASSAGE_BEEP_GAP, x: p.x, y: p.y }));
  passageTriggerCount++;
  lastAlignment = ordered.map((p) => `${p.col},${p.row}`);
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
// Ambiente das zonas da Fatia 3: a área em chamas CREPITA (um
// estalo a cada ~0,45s, nascendo no centro da zona), a área tóxica
// BORBULHA (a cada ~2,5s, o indicador próprio dela desde a fase 2
// dos sons de armadilha) e o chão CONGELADO VENTA baixinho (o
// indicador do gelo, na cadência do arquivo dele) — a zona se
// ouve enquanto dura, sem anúncio repetido. Os temporizadores
// nascem "quase vencidos" para o primeiro som sair logo que a
// zona aparece.
let fireCrackleTimer = 0.3;
let poisonZoneTimer = 2.0;
// O indicador do gelo: o arquivo é um vento de ~4,6s — a
// cadência é a dele, um fio mais curta que o arquivo para o
// ambiente não ter buraco entre uma respiração e outra.
const ICE_ZONE_PERIOD = 4.4;
let iceZoneTimer = ICE_ZONE_PERIOD - 0.15;
let lastHurtAt = 0; // freio do som de dano das zonas (handleEvents)
let lastEnemyZoneHurtAt = -Infinity; // freio do som de acerto das zonas NO guardião (~1/s; -Infinity = o primeiro ponto toca já)

// ---- A presença do guardião (porte da arena, na língua da mina) ----
// A arena validou três avisos de TRANSIÇÃO sobre o inimigo, e o
// exame os herda: (1) a APRESENTAÇÃO — o slime entra no alcance da
// vista, o jogo o anuncia UMA vez por entrada, com a direção pelos
// OITO VENTOS DO MAPA (nada é relativo ao olhar: a direção é o
// delta no mapa, como os anúncios do tremor); (2) o cue de ALCANCE
// (rangeCue, a runa aguda): o guardião entrou no alcance do golpe
// — na mina o golpe é por proximidade (alvo automático), então a
// condição é a distância de golpe valer, sem arco de olhar; (3) o
// cue de PERIGO (dangerCue, grave e lento): ele entrou no raio de
// contato (mais a margem) — vai encostar. Um cue por significado,
// como na arena; os três só disparam na borda de entrada e
// rearmam na saída. As bandeiras zeram a cada loadLevel.
const ENEMY_SIGHT_RANGE = 9; // o alcance da vista da arena (SLIME_SIGHT_RANGE na sim)
const DANGER_MARGIN = 0.5; // além do raio de contato: o "ele vai te pegar" da arena
let enemyInVision = false;
let enemyInRange = false;
let enemyInDanger = false;
const ENEMY_DIRECTION_PHRASES = [
  'a leste', 'a sudeste', 'ao sul', 'a sudoeste',
  'a oeste', 'a noroeste', 'ao norte', 'a nordeste',
];
function enemyDirectionPhrase(dx, dy) {
  const idx = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;
  return ENEMY_DIRECTION_PHRASES[idx];
}
function checkEnemyPresence() {
  const enemy = state.enemy;
  if (!enemy || !enemy.alive || state.dead || state.complete) return;
  const { player } = state;
  const d = Math.hypot(enemy.x - player.x, enemy.y - player.y);
  if (d <= ENEMY_SIGHT_RANGE) {
    if (!enemyInVision) {
      enemyInVision = true;
      announce(
        `Um slime grande ${enemyDirectionPhrase(enemy.x - player.x, enemy.y - player.y)}.`,
        true
      );
    }
  } else {
    enemyInVision = false;
  }
  // Alcance do golpe: a distância em que o swing o acertaria
  // (OBJECT_REACH até a borda do corpo dele) — bate agora que pega.
  if (d - SLIME_RADIUS <= OBJECT_REACH) {
    if (!enemyInRange) {
      enemyInRange = true;
      audio.rangeCue(enemy);
    }
  } else {
    enemyInRange = false;
  }
  // Perigo: o raio de contato dele, mais a margem — vai encostar.
  if (d <= PLAYER_RADIUS + SLIME_RADIUS + DANGER_MARGIN) {
    if (!enemyInDanger) {
      enemyInDanger = true;
      audio.dangerCue(enemy);
    }
  } else {
    enemyInDanger = false;
  }
}
function zoneCenter(zone) {
  let x = 0;
  let y = 0;
  for (const c of zone.cells) {
    const w = cellToWorld(c.col, c.row);
    x += w.x;
    y += w.y;
  }
  return { x: x / zone.cells.length, y: y / zone.cells.length };
}
function frame(now) {
  // Agenda o próximo quadro ANTES de qualquer trabalho: se algo no corpo
  // abaixo lançar um erro, o laço sobrevive em vez de congelar em silêncio.
  requestAnimationFrame(frame);

  // Fora da tela de jogo (título, opções, créditos, saída), o
  // MUNDO NÃO RODA: nenhuma fase foi carregada para o jogador e
  // o estado dormente não consome entrada nenhuma. O laço só
  // mantém o relógio fresco, para a entrada no jogo não herdar
  // um delta gigante (o MAX_FRAME também seguraria isso).
  if (screen !== 'game') {
    lastTime = now;
    return;
  }

  let delta = (now - lastTime) / 1000;
  lastTime = now;
  if (delta > MAX_FRAME) delta = MAX_FRAME;
  accumulator += delta;

  const snapshot = input.snapshot();

  // ---- Diálogo na fila abre aqui: sem diálogo aberto e fora do
  // minigame, o próximo da fila entra em cena. Abrir no TOPO do
  // quadro (e não no meio dos eventos) dá ao anúncio do evento que
  // o disparou (a armadilha, as moedas) o quadro dele no aria-live
  // antes de a caixa tomar a tela. A exceção é a entrada SEGURADA
  // do primeiro sítio (pendingSiteEntry): o state.minigame já
  // existe na simulação, mas o minigame ainda não ABRIU para o
  // jogador — quem está em cena é a lição, e ela abre já.
  if (!dialogue && dialogueQueue.length > 0 && (!state.minigame || pendingSiteEntry)) {
    openDialogue(dialogueQueue.shift(), snapshot.interact);
  }

  // ---- Diálogo aberto: o mundo PARA para ler (anos 90) ----
  // A simulação não anda, o acumulador zera (o tempo do mundo não
  // corre por baixo da conversa) e as bordas de TODAS as teclas de
  // ação são sincronizadas a cada quadro: tecla segurada durante o
  // diálogo não vaza para o mundo quando a caixa fecha. O Enter é
  // o único gesto que vale aqui: avança a linha; na última, fecha.
  if (dialogue) {
    accumulator = 0;
    const advancePressed = snapshot.interact && !dialogueEnterWasHeld;
    dialogueEnterWasHeld = snapshot.interact;
    digWasHeld = snapshot.dig;
    swingWasHeld = snapshot.swing;
    interactWasHeld = snapshot.interact;
    statusWasHeld = snapshot.status;
    escapeWasHeld = snapshot.escape;
    // O cofre de pendentes zera junto: uma borda detectada num
    // quadro sem passo logo antes de a caixa abrir (a lição da
    // porta nasce assim: o aviso dispara no ramo do mundo, a cena
    // abre no quadro seguinte) não pode vazar para o mundo quando
    // a conversa acabar — durante o diálogo, quem consome borda é
    // o próprio diálogo, quadro a quadro.
    clearPendingEdges();
    // O vetor do minigame também sincroniza: com a entrada do
    // primeiro sítio segurada pela lição, uma direção SEGURADA
    // durante a caixa não pode virar um passo do cursor quando o
    // minigame abrir (a borda do cursor é a MUDANÇA do vetor).
    prevMgMove = { x: snapshot.moveX, y: snapshot.moveY };
    for (const t of ['salamander', 'bear', 'horse']) elixirWasHeld[t] = snapshot.elixirHeld[t];
    if (advancePressed) advanceDialogue();
    audio.setListener(state.player);
    updateEffects(delta);
    render();
    return;
  }

  // ---- Minigame aberto: o mundo pausa e o quadro é do sítio ----
  // WASD/setas movem o cursor (uma casa por aperto — a borda é a
  // MUDANÇA do vetor de movimento), Espaço cava o ponto do cursor,
  // Esc abandona com o sítio intacto. O acumulador zera: o tempo do
  // mundo não corre por baixo do minigame.
  if (state.minigame) {
    accumulator = 0;
    const mvx = snapshot.moveX;
    const mvy = snapshot.moveY;
    if ((mvx !== 0 || mvy !== 0) && (mvx !== prevMgMove.x || mvy !== prevMgMove.y)) {
      const dx = Math.abs(mvx) >= Math.abs(mvy) ? Math.sign(mvx) : 0;
      const dy = dx === 0 ? Math.sign(mvy) : 0;
      handleMinigameEvents(minigameMove(state, dx, dy));
    }
    prevMgMove = { x: mvx, y: mvy };
    const mgDigPressed = snapshot.dig && !digWasHeld;
    digWasHeld = snapshot.dig;
    if (mgDigPressed) handleMinigameEvents(minigameDig(state));
    const mgEscapePressed = snapshot.escape && !escapeWasHeld;
    escapeWasHeld = snapshot.escape;
    if (mgEscapePressed) handleMinigameEvents(minigameAbandon(state));
    swingWasHeld = snapshot.swing;
    interactWasHeld = snapshot.interact;
    for (const t of ['salamander', 'bear', 'horse']) elixirWasHeld[t] = snapshot.elixirHeld[t];
    // O cofre de pendentes zera junto, como no ramo do diálogo:
    // as bordas do minigame (Espaço/Esc) são consumidas aqui
    // mesmo, quadro a quadro — pendente é assunto do ramo do
    // mundo, e o sítio abre sempre com o cofre vazio.
    clearPendingEdges();
    checkStatusKey(snapshot);
    audio.setListener(state.player);
    updateEffects(delta);
    render();
    return;
  }

  // As bordas novas deste quadro entram no COFRE de pendentes
  // (ver a declaração dos pending*): a borda detectada não morre
  // no quadro — ela espera o primeiro passo que a consuma. Os
  // *WasHeld sincronizam a cada quadro como sempre: é a sincronia
  // que impede a tecla segurada de virar borda nova a cada quadro.
  if (snapshot.dig && !digWasHeld) pendingDig = true;
  digWasHeld = snapshot.dig;
  if (snapshot.swing && !swingWasHeld) pendingSwing = true;
  swingWasHeld = snapshot.swing;
  if (snapshot.interact && !interactWasHeld) pendingInteract = true;
  interactWasHeld = snapshot.interact;
  escapeWasHeld = snapshot.escape;
  // Elixires: a borda de cada tecla 1/2/3 vira UM pedido de bebida
  // pendente (a simulação recusa sozinha os pedidos sem estoque
  // ou com o efeito já ativo). Se bordas de dois quadros sem passo
  // se acumularem, vale a primeira pendente — como valia a
  // primeira borda do quadro.
  for (const t of ['salamander', 'bear', 'horse']) {
    if (snapshot.elixirHeld[t] && !elixirWasHeld[t] && !pendingElixir) pendingElixir = t;
    elixirWasHeld[t] = snapshot.elixirHeld[t];
  }
  while (accumulator >= SIM_DT) {
    // O PRIMEIRO passo que roda consome os pendentes; os demais
    // passos do mesmo quadro recebem false/null — um aperto nunca
    // vira duas ações, tenha o quadro um passo ou três. E se o
    // quadro não tiver passo nenhum, os pendentes simplesmente
    // ficam para o próximo: é essa espera que conserta o aperto
    // perdido a 120Hz.
    const simInput = {
      moveX: snapshot.moveX,
      moveY: snapshot.moveY,
      digPressed: pendingDig,
      swingPressed: pendingSwing,
      interactPressed: pendingInteract,
      elixir: pendingElixir,
    };
    pendingDig = false;
    pendingSwing = false;
    pendingInteract = false;
    pendingElixir = null;
    handleEvents(update(state, simInput, SIM_DT));
    accumulator -= SIM_DT;
    // Um evento pode ter enfileirado um diálogo (fala do Armando,
    // lição de sistema): o mundo para JÁ, neste quadro — os passos
    // restantes do acumulador não correm por baixo da cena.
    if (dialogue || dialogueQueue.length > 0) {
      accumulator = 0;
      break;
    }
  }
  checkStatusKey(snapshot);

  audio.setListener(state.player);

  // A presença do guardião (só o exame tem um): apresentação,
  // alcance e perigo, nas transições — ver checkEnemyPresence.
  checkEnemyPresence();

  // Aviso da PORTA (mapas 2 e 3): a porta é sólida e não se abre
  // pisando — quem abre é o Enter, ao lado dela. TODA vez que o
  // jogador entra no alcance do Enter (OBJECT_REACH do centro da
  // porta), o jogo avisa (correção A, 19/12/2026: era uma vez por
  // nível; anunciar a cada entrada é a regra nova de todos os
  // anúncios de proximidade). O rearme é sair além de
  // OBJECT_REACH + 0.3 (histerese, para a borda não piscar).
  // Informação de interface, anúncio comum como os outros.
  if (level >= 2 && !state.complete) {
    const doorPos = cellToWorld(state.exit.col, state.exit.row);
    const doorDist = Math.hypot(state.player.x - doorPos.x, state.player.y - doorPos.y);
    if (doorDist <= OBJECT_REACH && !doorInReach) {
      doorInReach = true;
      if (level === 2 && !doorInstructionDone) {
        // A PRIMEIRA porta da sessão se apresenta em DIÁLOGO de
        // sistema (a lição, uma vez só): é uma porta, e porta se
        // abre com o Enter. Das próximas vezes, vale o anúncio
        // comum de proximidade, a cada entrada, como manda a regra.
        doorInstructionDone = true;
        startDialogue([
          { speaker: null, text: 'É uma porta. Encoste e aperte Enter para abrir.' },
        ]);
      } else if (level === 4 && state.exit.locked) {
        // A porta do exame está TRANCADA: o anúncio de chegada diz
        // o estado dela — destrancada (com a chave usada), é o
        // anúncio comum de abrir, como nas outras portas.
        announce(
          state.hasKey
            ? 'Você chegou à porta de saída. A chave está no seu bolso.'
            : 'Você chegou à porta de saída. Está trancada.'
        );
      } else {
        announce('Você chegou à porta de saída. Aperte Enter para abrir.');
      }
    } else if (doorDist > OBJECT_REACH + 0.3) {
      doorInReach = false;
    }
  }

  // Farol da saída: enquanto a saída é CONHECIDA (revealed) e o
  // nível não concluiu, um bip curto nasce na posição dela a cada
  // BEACON_INTERVAL — dá para se afastar, explorar e voltar pelo
  // ouvido. No nível 1, "conhecida" é depois de cavar a saída; no
  // mapa 2, a saída nasce revelada, então o farol toca desde o
  // começo. O farol segue o "revealed", não o "buried": saída
  // conhecida tem farol, enterrada ou à vista.
  // Linha de visão (Correção B, 20/12/2026): o farol também não
  // atravessa parede — ele só soa enquanto a saída está VISÍVEL
  // do ponto onde o Buscador está. No mapa 1 não há muros internos,
  // então nada muda lá; no mapa 2, a porta espera a linha de visão
  // (entrar na sala leste, por exemplo). Enquanto ocluído, o
  // temporizador fica ARMADO no teto: recuperar a vista faz o farol
  // responder já no primeiro quadro visível, sem esperar o
  // intervalo inteiro — o bip de reencontro é a informação.
  if (state.exit.revealed && !state.complete) {
    if (hasLineOfSight(state, state.player, state.exit)) {
      beaconTimer += delta;
      if (beaconTimer >= BEACON_INTERVAL) {
        beaconTimer = 0;
        audio.beaconCue(
          cellToWorld(state.exit.col, state.exit.row),
          state.player
        );
      }
    } else {
      beaconTimer = BEACON_INTERVAL;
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
    // As ROCHAS escaváveis repetem o toque delas na MESMA cadência
    // e com a mesma régua (fase deslocada pela célula, ganho caindo
    // pela distância): em vista, a rocha se faz ouvir como qualquer
    // interativo — dá para ir até ela ou passar ao largo, sabendo
    // onde ela está. A chave leva o prefixo 'rock:' para não colidir
    // com a fase de um objeto na mesma célula (não acontece hoje,
    // mas a régua fica à prova de mapa futuro).
    for (const rock of state.rocksInView) {
      const key = `rock:${rock.col},${rock.row}`;
      seen.add(key);
      const offset = ((rock.col * 7 + rock.row * 13) % 1800) / 1000;
      const cycle = (objectBeaconClock + offset) % OBJECT_BEACON_PERIOD;
      const last = objectBeaconPhases.get(key);
      if (last !== undefined && cycle < last) {
        audio.rockBeacon({ x: rock.x, y: rock.y }, state.player);
      }
      objectBeaconPhases.set(key, cycle);
    }
    for (const key of [...objectBeaconPhases.keys()]) {
      if (!seen.has(key)) objectBeaconPhases.delete(key);
    }
  }

  // Ambiente das zonas ativas (fogo crepitando, veneno
  // borbulhando, gelo ventando): os sons nascem no centro da
  // área e o panner cobra a distância — dá para ouvir a área
  // perigosa antes de entrar nela.
  if (!state.complete) {
    const fireZone = state.zones.find((z) => z.kind === 'fire');
    if (fireZone) {
      fireCrackleTimer += delta;
      if (fireCrackleTimer >= 0.45) {
        fireCrackleTimer = 0;
        audio.fireCrackle(zoneCenter(fireZone));
      }
    } else {
      fireCrackleTimer = 0.3;
    }
    const poisonZone = state.zones.find((z) => z.kind === 'poison');
    if (poisonZone) {
      poisonZoneTimer += delta;
      if (poisonZoneTimer >= 2.5) {
        poisonZoneTimer = 0;
        audio.poisonZone(zoneCenter(poisonZone));
      }
    } else {
      poisonZoneTimer = 2.0;
    }
    // O GELO não é zona com objeto próprio: é o TERRENO — as
    // células congeladas (frozenUntil no futuro) são a área.
    // Enquanto houver chão congelado, o indicador dele venta
    // no centro da área congelada, no mesmo padrão de família
    // do crepitar e do borbulhar. Sem célula congelada, silêncio
    // e o temporizador renasce quase vencido para a próxima.
    const frozenCells = [];
    for (let row = 0; row < state.grid.length; row++) {
      for (let col = 0; col < state.grid[0].length; col++) {
        if (state.grid[row][col].frozenUntil > state.time) frozenCells.push({ col, row });
      }
    }
    if (frozenCells.length) {
      iceZoneTimer += delta;
      if (iceZoneTimer >= ICE_ZONE_PERIOD) {
        iceZoneTimer = 0;
        let ix = 0;
        let iy = 0;
        for (const c of frozenCells) {
          const w = cellToWorld(c.col, c.row);
          ix += w.x;
          iy += w.y;
        }
        audio.iceZone({ x: ix / frozenCells.length, y: iy / frozenCells.length });
      }
    } else {
      iceZoneTimer = ICE_ZONE_PERIOD - 0.15;
    }
  }

  // Scanner de passagens: avalia o ALINHAMENTO a cada quadro e
  // agenda os bips das brechas que alinharam neste quadro (ver
  // passageScan); os bips agendados disparam nos seus horários,
  // cada um nascendo NA POSIÇÃO da brecha dele (posição guardada
  // no agendamento: a brecha não se move, então o bip também não).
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
  if (level === 4) announce('Exame reiniciado.', true);
  else if (level === 3) announce('Mapa três reiniciado.', true);
  else if (level === 2) announce('Mapa dois reiniciado.', true);
  else announce('Mina reiniciada. Cave até achar a saída.', true);
});

// ---- Costura da suíte headless (não é interface de jogo) ----
// A suíte dirige este controlador com um DOM falso (canvas, janela
// e relógio sintéticos), joga de verdade pelo teclado simulado e lê
// estes ganchos para afirmar o comportamento do gatilho de
// passagens: quantos quadros dispararam bips de alinhamento e as
// brechas do disparo mais recente.
export const testHooks = {
  loadLevel,
  getState: () => state,
  // Telas e música (fatia da tela inicial): a suíte confere onde
  // o boot pousa, a entrada única do Novo jogo e a faixa que o
  // canal de música tem escolhida a cada fronteira.
  getScreen: () => screen,
  startNewGame,
  // Criação de personagem: a suíte confere a ficha gravada pela
  // confirmação (e que o Voltar e o nome vazio NÃO a gravam).
  getCharacter: () => ({ ...character }),
  openCreation,
  getMusicTrack: () => audio.getMusicTrack(),
  // Volumes (porte do jogo antigo): a suíte confere os padrões, a
  // aplicação nos ganhos e a persistência pela MESMA API que a
  // futura tela de opções vai usar.
  getPrefs: () => audio.getPrefs(),
  setMusicVolume: (value) => audio.setMusicVolume(value),
  setSfxVolume: (value) => audio.setSfxVolume(value),
  // Acessibilidade: a suíte confere os valores EFETIVOS resolvidos
  // (salvo × detecção) e muda os interruptores pela MESMA API que
  // a futura tela Opções → Acessibilidade vai usar.
  getAccessibility: () => audio.getAccessibility(),
  setSoundCues: (value) => audio.setSoundCues(value),
  setScreenReader: (value) => audio.setScreenReader(value),
  getPassageTriggerCount: () => passageTriggerCount,
  getLastAlignment: () => lastAlignment,
  // Diálogos: a suíte confere a cena aberta (quem fala, a linha, o
  // avanço) sem depender do DOM falso além do essencial.
  isDialogueOpen: () => dialogue !== null,
  getDialogue: () =>
    dialogue
      ? {
          speaker: dialogue.lines[dialogue.index].speaker,
          text: dialogue.lines[dialogue.index].text,
          index: dialogue.index,
          total: dialogue.lines.length,
        }
      : null,
};
