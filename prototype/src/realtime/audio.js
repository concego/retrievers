// audio.js — Camada de áudio (Web Audio).
// A POSIÇÃO do ouvinte acompanha o jogador, mas a ORIENTAÇÃO dele é
// FIXA NO MAPA (norte = frente, leste = direita — ver setListener);
// sons de mundo (passos do inimigo, golpe que acerta, aviso de
// alcance) saem na posição de quem os produziu, via PannerNode —
// direção e distância vêm do posicionamento, sem loop contínuo nem
// truque de velocidade.
// Sons de interface/navegação usam playUi(), com pan estéreo simples.
//
// Reaproveita os WAVs que já existem em prototype/public/audio/.

// Caminhos tentados, nesta ordem: servido pelo Vite (public/ vira raiz)
// ou abrindo a pasta prototype/ como arquivos estáticos.
const BASE_PATHS = ['audio/', 'public/audio/'];
const FILES = {
  step: 'step.wav', // passos (do jogador e do inimigo)
  swing: 'dig.wav', // golpe de picareta
  enemyHit: 'dig.wav', // mesmo som, mais agudo, na posição do inimigo
  hurt: 'trap-damage.wav', // jogador sofreu dano
  enemyDied: 'dig-treasure.wav', // inimigo derrotado
  wallKnock: 'trap-tremor.wav', // batida/aviso de parede (grave)
  pathTick: 'ui-move.wav', // tique suave de caminho livre
  rangeCue: 'rune-active.wav', // inimigo no alcance E no arco: pode golpear
  dangerCue: 'dig.wav', // grave e lento: o inimigo vai encostar no jogador
  digTick: 'dig.wav', // batida da escavação: o tom sobe conforme o bloco cede
  blockBreak: 'dig-treasure.wav', // o bloco quebrou
  stepEarth: 'step-earth.wav', // passo sobre terra escavável (Genny: areia)
  stepDug: 'step-dug.wav', // passo sobre buraco já cavado (Genny: cascalho abafado)
  diggableCue: 'diggable-cue.wav', // farfalhar de terra: célula escavável sob os pés
  exitFound: 'exit-found.wav', // bip duplo: saída encontrada
  exitBeacon: 'exit-beacon.wav', // bip curto do farol da saída
  doorExit: 'door-exit.wav', // a porta do mapa 2 abrindo: trava, giro e peso (Genny: switch + door + knocker)
  collect: 'collect.wav', // moedas recolhidas de um contêiner quebrado
  confirm: 'ui-confirm.wav', // baú aberto com a mão (Enter)
  bumpWood: 'bump-wood.wav', // toque em madeira: caixa e barril (Genny: knock wood)
  bumpMetal: 'bump-metal.wav', // toque em metal: o baú (Genny: knock metal)
  bumpStone: 'bump-stone.wav', // baque de pedra abafado: parede rachada (Genny: hit + lowpass)
  wallScrape: 'wall-scrape.wav', // o ARRASTO do corpo na parede ao deslizar (Genny: ruído rosa filtrado) — o deslize se ouve
  breakCrash: 'break-crash.wav', // a QUEBRA em si: madeira/pedra cedendo de vez (Genny: wood_crack grande)
  chestOpen: 'chest-open.wav', // o baú abrindo: trava, aldrava e toque de madeira (Genny: switch + knocker + knock)
  passageBeep: 'passage-beep.wav', // bip curto do scanner de passagens (Genny: blip 620 Hz)
  // Fatia 3 — armadilhas (os WAVs legados do jogo antigo) e os sons
  // novos do mapa de sistemas, gerados no Genny para esta fatia:
  trapFire: 'trap-fire.wav', // a explosão da armadilha de fogo
  trapPoison: 'trap-poison.wav', // o chiado da armadilha de veneno
  trapIce: 'trap-ice.wav', // o estalo da armadilha de gelo
  trapTremor: 'trap-tremor.wav', // o estrondo da armadilha de tremor
  fireCrackle: 'fire-crackle.wav', // a área em chamas crepitando (Genny: fire)
  // Fatia dos sons de armadilha — FASE 2 (20/12/2026): cada
  // armadilha ganha voz de DANO própria e indicador próprio, no
  // padrão do fireCrackle que o designer elogiou. Candidatos
  // compostos no Genny, AUDICIONADOS e APROVADOS por ele (o
  // dano do veneno é a variante B, o chiado ácido — a variante
  // A, das bolhas, foi descartada). Receitas em
  // prototype/audio/specs/.
  fireDamage: 'fire-damage.wav', // o dano do FOGO: labareda curta — queimar, não bater (Genny: fire)
  poisonZone: 'poison-zone.wav', // o indicador da zona de VENENO: borbulhar tóxico (Genny: stream + bolhas)
  poisonDamage: 'poison-damage.wav', // o dano do VENENO: chiado ácido com micro-bolhas (Genny: ruído filtrado + pops) — nunca som de golpe
  iceZone: 'ice-zone.wav', // o indicador do chão CONGELADO: vento frio baixo + sininhos cristalinos (Genny)
  iceFreeze: 'ice-freeze.wav', // o instante de CONGELAR: a criatura virando estátua (Genny: descida cristalina)
  tremorDamage: 'tremor-damage.wav', // o dano da onda do TREMOR: baque grave de 58 Hz — o chão acertando pelo corpo (Genny)
  damageTrapHit: 'damage-trap-hit.wav', // o acerto da armadilha de DANO: estalo de mecanismo e a mordida (Genny: solenóide)
  elixirDrink: 'elixir-drink.wav', // o gole do elixir (Genny: gulp)
  glint: 'glint.wav', // o brilho do tesouro exposto no minigame (Genny: coin curto)
  treasureTick: 'treasure-tick.wav', // o tique metálico: tesouro sob a camada fina (Genny: steel_ball)
  treasureCrack: 'treasure-crack.wav', // a peça trincando na pancada (Genny: wood_crack pequeno)
  // Correção pós-playtest da Fatia 3: a ROCHA ganha voz própria e o
  // desfecho de cada escavação ganha um som por resultado — os
  // arquivos de achado são os legados do jogo antigo, reencontrados.
  rockCue: 'rock-cue.wav', // a rocha escavável se anunciando (Genny: hit filtrado)
  collapse: 'collapse.wav', // o sítio desmoronando (Genny: wood_crack grande + baque)
  digCoins: 'dig-coins.wav', // cavou e achou MOEDAS (legado)
  digItem: 'dig-item.wav', // cavou e achou ITEM/elixir (legado)
  digTreasure: 'dig-treasure.wav', // o tesouro EXTRAÍDO (legado)
  digEmpty: 'dig-empty.wav', // cavou e NÃO achou nada (legado): o som diz, a voz cala
  levelTheme: 'level-theme.wav', // o TEMA das fases do jogo antigo (porte da música, 20/12/2026): toca em loop nas fases da mina
  // Os três temas NOVOS, compostos no Genny para este jogo (fatia
  // da tela inicial, 20/12/2026) — a atribuição é do designer, que
  // ouviu os três candidatos e gostou dos três: B virou o tema do
  // TÍTULO (title-theme), A o tema da GUILDA (guild-theme) e C o
  // tema das BOAS-VINDAS da guilda (welcome-theme). Só o do título
  // é ligado nesta fatia; guilda e boas-vindas são ativos com
  // atribuição registrada, para as fatias deles. As receitas
  // (specs do Genny) moram em prototype/audio/specs/.
  titleTheme: 'title-theme.wav', // tema da TELA INICIAL (candidato B: jornada, 138 BPM)
  guildTheme: 'guild-theme.wav', // tema da GUILDA (candidato A: heroico) — uso futuro
  welcomeTheme: 'welcome-theme.wav', // tema das BOAS-VINDAS (candidato C: varredura) — uso futuro
  // O tema da LUTA com o guardião do exame (fatia da apresentação
  // do guardião, 20/12/2026): o designer ouviu dois candidatos de
  // boss compostos no Genny e escolheu o D (implacável, Ré menor,
  // 150 BPM) para ESTA luta. O canal troca para ele no DESPERTAR
  // do guardião ('enemy-woke') e volta ao tema das fases quando o
  // guardião cai (ou quando o Buscador cai e o exame recomeça) —
  // quem chama é o controlador, nos eventos da simulação. O
  // candidato E (ameaçador) é o tema RESERVADO para um boss mais
  // sombrio no futuro: dark-boss-theme.wav mora nos ativos com a
  // atribuição registrada, mas NÃO entra nesta tabela — não é
  // ligado, nem pré-carregado.
  bossTheme: 'boss-theme.wav', // tema da LUTA com o guardião (candidato D: implacável, 150 BPM)
};

// ---- Preferências de volume (porte do jogo antigo) ----
// O jogo antigo guardava as preferências em localStorage, na chave
// 'miner-roguelike.preferences.v1', com musicVolume (padrão 35) e
// sfxVolume (padrão 70) numa escala de 0 a 100. O porte é fiel:
// MESMA chave (quem jogou o antigo mantém os volumes), mesmos
// padrões, mesma escala — e a persistência preserva os demais
// campos do registro (o idioma, quando a tela de opções voltar).
// A tela de opções em si é um item POSTERIOR da fila de portes:
// ela vai se ligar nesta API (getPrefs/setMusicVolume/setSfxVolume),
// sem tocar no miolo de áudio.
// O MESMO registro guarda os dois interruptores de ACESSIBILIDADE
// (soundCues e screenReader — ver a seção própria dentro de
// createAudio): diferente dos volumes, esses campos NASCEM
// AUSENTES do registro e só são escritos quando a pessoa muda a
// escolha em Opções → Acessibilidade — a ausência é informação
// ("nunca escolheu"), e é ela que deixa a detecção de leitor de
// telas semear o padrão a cada boot.
const PREFS_KEY = 'miner-roguelike.preferences.v1';
const DEFAULT_MUSIC_VOLUME = 35;
const DEFAULT_SFX_VOLUME = 70;

function clampVolume(value) {
  return Math.max(0, Math.min(100, Number(value)));
}

function loadPrefs() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {};
  } catch {
    saved = {};
  }
  return {
    saved,
    musicVolume: Number.isFinite(saved.musicVolume) ? saved.musicVolume : DEFAULT_MUSIC_VOLUME,
    sfxVolume: Number.isFinite(saved.sfxVolume) ? saved.sfxVolume : DEFAULT_SFX_VOLUME,
  };
}

const PAN_MAX_DISTANCE = 48; // teto do PannerNode (o dobro da arena)

// ---- Detecção de leitor de telas no anfitrião (Tauri) ----
// No Windows, NVDA e JAWS ligam a bandeira SPI_GETSCREENREADER do
// sistema; o anfitrião (prototype/src-tauri) a lê e responde ao
// comando 'screen_reader_active'. A página pergunta UMA vez, no
// boot, pela ponte de invoke do Tauri (__TAURI_INTERNALS__ — a
// mesma que a API oficial usa por baixo dos panos). Sem ponte
// (navegador puro, ou a suíte headless sem o stub), a resposta é
// "não detectado". Erro, exceção ou silêncio do anfitrião NUNCA
// travam o boot nem derrubam a promessa: o pior caso é cair no
// "não detectado" — e os interruptores seguem mudáveis em Opções
// → Acessibilidade, quando a tela existir.
const SR_DETECT_TIMEOUT_MS = 1500; // teto da espera pela resposta do anfitrião
function detectScreenReaderFromHost() {
  const internals =
    (typeof window !== 'undefined' && window.__TAURI_INTERNALS__) || null;
  if (!internals || typeof internals.invoke !== 'function') {
    return Promise.resolve(false);
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (!settled) {
        settled = true;
        resolve(value === true);
      }
    };
    const timer = setTimeout(() => finish(false), SR_DETECT_TIMEOUT_MS);
    // No Node (a suíte), o temporizador não segura o processo aberto.
    if (timer && typeof timer.unref === 'function') timer.unref();
    Promise.resolve()
      .then(() => internals.invoke('screen_reader_active'))
      .then((value) => {
        clearTimeout(timer);
        finish(value);
      })
      .catch(() => {
        clearTimeout(timer);
        finish(false);
      });
  });
}

export function createAudio() {
  let ctx = null;
  let buffers = {};
  let ready = false;
  let loadingPromise = null;

  // Volumes (porte do jogo antigo — ver loadPrefs acima). O SFX
  // ganha um nó MESTRE: tudo que é efeito (play/playUi) termina
  // nele, e o ganho dele é o sfxVolume. A MÚSICA tem canal PRÓPRIO:
  // uma fonte em loop através do ganho dela (o musicVolume), ligada
  // DIRETO no destino — música não passa pelo mestre de efeitos,
  // como no antigo (elemento de áudio da trilha com volume próprio,
  // efeitos por outro caminho).
  const loadedPrefs = loadPrefs();
  const prefs = {
    musicVolume: clampVolume(loadedPrefs.musicVolume),
    sfxVolume: clampVolume(loadedPrefs.sfxVolume),
  };
  // O registro VIVO das preferências: nasce como cópia do que
  // estava salvo e é ele que persistPrefs grava (com os volumes
  // por cima, sempre atuais). Os campos de acessibilidade só
  // entram nele pela mão dos setters próprios — é assim que a
  // AUSÊNCIA deles sobrevive a qualquer gravação de volume.
  const savedRecord = { ...loadedPrefs.saved };
  let sfxMaster = null;
  let musicGain = null;
  let musicSource = null;
  let musicWanted = false;
  // A FAIXA atual do canal de música (fatia da tela inicial): o
  // canal toca UMA faixa em loop por vez e a troca é um CORTE SECO
  // na fronteira — o tema do título nos menus, o tema das fases
  // dentro do jogo (startMusic com outro nome troca; sem nome,
  // mantém a faixa escolhida). Nasce no tema das fases por
  // compatibilidade com quem chama startMusic() sem argumento.
  let musicTrack = 'levelTheme';

  function persistPrefs() {
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ ...savedRecord, musicVolume: prefs.musicVolume, sfxVolume: prefs.sfxVolume })
      );
    } catch {
      // sem armazenamento, o volume vale pela sessão — como no antigo.
    }
  }

  // ---- Acessibilidade: dicas sonoras e leitor de telas ----
  // Dois interruptores no MESMO registro das preferências
  // (decisão do designer, 20/12/2026):
  // - soundCues (as DICAS SONORAS de orientação): desligado, cala
  //   SÓ a camada de orientação — farol da saída, bips repetidos e
  //   toques de descoberta de objetos/rochas, bips de alinhamento
  //   das passagens e o cue do chão escavável. O resto do mundo
  //   continua soando: passos, cavar/quebrar/bater, zonas,
  //   armadilhas, inimigo, baú/porta, tiques de interface e TODOS
  //   os sons do minigame (lá, o som é o jogo, não dica).
  // - screenReader (os ANÚNCIOS do jogo): desligado, o aria-live
  //   não recebe NADA (quem lê o gate é o announce() do
  //   controlador). A caixa de diálogo continua desenhando na
  //   tela — o que cala é a voz empurrada, não o texto.
  // Os campos nascem AUSENTES do registro: ausência = "a pessoa
  // nunca escolheu". O valor EFETIVO se resolve assim: campo
  // salvo manda; sem campo salvo, semeia a DETECÇÃO de leitor de
  // telas do boot — detectou (NVDA/JAWS ativos), os dois LIGADOS;
  // não detectou, os dois DESLIGADOS. A regra de justiça do
  // designer: os principais leitores SÃO detectados, então não
  // detectar é evidência de que não há leitor — padrão desligado.
  // A semeadura é SÓ NA MEMÓRIA: ela nunca escreve os campos (um
  // boot seguinte pode detectar diferente, e o padrão acompanha);
  // campo só é escrito quando a pessoa muda o interruptor
  // (setSoundCues/setScreenReader) — e, uma vez salvo, é ele que
  // vale nos boots seguintes, até ser mudado de novo: nada aqui é
  // pra sempre, Opções → Acessibilidade (fatia futura) muda os
  // dois a qualquer hora, pela mesma API.
  const a11ySaved = {
    soundCues: typeof savedRecord.soundCues === 'boolean' ? savedRecord.soundCues : null,
    screenReader: typeof savedRecord.screenReader === 'boolean' ? savedRecord.screenReader : null,
  };
  let srDetected = false; // a detecção do boot, quando resolve
  const a11yEffective = { soundCues: false, screenReader: false };
  function recomputeA11y() {
    a11yEffective.soundCues = a11ySaved.soundCues !== null ? a11ySaved.soundCues : srDetected;
    a11yEffective.screenReader = a11ySaved.screenReader !== null ? a11ySaved.screenReader : srDetected;
  }
  recomputeA11y();
  let a11yInitPromise = null;
  // Pergunta ao anfitrião, uma vez, sem nunca travar o boot:
  // devolve a promessa dos valores efetivos já resolvidos.
  function initAccessibility() {
    if (a11yInitPromise) return a11yInitPromise;
    a11yInitPromise = detectScreenReaderFromHost()
      .then((detected) => {
        srDetected = detected === true;
        recomputeA11y();
        return { ...a11yEffective };
      })
      .catch(() => ({ ...a11yEffective }));
    return a11yInitPromise;
  }

  async function loadBuffer(name) {
    for (const base of BASE_PATHS) {
      try {
        const res = await fetch(base + FILES[name]);
        if (res.ok) return await ctx.decodeAudioData(await res.arrayBuffer());
      } catch {
        // tenta o próximo caminho
      }
    }
    return null;
  }

  function ensureContext() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    sfxMaster = ctx.createGain();
    sfxMaster.gain.value = prefs.sfxVolume / 100;
    sfxMaster.connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.gain.value = prefs.musicVolume / 100;
    musicGain.connect(ctx.destination);
    return true;
  }

  // ---- A música: UMA faixa em loop por vez, com troca ----
  // Dentro de uma MESMA faixa, vale a regra do porte: UMA presença
  // contínua — nasce quando o áudio destrava (primeiro gesto) com
  // o contexto ativo (quem pede é o controlador, no unlock dele),
  // NÃO reinicia nas transições de fase, NÃO para nos diálogos nem
  // no minigame (o mundo pausa; a música é DA fase, segue tocando —
  // a regra do jogo antigo, que só pausava a trilha no menu de
  // pausa, adaptada: aqui ela roda durante o jogo da fase). Volume
  // 0 não impede o nascimento: quem silencia é o GANHO do canal
  // (como no antigo, em que baixar o slider zerava o volume do
  // elemento, sem matá-lo) — subir o volume depois é só o ganho
  // voltar. Parar de verdade é stopMusic(), para quando sair do
  // contexto da mina; no fluxo do protótipo não há outra parada.
  // A TROCA de faixa (fatia da tela inicial) é um CORTE SECO na
  // fronteira: startMusic('titleTheme') nos menus, startMusic(
  // 'levelTheme') ao entrar no jogo — a fonte velha para e a nova
  // nasce; sem crossfade, como os jogos da época faziam ao trocar
  // de tela. Pedir a faixa que já está escolhida não troca nada
  // (é o que mantém as transições de fase sem reinício).
  function maybeStartMusic() {
    if (!musicWanted || musicSource || !ctx || !ready || !buffers[musicTrack]) return;
    if (ctx.state !== 'running') return;
    musicSource = ctx.createBufferSource();
    musicSource.buffer = buffers[musicTrack];
    musicSource.loop = true;
    musicSource.connect(musicGain);
    musicSource.start();
  }

  function startMusic(track) {
    if (track && Object.prototype.hasOwnProperty.call(FILES, track) && track !== musicTrack) {
      // Troca de faixa: a fonte atual para AGORA (corte seco) e a
      // faixa nova nasce em seguida, se o canal já puder tocar —
      // se ainda não puder (preload ou desbloqueio pendentes), ela
      // nasce quando maybeStartMusic for chamado de novo, já com
      // a faixa nova escolhida.
      if (musicSource) {
        try {
          musicSource.stop();
        } catch {
          // fonte já parada: nada a fazer
        }
        musicSource = null;
      }
      musicTrack = track;
    }
    musicWanted = true;
    maybeStartMusic();
  }

  function stopMusic() {
    musicWanted = false;
    if (musicSource) {
      try {
        musicSource.stop();
      } catch {
        // fonte já parada: nada a fazer
      }
      musicSource = null;
    }
  }

  // Pré-carga, separada do desbloqueio: cria o AudioContext e busca +
  // decodifica TODOS os WAVs já na abertura do jogo. O jogo roda como
  // app desktop (Tauri), não como página web — não faz sentido o
  // primeiro gesto pagar a carga inteira. decodeAudioData funciona
  // com o contexto suspenso, então os buffers ficam prontos antes de
  // qualquer tecla; o contexto em si continua suspenso até o primeiro
  // gesto (política do webview, inevitável) — mas aí destrava num
  // resume() e o primeiro som toca na hora.
  function preload() {
    if (loadingPromise) return loadingPromise;
    if (!ensureContext()) return Promise.resolve();
    loadingPromise = (async () => {
      const names = Object.keys(FILES);
      const loaded = await Promise.all(names.map(loadBuffer));
      buffers = {};
      names.forEach((name, i) => {
        if (loaded[i]) buffers[name] = loaded[i];
      });
      // Diagnóstico: arquivo que não carregou é som que some em
      // silêncio no jogo — deixar o rastro no console para o próximo
      // relato de "não tocou" ser depurável em um minuto.
      const failed = names.filter((name) => !buffers[name]);
      if (failed.length) console.warn('[audio] buffers que falharam:', failed);
      ready = true;
      // Se o gesto chegou ANTES da carga (unlock sem esperar), é
      // aqui que a música finalmente pode nascer.
      maybeStartMusic();
    })();
    return loadingPromise;
  }

  // Chamado no primeiro gesto do usuário (tecla/clique), como o
  // navegador exige. Não carrega mais nada: com o preload() do boot,
  // aqui é só resume() e os primeiros sons tocam instantaneamente.
  async function unlock() {
    if (!ensureContext()) return;
    // Rede de segurança: se ninguém pré-carregou no boot (a arena
    // chama unlock() direto), dispara a carga agora — sem esperar
    // por ela, para o unlock nunca mais bloquear no carregamento.
    preload();
    if (ctx.state === 'suspended') await ctx.resume();
    maybeStartMusic();
  }

  function setListener(player) {
    if (!ctx || !ready) return;
    const l = ctx.listener;
    // Mundo 2D (x, y) mapeado para (x, 0, y) no espaço de áudio.
    // A POSIÇÃO do ouvinte acompanha o jogador; a ORIENTAÇÃO é FIXA
    // NO MAPA: frente = norte do mundo (0, 0, -1), direita = leste,
    // cima = (0, 1, 0). O player.facing é IGNORADO de propósito —
    // decisão do designer (20/12/2026) que SUPERSEDE o modelo
    // relativo ao olhar: neste jogo o olhar do personagem não tem
    // ajuste fino (é só a última direção do movimento, em degraus),
    // então girar a imagem sonora com o olhar trocava o referencial
    // do ouvido a cada passo — era a causa raiz do "a saída soa
    // sempre para o extremo leste" (o dado da posição estava certo;
    // o referencial girava). Som espacial é relativo ao MAPA:
    // norte é sempre "à frente", leste é sempre "à direita", venha
    // o último passo de onde vier. A assinatura fica (quem chama
    // continua passando o jogador); só a posição é lida.
    // A atribuição segue DIRETA, sem setTargetAtTime (correção da
    // rodada A, 19/12/2026: a suavização exponencial deixava o
    // referencial atrasado em relação ao quadro).
    if (l.positionX) {
      l.positionX.value = player.x;
      l.positionY.value = 0;
      l.positionZ.value = player.y;
      l.forwardX.value = 0;
      l.forwardY.value = 0;
      l.forwardZ.value = -1;
      l.upX.value = 0;
      l.upY.value = 1;
      l.upZ.value = 0;
    } else if (l.setPosition) {
      l.setPosition(player.x, 0, player.y);
      l.setOrientation(0, 0, -1, 0, 1, 0);
    }
  }

  function makePanner(x, y) {
    const panner = ctx.createPanner();
    panner.panningModel = 'HRTF';
    panner.distanceModel = 'inverse';
    panner.refDistance = 1;
    panner.maxDistance = PAN_MAX_DISTANCE;
    panner.rolloffFactor = 1;
    if (panner.positionX) {
      panner.positionX.value = x;
      panner.positionY.value = 0;
      panner.positionZ.value = y;
    } else if (panner.setPosition) {
      panner.setPosition(x, 0, y);
    }
    return panner;
  }

  // Som único (one-shot) de mundo. position opcional: { x, y } no mundo;
  // sem position, toca centrado no ouvinte. gain ajusta o volume (0..1).
  function play(name, { rate = 1, gain = 1, position = null } = {}) {
    if (!ctx || !ready || !buffers[name]) return;
    const source = ctx.createBufferSource();
    source.buffer = buffers[name];
    source.playbackRate.value = rate;
    const gainNode = ctx.createGain();
    gainNode.gain.value = gain;
    if (position) {
      source.connect(gainNode).connect(makePanner(position.x, position.y)).connect(sfxMaster);
    } else {
      source.connect(gainNode).connect(sfxMaster);
    }
    source.start();
  }

  // Som único de interface/navegação, sem espacialização 3D:
  // pan estéreo simples (-1 = esquerda, 0 = centro, 1 = direita).
  function playUi(name, { rate = 1, gain = 1, pan = 0 } = {}) {
    if (!ctx || !ready || !buffers[name]) return;
    const source = ctx.createBufferSource();
    source.buffer = buffers[name];
    source.playbackRate.value = rate;
    const gainNode = ctx.createGain();
    gainNode.gain.value = gain;
    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      source.connect(gainNode).connect(panner).connect(sfxMaster);
    } else {
      source.connect(gainNode).connect(sfxMaster);
    }
    source.start();
  }

  return {
    preload,
    unlock,
    setListener,
    // Música e volumes (porte do jogo antigo): o controlador pede
    // a música no unlock, com a faixa da tela dele (startMusic(
    // 'titleTheme' | 'levelTheme') — a troca é corte seco; sem
    // faixa, mantém a escolhida). A tela de opções se liga nos
    // volumes por esta API — get devolve uma CÓPIA, set valida,
    // persiste e aplica no ganho NA HORA. getMusicTrack expõe a
    // faixa escolhida (a costura das suítes confere a troca por
    // ela e pela fonte gravada).
    startMusic,
    stopMusic,
    getMusicTrack() {
      return musicTrack;
    },
    getPrefs() {
      return { musicVolume: prefs.musicVolume, sfxVolume: prefs.sfxVolume };
    },
    setMusicVolume(value) {
      if (!Number.isFinite(Number(value))) return;
      prefs.musicVolume = clampVolume(value);
      persistPrefs();
      if (musicGain) musicGain.gain.value = prefs.musicVolume / 100;
    },
    setSfxVolume(value) {
      if (!Number.isFinite(Number(value))) return;
      prefs.sfxVolume = clampVolume(value);
      persistPrefs();
      if (sfxMaster) sfxMaster.gain.value = prefs.sfxVolume / 100;
    },
    // Acessibilidade (a seção própria, acima): o controlador chama
    // initAccessibility() no boot (sem esperar por ela) e lê os
    // valores EFETIVOS por getAccessibility() — cópia, como
    // getPrefs. Os setters são a ÚNICA escrita dos campos
    // soundCues/screenReader: validam (só booleano vale), gravam
    // o campo no registro e o efetivo muda NA HORA. É nesta API
    // que a futura tela Opções → Acessibilidade vai se ligar.
    initAccessibility,
    getAccessibility() {
      return { soundCues: a11yEffective.soundCues, screenReader: a11yEffective.screenReader };
    },
    setSoundCues(value) {
      if (typeof value !== 'boolean') return;
      a11ySaved.soundCues = value;
      savedRecord.soundCues = value;
      persistPrefs();
      recomputeA11y();
    },
    setScreenReader(value) {
      if (typeof value !== 'boolean') return;
      a11ySaved.screenReader = value;
      savedRecord.screenReader = value;
      persistPrefs();
      recomputeA11y();
    },
    playUi,
    swing() {
      play('swing');
    },
    enemyHit(enemy) {
      play('enemyHit', { rate: 1.5, position: enemy });
    },
    hurt() {
      play('hurt');
    },
    enemyDied(enemy) {
      play('enemyDied', { position: enemy });
    },
    // Passo do inimigo: na posição dele, um pouco mais grave que o do jogador.
    enemyStep(enemy) {
      play('step', { rate: 0.9, position: enemy });
    },
    // Passo do próprio jogador: centrado e mais baixo — é o "chão" dele.
    playerStep() {
      play('step', { rate: 1.15, gain: 0.5 });
    },
    // Passo sobre terra escavável: arquivo próprio gerado no Genny
    // (passo em areia) — pisar em terra fofa, não passo em pedra.
    earthStep() {
      play('stepEarth', { gain: 0.5 });
    },
    // Passo sobre buraco já cavado: arquivo próprio do Genny (cascalho
    // abafado na receita) — oco e fundo, distinto da terra por cavar.
    dugStep() {
      play('stepDug', { gain: 0.5 });
    },
    // Confirmação ao pisar numa célula escavável: farfalhar curto de
    // terra, arquivo próprio do Genny — "este chão cava". Não é bip:
    // é textura de terra. Diferente do passo: é o sinal da célula.
    diggableCue() {
      // DICA SONORA de orientação: o interruptor soundCues a cala
      // (ver a seção de acessibilidade em createAudio). O gate
      // mora AQUI, no método, para valer para qualquer chamador.
      if (!a11yEffective.soundCues) return;
      play('diggableCue', { gain: 0.8 });
    },
    // Batida surda ao encostar na parede.
    wallBump() {
      play('wallKnock', { rate: 0.5, gain: 0.6 });
    },
    // Toques de MATERIAL: bater num objeto não soa como bater na
    // parede — cada material tem o seu arquivo, gerado no Genny para
    // isso. São eles que dizem, sem palavra nenhuma, se o que barrou
    // o passo foi caixa, baú ou pedra rachada.
    bumpWood() {
      play('bumpWood');
    },
    bumpMetal() {
      play('bumpMetal');
    },
    bumpStone() {
      play('bumpStone');
    },
    // O arrasto do DESLIZE: o corpo raspando na parede ENQUANTO
    // avança — nasce no ponto do contato (a simulação mede e o
    // controlador passa a posição). É som de corpo/movimento, da
    // família dos passos e da batida: NÃO passa pelo interruptor
    // soundCues (ele é da camada de dicas de orientação) — sem o
    // arrasto, o deslize ficaria mudo e a condição do designer
    // ("deslizou, tem que se ouvir avançando") cairia.
    wallScrape(position) {
      play('wallScrape', { gain: 0.32, position });
    },
    // Aviso de proximidade: o MESMO toque do material, baixinho —
    // "tem algo de madeira/metal/pedra aqui do lado". Quem anuncia
    // o nome é o controlador; o som marca presença — E APONTA:
    // desde a correção A (19/12/2026) o toque de descoberta é
    // ESPACIALIZADO na posição do objeto (o controlador passa o
    // centro da célula via cellToWorld). Antes ele era direto
    // (centrado), e o primeiro som que o objeto fazia não dizia
    // para onde olhar — o relato do playtest era "a primeira vez
    // que o indicador toca, vem do lado errado". Sem posição
    // (undefined), segue direto, como antes.
    objectCue(kind, position) {
      if (!a11yEffective.soundCues) return; // dica sonora (soundCues)
      if (kind === 'crate' || kind === 'barrel') play('bumpWood', { gain: 0.3, position });
      else if (kind === 'chest' || kind === 'chest-open') play('bumpMetal', { gain: 0.3, position });
      else if (kind === 'breakable') play('bumpStone', { gain: 0.3, position });
    },
    // Bip repetido dos objetos em vista: enquanto um objeto
    // interativo está dentro do campo de visão (VIEW_RADIUS = 6.0 em
    // mine-sim.js), ele reemite o toque do PRÓPRIO material de tempos
    // em tempos, espacializado na posição dele — o jogador ouve de
    // onde vem e pode ir até o objeto ou desviar dele, como no mod
    // de PoE2. Mais baixo que o toque de descoberta (objectCue) e com
    // o ganho caindo pela distância dentro do campo de visão: 0.45
    // encostado, 0.08 na borda das 6 unidades — por cima da
    // atenuação do próprio panner. Quem agenda as repetições é o
    // controlador; aqui só nasce o som, uma vez por chamada.
    objectBeacon(kind, position, player) {
      if (!a11yEffective.soundCues) return; // dica sonora (soundCues)
      const dist = Math.hypot(position.x - player.x, position.y - player.y);
      const t = Math.min(1, dist / 6.0);
      const gain = Math.max(0.08, 0.45 + (0.08 - 0.45) * t);
      if (kind === 'crate' || kind === 'barrel') play('bumpWood', { gain, position });
      else if (kind === 'chest' || kind === 'chest-open') play('bumpMetal', { gain, position });
      else if (kind === 'breakable') play('bumpStone', { gain, position });
    },
    // Aviso de que o inimigo entrou no alcance da picareta, na posição dele.
    rangeCue(enemy) {
      play('rangeCue', { position: enemy });
    },
    // Perigo: o inimigo entrou no raio de contato dele. Som grave,
    // inconfundível com o cue de ataque (decisão do Anderson, 16/12/2026:
    // um cue por significado — runa aguda = bate; grave = sai daí).
    dangerCue(enemy) {
      play('dangerCue', { rate: 0.55, position: enemy });
    },
    // Batida da escavação: o tom sobe com o progresso (0..1) — o ouvido
    // acompanha o bloco cedendo sem precisar de anúncio falado.
    digTick(progress) {
      play('digTick', { rate: 0.8 + progress * 0.5, gain: 0.7 });
    },
    // O bloco quebrou e virou caminho.
    blockBreak() {
      play('blockBreak', { rate: 0.9 });
    },
    // O objeto quebrou e virou chão: som PRÓPRIO da quebra — o
    // estrondo de madeira/pedra cedendo de vez, gerado no Genny
    // para este momento. (Antes era o dig.wav de novo, igual ao
    // golpe e às batidas: a quebra não tinha identidade sonora.
    // O golpe que acerta mas não quebra usa o digTick(progresso),
    // o mesmo sobe-o-tom da escavação: o ouvido já conhece a língua.)
    breakObject() {
      play('breakCrash');
    },
    // Moedas recolhidas: o som de coleta que o jogo já tinha.
    collect() {
      play('collect');
    },
    // Baú aberto com o Enter: som PRÓPRIO do baú — a trava que
    // solta, a aldrava pesada e o toque de madeira da tampa,
    // gerado no Genny para este momento (antes era a confirmação
    // genérica da interface; a receita de rangido/creak morreu —
    // soava a vara de pesca, nas palavras do designer).
    // Toca como som de mundo, direto, sem a camada de UI.
    chestOpened(position) {
      // Espacializado no baú (correção A, 19/12/2026): abrir o baú
      // soava centrado, embora o baú tenha posição conhecida — o
      // som nasce onde a tampa salta, como o toque e os bips dele.
      play('chestOpen', { position });
    },
    // A saída do mapa 2 é uma PORTA: pisar nela é abri-la —
    // trava, o giro da folha e o peso dela assentando, som de
    // mundo gerado no Genny. (A saída do nível 1 é um buraco
    // cavado, sem porta: lá quem fecha o nível é o exitFound.)
    doorExit() {
      play('doorExit');
    },
    // A porta TRANCADA do exame: o Enter sem a chave ouve a
    // fechadura — o baque de METAL do toque no baú (bump-metal, o
    // WAV do Genny como ele é, sem repitchear nada), nascido na
    // posição da porta. Metal contra metal: é a trava dizendo não.
    doorLocked(position) {
      play('bumpMetal', { gain: 0.9, position });
    },
    // ---- Fatia 3: armadilhas, elixires e minigame ----
    // Cada armadilha tem o som dela (os legados do jogo antigo):
    // disparou, o ouvido sabe QUAL foi antes de qualquer anúncio.
    trapFire() {
      play('trapFire');
    },
    trapPoison() {
      play('trapPoison');
    },
    trapIce() {
      play('trapIce');
    },
    trapTremor() {
      play('trapTremor');
    },
    // A área em chamas crepita enquanto queima: quem agenda a
    // repetição é o controlador; aqui o som nasce uma vez, na
    // posição da zona, e o panner cobra a distância.
    fireCrackle(position) {
      play('fireCrackle', { gain: 0.55, position });
    },
    // A área tóxica se ouve enquanto dura: o BORBULHAR próprio
    // dela (poison-zone, o equivalente líquido do crepitar do
    // fogo), nascendo no centro da zona — a área perigosa se
    // ouve de perto, sem precisar de anúncio repetido. Substitui
    // o reúso baixinho do som de disparo (o antigo poisonHiss,
    // que era o trapPoison a ganho 0,18: a zona não tinha caráter
    // próprio, só o disparo repetido de longe).
    poisonZone(position) {
      play('poisonZone', { gain: 0.55, position });
    },
    // O chão congelado se ouve enquanto dura: vento frio baixo
    // com sininhos cristalinos esparsos (ice-zone), nascendo no
    // centro da área congelada — o mesmo padrão de família do
    // crepitar do fogo e do borbulhar do veneno. Antes, o gelo
    // era SILÊNCIO TOTAL por 30s: nem a presença do chão nem a
    // drenagem de energia tinham som nenhum.
    iceZone(position) {
      play('iceZone', { gain: 0.5, position });
    },
    // O instante de congelar: a criatura sem traje e sem
    // natureza de gelo virando estátua no chão congelado — um
    // tique cristalino, UMA vez por transição, nascendo na
    // posição dela (quem emite a transição é a simulação, no
    // evento 'enemy-froze'; o degelo não tem som).
    iceFreeze(position) {
      play('iceFreeze', { position });
    },
    // ---- Os danos das armadilhas, um timbre por tipo ----
    // (Fase 2 dos sons de armadilha.) Até aqui TODO dano de
    // armadilha/ambiente caía no hurt genérico (o mesmo
    // trap-damage.wav do contato e da morte) — e o da zona no
    // guardião caía no enemyHit, o som da picareta: era essa
    // mentira que fazia a isca no veneno soar como "alguém
    // batendo nela". Agora a simulação emite a CAUSA e o
    // controlador roteia: cada tipo machuca com a própria voz,
    // e UM timbre serve às duas vítimas (Buscador e guardião)
    // — a espacialização e a distância fazem o resto. Sem
    // posição, o som é do Buscador (centrado); com posição, é
    // do guardião (nasce nela).
    fireDamage(position) {
      play('fireDamage', { position });
    },
    poisonDamage(position) {
      play('poisonDamage', { position });
    },
    // A onda do tremor acertando o Buscador: o baque grave —
    // o chão acertando pelo corpo, não um golpe.
    tremorDamage() {
      play('tremorDamage');
    },
    // A armadilha de dano acertando o Buscador: o estalo do
    // mecanismo e a mordida logo atrás — a máquina primeiro.
    // (O disparo no vazio, detonada em cadeia longe dele, NÃO
    // toca este som: nada acertou ninguém; quem conta é o
    // anúncio.)
    damageTrapHit() {
      play('damageTrapHit');
    },
    // O gole: beber o elixir tem som próprio, curto e molhado.
    elixirDrink() {
      play('elixirDrink');
    },
    // O brilho do tesouro se expondo no minigame: moeda curta de
    // interface, com o pan marcando a COLUNA do ponto exposto —
    // esquerda e direita do sítio se ouvem.
    glint(pan) {
      playUi('glint', { pan });
    },
    // O tique metálico do minigame: tem TESOURO bem embaixo desta
    // camada fina — cavar aqui de novo é pancada na peça.
    treasureTick() {
      play('treasureTick');
    },
    // A trinca: a pancada acertou a peça e ela perdeu valor.
    treasureCrack() {
      play('treasureCrack');
    },
    // ---- Correção pós-playtest da Fatia 3 ----
    // A ROCHA escavável entra na MESMA língua dos objetos: ela se
    // anuncia ao entrar no campo de visão (a descoberta, suave —
    // desde a correção A, ESPACIALIZADA na posição dela, como o
    // objectCue: o primeiro som já aponta para a rocha), repete o
    // toque enquanto estiver em vista (o bip espacializado com o
    // ganho caindo pela distância, como o objectBeacon) e responde
    // ao ENCOSTO com o toque cheio — pedra que cava não soa como a
    // batida surda da parede comum.
    rockCue(position) {
      if (!a11yEffective.soundCues) return; // dica sonora (soundCues)
      play('rockCue', { gain: 0.35, position });
    },
    rockBump() {
      play('rockCue', { gain: 0.95 });
    },
    rockBeacon(position, player) {
      if (!a11yEffective.soundCues) return; // dica sonora (soundCues)
      const dist = Math.hypot(position.x - player.x, position.y - player.y);
      const t = Math.min(1, dist / 6.0);
      const gain = Math.max(0.08, 0.45 + (0.08 - 0.45) * t);
      play('rockCue', { gain, position });
    },
    // O desfecho da escavação, um som por resultado (legados do
    // jogo antigo): o OUVIDO diz se achou e o quê — a voz só entra
    // quando achou, para dizer o que foi. Vazio tem som próprio
    // (digEmpty) e silêncio de voz: a regra "achou anuncia, não
    // achou cala" continua valendo, agora com o som contando o
    // desfecho em todos os casos.
    digCoins() {
      play('digCoins');
    },
    digItem() {
      play('digItem');
    },
    digTreasure() {
      play('digTreasure');
    },
    digEmpty() {
      play('digEmpty');
    },
    // Cavar um ponto do minigame que já está ABERTO: um baque oco
    // e macio — "aqui não há mais rocha" — sem custo e sem efeito.
    emptyThock() {
      play('digEmpty', { gain: 0.45, rate: 0.85 });
    },
    // O desmoronamento do sítio: alto e na cara — é o som do
    // fracasso da escavação, no chão (soterrado) e na parede
    // (desabando para fora) é o mesmo estrondo.
    collapse() {
      play('collapse', { gain: 1 });
    },
    // Tiques de interface do minigame: mover o cursor faz um tique
    // suave a cada passo; abandonar (Esc) faz o mesmo tique um tom
    // abaixo — sair soa como voltar.
    uiTick() {
      playUi('pathTick', { gain: 0.35 });
    },
    uiTickDown() {
      playUi('pathTick', { rate: 0.8, gain: 0.35 });
    },
    // A confirmação de ENTRADA no minigame: um tique de confirmação
    // macio por cima do brilho da descoberta.
    uiConfirm() {
      playUi('confirm', { gain: 0.5 });
    },
    // Bip do scanner de passagens: um blip curto que nasce a 3
    // unidades do jogador, na direção varrida (quem calcula o ponto
    // é o controlador) — o PannerNode faz o trabalho espacial e o
    // ouvinte ouve a abertura NA direção dela. Ganho fixo por
    // decisão de design: o que informa é a direção, não o volume.
    passageBeep(position, player) {
      if (!a11yEffective.soundCues) return; // dica sonora (soundCues)
      play('passageBeep', { gain: 0.5, position });
    },
    // Saída encontrada/concluída: bip duplo do Genny (880 → 1174 Hz),
    // confirmação clara de interface, inconfundível com o farol.
    exitFound() {
      playUi('exitFound');
    },
    // Farol da saída: bip curto que nasce NA posição da saída
    // (espacializado pelo PannerNode, com o ouvinte no jogador), para
    // dar para se afastar, explorar e voltar pelo ouvido. O ganho cai
    // com a distância (cheio de perto, piso de 0.08 de longe) por cima
    // da atenuação do próprio panner.
    beaconCue(position, player) {
      if (!a11yEffective.soundCues) return; // dica sonora (soundCues)
      const dist = Math.hypot(position.x - player.x, position.y - player.y);
      const gain = Math.max(0.08, Math.min(1, 1 - dist * 0.023));
      play('exitBeacon', { gain, position });
    },
    get ready() {
      return ready;
    },
  };
}
