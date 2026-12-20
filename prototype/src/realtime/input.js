// input.js — Estado do teclado, e só isso.
// Guarda quais teclas estão seguradas e expõe um retrato (snapshot)
// no formato que a simulação consome. Nenhuma regra de jogo aqui.

// Mapa de teclas da arena (decisão do Anderson, 15/12/2026):
// - Movimento: WASD e setas (as setas são o movimento do jogo principal).
// - Ctrl direito = ataque com a picareta: mão esquerda anda no WASD e o
//   ataque cai no Ctrl direito, sem cruzar as ações.
// - Espaço = cavar, a ação dele no jogo principal: fica reservado aqui
//   e a simulação da arena ainda não o consome (nada para cavar nela).
// - H = status: fica reservado neste mapa; na integração com o jogo
//   principal, o H anuncia HP e estamina e passa a anunciar também
//   o nível (aprovado pelo Anderson em 15/12/2026).
// - Enter = interagir (Fatia 2): a tecla universal de interação —
//   falar, confirmar, abrir baú. Aqui ela abre o baú do mapa 2.
// - 1/2/3 = elixires (Fatia 3): uma tecla por elixir — 1 salamandra,
//   2 urso, 3 cavalo. Beber é decisão tomada na hora, sem menu.
// - Esc = abandonar o minigame de desenterrar (Fatia 3): o sítio
//   fica como está e o jogo volta ao mapa.
const MOVE_KEYS = {
  ArrowLeft: { x: -1, y: 0 },
  KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  KeyD: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  KeyS: { x: 0, y: 1 },
};
const SWING_KEY = 'ControlRight';
const DIG_KEY = 'Space';
const STATUS_KEY = 'KeyH';
const INTERACT_KEY = 'Enter';
const ELIXIR_KEYS = { Digit1: 'salamander', Digit2: 'bear', Digit3: 'horse' };
const ESCAPE_KEY = 'Escape';

export function createInput(target = window) {
  const held = new Set();

  function onKeyDown(event) {
    if (MOVE_KEYS[event.code] || event.code === SWING_KEY || event.code === DIG_KEY || event.code === STATUS_KEY || event.code === INTERACT_KEY || ELIXIR_KEYS[event.code] || event.code === ESCAPE_KEY) {
      // Evita rolar a página com setas/espaço enquanto joga.
      event.preventDefault();
      held.add(event.code);
    }
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  function onBlur() {
    held.clear(); // janela perdeu o foco: solta tudo, evita tecla "presa"
  }

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('blur', onBlur);

  return {
    // Retrato atual: eixos somados das teclas seguradas + golpe.
    snapshot() {
      let moveX = 0;
      let moveY = 0;
      for (const code of held) {
        const dir = MOVE_KEYS[code];
        if (dir) {
          moveX += dir.x;
          moveY += dir.y;
        }
      }
      // O elixir apertado neste retrato (o nome dele), ou null: se
      // mais de uma tecla de elixir estiver segurada, vale a de
      // menor número — o controlador consome a borda uma vez só.
      let elixir = null;
      for (const code of Object.keys(ELIXIR_KEYS)) {
        if (held.has(code)) { elixir = ELIXIR_KEYS[code]; break; }
      }
      return {
        moveX: Math.max(-1, Math.min(1, moveX)),
        moveY: Math.max(-1, Math.min(1, moveY)),
        swing: held.has(SWING_KEY),
        dig: held.has(DIG_KEY),
        status: held.has(STATUS_KEY),
        interact: held.has(INTERACT_KEY),
        elixir,
        elixirHeld: {
          salamander: held.has('Digit1'),
          bear: held.has('Digit2'),
          horse: held.has('Digit3'),
        },
        escape: held.has(ESCAPE_KEY),
      };
    },
    destroy() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
      target.removeEventListener('blur', onBlur);
    },
  };
}
