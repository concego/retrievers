# Ajuda do protótipo — Mina de Treinamento (documento de referência)

> Este documento é a REFERÊNCIA escrita da ajuda do protótipo. Ele
> NÃO é a tela do jogo: na tela aparece só o jogo (o canvas e a
> caixa de diálogo). Dentro do jogo, quem ensina é a cena — as
> falas dos personagens e as instruções de comando chegam pela
> caixa de diálogo (o mundo para, Enter avança), no modelo dos
> jogos dos anos 90. Este arquivo guarda o texto completo da ajuda
> para consulta de design e desenvolvimento.

Primeira fatia da integração em tempo real do Retrievers: a mina
escavável. A mina é um espaço aberto com áreas de terra escavável
espalhadas pelo chão; a saída está enterrada numa dessas áreas.
Sem inimigos e sem armadilhas por enquanto — é a aula de escavação.

## A tela inicial e as opções

O jogo abre na TELA INICIAL — "Os Buscadores / Retrievers" — com
o menu: **Novo jogo**, **Carregar**, **Opções**, **Créditos** e
**Sair**. Tudo é botão de verdade: Tab e as setas do leitor
navegam, mudar de foco faz um tique suave, ativar faz o tique de
confirmação, e o TEMA DO TÍTULO (composto no Genny para este
jogo) nasce no primeiro gesto e fica em loop enquanto você está
nos menus. Entrar no jogo troca a música para o tema das fases,
em corte seco. O **Carregar** aparece DESLIGADO: o sistema de
save em tempo real ainda não foi portado, então o botão existe
mas não pode ser ativado — ele não finge carregar nada. O
**Sair**, no aplicativo, fecha a janela; no navegador, ele leva
à tela que avisa que você pode fechar a janela para sair.

As **Opções** têm duas seções. Em **Áudio**, os volumes da
música e dos efeitos sonoros — os mesmos do jogo antigo (padrões
35 e 70, guardados entre sessões): mexer aplica na hora. Em
**Acessibilidade**, os dois interruptores: as **dicas sonoras**
de orientação e os **anúncios para o leitor de telas** — mexer
aplica na hora, fica guardado, e pode ser mudado de novo quando
quiser (ver também "O que os sons dizem", abaixo). O Voltar das
opções e dos créditos retorna ao menu.

## Controles

- W, A, S, D ou setas: mover o Buscador (movimento contínuo). Bateu na parede, o passo inteiro para — nada de deslizar pela parede.
- Espaço (apertar uma vez): começa a cavar o chão sob os pés, quando estiver sobre uma área escavável — a escavação continua sozinha até terminar, sem segurar a tecla. Apertar o Espaço de novo, ou andar, interrompe o processo (o que já foi cavado fica cavado: recomeçar no mesmo lugar retoma de onde parou). Um trecho comum leva cerca de 4 segundos e consome energia; cavar até a energia zerar deixa você exausto até recuperar o fôlego.
- Ctrl direito (apertar uma vez): golpeia com a picareta. O golpe procura o alvo sozinho: o objeto quebrável mais próximo ao seu alcance (parede quebrável, caixa, barril) leva a pancada — não precisa estar na mira exata nem olhando para ele. Quebrar abre caminho e entrega o conteúdo do contêiner; cada golpe custa energia. O baú NÃO quebra com golpe: ele nem sente.
- Enter: interagir. O baú é grande: estando perto dele (a até uma célula e meia, de qualquer lado), o Enter o abre, com a mão. A porta de saída do mapa 2 é a mesma conversa: ao lado dela, o Enter a abre. (Com um diálogo aberto, o Enter é do diálogo: ele avança a fala.)
- 1, 2 e 3 (mapa 3): beber elixires — 1 é o elixir da salamandra, 2 o do urso, 3 o do cavalo. Um aperto bebe um elixir, se você tiver, e o efeito dura 15 segundos. Beber com o efeito já ativo, ou sem ter o elixir, não gasta nada. (As teclas fixas são um atalho do TUTORIAL: no jogo final, os elixires moram no inventário e é você quem atribui os atalhos que quiser para eles.)
- Esc (no minigame de desenterrar): abandona o sítio por enquanto. Ele fica exatamente como você o deixou — camadas, dano e medidor de colapso — e cavar a célula de novo reabre o minigame nele.
- H: anuncia sua vida e sua energia. No mapa 3, anuncia também quantos elixires você tem e qual efeito está ativo, com os segundos que faltam.
- Botão Reiniciar: recomeça o nível atual.

## Mapa 2 — quebrar e abrir

Concluindo o nível 1, o Armando leva você ao mapa 2: salas e
corredores com paredes, obstáculos e contêineres. Uma parede
quebrável guarda um atalho (quebrar é rápido; rodear, o caminho
longo), caixas e barris são contêineres que se abrem quebrando —
achou moedas, o jogo anuncia; não achou, silêncio — e um baú num
recanto só abre com o Enter. A saída do mapa 2 é uma PORTA,
visível desde o começo, no fim da sala leste — e, por ser
conhecida desde o começo, o farol dela toca desde o começo
também. Mas porta é porta: ela é sólida e está fechada, então
pisar nela não faz nada — você encosta nela como num objeto.
Estando ao lado dela, é o Enter que a abre, como o baú: abrir
a porta é concluir o mapa. Tem até uma área
escavável, para a aula do nível 1 não ficar órfã.

## Mapa 3 — o mapa de sistemas

Concluindo o mapa 2, o Armando entrega um kit de elixires (um de
cada) e leva você ao mapa 3: o mapa onde a escavação ganha
CONTEÚDO e a mina morde de volta. Daqui em diante, cavar esconde
coisas — moedas, elixires, armadilhas e brilhos maiores — e nem
toda coisa é boa.

- **Conteúdo escondido:** células escaváveis do chão E rochas na linha dos muros guardam conteúdo invisível até a escavação terminar. Rocha se cava com o mesmo Espaço, encostado nela (se o chão sob os seus pés também cavar, ele tem prioridade); a rocha cavada vira uma alcova onde dá para entrar. E a rocha se ANUNCIA como os objetos: ao entrar no seu campo de visão, um toque de pedra soa e o jogo anuncia “Rocha escavável.” — e enquanto ela estiver em vista, o toque se repete de tempos em tempos, vindo da direção dela. Achou algo, o jogo anuncia; não achou, o silêncio é a resposta.
- **Armadilhas disparam ao cavar:** a armadilha mora dentro da célula e acorda quando a escavação dela termina. Dano: 18 de vida na hora. Fogo: explode (14) e a área em volta FICA QUEIMANDO por 20 segundos — ficar no fogo custa 7 de vida por segundo, e na metade do tempo o fogo destrói o conteúdo do que ainda estiver por cavar na zona. Veneno: a área fica tóxica por 20 segundos, a 3 de vida por segundo. Gelo: congela tudo ao redor por 30 segundos — célula congelada não cava e pisar nela drena 4 de energia por segundo. Tremor: uma onda se espalha célula a célula ao redor — 10 de dano se alcançar a célula onde você está, REVELA o conteúdo das células que alcança e DETONA as armadilhas que estiverem no caminho dela.
- **Elixires são estratégia, não remédio:** salamandra (tecla 1) anula o fogo — a explosão e o preço de ficar na zona — por 15 segundos; urso (tecla 2) permite cavar células congeladas e anula a drenagem do frio enquanto dura; cavalo (tecla 3) anula o veneno. A decisão é gastar antes, esperar a zona passar ou dar a volta.
- **O brilho maior é um sítio de tesouro:** cavar uma célula pode revelar algo brilhante, maior que moedas — aí o jogo entra no minigame de desenterrar, descrito na próxima seção. Se a sua picareta já estiver acima do tier do tesouro, ele sai direto, sem minigame: a recompensa de ter subido a ferramenta.
- **A saída** continua sendo uma porta: sólida, com farol desde o começo, e o Enter ao lado dela abre e conclui o mapa.

## O minigame de desenterrar

O sítio é uma grade pequena de pontos de rocha (4×4 no chão,
4×3 na parede). Cada ponto tem uma camada: rocha GROSSA, rocha
FINA ou ABERTO. Escondido sob a rocha há um tesouro ocupando
alguns pontos ligados. As setas ou WASD movem o cursor — cada
movimento anuncia o ponto sob ele ("rocha grossa", "rocha fina",
"aberto", "brilho exposto") — e o Espaço cava o ponto do cursor:

- Cavar um ponto comum tira a camada dele e faz a camada dos pontos de TESOURO vizinhos (nos quatro lados) desmoronar em um nível — é cavando EM VOLTA que a peça se expõe sem apanhar.
- Cavar direto sobre o tesouro com a rocha grossa só afina a camada — e o tique metálico avisa que tem peça bem embaixo da fina.
- Cavar sobre o tesouro com a camada fina, ou já exposto, é PANCADA: a peça trinca, perde 25% do valor, e o medidor de colapso salta.
- Cada cavada comum soma 8 ao medidor de colapso; cada pancada, 25. O medidor em 100 desmorona o sítio: no chão, o tesouro é soterrado e se perde; na parede, o desabamento cai em quem está cavando (15 de dano).
- Quando TODOS os pontos da peça estão expostos (camada zero), o tesouro é extraído pelo valor que sobrou das pancadas. O Esc abandona o sítio no estado em que está; cavar a célula outra vez retoma de onde parou.

## Objetivo

Ande pela mina e cave nas áreas escaváveis até achar a saída: ela
está enterrada dentro de uma das áreas. Cave a célula da saída para
revelá-la; depois saia dela e pise nela de novo para concluir o
nível.

## O que os sons dizem

- Música: as fases tocam o tema do jogo antigo em loop, por baixo de tudo — ele não reinicia quando você troca de mapa nem para quando um diálogo ou o minigame abre. A tela inicial tem o tema DELA (composto no Genny para este jogo), e a troca entre os temas é um corte seco ao entrar no jogo. Os volumes de música e de efeitos são os do jogo antigo (padrões 35 e 70, guardados entre sessões) e se ajustam na tela de Opções, seção Áudio — mexer aplica na hora.
- Acessibilidade: o jogo tem dois interruptores — as DICAS SONORAS (farol da saída, bips de objetos, rochas e passagens e o farfalhar do chão escavável) e os ANÚNCIOS para o leitor de telas. Eles moram nas Opções, seção Acessibilidade, e mudar aplica na hora. Quem nunca mexeu neles recebe o padrão da DETECÇÃO: se um leitor de telas (NVDA/JAWS) está ativo quando o jogo abre, os dois nascem LIGADOS; se nenhum é detectado, nascem DESLIGADOS. A escolha feita nas opções passa a mandar nos próximos boots, e pode ser mudada de novo a qualquer hora.
- Passos: você ouve os seus próprios passos ao andar, e o chão muda o som. Em pedra, o passo é seco; sobre terra escavável, vira um baque surdo de terra fofa; sobre um buraco que você já cavou, o passo fica oco e fundo — dá para saber pelo ouvido onde já trabalhou.
- Farfalhar de terra: ao pisar numa célula escavável, um farfalhar curto de terra — textura, não é um bip — confirma “este chão cava”, uma vez por entrada na célula. Cavar é só no chão sob os seus pés: as células em volta não respondem, e é esse som que marca a célula certa.
- Batida surda: você bateu numa parede comum e o passo foi cancelado.
- Toques de material: bater num OBJETO não soa como bater na parede — cada material tem o seu toque. Madeira é caixa ou barril; metal é o baú; um baque de pedra abafado é a parede rachada. Ao bater, o jogo também anuncia o nome do objeto (com um freio: bater sem parar na mesma célula não vira repetição do nome).
- Objetos no campo de visão: tudo que é interativo — caixa, barril, baú, parede rachada — se anuncia ao entrar no campo de visão do Buscador, de longe: um toque suave do material dele e, na primeira vez que você encontra aquele objeto, o anúncio do nome dele. E ele NÃO some depois do aviso: enquanto estiver no seu campo de visão, o objeto repete o toque do material dele a cada poucos segundos, vindo da direção onde ele está e mais forte conforme você se aproxima — dá para ir até ele ou desviar dele pelo ouvido, como nos avisos do mod de Path of Exile 2. Objeto quebrado ou baú aberto para de emitir: ele não é mais interativo.
- Escavação: com a escavação em andamento sobre a terra, cada batida da picareta soa mais aguda conforme o chão vai cedendo — o tom sobe, o trecho está quase aberto. Se os sons param sem o som de desfecho, a escavação foi interrompida (Espaço de novo ou tentativa de andar).
- Desfecho da escavação: quando o trecho abre, o SOM diz o resultado — um som por desfecho, sem anúncio de “buraco aberto”. Moedas têm o som de moedas; item ou elixir, o som de item; tesouro extraído, o som de tesouro; e NÃO achou nada, o som do vazio — um baque seco de terra remexida, sem anúncio nenhum: a voz só fala quando achou alguma coisa, para dizer o que foi. Armadilha não tem som de desfecho: quem soa é a própria armadilha, com o som dela.
- Rocha escavável: a rocha que cava tem toque PRÓPRIO de pedra — diferente da batida surda da parede comum e do baque da parede rachada. Ao entrar no seu campo de visão, o toque soa baixinho e o jogo anuncia “Rocha escavável.” (uma vez por aproximação: afastou e voltou, anuncia de novo); enquanto ela estiver em vista, o toque se repete a cada poucos segundos, vindo da direção dela e mais forte de perto; e encostar nela responde com o toque cheio.
- Saída encontrada: um bip duplo (curto, o segundo mais agudo) e o anúncio “Você encontrou a saída!” — saia da célula e pise nela de novo para concluir.
- Farol da saída: enquanto a saída é conhecida, ela emite um bip curto a cada 1,2 segundos, vindo da direção dela e mais forte conforme você se aproxima. Pode se afastar e explorar à vontade: o caminho de volta se acha pelo ouvido. No nível 1, o farol começa quando você revela a saída cavando; no mapa 2, a saída é conhecida desde o começo, então o farol toca desde o começo.
- Golpe no ar: a picareta corta o vento e nada responde — golpe dado, energia gasta, nenhum objeto atingido.
- Golpe que acerta objeto: a batida sobe de tom a cada golpe conforme a parede, a caixa ou o barril vai cedendo — igual à escavação, o ouvido acompanha o dano.
- Quebra: quando o objeto cede de vez, um estrondo de madeira e pedra desabando — som próprio da quebra, diferente das batidas dos golpes. Quebrou, você sabe pelo estrondo (e pelos destroços voando na tela).
- Moedas: um som de coleta acompanha o anúncio “Você achou N moedas” quando um contêiner quebrado tinha moedas. Contêiner vazio não tem som de coleta nem anúncio: o silêncio é a informação.
- Baú aberto: a trava que solta, a aldrava pesada e um toque de madeira — o som do baú abrindo, junto do anúncio do conteúdo — o baú se abre com o Enter, nunca com a picareta.
- Porta do mapa 2: a saída do mapa 2 é uma porta, e concluir o mapa é abri-la com o Enter, estando ao lado dela — trava, o giro da folha e o peso dela assentando, no lugar do bip duplo de conclusão do nível 1 (lá a saída é um buraco cavado, sem porta). A PRIMEIRA porta da sessão se apresenta em diálogo (“É uma porta. Encoste e aperte Enter para abrir.”); nas aproximações seguintes, o jogo avisa a cada entrada no alcance: “Você chegou à porta de saída. Aperte Enter para abrir.”
- Passagens: bip é passagem de verdade — uma BRECHA NO MURO dentro do seu campo de visão: porta na parede, boca de corredor. Só parede faz brecha: caixa ou barril encostado no muro NÃO é passagem (quebrou o barril, acabou a "passagem") — objeto tem o bip próprio dele. O bip nasce NA POSIÇÃO da brecha, como o vento assobiando pela fresta. E o bip NÃO é de proximidade: ele toca no instante em que você ALINHA com a brecha — a sua célula na mesma linha ou na mesma coluna dela, com a brecha em vista. É o ponto onde dá pra virar: ouviu, virou. Passar perto sem alinhar não toca nada; continuar andando alinhado não repete; sair do alinhamento e voltar, toca de novo. Quando mais de uma brecha alinha no mesmo instante, os bips saem em sequência, em ordem horária A PARTIR DO NORTE DO MAPA (norte → leste → sul → oeste). Chão aberto de sala não é passagem e não bipa: é só o longe da parede, e disso você não precisa de aviso.
- Armadilhas (mapa 3): cada uma tem o som dela ao disparar — a explosão do fogo, o chiado do veneno, o estalo do gelo, o estrondo do tremor — e o anúncio diz qual foi e o que ela faz. A área em chamas continua CREPITANDO enquanto queima (o som nasce na zona: dá para ouvi-la de fora), e a área tóxica chia baixinho a cada poucos segundos.
- Tremor revelando: quando a onda do tremor alcança uma célula com conteúdo, o jogo anuncia o que é e em que direção está de você ("O tremor revelou moedas ao nordeste"). Se o fogo depois destruir um conteúdo que o tremor revelou, a perda também é anunciada — era patrimônio sabido.
- Elixir bebido: um gole curto e molhado, com o anúncio do elixir e dos 15 segundos. O fim do efeito também é anunciado.
- No minigame de desenterrar: entrar no sítio soa o BRILHO da descoberta com um tique de confirmação; mover o cursor faz um tique suave a cada passo; a cavada soa mais aguda conforme a camada do ponto afina; cavar um ponto que já está ABERTO faz um baque oco e macio — “aqui não há mais rocha” — sem custo e sem efeito; o TIQUE METÁLICO avisa que tem tesouro bem embaixo da camada fina (cavar ali de novo é pancada); a TRINCA é o som da peça apanhando; quando um ponto da peça se expõe, o BRILHO toca de novo, com o pan na coluna dele — esquerda e direita do sítio se ouvem; a EXTRAÇÃO soa com o som de tesouro; o DESMORONAMENTO tem estrondo próprio, alto, de rocha caindo; e sair com o Esc faz o tique do cursor um tom abaixo.
