# Redefinição para tempo real — decisões de design (16/12/2026)

## O nome do jogo (decidido em 16/12/2026)

- O jogo se chama **RETRIEVERS** em inglês e **OS BUSCADORES** em
  português — deliberadamente NÃO é tradução literal: é o nome do
  ofício e da guilda em cada língua.
- As piadas oficiais do nome, para algum momento do jogo:
  - EN: "Yes, we are the Retrievers, and no, there are no dogs in
    the guild thus far."
  - PT: "Sim, nós somos os Buscadores, mas nossa busca não é bem
    espiritual, sabe?"

Registro da sessão de design de 16/12/2026, após a validação da arena em
tempo real no Tauri. Todas as decisões abaixo são do Anderson; onde um
padrão técnico foi assumido pelo assistente, está marcado como tal.
Isto substitui os conceitos de turno correspondentes do protótipo antigo
onde houver conflito.

Princípio permanente (correção do Anderson): o jogo é AUDIOVISUAL e
inclusivo — ele tem imagem e som, projetados juntos. O som nunca é o
jogo inteiro: é um dos canais, tão desenhado quanto o visual, para
quem enxerga e para quem não enxerga jogarem o mesmo jogo.

## Estado que motivou a redefinição

- A arena em tempo real (branch `feature/arena-tempo-real`) compilou via
  Tauri e abriu em janela desktop própria. Anderson validou jogando:
  combate lido pelo som funciona (passos, parede/caminho, anúncio de
  direção). Atacar o vazio para medir distância é técnica de spacing
  ("dar um confere"), não defeito.
- Cues de alcance separados e validados: runa aguda = inimigo no alcance
  E no arco à frente ("bate que pega"); som grave = inimigo no raio de
  contato, qualquer direção ("vai te encostar"). Um cue por significado.
- Ícones do Tauri, fonte do ícone e lockfiles (npm e Cargo) commitados
  pelo Anderson (`225225e`): o build é repetível.

## Conceito 1 — o custo do tempo

- Andar é grátis. Estamina cobra cavar e atacar.
- O resgate automático por estamina zerada MORRE como regra de sistema.
- No lugar: exaustão (consequência exata a calibrar: lento, sem
  cavar/atacar, vulnerável).
- O resgate vira ITEM comprável: um Truque do Armando (ver abaixo).
  Quando usado, tira o jogador de lá cobrando metade do lucro como
  pagamento. Punição automática vira decisão econômica.

## Conceito 2 — escavação (referência: minigame de escavação do Pokémon Reborn)

- Cavar ≠ bater: duas mecânicas, dois ritmos.
- Cavar = SEGURAR o Espaço sobre um ponto escavável (parede ou chão).
- O ponto escavável tem propriedades próprias, tipo HP/dureza: variação
  de quanto trabalho dá desenterrar cada coisa.
- A velocidade da escavação é governada pela EFICIÊNCIA da picareta.
- Pistas progressivas: conforme a cobertura sai, o jogo revela o que
  está enterrado aos poucos (no Reborn, o formato se desenha). Para
  quem joga ouvindo: sons de lasca que mudam conforme o material e o
  "descrever" ganhando detalhe em camadas.
- Golpe descuidado no item enterrado pode DANIFICÁ-LO: cavar rápido
  rende velocidade e risco; cavar em volta, com cuidado, extrai intacto.
  (Números finos — dano ao item, colapso de parede — a calibrar.)

## Conceito 3 — armadilhas em duas camadas

- Escondidas no ponto de escavação: as pistas progressivas também
  denunciam a armadilha; cavar com pressa dispara.
- Zonas no chão, depois de expostas: risco de posicionamento, lidas
  por aproximação (som/descrição), evitadas andando.

## Mapa de ações (escavação e combate)

- WASD/setas: andar. Ctrl direito: atacar (só combate).
- Espaço segurado: escavar — parede à frente ou chão sob os pés; o
  alvo é o ponto que está sendo mirado.
- Padrão técnico assumido pelo assistente (revisável): havendo parede
  escavável à frente E chão escavável embaixo, a parede tem prioridade.

## Conceito 4 — a saída (dungeon crawler clássico)

- A saída é um LUGAR que precisa ser achado.
- Ela pode estar: enterrada (escavar para revelar), trancada (precisa
  de chave) ou bloqueada (pedras/paredes removidas quebrando).

## Conceito 5 — quebrar × escavar

- Atacar (Ctrl direito) pedra, parede, caixote, barril etc. QUEBRA:
  abre caminho na hora, sem extração — o que estava enterrado se perde.
- Caixotes e barris são contêineres: quebrar é o jeito de abrir, e o
  conteúdo cai no chão.
- Escavar (Espaço) é o jeito lento e cuidadoso que preserva e informa.
- Dois verbos para o mesmo obstáculo: pressa ou patrimônio.

## Conceito 6 — inimigos e barulho (mescla de três modelos)

- Barulho É sistema: quebrar faz barulho alto e atrai inimigos num
  raio; escavar é discreto; passos, quase nada. Quebrar × escavar
  ganha a terceira dimensão: pressa, patrimônio e discrição.
- Inimigos territoriais: patrulham zonas e guardam pontos ricos.
- Andares com densidades diferentes: uns de exploração e leitura,
  outros com o combate como presença constante. Cada andar tem um
  temperamento.

## Armando, o Tatu (EN: Armando, the Armadillo)

- Quinto membro da guilda e LÍDER dela — e FUNDADOR: a guilda é dele.
  Mago aristocrata.
- Num mundo onde raças com traços de animais são normais, ele é
  peculiar pelo caminho inverso: virou meio-tatu numa tentativa falha
  de polimorfismo de uma bruxa — e leu o acidente como a oportunidade
  da vida dele. O mago é frágil por falta de treino físico; ele ganhou
  uma carapaça de brinde, que exibe com orgulho e mantém lustrosa.
- A bruxa NÃO tem importância pra ele: foi uma coisa que aconteceu,
  deveria ter sido ruim, não foi. A resposta dele foi invocar uma
  ilusão de um dragão pra pentelhar a vida dela — e seguir a vida
  dele, que incluiu fundar a guilda. Sem arco de vingança, sem trauma.
  Em algum momento do jogo ele comenta sobre ela, mas casualmente,
  como quem fala do tempo na mesa do café.
- A fundação: ele fundou a guilda SOZINHO, enquanto descobria as
  vantagens da nova forma. O raciocínio dele: se ele chegava onde as
  pessoas não conseguiam e lucrava com isso, dava pra ENSINAR outras
  pessoas a lucrarem também — até porque, honestamente, ele já é
  podre de rico. A guilda não nasce da necessidade dele de ganhar;
  nasce de ele poder bancar ensinar.
- Funções de jogo: treina o personagem, ensina skills, passa quests e
  vende pergaminhos — que ele chama de TRUQUES.
- O resgate é um Truque dele. Ele ensina, por exemplo, a desarmar
  armadilhas de origem mágica.
- Ensino distribuído: os outros membros também ensinam o que tem
  ligação com o ofício de cada um (Blake, o físico; Felix, o mágico;
  Wanda e Karha nas suas áreas).

## A guilda e o mundo

- Tese da guilda: seus membros são treinados para estar ONDE NINGUÉM
  QUER ESTAR — por motivos emocionais, financeiros, físicos etc.
  Campos de batalha pós-guerra, minas interditadas, ruínas esquecidas,
  florestas impenetráveis.
- Consequência estrutural: a mina é UM bioma entre vários, não o jogo
  inteiro. Cada tipo de lugar rejeitado é um ambiente com regras,
  riscos e temperamento próprios.
- Clientes: qualquer um que precise de um serviço inconveniente — um
  governante, um ricaço que só tem dinheiro e não consegue dar uma
  corridinha no jardim, um fazendeiro que conhece um desses lugares.
- Modelo de contrato: o cliente quer UM item específico; todo o resto
  que for encontrado é da guilda ("Eu só quero o rastelo encantado; os
  outros tesouros que encontrarem — e eu sei que vão — ficam pra
  vocês."). O item-alvo é a quest; o excedente é o motor de ganância
  e de risco de cada descida.

## Biomas: conjunto aberto

- Os biomas são VÁRIOS — pode ser praticamente qualquer coisa. Não
  há uma lista fechada: qualquer lugar onde ninguém quer estar pode
  virar missão (os exemplos dados — campo de batalha pós-guerra, mina
  interditada, ruína esquecida, floresta impenetrável — são instâncias,
  não o catálogo).
- Consequência de design: bioma não é um mapa desenhado à mão, é uma
  COMPOSIÇÃO dos sistemas que já existem — materiais de escavação com
  durezas e sons próprios, famílias de armadilhas (físicas/mágicas),
  temperamento e densidade de inimigos, regras de saída. Lugar novo =
  combinação nova do kit.
- KIT INICIAL (decidido): mina, campo de batalha e ruínas. A floresta
  impenetrável e outros lugares entram depois, pelo mesmo kit.
- O TUTORIAL é numa mina, e a mina é também o PRIMEIRO bioma jogável:
  é onde o jogador aprende escavar, quebrar, ler pistas e lutar.
- FÓRMULA BASE de todo bioma (invariante): algo para ESCAVAR,
  contêineres/obstáculos para QUEBRAR, coisas para ABRIR e interagir,
  ARMADILHAS e INIMIGOS. O que muda de um bioma pra outro é a mistura,
  os materiais e o temperamento — nunca o vocabulário de verbos do
  jogador.
- COMPOSIÇÃO = fórmula + RESKIN por encaixe: cada função tem a roupa
  do lugar. O contêiner quebrável que na mina é barril ou caixote,
  num castelo é um vaso, e assim por diante — mesma função, outra
  forma (e outros materiais, sons e resistências coerentes com ela).
- RESKINS do kit inicial (do Anderson):
  - MINA: rocha quebrável, caixa, barril, parede.
  - CAMPO DE BATALHA: destroços, carroça, tenda, esconderijo,
    caixote.
  - RUÍNA: vaso, urna, caixote, escombros, restos.
  - Há repetições entre biomas, e um conjunto UNIVERSAL que pode
    existir em todos: caixas, caixotes, baús.

## Missões: geradas e fixas

- As missões se classificam em SERVIÇOS (os contratos gerados, o
  ganha-pão) e CAMPANHA (as missões fixas, feitas à mão, que
  carregam a lore do mundo).
- A COMPOSIÇÃO de um mapa gerado é prevista — o cardápio do que
  pode haver nele (conteúdos, armadilhas, tesouros, saídas) é
  desenhado —, mas a LOCALIZAÇÃO de cada conteúdo é SORTEADA a
  cada geração: saber o cardápio não é saber onde cada coisa
  caiu. Os mapas do TUTORIAL são a exceção: fixos, feitos à mão,
  porque são aula. (Registro do Anderson no playtest completo
  das Fatias 1–3, 19/12/2026.)
- Os biomas dos serviços vêm ALEATORIAMENTE, com uma regra
  anti-repetição: no máximo DUAS incidências seguidas do mesmo
  bioma — a próxima sorteada deve variar. Para liberar a missão
  de campanha de um bioma, é preciso primeiro vir (e jogar) um
  serviço naquele bioma. Ex.: é preciso vir um serviço na floresta
  para poder jogar a missão do dragão na floresta. A campanha não é
  um menu linear: ela é destravada pelo trabalho comum.
- Exemplo canônico — a floresta da bruxa: uma missão fixa na floresta
  onde a bruxa mora. Explorando, o jogador dá de cara com o dragão
  correndo atrás dela. O jogador não sabe que ele é inofensivo; o
  personagem também não; a bruxa, menos ainda. O encontro se joga
  como um dragão de verdade.
- Ao voltar à guilda, o Armando abre o diálogo (texto do Anderson):
  "Ah, você viu o dragão? Bonito né? Garanto que para alguém que não
  fosse ciente da situação ele pareceria desconfortavelmente
  perigoso, mas cá entre nós, um segredo, é uma ilusão que deixei
  para a bruxa se divertir. Eu poderia ter empregado violência, de
  fato, mas acredito que assim é mais, engenhoso."
- Ou seja: a ilusão continua lá, anos depois, ainda perseguindo a
  bruxa. A "vingança" do Armando é uma peça pregada eterna — e o
  jogador a viveu por dentro antes de saber.

## A guilda como área navegável

- A guilda deixa de ser um menu gigante e vira uma ÁREA NAVEGÁVEL:
  o jogador anda pela sede (mesmo motor da mina), fala com os
  personagens nos seus postos e acessa o que precisa andando.
- ENTER é a tecla universal de interação: conversa, confirma coisas,
  abre baús, portas etc.
- Depósito pessoal na sede, em duas peças: o COFRE guarda dinheiro;
  o BAÚ guarda suprimentos e itens. O que está guardado está a salvo.

## Consequência da morte (indefinida no jogo antigo; definida agora)

- Morreu ("foi de base"), perde o que está CARREGADO no inventário
  (itens e dinheiro não guardados).
- O que está EQUIPADO fica (picareta, traje e o que estiver equipado).
- O que está no cofre/baú está safe — daí o hábito que o jogo ensina:
  guardar dinheiro e suprimentos antes de descer.
- O Truque de resgate do Armando é o seguro contra esse desfecho:
  sair antes, pagando metade do lucro, em vez de perder a carga toda.

## Save e o ritmo da missão (bancar ou seguir)

- O jogo SALVA SOZINHO ao visitar a guilda. Não há save manual nem
  save no meio da missão.
- Uma missão é um mapa de vários níveis. A cada mudança de nível, o
  jogador PODE voltar à guilda (salva, guarda, se reequipa) — ou
  seguir sem salvar.
- Seguir sem salvar AUMENTA A QUALIDADE DO LOOT dos níveis seguintes,
  mas acumula risco: o que não foi bancado na guilda está em jogo
  (e a morte cobra a carga do inventário, como definido acima).
- A decisão recorrente do jogo é: bancar o que já ganhou ou apostar
  mais um nível pela qualidade do que vem?

## Características do personagem e crescimento

- Ficha base — Corpo: Vida, Estamina, Velocidade de movimento.
  Ofício: Eficiência de escavação, Dano de ataque, Defesa (o traje).
  Carga: Mochila.
- Mochila inicial: 8 espaços (a antiga, 5, era apertada demais).
  TESOUROS ocupam espaço no inventário: carregar tesouro compete com
  carregar suprimento, e é aí que mora a decisão de campo.
- Karha ensina AVALIAR: com a skill, o jogador avalia o tesouro na
  hora, ainda na mina, e decide se vale o espaço ou se é melhor
  procurar outro. Sem ela, o valor de um tesouro só se descobre na
  guilda — a skill transforma triagem em decisão informada.
- Crescimento HÍBRIDO, em duas moedas: o personagem precisa de
  EXPERIÊNCIA para poder aprender e de DINHEIRO para pagar para
  aprender. XP (ganho nas missões) destrava a elegibilidade; moedas
  pagam quem ensina — sempre alguém da guilda, cada um na sua área
  (Armando, skills e o mágico dele; Blake, o físico; Felix, o mágico
  de equipamento; Wanda e Karha nas suas). Sem as duas moedas, não
  aprende: experiência sem dinheiro não paga o mestre, dinheiro sem
  experiência não tem o que ser ensinado ainda.

## Avatares: diferenciação além do visual

- Os 4 avatares (raposa, humano, anão, canário) têm UM traço-
  assinatura cada — ênfase de estilo, nunca escadinha de atributos
  (nada de "escolha certa"):
  - RAPOSA — Ouvido fino: passos e sons de inimigos audíveis de
    mais longe.
  - ANÃO — Braço de pedra: mais força de escavação contra rocha e
    parede.
  - CANÁRIO — Sentido de perigo: aviso prévio de armadilha escondida
    e de ar ruim (o canário da mina, neste mundo, é uma pessoa).
  - HUMANO — Versátil: aprende skills com desconto de XP.

## O protagonista

- A clássica história do aventureiro que era "abusado demais pra ser
  um cidadão comum, e pouco épico pra ser um herói". Soube da guilda —
  os caras que fazem o trabalho sujo, mas não são vistos como os
  sujeitos sobre quem as pessoas cantam — e entrou pra ela.
- Vale como arquétipo de fundo de qualquer personagem criado pelo
  jogador: nem cidadão, nem herói — gente da guilda.

## Números v1 — escavação (aprovado)

- Fórmula: tempo = dureza do alvo ÷ força de escavação.
- Picareta inicial sem treino: força 10/s. Treino/melhoria: +25% por
  nível.
- Dureza do alvo padrão por faixa de profundidade: 40, 60, 90, 135
  (+50% por faixa).
- Sensação-alvo: no nível certo, ~4,0s por ponto padrão; uma faixa
  atrás, 6,0s; duas faixas atrás, 9,0s (soft gate); acima do alvo,
  acelera abaixo de 4s.

## Números v1 — combate (aprovado)

- Proporções da arena (validadas jogando), escala ajustada: dano 1
  com picareta era pouco; a proporção ficou, os valores subiram.
- Dano do golpe base: 10. Inimigo básico (Slime): 30 de vida =
  3 golpes. Vida do jogador: 100. Dano de contato do básico: 12 =
  aguentar ~8 encostadas. Ritmo do golpe: 0,35s.
- A arena mantém os valores dela até a fatia de integração, quando
  passa a usar esta escala.

## Números v1 — energia (provisório: validar jogando)

- Total: 100. Cavar: 5/s (ponto padrão de 4s = 20; cinco pontos com
  a barra cheia). Golpe: 4 por golpe. Recuperação: parado, 12/s após
  1,5s sem gastar. Exausto a 0: sem cavar/atacar e lento até voltar
  a 30 (o segundo fôlego).
- Status: bom no papel; a palavra final é do teste jogado, como tudo
  neste projeto.

## Números v1 — economia (aprovado)

- Âncoras do Anderson: "profundidade" é o nome da DIFICULDADE do
  mapa (a progressão não é vertical); um nível comum, sem tesouros
  raros nem modificadores excepcionais, rende 20–40 moedas. Melhorias
  e equipamentos novos são compra PLANEJADA: nem troco, nem moagem
  eterna — e quem conhece combinações boas anda mais rápido.
- Derivados: consumível básico 10–15; melhorias por nível 60 / 120 /
  220 / 380; skill nova 80–150 (mais o XP de elegibilidade); Truque
  comum 40–100; Truque de resgate 150; equipamento novo 250–500.
  Missão comum (3–5 níveis) rende ~90–180 em loot vendido, mais o
  pagamento do contrato.

## Skills: núcleo fixo + gerador com gramática

- Cada membro tem SKILLS-NÚCLEO fixas, escritas à mão — a identidade
  de quem ensina (Avaliar, da Karha; desarmar armadilhas mágicas, do
  Armando). Essas se assinam, não se geram.
- Fora do núcleo, um GERADOR compõe skills a partir de peças
  aprovadas do domínio de cada membro: verbo do jogo + alvo +
  condição + magnitude sorteada dentro de faixa balanceada.
- Regra de ouro: o gerador nunca inventa vocabulário novo — só
  combina o que já existe no jogo. Assim toda skill gerada é
  balanceável (peças têm custo e faixa conhecidos) e jogável pelo som.
- O modelo casa com o estoque rotativo (a oferta de ensino muda a
  cada visita) e com a reserva (dá pra reservar a skill gerada
  perfeita pra sua build).
- Tamanho sob controle: NÃO há uma gramática por personagem. Há UMA
  gramática compartilhada (verbos, alvos, condições e magnitudes
  globais) e cada membro tem só um FILTRO DE DOMÍNIO, de uma linha —
  que pode crescer com o tempo:
  - Blake (metal/força): golpear, quebrar, empurrar, resistir ·
    inimigos, obstáculos, metal.
  - Wanda (ervas/cuidado): coletar, regenerar, resistir ·
    ingredientes, vida, energia, venenos.
  - Felix (invenção/sentidos): enxergar, detectar, abrir ·
    escuridão, mecanismos, contêineres.
  - Karha (valor): avaliar, carregar, negociar · tesouros, mochila,
    preços.
  - Armando (ilusão/magia): atrair, desarmar, enganar · inimigos,
    armadilhas mágicas, atenção.
- O gerador é camada posterior: as skills-núcleo sustentam a
  primeira versão jogável sozinhas.

## Skills-núcleo dos membros (uma assinatura de cada)

- KARHA — AVALIAR: avaliar um tesouro em campo, sem ter que levá-lo
  à guilda.
- WANDA — COLETAR: coletar ervas e outros ingredientes nos locais
  onde fizerem sentido. Consumir ingredientes crus equivale a buffs
  de efeito REDUZIDO (ex.: regeneração de energia) — a versão de
  campo, mais fraca, do que a Wanda prepara direito.
- BLAKE — ATAQUE PODEROSO: +30% do dano da arma equipada, com chance
  de empurrar o inimigo para trás.
- FELIX — OLHO DE GATO: enxergar no escuro sem usar fonte de luz.
  (Implica o sistema de escuridão: há lugares escuros, e fonte de
  luz é um recurso — a menos que se tenha os olhos dele.)
- ARMANDO — OURO DE TOLO: cria no chão algo brilhante e sem valor,
  que ATRAI inimigos por um tempo. Isca e distração: conversa direto
  com o sistema de barulho/atenção dos inimigos.

## Truques do Armando — primeiros da lista

Pergaminhos de uso único. A RÉGUA dos Truques (correção do Anderson):
truque é utilidade ESTREITA, de um alvo só — nunca um interruptor que
desliga um sistema inteiro (nada de desligar o barulho, a exploração
ou o risco de cavar), e nunca a skill de outro membro em versão
alugada. Os três abaixo são a prateleira por enquanto:

- IDENTIFICAR: revela detalhes sobre itens mágicos.
- RESGATE: leva de volta à guilda ao custo de metade do lucro
  (o seguro já definido no Conceito 1, agora com nome e prateleira).
- FANTASMA: permite atravessar um obstáculo sem quebrá-lo — sem
  barulho, sem perder o que houver nele, sem deixar caminho aberto.

## Energia (ex-estamina)

- "Estamina" passa a se chamar ENERGIA: um recurso só, que cobre
  habilidades físicas E mágicas. Os números v1 da tabela abaixo
  valem para energia, sem mudança de valores.

## Lojas dos NPCs: estoque rotativo e reserva

- A cada visita à guilda, o inventário à venda dos NPCs é NOVO
  (estoque rotativo): voltar à sede é também ver o que chegou.
- Exceção: o jogador pode pedir para RESERVAR um item — reservado,
  ele espera em vez de girar com o estoque. Manter a reserva custa
  TAXA de 10% do preço do item a cada duas visitas à guilda ("uma
  babaquice controlada", nas palavras do Anderson); não pagou no
  marco, a reserva cai e o item volta a girar.
- Limite: UMA reserva por vez. "Já tamo sendo gente boa."

## Tutorial — parte 1: as boas-vindas (roteiro do Anderson)

- Pós-criação do personagem: o personagem está na guilda. Armando se
  apresenta, apresenta os demais e dá as boas-vindas; os demais
  também cumprimentam o jogador, cada um na sua voz:
- WANDA: acolhedora — recebe o jogador como se fosse da família.
- BLAKE: forte e animado — diz que o que o metal puder fazer, ele
  aprende para ajudar a guilda.
- KARHA: faz um trocadilho — diz que vê um futuro BRILHANTE para o
  jogador.
- FELIX: diz que os gatos podem ser curiosos porque têm muitas vidas,
  mas que o jogador pode ser curioso porque as invenções dele vão
  ajudar. (Traço felino confirmado no Felix.)
- (Continuação do roteiro vem do Anderson em seguida.)

## Tutorial — parte 2: a mina de treinamento

- Armando anuncia que vai levar o jogador à mina de treinamento, e o
  tutorial começa nela.
- Ele entrega ao jogador UMA poção de vida e UMA de estamina.
- Armando acompanha por mensagens diretas ao jogador, instruindo
  passo a passo ("aperte Espaço para cavar", etc.).
- PRIMEIRO NÍVEL: só escavar até achar a saída — sem paredes e sem
  inimigos ainda. Uma mecânica por vez, na ordem do jogo.

## Tutorial — parte 3: risco, recompensa e o segundo mapa

- Depois da saída do nível 1, Armando explica "as peças que a sorte
  prega": quanto mais risco se corre, melhor tende a ser a
  recompensa — mas um bom BUSCADOR sabe quando não querer arriscar
  as suas. (Buscador é o nome de quem faz esse ofício: é o que o
  jogador é.) É a aula do bancar-ou-seguir, dada como filosofia antes
  de virar sistema.
- SEGUNDO MAPA: entram paredes, obstáculos e contêineres — tanto os
  quebráveis quanto os interativos. Os verbos quebrar e abrir se
  apresentam aqui.

## Tutorial — parte 4: o exame (mapa final)

- Armando avisa que o jogador precisará de fibra para encarar o
  poderoso guardião do tesouro — que, no caso, é algo INVOCADO pelo
  Felix que nem o próprio Felix sabe o que é: o último não resistiu
  à empolgação do último aventureiro. (O Felix tentou explicar que
  um Buscador não é bem um aventureiro, mas enfim...)
- O jogador explora o local: um REMIX dos tutoriais anteriores,
  desta vez SEM pausa para explicação — é o exame.
- No fim: uma SLIME GRANDE (o "guardião"), um BAÚ e uma CHAVE para
  abrir a porta de saída — combate, interação e saída trancada,
  juntos, sem ninguém segurando a mão.
- Ao concluir, Armando volta para a guilda e explica os sistemas:
  upgrades, skills, lojas etc. Os meta-sistemas são ensinados DEPOIS
  do exame de campo, na sede.
- As fases do tutorial (mapas 1–4) tocam o TEMA do jogo antigo
  (level-theme.wav) em loop — porte da música em 20/12/2026: uma
  presença contínua que não reinicia nas transições nem para nos
  diálogos/minigame, com os volumes (música 35, efeitos 70) das
  preferências do jogo antigo.

### O exame IMPLEMENTADO (20/12/2026) — o mapa 4, como construído

O mapa 4 (16×12, encadeado depois do mapa 3) é o remix acima,
cobrando cada sistema uma vez, sem aula:

- ENTRADA (oeste): a mancha de chão — moedas, UM elixir e a
  armadilha de dano. O elixir é o do CAVALO e é ACHADO cavando,
  não entregue: o exame não tem kit do Armando (elixires zerados
  ao entrar; vida e energia restauram, como entre os mapas).
- ATALHO × CAMINHO LONGO (Muro A, coluna 5): a parede quebrável
  na linha 5 é o atalho; a passagem aberta no sul (linha 9) é o
  caminho longo, com caixas e um barril na faixa do meio (12 e 15
  moedas; uma caixa vazia) — risco × recompensa do mapa 2.
- ROCHAS (faixa do meio, norte): linha de muro com respaldo —
  três rochas, uma com moedas e duas vazias; cavada vira alcova.
- O SÍTIO (leste, norte): tesouro tier 1 FORA da rota, com moedas
  e uma vazia ao lado — recompensa opcional de quem explora.
- A SITUAÇÃO (rota sul do leste): a mancha na rota da sala do
  guardião esconde o VENENO — cavou, a área 3×3 fica tóxica por
  20s na boca da sala. O elixir do cavalo achado na entrada é a
  ferramenta; esperar o ar clarear é a outra decisão.
- A SALA DO GUARDIÃO (leste, sul): o SLIME GRANDE, o BAÚ e a
  PORTA TRANCADA, juntos no fundo do mapa. O POSTO do guardião
  é a célula AO LADO do baú (12,10 — apresentação do guardião,
  20/12/2026): ele guarda o baú de corpo presente, e não dá
  para saqueá-lo sem enfrentá-lo.

LORE E ESCALA (Anderson, 20/12/2026): o guardião NÃO é uma slime
comum — é uma slime MAIOR, INVOCADA PELO FELIX para o exame (daí os
60 de vida contra os 30 da slime básica dos números v1). E as
armadilhas do tutorial são a versão mansa: ELAS VÃO PIORANDO depois
do tutorial. Consequência de balanceamento, decidida: no tutorial, a
zona de veneno (20s × 3/s = 60 de orçamento total) é AMACIADOR contra
o guardião, não ferramenta de matar — matar com veneno é coisa das
armadilhas piores de depois.

COMBATE (porte da arena validada, números v1): o guardião tem o
ciclo de pulos da arena (pausa 0,7s / avanço 0,6s a 2,4 u/s,
passo sonoro a cada 0,9u) e DORME até o Buscador entrar no
alcance da vista dele (9u — ele guarda a sala, não o mapa). Corpo
grande (raio 0,7), 60 de vida = 6 golpes de 10 (provisório: é o
guardião; o slime básico dos números v1 tem 30). O golpe (Ctrl
direito, ritmo 0,35s, custo 4 de energia) procura o alvo por UMA
régua só: o de centro mais próximo dentro do alcance — objeto
quebrável ou o slime (o alcance dele soma o raio do corpo: a
picareta acerta a borda), sempre com linha de visão. Contato:
12 de dano, com o fôlego de 0,8s da arena. A apresentação e os
cues são os da arena, na língua da mina: o slime é anunciado ao
entrar em vista, com a direção pelos OITO VENTOS DO MAPA;
rangeCue quando ele entra no alcance do golpe; dangerCue
quando entra no raio de contato (mais a margem). Os sons são os
da arena (enemyStep espacializado no ouvinte relativo ao mapa,
enemyHit, enemyDied).

MORTE: o dano de COMBATE pode zerar a vida (o piso de 1 continua
valendo para armadilha e ambiente — situação de tutorial não
mata, o guardião mata). Cair no exame é REPROVAR: o mapa
recomeça do zero (vida, energia, guardião, baú e porta como
nasceram), com o anúncio "Você caiu. O exame recomeça." Nenhum
outro sistema de penalidade existe ainda.

A CHAVE E A PORTA: o baú da sala do guardião guarda A CHAVE
(abrir anuncia a chave e levanta state.hasKey; o H ganha a linha
"Chave: sim/não"). A porta de saída nasce TRANCADA: o Enter ao
lado dela sem a chave dispara 'door-locked' — o anúncio
"Trancada. Precisa de uma chave." e a fechadura soando o WAV de
toque de metal (bump-metal) na posição da porta, reusado como
ele é, sem distorcer nada. Com a chave, o Enter destranca
('door-unlocked') e abrir conclui o exame. O cadeado é desenhado
como um quadrado dourado no painel da porta enquanto ela está
trancada; o slime é um blob verde grande — arte placeholder
declarada, como todo o visual desta fase.

DIÁLOGOS: só dois — a abertura do Armando (avisa do guardião,
só mundo) e o fechamento ao concluir. As linhas atuais são
PLACEHOLDERS MÍNIMOS de propósito: a voz definitiva do Armando
é uma fatia própria do designer, e ninguém inventa a
personalidade dele aqui. E o exame NÃO tem diálogo de instrução
nenhum: entrar no mapa 4 aposenta os tópicos de lição da sessão
(porta, armadilha, sítio) — nem a lição do sítio aparece: o
minigame do exame abre direto.

A MÚSICA DA LUTA (apresentação do guardião, 20/12/2026): o
designer pediu uma boss fight de verdade — quando o guardião
aparece, o tema muda. Ele ouviu dois candidatos compostos no
Genny para a luta e atribuiu: o **candidato D** (implacável,
Ré menor, 150 BPM) é O TEMA DESTA LUTA (boss-theme; receita em
prototype/audio/specs/boss-theme.json); o **candidato E**
(ameaçador, Lá menor, 132 BPM) ficou RESERVADO para um boss
mais sombrio no futuro (dark-boss-theme — ativo guardado com a
atribuição registrada, NÃO ligado a nada ainda). A troca usa o
canal de faixas da tela inicial, em corte seco: a simulação
emite 'enemy-woke' UMA vez, na primeira entrada do Buscador no
alcance da vista do guardião (o despertar que já ligava o ciclo
de pulos), e o controlador troca para o tema do boss; quando o
guardião CAI ('enemy-died'), volta o tema das fases; se o
Buscador cai, o recomeço do exame também restaura o tema das
fases; e concluir o exame sem matar o guardião (chave + corrida
até a porta) encerra a luta do mesmo jeito — o tema do boss
não fica tocando sobre o encerramento. (O ciclo de despertar
se repete com a volta ao posto — 'enemy-woke' a cada despertar,
'enemy-slept' ao retomar a guarda: ver a seção seguinte.)

### O comportamento da guardiã — guarda a área (20/12/2026)

Motivação (do playtest do Anderson): acordada, ela "foi viver"
— perseguia até o Buscador sair da vista e congelava onde
estava, longe do posto, e o baú ficava saqueável sem
enfrentá-la, furando a promessa desta seção. Nas palavras
dele: *"O papel dela é guardar a área, ela não tem culpa de
ser meio lenta. É tipo brincar de pega: se ela não estiver
ocupada que nem louca te perseguindo, ela volta pro baú; e se
você pegar a chave, tem perdão não, ela liga o modo kill kill
kill. Se quiser fugir, você atrai ela, e volta correndo antes
dela."*

A máquina de estados (`updateEnemy`, mine-sim.js):

- **DORMINDO** no POSTO (12,10) — como nasce.
- **PERSEGUINDO**: Buscador dentro da vista (9u) — o ciclo de
  pulos mira o Buscador, como sempre.
- **VOLTANDO**: acordada, sem o Buscador à vista e sem a chave
  tomada, o alvo do ciclo vira o POSTO; encostando nele
  (SLIME_POST_ARRIVE = 0,15u), ela **DORME DE NOVO**
  ('enemy-slept') e o despertar REARMA. A música acompanha o
  ciclo: 'enemy-woke' levanta o tema do boss a cada despertar;
  'enemy-slept' devolve o tema das fases — a ida e a volta da
  guarda se ouvem na trilha.
- **MODO KILL**: pegar a chave do baú (com ela viva) liga o
  modo na hora — sem limite de vista, sem volta ao posto, sem
  dormir de novo: perseguição contínua até o nível acabar (a
  conclusão ou a queda de um dos dois). Pegar a chave com ela
  dormindo (na surdina) acorda ela direto no modo kill: o
  'enemy-woke' sai do próprio abrir do baú.
- Os números NÃO mudam (o ciclo de pulos, 2,4 u/s, contato 12,
  60 de vida): ela é meio lenta de propósito — fugir dela é a
  corrida de atraí-la para longe e voltar correndo antes que
  ela retome o posto, como o designer descreveu.

A DEFLEXÃO DE QUINA dela (a dependência declarada da fatia): o
avanço ganhou a mesma deflexão do Buscador (contactInfo,
contato só por vértice → o passo projetado na tangente do
canto), valendo em todos os estados — sem ela, ela agarraria
nas quinas ao voltar (a investigação tinha provado os
travamentos: a quina do baú, a da boca leste da sala, a da
rocha (6,3)). A janela da procura é UM PASSO mais larga que a
do Buscador (o avanço dela é tudo-ou-nada e pode parar um
passo curto do contato exato; o contato MAIS PRÓXIMO continua
mandando — face encostada vence quina distante). Face segue
parando ela seco, e o rastejo assintótico ao longo da parede
segue sendo o jeito dela de insistir: é o personagem.

Limite conhecido (medido, registrado, NÃO corrigido nesta
fatia): bolsões de DUAS faces ainda podem prendê-la numa volta
longa — o caso medido é o vão entre o Muro B e a caixa (9,9),
ao voltar de oeste do Muro B: as duas faces são os contatos
mais próximos dela e a quina entre elas nunca entra na janela
da deflexão; ela fica acordada fora do posto nesse canto (e o
tema do boss não desce). Nas rotas da sala do guardião — o
pega-pega do desenho — o ciclo está íntegro. Sair de bolsão
assim pede seguir-parede de verdade: decisão futura do
designer.

## Números v1 — skills e Truques (aprovado)

- Energia das skills-núcleo: Avaliar 3 por uso; Coletar 5 por coleta;
  Ataque Poderoso 12 por golpe; Olho de Gato 8 para ativar + 1/s
  enquanto ativo; Ouro de Tolo 20 por conjuração.
- Preços dos Truques: Identificar 40; Fantasma 80; Resgate 150.

## Fatia 1 VALIDADA jogando (16/12/2026, noite) — regras finais da mina de treinamento

- ESCAVAÇÃO POR TOQUE (não segurar): um aperto de Espaço começa a
  cavar o spot e o processo continua sozinho; outro aperto, ou andar,
  interrompe. Motivo: segurar a tecla inunda o NVDA de input repetido
  e o anúncio do resultado não é lido. O progresso parcial PERSISTE
  na célula (buraco pela metade continua pela metade ao retomar).
- O nível é ESPAÇO ABERTO com ÁREAS ESCAVÁVEIS delimitadas (não um
  maciço sólido — isso virava moagem). A área se anuncia nos dois
  canais: destaque visual e passo com som de terra ao pisar; um
  farfalhar curto confirma a célula escavável ao entrar nela.
- PAREDE NÃO DESLIZA: bateu, parou nos dois eixos; o jogador vira e
  segue. (Deslize desmontava o mapa mental de quem lê pelo som.)
- ACHOU, ANUNCIA; NÃO ACHOU, SILÊNCIO: se a escavação render alguma
  coisa, o jogo anuncia o achado; se não render, a AUSÊNCIA de
  mensagem é a informação — nada de "você não achou nada" repetido.
- Saída revelada tem farol sonoro (bip curto periódico, espacializado)
  para ser reencontrada pelo ouvido. Chão já escavado tem passo oco
  próprio. Todos os sons novos nascem de receitas Genny próprias —
  NUNCA distorcer/repitchear WAV já gerado (regra do projeto).
- Com isso, o tutorial do Armando (mina de treinamento, nível 1)
  está CONCLUÍDO e validado. Próxima fatia natural: o mapa 2 do
  tutorial (paredes, obstáculos e contêineres quebráveis/interativos).

## Fatia 3 IMPLEMENTADA (19/12/2026) — o mapa de sistemas

O tutorial ganhou um mapa ANTES do exame (o remix virou a parte 5):
o mapa 3 ensina o que faltava — escavação com conteúdo, armadilhas
e o minigame de tesouro. O exame (combate + chave) vem depois dele.

### Escavação com conteúdo (chão e parede)

- Células escaváveis escondem CONTEÚDO, invisível até a escavação
  terminar: moedas (3 + 0..5, a faixa do jogo antigo), um elixir,
  uma armadilha, um sítio de tesouro, ou nada. Achou, anuncia; não
  achou, silêncio — a regra validada na Fatia 1.
- PAREDE também se escava: a ROCHA é uma célula de parede escavável
  com o mesmo verbo (Espaço em toggle), encostado nela, dureza 60
  (o chão é 40). Prioridade: chão escavável sob os pés ganha da
  rocha à frente. Rocha cavada vira ALCOVA pisável na linha do muro
  (decisão do assistente, sinalizada para veto do Anderson).
- A pista passiva do jogo antigo NÃO entrou nesta fatia.

### Armadilhas redesenhadas (decisão do Anderson)

Armadilha não é evento instantâneo: é uma SITUAÇÃO COM DURAÇÃO, e
o elixir pareado é uma DECISÃO ESTRATÉGICA dentro dela — nunca um
tapa-buraco. Disparam ao fim da escavação da célula que as esconde:

- DANO: 18 instantâneos. A simples continua simples.
- FOGO: explosão de 14 e a área 3×3 FICA QUEIMANDO por 20s (7 de
  vida/s dentro dela). Na metade (10s), o fogo DESTROI o conteúdo
  do que ainda estiver por cavar na zona — a corrida para salvar o
  vizinho, gastar a salamandra ou dar a volta são as decisões.
  Conteúdo destruído que o tremor já tinha revelado é anunciado;
  o resto queima em silêncio.
- VENENO: a área 3×3 fica TÓXICA por 20s (3 de vida/s dentro dela).
  Sair e esperar, dar a volta, ou cruzar com o elixir do cavalo.
- GELO: as 8 vizinhas ficam CONGELADAS por 30s. Célula congelada
  não cava sem o efeito do urso, e pisar nela drena 4 de energia/s
  (o traje segura o congelamento, não o esforço). O elixir do urso
  age no JOGADOR — é o efeito dele que destrava a escavação.
- TREMOR: a onda se espalha pelas 8 vizinhas UMA A UMA (0,35s por
  célula, em ordem horária): 10 de dano se o Buscador estiver na
  célula alcançada, REVELA o conteúdo das células que alcança
  (anunciado com a direção) e DETONA (0,3s depois) as armadilhas
  que alcançar — tremor é detonador em cadeia.
- No tutorial, dano de armadilha/ambiente tem PISO de 1 de vida
  (ainda não há sistema de morte; o corte é silencioso).

### Zonas e terreno: o mundo se aplica ATRAVÉS das características

Regras do Anderson (20/12/2026), nascidas do playtest do exame:
ele tentou ATRAIR a guardiã para a zona de veneno e descobriu
que ela só levava dano da picareta — "zonas machucam todo
mundo, inclusive a slime".

- **As ZONAS persistentes (fogo e veneno) machucam TODA
  criatura** parada dentro delas, nas mesmas taxas do Buscador
  (fogo 7/s, veneno 3/s). O dano da criatura corre pelo MESMO
  caminho do golpe (`hurtEnemy`): morrer na zona é cair como
  outro qualquer — 'enemy-died', som de morte na posição e a
  música de volta ao tema das fases. Atrair o guardião para a
  zona é, portanto, estratégia legítima — e a IA dele NÃO
  aprende a desviar: ele pula atrás do Buscador através da
  zona, que é o que faz a isca funcionar. O acerto da zona na
  criatura se ouve com freio de ~1/s (o ponto a ponto seria
  metralhadora).
- **O princípio geral: características medeiam o mundo.**
  Criaturas e personagem têm CARACTERÍSTICAS — natureza
  elementar/de habitat e equipamento — e os sistemas do mundo
  (zonas, terreno) se aplicam ATRAVÉS delas, nunca por caso
  especial de espécie. As instâncias vivas:
  - o Buscador, de **TRAJE** (`player.traits.suit`): em chão
    congelado NÃO congela — o traje segura o frio e o preço
    vira a drenagem de energia de sempre;
  - a criatura **não nativa do gelo** em chão congelado:
    **CONGELA** — imóvel (sem pulo e sem dano de contato)
    enquanto o chão sob ela estiver congelado; descongelou,
    retoma. Congelar, por enquanto, é SÓ imobilizar: nenhum
    dano extra;
  - a criatura **nativa do gelo** (`traits.iceNative`): imune
    ao congelamento, pela MESMA checagem — um inimigo de gelo
    futuro nasce com a característica e passa pela mesma porta.
- **Fora da regra (inalterados, de propósito):** as explosões
  das células-armadilha (disparam ao CAVAR — a slime não cava),
  a onda do tremor e a drenagem de energia do gelo (que é
  esforço, o custo do traje — não dano de criatura).

### O mapa de som das armadilhas (fase 2, 20/12/2026)

Decisão do Anderson: *"os sons de dano das armadilhas deveriam
ter sons próprios, e um indicador sonoro personalizado como tem
na de fogo, que por sinal ficou muito bom"*. O inventário da
fase 1 mostrou o tamanho do buraco: TODO dano de armadilha/
ambiente caía num hurt genérico único (o mesmo arquivo do
contato e da morte), o dano de zona no guardião caía no som da
picareta (enemyHit — a mentira que lia como "alguém batendo
nela, procurando o agressor"), o indicador do veneno era o som
de disparo reusado baixinho, e o GELO era silêncio total. Os
candidatos foram compostos no Genny, audicionados e aprovados
por ele (o dano do veneno é a variante B, o chiado ácido; a A,
das bolhas, foi descartada). O mapa vigente — disparo /
indicador enquanto ativo / dano:

| Armadilha | Disparo | Indicador | Dano |
|---|---|---|---|
| FOGO | trap-fire | fire-crackle (o crepitar, ~0,45s no centro da zona) | fire-damage — labareda curta: queimar, não bater |
| VENENO | trap-poison | poison-zone — borbulhar tóxico (~2,5s no centro da zona) | poison-damage — chiado ácido com micro-bolhas |
| GELO | trap-ice | ice-zone — vento frio baixo + sininhos cristalinos (no centro da área congelada) | — (o gelo não tira vida: no Buscador drena energia; na criatura CONGELA — e o instante de congelar tem o tique ice-freeze, uma vez por transição, na posição dela; o degelo é silêncio) |
| TREMOR | trap-tremor | — (é onda, não zona) | tremor-damage — baque grave: o chão acertando pelo corpo |
| DANO | — (o disparo É o acerto) | — (instantânea) | damage-trap-hit — estalo de mecanismo e a mordida: a máquina primeiro |

As regras da fiação:

- **O dano roteia PELA CAUSA**: a simulação emite a causa nos
  eventos (`zone-damage` e `enemy-zone-damage` com
  `cause: 'fire'|'poison'`) e o controlador escolhe o timbre
  por ela. **Um timbre por tipo serve às duas vítimas**
  (Buscador e guardião) — a espacialização e a distância
  fazem o resto. Zona NUNCA mais é enemyHit.
- **O acerto da armadilha de dano só soa quando acerta**:
  detonada em cadeia no vazio, nenhum som de acerto — quem
  conta é o anúncio (antes o hurt genérico soava até no
  disparo longe, mentindo um ferimento que não houve).
- **O gelo ganhou presença**: enquanto houver célula
  congelada, o indicador venta no centro da área congelada,
  no mesmo padrão de família do crepitar e do borbulhar
  (temporizador periódico, posição na área). Sem célula
  congelada, silêncio.
- **Combate não mudou**: contato da slime, morte do Buscador
  e golpes seguem com as vozes que já tinham (o hurt genérico
  continua sendo a voz do contato e da queda — o que ele não
  é mais é a voz das armadilhas).

### Elixires

- Estado: contadores por tipo; o mapa 3 nasce com o KIT do Armando
  (1 de cada). Teclas 1/2/3 bebem salamandra/urso/cavalo; efeito de
  15s; beber sem estoque ou com o efeito já ativo é recusado sem
  gastar. H anuncia contadores e o efeito ativo com os segundos
  restantes. Salamandra anula o fogo (explosão e zona), urso
  destrava o gelo e anula a drenagem, cavalo anula o veneno.
- AS TECLAS FIXAS 1/2/3 SÃO PLACEHOLDER DO TUTORIAL (registro do
  Anderson no playtest da Fatia 3): isso NÃO representa o jogo
  final. No jogo final, os elixires moram no INVENTÁRIO, e é o
  JOGADOR quem atribui os próprios atalhos para eles — como os
  atuais 1, 2 e 3, se ele quiser. A fatia do inventário substitui
  a ligação fixa pelas atribuições do jogador.

### O minigame de desenterrar (Conceito 2, implementado)

- A célula-sítio (tier 1–3 = comum/incomum/raro) abre o minigame:
  grade 4×4 no chão, 4×3 na parede; cada ponto tem camada 2/1/0; a
  peça ocupa tier+1 pontos conexos. O mundo PAUSA durante o
  minigame.
- Cavar ponto comum: perde a camada dele e faz a camada dos pontos
  da peça vizinhos (ortogonais) cair em 1 — expor cavando EM VOLTA.
  Cavar a peça sob camada grossa: só afina, com o tique metálico de
  aviso. Cavar a peça sob camada fina ou exposta: PANCADA — a peça
  perde 25% do valor e o colapso sobe 25 (cavada comum sobe 8).
- Colapso em 100: no chão, o sítio é soterrado e o tesouro se
  perde; na parede, desmorona sobre quem cava (15 de dano).
  Extração (todos os pontos da peça em camada 0) paga o valor que
  sobrou. Esc abandona com o sítio intacto; recavar reentra.
- REGRA DE TIER (anti-desgaste, do Anderson): se o nível da
  picareta for MAIOR que o tier do tesouro, não há minigame —
  extração direta pelo valor cheio da raridade (comum 10–15,
  incomum 25–35, raro 60–80). O minigame fica para o tier do seu
  nível para cima. (A picareta é nível 1 fixo nesta fatia.)
- As dicas são sonoras: a cavada muda com a camada, o tique
  metálico denuncia a peça sob a fina, a trinca denuncia a pancada
  e o brilho exposto toca com pan na coluna do ponto.

### O mapa 3 (fixo, em bolsões)

Entrada (kit) → bolso do chão (moedas/dano/vazia) → bolso da rocha
(urso/tremor/moedas nas rochas do muro) → bolso do fogo (fogo com o
elixir do cavalo e moedas na zona) → bolso do gelo (gelo ao lado
das moedas congeláveis) → bolso do veneno (a mancha na rota da
porta) → o sítio garantido tier 1 → a porta de saída (regras do
mapa 2). Vida e energia restauram ao entrar, como entre os mapas
1 e 2.

### Correção pós-playtest da Fatia 3 (19/12/2026) — a camada de som

O minigame foi aprovado como está ("funcionou bem, tá divertido");
o que o playtest cobrou foi SOM em três frentes:

- A ROCHA AGORA SE ANUNCIA: ela entrou no sistema de campo de
  visão dos interativos — toque próprio de pedra (rock-cue, receita
  Genny nova) ao entrar em vista, com o anúncio "Rocha escavável."
  uma vez por aproximação (sair de vista rearma), bip repetido
  espacializado enquanto estiver em vista, e toque cheio ao
  encostar — distinto da batida surda da parede comum. Antes, só o
  chão escavável tinha qualquer indicação sonora.
- O DESFECHO DA ESCAVAÇÃO É UM SOM POR RESULTADO: o anúncio
  "Buraco aberto." foi REMOVIDO. Quem conta o desfecho é o som —
  moedas (dig-coins), item/elixir (dig-item), tesouro extraído
  (dig-treasure), e o VAZIO tem som próprio (dig-empty): achou,
  a voz anuncia o que foi; não achou, o som diz e a voz cala (a
  regra validada segue de pé — o silêncio agora é de voz, não de
  som). Os três arquivos de achado são os legados do jogo antigo.
  Armadilha soa só com o som dela; saída, com o exit-found.
- O MINIGAME GANHOU A CAMADA DE SOM QUE FALTAVA: tique suave a
  cada passo do cursor; baque oco ao cavar um ponto já aberto (sem
  custo e sem mexer no medidor — antes a cavada inútil ainda
  somava colapso); extração com o som de tesouro; DESMORONAMENTO
  com estrondo próprio (collapse, receita Genny nova); entrada com
  o brilho + tique de confirmação; abandono (Esc) com o tique um
  tom abaixo. Camada, tique metálico e trinca já existiam e
  seguem como estavam.

## Diálogos — o modelo dos anos 90 (decidido em 19/12/2026, implementado em 20/12/2026)

A fala de personagem e a instrução de comando NÃO são texto
jogado na tela: elas viajam por uma CAIXA DE DIÁLOGO, como nos
jogos dos anos 90.

- O MUNDO PARA para ler: com o diálogo aberto, a simulação não
  anda (zonas, ondas e temporizadores congelam junto); só o
  desenho continua. O Enter AVANÇA linha a linha e, na última,
  fecha a caixa e o mundo retoma. Com o diálogo aberto, o Enter é
  do diálogo — nunca interage com o mundo — e as demais teclas de
  ação e movimento são ignoradas.
- A linha atual aparece na caixa (plaquinha com o nome de quem
  fala, quando há) e também no aria-live ("Nome: fala"; linha de
  sistema vai sem nome).
- Personagem fala do MUNDO e do ofício (a regra do Armando segue
  de pé); instrução de comando é LINHA DE SISTEMA na mesma caixa,
  UMA vez por tópico por sessão de jogo — depois, vale o anúncio
  comum de proximidade/estado de sempre.
- Diálogo NUNCA abre durante o minigame de desenterrar: o que
  disparar com o sítio aberto entra na fila e abre quando o
  minigame fechar.
- A LIÇÃO do primeiro sítio NÃO espera o minigame fechar — ela
  abre ANTES dele (correção de sequência, 20/12/2026): na
  descoberta, a entrada no minigame fica segurada até a lição
  fechar, e nenhum diálogo nasce ao sair do sítio (extração,
  colapso ou Esc). Ensinar a operar o minigame depois de já
  tê-lo jogado não ensinava nada.
- A TELA MOSTRA O JOGO: a página do jogo ficou só com título
  mínimo, canvas, caixa de diálogo e os nós de aria (ocultos). A
  ajuda completa virou documento de referência
  (`docs/ajuda-prototipo.md`), fora da tela.

## NADA é relativo ao olhar — o referencial é o MAPA (decidido em 20/12/2026)

Regra final do designer, na forma dele: **"nada deve ser
relativo ao olhar"**. Vale para o SOM e para QUALQUER
referência informacional do jogo — posição ouvida, ordem de
leitura, nome de direção: tudo se mede pelo MAPA e pela
POSIÇÃO do personagem nele, nunca pela direção para a qual
ele olha.

- ESCOPO: a regra é DESTE jogo (Retrievers). Não é lei
  universal dos outros projetos — é a consequência do
  desenho DESTE jogo (ver o motivo abaixo).
- O ouvinte tem a posição do jogador e a orientação FIXA no
  mapa: norte é sempre "à frente", leste é sempre "à direita"
  (frente (0, 0, -1) e cima (0, 1, 0) no espaço de áudio; o
  mundo (x, y) mapeia para (x, 0, y)).
- Motivo: o olhar do Buscador não tem ajuste fino — é só a
  última direção do movimento, em degraus. No modelo anterior
  (relativo ao olhar), cada passo girava o referencial do
  ouvido: era a causa raiz do "a saída soa sempre para o
  extremo leste" — as posições entregues ao áudio estavam
  certas (auditoria empírica das rodadas A e B gravou fonte,
  ouvinte e direção relativa de cada bip), o referencial é
  que girava. Esta regra SUPERSEDE o modelo relativo ao olhar.
- A justificativa do designer (20/12/2026): som relativo ao
  olhar faria sentido num jogo com TECLAS DE GIRO ou uma
  TECLA DEDICADA DE DIREÇÃO DO OLHAR — aí o jogador comanda
  o referencial e o ouvido acompanha. Este jogo é
  DELIBERADAMENTE simplificado: não tem nenhuma das duas.
  Sem comando fino do olhar, o referencial estável é o MAPA.
- Vale para TODOS os sons posicionais — farol da saída, bips
  de objeto, rocha e passagem, sons de inimigo e de zona — na
  mina e na arena, que dividem o mesmo motor de áudio
  (`audio.js`): a mudança é uma só, no `setListener`.
- A ORDEM dos bips de uma sequência de passagens (brechas
  que alinham no mesmo instante — ver "Passagens — o bip é o
  ALINHAMENTO") também é do mapa: sentido HORÁRIO a partir
  do NORTE (norte → leste → sul → oeste), a mesma venha o
  último passo de onde vier. Era o último comportamento
  informacional relativo ao olhar (a sequência de leitura
  começava do facing); a posição de cada bip continua sendo
  a da brecha. Auditoria completa do `facing` na mina
  (20/12/2026): fora a ordem da sequência, nada informacional
  dependia do olhar — os anúncios do tremor já nomeiam os
  oito ventos DO MAPA, a onda do tremor já gira em sentido
  horário a partir do norte, e mira do golpe, alvo da rocha,
  baú e porta já eram por proximidade.
- O `facing` continua existindo como dado guardado (última
  direção de movimento) por UM motivo, e é decisão do
  designer: o DESENHO do personagem. A orientação VISUAL do
  Buscador é boa e desejável — quando o sprite substituir o
  círculo (fatia de arte), a direção desenhada ajuda quem
  enxerga. Desenho não é referencial: nada de som,
  informação ou mecânica lê o `facing`.
- NÃO muda: os sons de interface (`playUi`, pan estéreo
  simples) — em especial os do MINIGAME, cujo pan marca a
  coluna do sítio na grade dele (grade absoluta, não olhar) —
  e os sons diretos sem posição. Eles nunca passaram pelo
  ouvinte, então o comportamento validado deles fica
  exatamente como estava.
- FORA do jogo (não é a mina): a varredura de navegação da
  arena (`nav-audio.js`, só da página de teste da arena)
  classifica frente/esquerda/direita em relação ao olhar e
  toca pans de UI — página de teste, fora do escopo da
  regra e intocada por ela.

## Passagens — o bip é o ALINHAMENTO (decidido em 20/12/2026)

PASSAGEM continua sendo o que sempre foi: brecha DE VERDADE —
uma célula livre flanqueada por PAREDES em lados opostos (porta
no muro, boca de corredor, fresta diagonal), dentro do campo de
visão e com linha de visão. Objeto NUNCA é flanco, chão aberto
de sala NÃO é passagem, e o bip nasce NA POSIÇÃO da brecha.
O que esta decisão muda é QUANDO o bip toca.

- O GATILHO É O ALINHAMENTO: a brecha bipa quando a célula do
  Buscador entra na MESMA LINHA ou na MESMA COLUNA da brecha
  (alinhamento de grade) — borda de entrada, UMA vez por
  entrada. Continuar andando alinhado não repete; o rearme é
  SAIR do alinhamento (sair da linha E da coluna, ou perder a
  brecha de vista por raio ou linha de visão) — voltar a
  alinhar bipa de novo, como em toda entrada.
- Várias brechas alinhando no MESMO instante (um cruzamento):
  todas bipam, em sequência rápida, nunca um acorde — na ordem
  fixa no mapa de sempre (sentido horário a partir do norte).
- A justificativa do designer, nas palavras dele: "estou
  andando numa direção e se houverem caminhos disponíveis à
  medida em que ando, os beeps devem indicar essa possibilidade
  assim que eu estiver alinhado a essas passagens". Com bip só
  de PROXIMIDADE, não dá pra saber quando se está apenas PERTO
  de uma passagem e quando se CHEGOU ao ponto onde dá pra virar
  nela — a proximidade só diz que existe uma passagem em algum
  lugar por perto. O bip do alinhamento marca o ponto
  ACIONÁVEL: "dá pra virar AQUI".
- O que MORREU aqui: o gatilho anterior — o leque de brechas
  precisava se firmar em duas avaliações seguidas (estabilidade)
  e havia um fôlego mínimo entre varreduras. Na prática, ele
  bipava "um pouco antes" do caminho de verdade, e era essa a
  confusão que sobrava nos sons de caminho.

## Opções de acessibilidade — dicas sonoras e leitor de telas (decidido em 20/12/2026)

Dois interruptores, no MESMO registro de preferências dos
volumes (`miner-roguelike.preferences.v1`), mudáveis a qualquer
hora em **Opções → Acessibilidade** (a tela é fatia futura e se
liga na mesma API — `getAccessibility`/`setSoundCues`/
`setScreenReader` em audio.js; nesta fatia não há interface):

- **Dicas sonoras** (`soundCues`): desligadas, calam SÓ a camada
  de ORIENTAÇÃO — farol da saída, bips repetidos e toques de
  descoberta de objetos e rochas, bips de alinhamento das
  passagens e o cue do chão escavável. NÃO são dicas (e nunca
  calam): passos, cavar/quebrar/bater, sons de zona e de
  armadilha, sons do inimigo, baú e porta, tiques de interface e
  TODOS os sons do minigame — lá o som é o jogo, não orientação.
- **Leitor de telas** (`screenReader`): desligado, o aria-live
  não recebe NADA — anúncios de proximidade, o status (H), os
  anúncios de evento e as linhas de diálogo. A caixa de diálogo
  continua DESENHANDO o texto na tela: o que cala é a voz
  empurrada pelo jogo, não o texto — quem enxerga lê a caixa;
  quem usa leitor o liga nas opções.

**Os campos nascem AUSENTES do registro** — ausência quer dizer
"a pessoa nunca escolheu", e é ela que destrava a semeadura. O
valor EFETIVO se resolve assim, a cada boot:

1. Campo salvo (a pessoa já mexeu no interruptor): é ele que
   vale, até ela mudar de novo — nada é pra sempre, o menu muda
   os dois quantas vezes ela quiser.
2. Sem campo salvo: semeia a **DETECÇÃO** de leitor de telas.
   Detectou → os dois LIGADOS. Não detectou → os dois
   DESLIGADOS.

A detecção: no Windows, NVDA e JAWS ligam a bandeira
`SPI_GETSCREENREADER` do sistema; o anfitrião Tauri a lê (comando
`screen_reader_active`, FFI para a user32 em
`prototype/src-tauri`) e a página pergunta uma vez no boot, pela
ponte de invoke. Sem ponte (navegador puro), fora do Windows,
ou com o anfitrião em silêncio/erro, a resposta é "não
detectado" — e a detecção **nunca trava o boot**.

A regra de justiça é do designer, nas palavras dele: *"se os
principais leitores são detectados, eu digo que o justo é que
se não for detectado um, mantém desativadas as dicas e o
toggle pro leitor"* — os principais leitores SÃO detectados,
então não detectar é evidência de que não há leitor ativo, e o
padrão honesto é desligado (quem enxerga não precisa nem da
voz nem das dicas; quem usa um leitor fora da lista detectada
liga os dois nas opções, uma vez, e a escolha salva passa a
mandar).

A semeadura é **só na memória**: ela nunca escreve os campos
no registro. Só os setters escrevem — a mudança explícita da
pessoa. Por isso um boot pode detectar diferente do anterior
(trocou de máquina, abriu sem o leitor) e o padrão de quem
nunca escolheu acompanha; e por isso a escolha salva, quando
existe, é a única coisa estável entre boots.

## Tela inicial, menus e os três temas (implementado em 20/12/2026)

**Os temas novos** — compostos no Genny para este jogo a partir
de três candidatos que o designer ouviu e aprovou ("gostei dos
3, sem exagero"). A atribuição é DELE:

- **B (jornada, Sol maior, 138 BPM) → o tema do TÍTULO**
  (`title-theme.wav`): toca na tela inicial.
- **A (heroico, Dó maior, 124 BPM) → o tema da GUILDA**
  (`guild-theme.wav`): ativo guardado, uso na fatia da guilda.
- **C (varredura, Ré maior, 120 BPM) → o tema das BOAS-VINDAS**
  (`welcome-theme.wav`): a conversa inicial com o Armando e o
  pessoal da guilda, logo após a criação de personagem — fatia
  futura; o ativo fica guardado com a atribuição registrada.

As receitas (specs do Genny) moram em `prototype/audio/specs/`
(`title-theme.json`, `guild-theme.json`, `welcome-theme.json`,
com o campo `out` já apontando para o nome final) e os WAVs em
`prototype/public/audio/`. Nesta fatia, só o tema do título é
LIGADO; A e C entram como ativos + atribuição documentada.

**O canal de música virou canal de FAIXAS:** uma faixa em loop
por vez, com troca em **corte seco** na fronteira (a fonte velha
para, a nova nasce — sem crossfade, como os jogos da época).
Dentro da mesma faixa, a regra do porte segue intacta: presença
contínua, sem reinício nas transições de fase, sem parada em
diálogo/minigame, volume pelo ganho do canal. As fronteiras:
menus → `titleTheme`; entrar no jogo → `levelTheme`.

**A estrutura de telas** (o fluxo de uma página do jogo antigo,
agora no `mine.html`/`mine.js` em tempo real):

- O jogo **nasce na TELA INICIAL**: "Os Buscadores / Retrievers",
  eyebrow da Euconcegojogar e o menu de botões — **Novo jogo,
  Carregar (DESLIGADO), Opções, Créditos, Sair**. Nos menus, o
  mundo NÃO roda: nenhuma fase está carregada e o laço nem
  consome entrada.
- Os controles são **elementos nativos** (botões, sliders, caixas
  de marcar) com foco visível e pouso de foco no primeiro
  controle de cada tela: quem lê os menus é o próprio leitor de
  telas, pela semântica dele. Sons de interface: ui-move a cada
  mudança de foco, ui-confirm a cada ativação. O tema do título
  nasce no primeiro gesto e fica em loop nos menus.
- **Carregar nasce desligado de propósito**: o save em tempo
  real é um item posterior da fila de portes — o botão existe,
  é impossível de ativar e NÃO finge um carregamento.
- **Novo jogo** é a ENTRADA ÚNICA (`startNewGame()`): troca a
  faixa para o tema das fases e carrega o mapa 1. A **criação de
  personagem entra nesse gancho** na próxima fatia (menu →
  criação → `startNewGame`).
- **Opções** (do menu, com Voltar) tem as duas seções: **Áudio**
  — os sliders de volume de música e de efeitos, ligados na API
  de preferências (aplicam no ganho na hora e persistem); e
  **Acessibilidade** — os interruptores de dicas sonoras e de
  leitor de telas, ligados na API de acessibilidade (aplicam na
  hora e persistem pelos setters). É o menu que o designer
  especificou ("Opções → Acessibilidade"): a tela que a fatia
  anterior deixou pronta por dentro agora existe por fora. A
  sincronização é na abertura — e, se a detecção do boot resolver
  com as opções abertas, os interruptores se sincronizam de novo.
- **Créditos**: o conteúdo do jogo antigo (equipe
  Euconcegojogar, Genny de Oriol Gómez Sentís, Arcadelux de Riad
  Assoum) mais a linha dos três temas compostos com Genny para
  este jogo. Voltar retorna ao menu.
- **Sair**: com a ponte do Tauri, pede o fechamento da janela
  pela ponte; sem ponte (navegador puro) ou com a ponte
  recusando, cai na **tela de saída** — o estado honesto do jogo
  antigo: "você pode fechar esta janela para sair". Nada de
  fingir um fechamento que não houve.
- A **detecção de acessibilidade** continua resolvendo no boot,
  ANTES de qualquer uso do menu: os valores efetivos valem
  também nos menus (com o leitor desligado, o anunciador cala em
  toda parte; a leitura que o leitor faz dos botões é dele e não
  passa pelo interruptor, como desenhado).
- A tela em-jogo **não mudou**: só o jogo (canvas e caixa de
  diálogo), sem parede de instruções.

## Movimento: o DESLIZE por eixos — e o deslize se ouve (20/12/2026)

Decisão do designer, fechando a investigação do "agarra no nada":

- O modelo de movimento do Buscador é o DESLIZE POR EIXOS (a
  família da slime): tenta o vetor cheio; barrado, resolve por
  eixos — X a partir da posição, depois Y a partir do resultado —
  cada avanço com a sua fração livre até ENCOSTAR no bloqueio.
  Diagonal contra a parede escorrega ao longo dela; de frente numa
  face reta, para seco. A QUINA arredonda: se nada avançou e o
  único contato é um VÉRTICE, o passo é projetado na tangente do
  canto e o corpo contorna a quina. (A investigação mediu a doença
  do modelo anterior: o vetor único que encurtava até tocar
  estacionava o círculo tocando o ponto do canto, e o cardinal ao
  longo da face passava DENTRO do disco de exclusão do canto —
  140/140 cantos dos mapas 2–4 prendiam; no modelo novo, os mesmos
  140 atravessam, e a varredura de rotas — 4.104 corridas — não
  para nenhuma vez com a faixa à frente livre.)
- CORREÇÃO DE REGISTRO: o "sem deslize" do modelo anterior foi
  tratado como regra do designer ("bateu na parede, vira e
  segue") e NUNCA FOI — era um traço da implementação, que o
  relatório da investigação carimbou como decisão. Nas palavras
  dele: "eu nunca decidi que o jogador ia andar somente reto;
  pressionar duas teclas de movimento juntas anda na diagonal
  naturalmente". Registro corrigido: deslizar é o comportamento
  esperado, não uma concessão.
- O DESLIZE SE OUVE (condição do designer para o deslize): "se
  for pra deslizar, é preciso ter uma indicação sonora de que o
  personagem continua avançando". A regra sonora do movimento:
  - ARRASTO ('wall-scrape', receita Genny nova: ruído rosa
    filtrado, macio): soa enquanto há contato com sólido E avanço
    real com o vetor cheio barrado — um por distância deslizada
    (SCRAPE_DISTANCE), nascendo no ponto do contato. É som de
    corpo/movimento, da família dos passos e da batida: NÃO passa
    pelo interruptor soundCues (esse é da camada de dicas de
    orientação) — sem o arrasto, o deslize ficaria mudo.
  - PASSOS continuam saindo pelo DESLOCAMENTO REAL, deslize
    incluso: quem desliza ouve o próprio avanço duas vezes — o
    arrasto e o passo.
  - A BATIDA ('wall-bump') só existe com o personagem parado POR
    INTEIRO (deslocamento zero com comando dado). Batida não
    mente mais: soou, ele parou. (Antes, a batida soava também
    no avanço parcial contra a parede — inclusive nomeando a
    célula DIAGONAL ao lado dele enquanto ele agarrava no canto:
    era esse o "nada" que ele ouvia.)

## Pendentes (só implementação — o design fechou)

- A CAMADA VISUAL é parte do jogo, não enfeite: os círculos da arena
  são só teste. A integração inclui arte de verdade para avatares,
  personagens, cenários dos biomas e a guilda — o jogo se vê tão bem
  quanto se ouve (princípio audiovisual registrado no topo).

- (As calibragens finas — exaustão, dano ao item enterrado, colapso
  de parede, raios — nascem com os valores v1 deste documento e se
  ajustam jogando.)

## Placa de runas — recuperada da versão por turnos (registrado em 20/12/2026)

A placa de runas já existia e estava IMPLEMENTADA no jogo por turnos
(`prototype/src/i18n.js`, `main.js`: `runeLevel`, `runeUses`) — não era
ideia solta. Faltava neste documento; registrada agora por correção do
Anderson ("Identificar não faz isso, mas a placa de runas faz").

- É EQUIPAMENTO, com níveis e usos (começa com 1 uso por fase).
- PASSIVA: depois de escavar, dá a pista de perigo sobre três células —
  "detecta perigo entre as três analisadas" ou "não detecta perigo".
  Com a melhoria, informa também QUANTAS das três contêm perigo.
- ATIVA (tecla P no jogo por turnos): revela e marca o conteúdo das
  três células, uma vez por fase, sem escavar.
- Na guilda, runas são o assunto do Felix — é ele quem aprimora a placa
  e a bússola.
- REGRA do Anderson (20/12/2026): a placa aponta PERIGO (e a contagem,
  quando melhorada). Identificar EXATAMENTE qual é a armadilha é um
  UPGRADE FUTURO da placa — não é o comportamento atual. (O Truque
  IDENTIFICAR é outra coisa: revela detalhes sobre itens mágicos.)
- FUNCIONAMENTO EM TEMPO REAL (definido pelo Anderson em 20/12/2026,
  resolvendo a pergunta do porte): como os pontos de escavação (chão e
  parede) são em MENOR QUANTIDADE neste jogo, a placa lê os pontos de
  escavação ADJACENTES ao Buscador — adjacência é absoluta no mapa, e a
  antiga questão do "relativo ao olhar" some.
  - Efeito base (passivo): fala de UM dos pontos adjacentes, de forma
    VAGA (perigo ou não). É vago mesmo — com upgrades, melhora.
  - ATIVA (P): diz QUAL ponto adjacente foi investigado e O QUE TEM
    nele — ponto específico, conteúdo revelado.
  - Identificar exatamente qual é a armadilha segue sendo upgrade
    futuro da placa (ver a regra acima).

## Sprites dos avatares — a Forge como fábrica de imagem (implementado em 29/12/2026; conjunto de vistas na revisão de 29/12/2026)

O Buscador saiu do círculo: os quatro avatares ganharam sprite de
verdade, desenhado como ativo do jogo e produzido pela Retro Forge
como fábrica offline (o jogo segue na stack dele; a Forge entra
como ferramenta, que nem o Genny pro som).

- A REGRA (Anderson, 29/12/2026): do jogo antigo vêm só os
  **CONCEITOS** dos personagens — identidade, paleta, os traços que
  definem cada um. Os **MOLDES** de lá (os desenhos e caminhos do
  `character-art.js`, o formato de retrato de frente) NÃO são
  reusados: cada sprite é um desenho NOVO, na linguagem vetorial
  modular da Forge.
- A BASE COMUM (a profissão): picareta na mão, mochila do traje,
  cinto e botas escuras — em todas as vistas.
- OS QUATRO, DE FRENTE:
  - HUMANO — pele morena, cabelo curto castanho-escuro sobre o topo
    da cabeça, traje verde-azulado (#247e91), laranja (#f2a849) na
    gola e na fivela.
  - RAPOSA — pelo laranja (#d86d35), duas orelhas pontudas com o
    interior creme (#ffd8a5), focinho curto creme apontando pra
    frente, cauda atrás com a ponta creme, roupa verde-água
    (#39b9a0), acento amarelo (#ffca4f).
  - ANÃO — silhueta de ombros MAIS LARGA que os outros, cabelo e
    BARBA castanho-avermelhados (#5d3125) emoldurando o rosto, traje
    ardósia (#526477) com PEITORAL claro, cinturão largo de fivela
    dourada (#d89b52).
  - CANÁRIO — penas amarelo vivo (#ffd24b), CRISTA de penugem no
    topo, bico laranja curto na frente, corpo mais esguio, ASAS
    DOBRADAS nas laterais em amarelo escuro (#9b7027), roupa verde
    (#488e83), acento laranja (#f08b45).
- AS OUTRAS VISTAS (desenhos novos, um par por avatar):
  - COSTAS — a parte de trás da cabeça, SEM rosto (cabelo, pelo ou
    penas cobrindo tudo), a MOCHILA inteira (rolo no topo, corpo,
    costura, bolso, alças sobre os ombros) e a picareta na mão
    direita — que, de costas, aparece do lado DIREITO de quem vê.
    Por avatar: o humano é cabelo castanho-escuro e traje
    verde-azulado por trás; a RAPOSA ganha a CAUDA em pluma
    protagonista, inflando pra fora do lado esquerdo do corpo com a
    ponta creme embaixo, e as orelhas vistas de trás; o ANÃO é o
    mais largo também aqui (mochila larga, massa de cabelo; a barba
    NÃO aparece — só as pontinhas nas laterais da cabeça); o
    CANÁRIO traz a crista por trás, as ASAS DOBRADAS protagonistas
    sobre as costas (a mochila estreita entre elas) e um lequezinho
    de penas da cauda entre as pernas.
  - PERFIL (o leste) — o rosto de lado apontando pra DIREITA, a
    mochila atrás, a picareta à frente na mão da frente, as botas
    com a ponta pra frente. Por avatar: o humano tem o nariz na
    frente, um olho e o cabelo cobrindo topo e nuca; a RAPOSA tem o
    focinho creme projetado com o nariz na ponta, UMA orelha
    pontuda e a cauda varrendo atrás com a ponta creme; o ANÃO tem
    o nariz redondo saliente e a BARBA grande pendurada sob o
    queixo sobre a frente do peito, com o peitoral claro na borda
    da frente do torso; o CANÁRIO tem o BICO laranja apontando pra
    frente, a crista no topo, a ASA dobrada cobrindo a lateral do
    torso e o leque de penas da cauda atrás, embaixo.
- DIREÇÕES — O CONJUNTO DE VISTAS (decisão do Anderson,
  29/12/2026): o primeiro modelo rodava a vista de frente em 45°
  em 45° pra fabricar as 8 direções. Mostrado o resultado — o
  personagem ficava DEITADO nas direções laterais e DE CABEÇA PRA
  BAIXO pra cima —, o designer aposentou a rotação e escolheu o
  conjunto de vistas clássico: TRÊS desenhos por avatar (frente,
  costas, perfil) cobrindo as 8 direções do `facing`. O mapa é:
  sul/sudeste/sudoeste → FRENTE; norte/nordeste/noroeste → COSTAS;
  leste → PERFIL; oeste → o ESPELHO EXATO do perfil. Quem resolve
  direção → vista é o `sprites.js` (`facingDirName` dá a direção
  de 8 ventos; `spritePath` devolve o arquivo da vista). A frente
  do desenho segue o `facing` da simulação (a última direção de
  movimento) — é a decisão de 20/12/2026: o DESENHO pode indicar
  direção e ajuda quem enxerga; a lei do "nada relativo ao olhar"
  é do som e da informação.
  - O ESPELHO DO OESTE: ele é EXATO, pixel a pixel, por
    construção — o gerador rasteriza o perfil e espelha o PNG do
    leste na horizontal (operação sem perda: os pixels só trocam
    de ordem). Espelhar o VETOR antes de rasterizar foi tentado e
    MEDIDO: o librsvg não entrega o vetor espelhado como espelho
    exato do raster (~3–4% dos pixels diferem — a geometria
    confere, a caixa de contorno espelha perfeita; a diferença é
    franja de antialiasing e um punhado de pixels de gradiente).
    O oeste não tem receita própria: o desenho continua nascendo
    só da receita do perfil.
- TAMANHO: o sprite é desenhado centrado na posição do jogador com
  1,4u de largura; o corpo de colisão continua 0,7u — o desenho é
  maior que o corpo, pra ler como personagem no mapa inteiro (era
  1,0u na entrega da fatia; a ampliação pra 1,4u foi decidida pelo
  Anderson a partir da leitura que o assistente fez do print do
  playtest — ver a correção de registro abaixo).
- CORREÇÃO DE REGISTRO (permanente): um print que o Anderson manda
  é material pro JULGAMENTO VISUAL DO ASSISTENTE — nunca aprovação
  visual dele: ele não enxerga a tela, e fingir o contrário seria
  mentira. A validação do Anderson cobre JOGABILIDADE, SOM e o
  FLUXO NO LEITOR DE TELA; o visual fino dos sprites NÃO está
  validado por ele — é responsabilidade do assistente ao desenhar
  e, no futuro, de quem enxerga jogando. Nenhum documento deste
  projeto registra sprite como "validado pelo Anderson".
- ONDE MORA: receitas em `prototype/art/<avatar>-front.svg`,
  `<avatar>-back.svg` e `<avatar>-profile.svg` (+ o gerador
  `prototype/art/gerar-sprites.py` e o `README.md` da pasta); PNGs
  em `prototype/public/sprites/<avatar>-<vista>.png` (16 arquivos;
  vistas `n, e, s, w`); a ponte é
  `prototype/src/realtime/sprites.js`.
- A RASTERIZAÇÃO é a rota da Forge: `retroforge.imagens.png_bytes`
  (resvg se houver, senão librsvg — nesta máquina, librsvg), a mesma
  função que o `gerar-sprites-palco` usa. O comando da Forge em si
  só opera dentro dos projetos dela; aqui ela entra como biblioteca
  e os ativos moram no repo do Retrievers.
- LIGADO NO JOGO: o boot pré-carrega o conjunto do **humano** como
  padrão/retaguarda (`mine.js`, no espírito do preload dos sons;
  enquanto uma imagem não chega, o círculo com a linha do olhar
  segura o lugar) e a criação de personagem (seção seguinte) troca
  o conjunto pelo do avatar escolhido. A tela de criação mostra a
  vista de FRENTE de cada avatar. Nenhuma mudança de jogabilidade
  ou de som nesta fatia.

## Criação de personagem — o Novo jogo ganha a ficha (implementado em 29/12/2026)

O Novo jogo não cai mais direto no mapa 1: passa pela criação,
porte da tela do jogo antigo, nos mesmos campos e padrões.

- O FLUXO: título → Novo jogo → CRIAÇÃO → mapa 1. A entrada única
  do jogo segue sendo o `startNewGame()`; quem o chama agora é a
  criação CONFIRMADA (a música troca pro tema das fases e o mapa 1
  carrega como sempre). O "Carregar" segue DESLIGADO.
- OS CAMPOS (fieis ao jogo antigo): NOME em campo de texto,
  OBRIGATÓRIO — vazio ou só espaços NÃO avança: a tela mostra
  "Digite um nome para continuar." no alerta dela (a validação é
  do jogo, sem o balão do navegador) e o foco volta ao campo.
  GÊNERO em rádios nativos (Feminino/Masculino, padrão feminino).
  AVATAR em 4 botões de verdade com `aria-pressed` (padrão
  raposa): cada um mostra o sprite NOVO do avatar na direção sul,
  o nome e a descrição; o nome acessível carrega nome + descrição
  (e "Selecionado" no marcado), e a descrição do escolhido também
  aparece no parágrafo `aria-live` da tela — é o "selecione um
  avatar para ler a descrição completa" do texto de ajuda. Abrir
  a criação REINICIA o formulário nos padrões (como no antigo), o
  foco de abertura pousa no campo do nome, e o Voltar retorna ao
  título sem gravar nada nem começar nada.
- OS TEXTOS dos avatares são os aprovados pelo designer e
  descrevem os SPRITES NOVOS (a regra conceitos-não-moldes vale
  também pro texto): Raposa aventureira — "Raposa de orelhas
  pontudas e cauda de ponta clara, de roupa verde-água e picareta
  a postos."; Humano confiante — "Pessoa de traje verde-azulado e
  detalhe laranja, cabelo curto e picareta na mão."; Anão
  destemido — "Anão largo de barba castanho-avermelhada, peitoral
  claro e cinturão de fivela dourada."; Canário explorador —
  "Canário de penas amarelas vivas, crista, bico laranja e asas
  dobradas nas laterais."
- A FICHA: `{ name, gender, avatar }` mora em
  `prototype/src/realtime/character.js` (os textos e os padrões
  moram lá também) e vive SÓ NA SESSÃO — persistir é a fatia do
  save/load. Confirmar a criação chama `loadPlayerSprites` com o
  avatar da ficha e o desenho passa a usar o conjunto DELE; o
  boot segue pré-carregando o humano como padrão/retaguarda, e o
  círculo de sempre cobre qualquer direção ainda não carregada.
- O GÊNERO MORA SÓ NA FICHA: os sprites têm UMA versão por
  avatar. O jogo antigo prometia "uma versão para o gênero
  escolhido" no texto da tela; aqui a promessa seria mentira —
  nenhum texto da criação fala em versão por gênero. Variante
  por gênero, se vier, é fatia própria da Forge.
- A DECISÃO DO H (Anderson, nesta fatia): a ficha NÃO entra no
  status (H). Nas palavras dele: "quanto mais verbosidade, menos
  as chances da informação ser usada à tempo". O H segue
  exatamente como era — vida, energia e o que cada nível já
  tinha; nada de linha de personagem.
- OS TRAÇOS DE ASSINATURA de cada avatar (a audição da raposa, a
  escavação do anão etc.) seguem FORA desta fatia: são mecânicas
  com sistemas próprios, cada uma com o seu momento de desenho.
