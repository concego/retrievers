// character.js — A ficha do Buscador (fatia da criação de personagem).
// O registro { name, gender, avatar } que a tela de criação preenche:
// o nome livre, o gênero ('female' | 'male' — os valores do jogo
// antigo) e o avatar escolhido, que é quem decide qual conjunto de
// sprites o controlador carrega. A ficha vive SÓ na sessão:
// persistir é a fatia do save/load (o Carregar segue desligado até
// lá) — nada aqui toca em armazenamento.
// Os nomes e as descrições dos avatares são os textos aprovados pelo
// designer para a tela de criação: descrevem os SPRITES NOVOS (o
// conjunto de vistas desenhado pela Forge), não os retratos do jogo
// antigo. E
// o gênero mora SÓ na ficha: os sprites têm UMA versão por avatar —
// nenhuma descrição promete versão por gênero.

export const AVATARS = [
  {
    id: 'fox',
    name: 'Raposa aventureira',
    description:
      'Raposa de orelhas pontudas e cauda de ponta clara, de roupa verde-água e picareta a postos.',
  },
  {
    id: 'human',
    name: 'Humano confiante',
    description:
      'Pessoa de traje verde-azulado e detalhe laranja, cabelo curto e picareta na mão.',
  },
  {
    id: 'dwarf',
    name: 'Anão destemido',
    description:
      'Anão largo de barba castanho-avermelhada, peitoral claro e cinturão de fivela dourada.',
  },
  {
    id: 'canary',
    name: 'Canário explorador',
    description:
      'Canário de penas amarelas vivas, crista, bico laranja e asas dobradas nas laterais.',
  },
];

// Os padrões de abertura da criação (os do jogo antigo): a raposa
// escolhida e o gênero feminino.
export const DEFAULT_AVATAR = 'fox';
export const DEFAULT_GENDER = 'female';

// Uma ficha nova, nos padrões: quem confirma a criação a preenche.
export function createCharacter() {
  return { name: '', gender: DEFAULT_GENDER, avatar: DEFAULT_AVATAR };
}

// As informações de um avatar pelo id (a ficha guarda o id; a tela
// e futuras superfícies leem nome e descrição daqui).
export function avatarInfo(id) {
  return AVATARS.find((avatar) => avatar.id === id) || AVATARS[0];
}
