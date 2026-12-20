# Devlog — Miner Roguelike

Registro cronológico do que foi definido, implementado e validado durante o desenvolvimento. Distinguir decisões de design, implementação, testes, publicação e validação manual; não marcar algo como implementado ou validado sem evidência correspondente.

## 2026-11-30 — Início do projeto

- Criado o repositório privado `miner-roguelike`.
- Registradas as premissas iniciais: roguelike inspirado em Campo Minado, sem minas literais; encontrar uma armadilha não encerra necessariamente a run; todos os assets serão gerados no código.
- Definida a variação dos efeitos de armadilha conforme o tipo, o nível e a profundidade.
- Registradas as ideias iniciais de armadilhas: dano puro, gelo, veneno, fogo e tremor.
- Criados documentos para o brainstorming, as instruções de trabalho e o registro de erros.
- Não há implementação de jogo nem testes registrados até o momento.


## 2026-12-01 — Primeiro protótipo jogável (implementação)

- Criado o protótipo web inicial em Phaser/Vite e uma estrutura inicial de empacotamento Tauri para desktop e Android. Na revisão de 2026-12-02, a renderização do tabuleiro em Canvas foi substituída por gráficos SVG e uma grade DOM semântica sincronizada. O pacote contém o código-fonte e assets, mas ainda não foi configurado ou testado no computador do jogador.
- Implementadas telas de seleção inicial de idioma, menu principal, opções de idioma/volumes, créditos, pausa, inventário e consulta de equipamentos. Idioma e volumes são salvos nas preferências locais; o salvamento/carregamento de runs ainda não foi implementado e “Carregar jogo” permanece indisponível no teste.
- Implementado tabuleiro aleatório 9×9: posição inicial central segura; 2 ocorrências de cada tipo das cinco armadilhas, uma saída, cinco células de moedas, três tesouros, quatro consumíveis e 58 células vazias por mapa. Não há padrões fixos de mapas neste protótipo.
- Implementados movimento com orientação conforme a direção do último passo, escavação apenas na posição do jogador, custo inicial de um ponto de estamina por passo/escavação, estado de visualização sem movimento, placa passiva/ativa e recarga ativa por nível. A placa ativa marca as três células à frente, à direita e à esquerda, sem escavá-las.
- Implementados efeitos de armadilhas de dano puro, gelo, veneno, fogo e tremor; coleta de moedas/tesouros/consumíveis, saída de nível, guilda, venda de tesouros e primeiros upgrades candidatos. Os valores seguem a base provisória de testes do brainstorming; não estão balanceados por playtest.
- Geradas pelo Genny, a partir de receitas JSON incluídas no projeto, nove WAVs para passos, escavação, coleta, os cinco tipos de armadilha e música do level. Música do menu e da guilda continua fora do primeiro recorte.

### Validação técnica realizada

- Conferida a sintaxe dos módulos JavaScript com Node.js 22.15.0; sem erros de sintaxe.
- Executadas 1.000 gerações de tabuleiro por código: verificadas dimensão, contagens, célula inicial segura, existência de saída, geometria do triângulo orientado e limite de progressão do dano.
- Conferidos seletores DOM estáticos, chaves de tradução para português/inglês, referências de efeitos sonoros, receitas JSON e configurações JSON.
- As nove receitas do Genny foram renderizadas para WAV; durações e taxas de amostragem verificadas com ffprobe.
- **Ainda não validado:** build Vite de produção, execução local no CMD, build Tauri/Android, funcionamento visual em navegador real, testes com leitor de tela NVDA/TalkBack e playtest manual. A geração de som foi renderizada, mas a mixagem/audibilidade não foi aprovada por teste auditivo.
- Nenhuma release de teste, backup ou distribuição foi criada ou publicada.


## 2026-12-02 — Ajustes após o primeiro feedback do jogador

- Separadas as opções em categorias navegáveis **Idioma** e **Áudio**, cada uma em sua própria tela; os controles de volume e idioma não ficam mais soltos na tela raiz.
- Corrigido o crédito para atribuir o desenvolvimento à equipe **Euconcegojogar**, sem apresentar Anderson como líder/diretor.
- Substituída a renderização Canvas/Phaser do tabuleiro por ilustração SVG vetorial feita por código, com formas reutilizáveis para terreno, moedas, tesouros, consumíveis, saída, armadilhas, gelo e personagem. A camada SVG é decorativa e fica separada da grade DOM.
- Organizada a grade acessível com `role=grid`, linhas e células, posição ativa e descrições semânticas. O SVG não é a fonte única de informação; conteúdos revelados, coordenadas, estados e instruções continuam expostos no DOM. Ainda é necessário teste prático com leitor de tela e feedback visual de pessoas videntes.
- A tecla **P** ativa a placa de runas sem exigir modo de visualização; continua sem escavar ou gastar turno.
- Corrigido o reinício da música após avançar de level: se a faixa existente estiver pausada, agora é retomada. A música recebeu novas camadas de cordas, flauta e piano elétrico além das duas partes retrô originais.
- Incluídos efeitos próprios para navegação de foco, confirmação e cancelamento/retorno; criados sons diferentes para célula vazia, moedas, tesouro, consumível e saída. Mantidos efeitos separados das cinco armadilhas, passo e escavação.
- As 17 receitas do Genny estão em JSON e foram renderizadas em 17 WAVs; incluem os novos sons de menu/resultados. A avaliação de Anderson sobre a música e os efeitos dessa revisão continua pendente.
- Validação técnica desta revisão: sintaxe dos módulos JS, teste da cena SVG com DOM simulado (81 tiles e ícones da legenda), integridade de chaves de tradução/IDs/referências sonoras e metadados dos 17 WAVs. Ainda não houve build Vite no navegador, teste em execução, teste com leitor de tela, avaliação visual humana ou avaliação auditiva.
- Caminhos de reprodução do áudio usam a raiz do documento para servir os WAVs do diretório público, tanto em desenvolvimento quanto no pacote web/Tauri.
- As alterações são uma atualização do protótipo de teste, não uma release. Ainda exigem build no computador local, teste manual, validação de áudio, NVDA/TalkBack e revisão de acessibilidade/visual.


## 2026-12-02 — Tutorial compacto, resgate de estamina e consulta de efeitos

- A música do level e sua retomada foram testadas pelo jogador e consideradas agradáveis/corretas.
- O level 1 passou a usar um tabuleiro de tutorial aleatório 4×4, começando em célula segura (2,2), com uma armadilha de cada tipo, uma saída, duas células de moedas, um tesouro, um consumível de cada tipo (incluindo Poção de estamina) e três células vazias contando o início. Do level 2 em diante, permanece o tabuleiro aleatório 9×9 com a distribuição já usada nos testes anteriores. A distribuição reduzida do tutorial é provisória.
- Quando um passo ou escavação conclui deixando estamina em zero, a ação é resolvida e o jogador é enviado à guilda. Preserva-se metade, arredondada para baixo, do ouro ganho no level e metade, arredondada para baixo por tesouro, do valor de venda dos novos tesouros. Consumíveis são mantidos. Morte por saúde zero permanece independente.
- A consulta G passou a informar apenas ganhos de ouro e tesouros do level corrente; os valores de base acumulados da run não entram no anúncio. O contador se renova ao começar o próximo level.
- A primeira implementação da tecla D abriu uma tela separada de consulta de efeitos. Após a correção de Anderson, D agora anuncia o efeito do item/equipamento/melhoria atualmente em foco, sem abrir tela separada. No inventário associa-se ao consumível focado; na tela de equipamentos e na guilda, ao equipamento ou melhoria em foco. Removida a tela separada e adicionado aviso de uso contextual nas telas relevantes.
- Adicionado som próprio para ativação da placa de runas, em receita JSON Genny e WAV.
- Testes automatizados: 1.000 mapas tutorial e level 2 com dimensão/contagens/início seguro/Poção verificados; política matemática do resgate testada, incluindo isolamento de tesouro anterior; renderizador SVG verificado para o tabuleiro 4×4; sintaxe JavaScript, traduções, IDs e referências de áudio verificadas.
- Ainda não feito: build Vite completo, teste local após atualizar, validação manual das novas regras, leitor de tela, aparência da grade 4×4 e avaliação sonora do efeito da placa. Nenhuma release foi criada ou publicada.

## 2026-12-02 — Feedback sobre dano e anúncios de armadilhas

- Anderson confirmou que o mapa 4×4 tem o tamanho certo para o tutorial.
- Foi solicitado aumentar o dano e anunciar o dano efetivamente sofrido por bombas e armadilhas que causam dano.
- Implementados anúncios numéricos para dano puro, fogo, tremor e cada turno de veneno, incluindo dano reduzido por armadura, dano limitado à saúde restante e dano evitado por imunidade. A fala também preserva o resultado do golpe fatal.
- Ajustados os valores-base provisórios: dano puro 18, fogo 14, tremor 10 e veneno 6 por turno. Gelo permanece sem dano inicial. Com 50 de vida no início, uma única armadilha não deve retirar a vida inteira; o jogador deve sentir incentivo a evitar ameaças. O dano escala +15% a cada três levels, limitado a 30 por aplicação, e a armadura continua reduzindo todo dano de armadilha, incluindo veneno. Valores aguardam playtest para calibração final.
- Sintaxe JavaScript e testes de tabuleiro, economia e SVG foram reexecutados; falta build local e teste de fala/reader com Anderson. Nenhuma publicação/release foi feita além do commit no repositório de teste.

## 2026-12-02 — A saída aparecia após escavações que não eram nela

- **Relato:** Anderson informou que o jogo oferecia a saída ao escavar qualquer lugar.
- **Causa encontrada no código:** ao escavar a célula de saída, o estado `state.exitFound` ficava verdadeiro. Se o jogador escolhesse “continuar explorando”, esse estado continuava na partida, e a condição da escavação seguinte voltava a abrir a escolha, mesmo quando a célula era de outro tipo.
- **Correção:** a escavação calcula `foundExitThisDig` a partir da célula que está sendo escavada naquele momento; a opção de saída só aparece para aquela ação. Removido o indicador persistente da run.
- **Verificação:** testes em 1.000 mapas confirmaram que há uma única célula de saída e só ela aciona o gatilho; verificações de sintaxe e suítes anteriores também passaram. O teste manual no navegador ainda está pendente.
- **Nenhuma release foi criada ou publicada.**


## 2026-12-02 — Marcação persistente e temporária das células do mapa

- **Pedido:** células escavadas permanecem marcadas e não podem ser escavadas de novo; saída descoberta permanece marcada; áreas reveladas pelo tremor ficam marcadas; áreas de efeito das demais armadilhas recebem marcação provisória enquanto ativas.
- **Implementação:** cada célula agora registra se foi escavada. A tentativa de escavar novamente é barrada antes de consumir estamina ou turno. A saída usa a mesma marcação persistente de escavada/descoberta e continua visível se o jogador permanecer no level.
- **Tremor:** além de revelar as células afetadas, deixa nelas uma marcação visual persistente e um estado anunciado ao percorrer o mapa.
- **Efeitos ativos:** células congeladas exibem marcação provisória até descongelarem; a área de veneno é marcada enquanto a zona de veneno existir. As marcas são limpas pelo próprio estado de efeito, sem persistência após o fim dele. Armadilhas de dano e fogo não mantêm um efeito de área depois da resolução imediata; fogo deixa as células queimadas/reveladas.
- **Acessibilidade:** a descrição das células informa quando já foram escavadas, reveladas pelo tremor ou estão em área ativa. A recusa de escavação repetida é anunciada em português e inglês.
- **Verificação:** sintaxe dos módulos e teste de regras de escavação, marcações e 1.000 mapas gerados passaram. Suítes existentes de saída, composição de mapas, resgate, SVG e dano também passaram. Teste manual no navegador e validação com leitor de tela continuam pendentes.
- **Nenhuma release foi criada ou publicada até este ponto do histórico.**

## 2026-12-02 — Releases iniciais

- Anderson informou que testou o estado atual e autorizou a criação das três releases iniciais.
- O repositório foi tornado público, conforme autorização de Anderson.
- Criadas `v0.1.0` (Distribuição), `v0.1.0-test` (Teste) e `v0.1.0-backup` (Backup). Todas partem do código do commit testado `455d0416b50851fb74267415f05a5fec5e91f982`.
- Para manter documentos internos fora dos arquivos de release, as três tags apontam para o snapshot `2c7769a80230b056e2f8fdf56b952a29781cd19d`: o mesmo README e diretório do protótipo, sem a pasta `docs/`. Esse commit de snapshot não foi colocado na branch `main`.
- Teste e Backup são releases marcadas como pré-lançamento; Distribuição é a release principal. O GitHub fornece arquivos-fonte ZIP/TAR; não há executáveis de Windows ou Android anexados.
- Os documentos internos continuam no repositório público e podem ser consultados na branch `main`; estão excluídos apenas dos snapshots/arquivos das releases. A política futura para avançar cada canal continua pendente.


## 2026-12-06 — Progressão de tamanho dos mapas

- **Pedido:** adicionar um segundo mapa 4×4 após o tutorial, de acordo com a progressão de tamanho definida por profundidade.
- **Regra registrada:** profundidade começa em 0 no tutorial e representa níveis concluídos; a cada três profundidades, o lado do mapa aumenta em uma célula, começando em 4×4 e chegando a 9×9 na profundidade 15; o tamanho fica limitado a 9×9. Assim, os níveis 1–3 têm 4×4, 4–6 têm 5×5, 7–9 têm 6×6, 10–12 têm 7×7, 13–15 têm 8×8 e 16 em diante têm 9×9.
- **Implementação:** adicionado `boardSizeForDepth`; o gerador atribui a cada mapa a profundidade `level - 1`. Os mapas abaixo de 9×9 usam composição compacta compatível com a grade; o mapa 9×9 mantém a composição padrão. O tutorial continua exclusivo do level 1; o level 2 é um mapa regular de 4×4. Toda geração mantém exatamente uma saída e posição inicial segura.
- **Verificação automatizada:** 3.000 mapas em 30 profundidades, progressão de tamanho, saída única, posição inicial segura e contagens de armadilhas/consumíveis.
- **Pendente:** probabilidades altas para poções de vida e estamina não foram aplicadas, porque os percentuais seguem indefinidos; no protótipo atual há apenas Poção de estamina na composição compacta. Build e teste manual desta alteração ainda pendentes. Nenhuma release foi atualizada.


## 2026-12-06 — Reabrir as opções de uma saída já descoberta

- **Relato de teste de Anderson:** depois de encontrar a saída e escolher continuar explorando, não havia como voltar a ela e avançar mais tarde.
- **Causa confirmada:** a política correta bloqueia escavação repetida, inclusive na saída, mas o atalho Espaço tratava uma saída já escavada como qualquer outra célula já escavada e não oferecia uma interação alternativa.
- **Correção:** Espaço sobre a saída descoberta reabre as opções de voltar à guilda, avançar ou continuar explorando. Isso não marca a célula como escavada novamente, não gasta estamina nem turno. A reabertura tampouco restaura saúde/estamina ou usos da placa; a restauração permanece apenas no primeiro encontro da saída. Outras células escavadas continuam bloqueadas.
- **Verificação automatizada:** teste cobre saída escondida/descoberta, bloqueio de nova escavação, ativação sem custo e preservação dos recursos ao reabrir. Build e novo teste manual de Anderson ainda pendentes. Nenhuma release foi atualizada.


## 2026-12-06 — Guilda organizada por personagens e serviços

- **Relato de teste de Anderson:** ao voltar à guilda, os consumíveis não apareciam; os serviços estavam em uma lista única, sem personagens, diálogos ou separação por função.
- **Correção de estrutura:** a tela da guilda agora abre uma lista de quatro personagens. Cada seleção exibe o personagem, sua fala e somente o serviço correspondente. Esc fecha o serviço e retorna à lista de personagens. Acessibilidade inclui headings, navegação por botões e fala do diálogo.
- **Wanda:** estoque ilimitado de Poção de vida (20), Poção de estamina (20), Elixir da salamandra (15), Elixir do cavalo (15) e Elixir do urso (10). Compras respeitam ouro e capacidade do inventário e são inseridas no inventário como consumíveis. Implementado o uso da Poção de vida, que recupera até 20 pontos.
- **Blake:** melhorias de mochila, traje, picareta, saúde máxima e estamina máxima. **Felix:** melhorias da placa de runas e bússola. Os custos de cada trilha continuam em 40/80/140 moedas por nível.
- **Kara:** informa quantidade e valor dos tesouros e permite trocar todos por ouro; não oferece uma ação vazia quando o inventário não contém tesouros.
- **Verificações:** sintaxe JavaScript, IDs únicos/estrutura HTML e testes da lista de preços, compra repetida (estoque ilimitado), bloqueio por falta de ouro/capacidade e presença dos quatro serviços/diálogos em pt-BR e inglês passaram. Não foi executado build Vite nem novo teste manual no navegador; não atualizar releases.


## 2026-12-06 — Validação manual da guilda por Anderson

- **Evidência:** após atualizar o clone para o commit `89594544b5004f9af29b17a08fb78cbfc5db4db3`, Anderson testou o fluxo da guilda e informou: “Perfeito, tudo funciona como deveria”.
- Isso valida o teste manual por Anderson da mudança de guilda descrita na entrada anterior: menu por personagem, apresentação dos diálogos e serviços, estoque de consumíveis da Wanda e transações dos demais personagens.
- O feedback foi usado para autorizar a atualização do README e das releases de Distribuição e Backup. A release Teste não será alterada. A compilação Vite não foi executada por nós nesta etapa; não há afirmação adicional sobre build ou validação independente de leitor de tela.


## 2026-12-06 — Criação de personagem e retratos SVG

- **Pedido:** Novo jogo deve abrir criação breve de personagem com nome, gênero e escolha entre avatares com descrição e variantes femininas/masculinas; também foram especificadas as aparências dos quatro NPCs e a alteração de Kara para Karha.
- **Fluxo implementado:** Novo jogo abre um formulário antes de gerar o tutorial. Nome é obrigatório (máximo 24 caracteres). Gênero oferece Feminino ou Masculino. A lista apresenta raposa, humano, anão e canário com retrato SVG e descrição; trocar gênero redesenha todas as variantes. Nome, gênero e avatar são guardados no estado e preservados ao avançar de level; o perfil aparece no cabeçalho de jogo.
- **Retratos:** módulo `character-art.js` cria ilustrações vetoriais em runtime para as oito combinações de avatar e gênero e para Wanda, Blake, Felix e Karha. Os retratos são acompanhados de texto/nomes acessíveis; aparência importante também está descrita no menu e no serviço do NPC.
- **NPCs:** Karha substitui Kara na lista de serviços; foram aplicadas as descrições visuais especificadas por Anderson.
- **Verificação estática/automatizada:** sintaxe dos módulos; construção SVG simulada para oito variantes e quatro NPCs; integração do formulário, validação do nome, fluxo inicial, persistência do perfil entre levels e traduções pt-BR/inglês; verificação de IDs HTML e remoção das chaves antigas de Kara.
- **Pendente após implementação:** build Vite e validação prática com leitor de tela/visual. O teste manual da criação de personagem e da guilda foi concluído por Anderson em 2026-12-07; ver entrada de validação abaixo. Nenhuma release foi atualizada.


## 2026-12-07 — Validação manual da criação de personagem e da guilda

- **Criação:** Anderson testou o fluxo e confirmou que “a criação funciona certinha”.
- **Guilda:** após executar e testar a versão atualizada, Anderson confirmou: “a guilda funciona”.
- Esses relatos contam como validação manual real do jogador para os fluxos de criação e guilda implementados no commit `0e26efdf42986f13021eba4294f35ae402a0b42c`. Nenhum problema foi relatado.
- Build Vite e validação prática independente com leitor de tela/visual permanecem sem confirmação. Nenhuma release foi atualizada.

## 16/12/2026 — Arena em tempo real validada e redefinição de conceitos

- Na madrugada, a fatia isolada de arena compilou via Tauri e abriu em
  janela desktop própria (branch `feature/arena-tempo-real`; main
  intocada). Anderson validou jogando: combate em tempo real lido pelo
  som funciona. O navegador foi descartado como contêiner de teste
  (Ctrl+W fechava a página no meio da luta).
- Cues de alcance separados a pedido dele e validados: ataque (runa,
  alcance + arco) × perigo (grave, raio de contato).
- Anderson commitou ícones do Tauri, fonte do ícone e lockfiles
  (`225225e`).
- Sessão de design: redefinição dos conceitos de turno para tempo
  real, novo personagem (Armando, o Tatu, líder da guilda) e a tese da
  guilda. Registro completo em `docs/redefinicao-tempo-real.md`.
- Fechamento da sessão de design (16/12, tarde): todas as tabelas de
  números v1 aprovadas (escavação, combate, energia, economia, skills
  e Truques); pendente apenas a integração da arena ao jogo principal.
  O documento `docs/redefinicao-tempo-real.md` é a referência.

- Fatia 1 (áudio): cinco receitas Genny novas aguardando renderização do Anderson no PC dele — exit-beacon, exit-found, diggable-cue, step-earth e step-dug. Regra reafirmada por ele: som novo se gera no Genny desde o começo; nunca distorcer WAV já gerado.

- Fatia 1 (mina de treinamento) VALIDADA pelo Anderson jogando: escavação por toque (um aperto começa, outro para — segurar a tecla impedia o NVDA de ler o resultado), áreas escaváveis em nível aberto, parede sem deslize, farol da saída por bip, e a regra "achou anuncia, não achou é silêncio". Tutorial do Armando concluído.

## 19/12/2026 — Fatia 3: o mapa de sistemas (mapa 3 do tutorial)

- **Motivação (do Anderson):** faltavam duas mecânicas básicas antes do exame — armadilhas e desenterrar tesouro de paredes/pedras/rochas. Ele vetou o porte direto do jogo antigo: os tempos e efeitos AUMENTARAM para os elixires virarem estratégia, não tapa-buraco.
- **Escavação com conteúdo:** células escaváveis de chão e o novo tipo ROCHA (parede escavável com o Espaço, encostado; dureza 60; prioridade do chão sob os pés) escondem moedas/elixir/armadilha/sítio/vazio. Rocha cavada vira alcova pisável (decisão do assistente, sinalizada para veto). A pista passiva do jogo antigo ficou FORA desta fatia.
- **Armadilhas como situações:** dano 18 instantâneo; fogo explode 14 e deixa a área 3×3 queimando 20s (7/s dentro; aos 10s destrói o conteúdo por cavar da zona); veneno deixa a área tóxica 20s (3/s); gelo congela as 8 vizinhas por 30s (não cava sem o efeito do urso; pisar drena 4 de energia/s); tremor se espalha em onda (0,35s/célula), 10 por acerto em quem estiver na célula, revela o conteúdo alcançado e detona outras armadilhas em cadeia (0,3s). Dano de armadilha no tutorial tem piso de 1 de vida (sem sistema de morte ainda).
- **Elixires:** kit do Armando (1 de cada) no mapa 3; teclas 1/2/3; efeito de 15s; recusa sem gasto (sem estoque ou efeito já ativo); H anuncia contadores e efeito ativo com segundos restantes.
- **Minigame de desenterrar (modelo Pokémon Reborn):** sítio 4×4 (chão) ou 4×3 (parede), camadas 2/1/0, peça de tier+1 pontos; cavar em volta expõe por desmoronamento lateral; bater na peça sob camada fina custa 25% do valor e +25 de colapso (cavada comum +8); colapso em 100 soterra o sítio (na parede, 15 de dano em quem cava); Esc abandona com o sítio persistente. **Regra de tier:** picareta acima do tier do tesouro extrai direto, sem minigame (picareta fixa em nível 1 nesta fatia).
- **Mapa 3 fixo (18×14)** em bolsões sequenciados: entrada/kit → chão (moedas, dano, vazia) → rochas (urso, tremor, moedas) → fogo (cavalo e moedas dentro da zona) → gelo (moedas congeláveis) → veneno (a mancha na rota) → sítio tier 1 garantido → porta de saída (regras do mapa 2). Cadeia: concluir o mapa 2 carrega o mapa 3; concluir o mapa 3 fecha com a fala do Armando provocando o exame (combate + chave ficam para a próxima fatia).
- **Sons novos (receitas Genny em `prototype/audio/specs/`, WAVs em `prototype/public/audio/`):** fire-crackle (crepitar da zona), elixir-drink (gole), glint (brilho exposto, com pan por coluna), treasure-tick (tique metálico de aviso), treasure-crack (trinca da peça). As armadilhas reusam os WAVs legados trap-damage/fire/poison/ice/tremor.
- **Infra:** as dimensões viraram por-nível (state.cols/rows/worldW/worldH) para o mapa 18×14 conviver com os mapas 16×12; a renderização calcula a escala do nível atual.
- **Verificação:** sintaxe de todos os JS modificados; suítes headless da simulação (conteúdo, rocha, as cinco armadilhas incluindo a cadeia do tremor, elixires, minigame completo) e do controlador com DOM falso (cadeia mapa 2 → mapa 3 e conclusão do mapa 3 pela porta). **Ainda não validado:** playtest do Anderson (o mapa aguarda o ouvido dele, como todas as fatias).

## 19/12/2026 — Correção pós-playtest da Fatia 3: a camada de som

- **Retorno do Anderson jogando o mapa 3:** o minigame de desenterrar foi aprovado ("funcionou bem, tá divertido") — o que faltou foi som em três frentes, e um registro de design: as teclas fixas 1/2/3 dos elixires são PLACEHOLDER do tutorial; no jogo final os elixires moram no inventário e o jogador atribui os próprios atalhos (registrado no documento de design, seção de Elixires).
- **A rocha se anuncia:** antes, só o chão escavável tinha indicação sonora — a rocha, nenhuma. Agora ela entra na disciplina dos interativos: `state.rocksInView` (lista viva paralela à dos objetos), evento `near-rock` por aproximação (sair de vista rearma) com o anúncio "Rocha escavável.", bip repetido espacializado com ganho por distância no controlador, e toque cheio ao encostar. Som novo: `rock-cue.wav` (receita Genny `rock-cue.json`: hit com lowpass).
- **Desfecho da escavação por som:** o anúncio "Buraco aberto." foi removido. O evento `block-break` agora carrega o `outcome` e o controlador toca um som por resultado, reusando os legados do jogo antigo: moedas → `dig-coins.wav`, item/elixir → `dig-item.wav`, tesouro (extração direta por tier e extração do minigame) → `dig-treasure.wav`, vazio → `dig-empty.wav` SEM anúncio (a regra "achou anuncia, não achou silêncio" virou silêncio de voz, não de som). Armadilha soa só com o som dela; saída, com o exit-found. O `blockBreak` genérico perdeu a sua chamada.
- **Minigame sonoro:** tique suave (ui-move baixinho) a cada passo do cursor; cavar ponto já aberto virou evento próprio (`mg-dig-open`) com baque oco — e, de quebra, parou de somar colapso: cavar o vazio agora é de graça e não muda estado nenhum; extração com `dig-treasure`; desmoronamento com estrondo próprio (`collapse.wav`, receita Genny `collapse.json`: wood_crack grande + baque filtrado); entrada com brilho + tique de confirmação; Esc com o tique um tom abaixo.
- **Docs:** documento de design ganhou a nota do placeholder dos elixires e a seção da correção; a ajuda (`mine.html`) foi reescrita nos pontos afetados (rocha, desfecho sem "buraco aberto", sons do minigame, nota dos atalhos).
- **Verificação:** sintaxe dos JS; suítes headless da simulação (rocha em vista com rearma por aproximação, matriz de desfechos da escavação, minigame: ponto aberto sem custo, extração e colapso) e do controlador com DOM/áudio falsos (sons e anúncios de cada situação, regressões dos mapas 1–3). **Ainda não validado:** novo playtest do Anderson.

## 19/12/2026 — Correções A pós-playtest completo (Fatias 1–3)

- **Retorno do Anderson jogando as três fatias:** o minigame e os sons de desfecho foram aprovados; o resto foi correção de sistemas — som espacializado apontando para o lado errado (farol da saída do mapa 1, parede rachada e baú do mapa 2, bips de passagem), rochas do mapa 3 sem interação além da primeira, e anúncios de proximidade que só disparavam uma vez. (A tela cheia de instruções e os diálogos em caixa própria ficam para a fatia de diálogos.)
- **Auditoria de áudio espacial (empírica, com AudioContext falso gravador dirigindo o controlador real):** TODAS as posições entregues à camada de áudio já nasciam certas — farol da saída no centro da célula da saída, bips de objeto/rocha/passagem nos centros das suas células, censo de passagens conferido célula a célula (mapa 2: só {(5,9), (10,1)}; mapa 1: vazio). Os suspeitos "coordenada de célula crua" e "troca de eixos" NÃO se confirmaram. O defeito real era o REFERENCIAL: o ouvinte era atualizado com `setTargetAtTime` (τ = 0,03, reagendado a cada quadro) — como o olhar do Buscador gira em degraus discretos, o referencial chegava ATRASADO ao giro, e o bip disparado logo depois de uma virada soava rotacionado ("primeiro tocou à minha esquerda; depois de encostar, tocou do lado certo"). Correções: (1) o ouvinte agora é atribuído DIRETAMENTE a cada quadro, sem suavização; (2) os toques de DESCOBERTA (objeto e rocha), que eram centrados, passaram a ser espacializados na posição da fonte — o primeiro som já aponta; (3) o som de abertura do baú, também centrado, idem; (4) TODA posição entregue ao áudio nasce agora de um único conversor, `cellToWorld(col, row)` em `mine-sim.js` (simulação e controlador), para nenhum ponto de chamada futuro entregar célula crua como se fosse mundo.
- **Rochas sólidas de verdade + escavar por alcance:** a rocha já bloqueava o movimento no código, mas o ALVO da escavação tinha uma preferência pelo hemisfério do olhar (penalidade +100 para a rocha "atrás") — andando ao longo do Muro B, só a primeira rocha (encarada de frente) cavava; as outras, ao lado, nunca. O alvo virou a régua do golpe: a rocha MAIS PRÓXIMA dentro de OBJECT_REACH, de qualquer lado. E a prioridade do Espaço inverteu: rocha ao alcance cava ANTES do chão sob os pés (o chão continua o alvo quando não há rocha por perto).
- **Anúncios de proximidade se repetem:** near-object, near-rock e o aviso da porta disparavam uma vez só (por corrida ou por nível). Agora disparam a CADA ENTRADA no raio — regra do designer: "se o jogador quiser ficar saindo e voltando pra ouvir algo, é escolha do jogador". O rearme é a saída de verdade: além do raio + 0,3 de histerese (na porta, OBJECT_REACH + 0,3), para a borda não virar metralhadora. Os bips repetidos não mudaram.
- **Regra de geração registrada (documento de design, "Missões: geradas e fixas"):** mapa gerado tem composição prevista e LOCALIZAÇÃO sorteada a cada geração; os mapas do tutorial são a exceção fixa.
- **Verificação:** `node --check` em todos os JS; suíte headless da simulação (56 asserções: colisão e escavação da rocha por quatro lados + prioridade + regressão do chão, reanúncio com histerese de objetos e rochas, censo de passagens de 7 posições nos três mapas, regressões de conclusão dos mapas 1–3, as cinco armadilhas com a cadeia do tremor, os três elixires em situação, minigame extraindo e desmoronando); harness do controlador com AudioContext gravador (29 asserções: rota jogada de verdade — mapa 1 cavado até a saída, mapa 2 até a porta, entrada no mapa 3 — com posição e direção conferidas de cada bip: farol, parede, baú, passagem e porta, e o anúncio da porta disparando duas vezes na mesma corrida). **Ainda não validado:** o ouvido do Anderson no Tauri — é ele quem diz se o som agora aponta certo.

## 20/12/2026 — Fatia de diálogos: caixa própria, mundo pausado, tela limpa

- **Motivação (do Anderson, no playtest completo):** a tela do jogo estava abarrotada de instruções "como uma página web" — e fala de personagem jogada no aria-live não é cena. A regra que ele cravou: diálogo é como nos jogos dos anos 90, **o mundo para pra você ler**, e o que aparece na tela é o jogo.
- **Motor de diálogos (só controlador, `mine.js`):** um diálogo é uma fila de linhas `{speaker, text}` (speaker null = linha de sistema). Aberto, ele PAUSA o mundo (a simulação não é chamada; zonas, ondas e temporizadores congelam; o desenho continua), mostra a caixa na parte de baixo da tela (plaquinha com o nome + a fala) e lê a linha atual no aria-live como "Nome: fala". O Enter avança linha a linha e fecha na última; com a caixa aberta, o Enter é dela e as demais teclas são ignoradas, com as bordas sincronizadas para nenhuma tecla segurada vazar para o mundo ao fechar. `startDialogue` enfileira: o diálogo abre no topo do quadro seguinte (o anúncio do evento que o disparou tem o quadro dele antes) e NUNCA durante o minigame — o que disparar com o sítio aberto espera ele fechar.
- **Conversões:** abertura do mapa 2, primeira quebra, despedida do mapa 2 ("O tatu aprova" virou primeira pessoa) e abertura do mapa 3 (a fala única virou três linhas: kit, filosofia do elixir, paciência do tesouro) e o fechamento do mapa 3 são cenas de diálogo do Armando; a conclusão do nível 1 é a linha de sistema que abre a cena do mapa 2.
- **Instruções de sistema, uma vez por tópico por sessão:** a primeira porta (mapa 2) se apresenta em diálogo ("É uma porta. Encoste e aperte Enter para abrir.") — depois, vale o anúncio comum a cada aproximação; a primeira armadilha ensina "Armadilhas moram dentro das células escaváveis."; o primeiro sítio de tesouro deixa a lição do minigame enfileirada para abrir quando o sítio fechar (o anúncio de entrada do minigame encolheu para a descoberta + a leitura do cursor).
- **Tela limpa:** o `mine.html` perdeu TODAS as seções de ajuda visíveis — ficou título mínimo, canvas, caixa de diálogo, o botão de reiniciar e o anunciador agora visualmente oculto (`.sr-only`). O texto integral da ajuda foi preservado em `docs/ajuda-prototipo.md` (referência, fora da tela), com a nota da porta atualizada para o novo comportamento.
- **Docs:** o documento de design ganhou a seção "Diálogos — o modelo dos anos 90".
- **Verificação:** `node --check` nos JS; suíte da simulação da rodada anterior sem regressões; harness do controlador com DOM falso jogando a rota (mapa 1 cavado até a saída) e conferindo: diálogo de abertura do mapa 2 com o mundo congelado sob teclas de movimento, avanço linha a linha pelo Enter até fechar e o mundo retomar; diálogo de instrução da porta uma única vez e anúncio comum na volta; abertura do mapa 3 em quatro linhas; lição da primeira armadilha uma vez só; minigame funcionando sem diálogo dentro dele e a lição do sítio abrindo ao sair; conclusão do mapa 3 em diálogo; e a página sem nenhuma seção de ajuda (a ajuda existe em `docs/ajuda-prototipo.md`). **Ainda não validado:** playtest do Anderson.

## 20/12/2026 — Som espacial relativo ao MAPA (decisão do designer)

- **A decisão (palavras do Anderson):** "nesse tipo de jogo, onde a orientação do personagem não tem ajuste fino, o som tem que ser dado de acordo com a posição do personagem no mapa, e não de acordo com a direção para qual ele olha". A justificativa dele: som relativo ao olhar faria sentido num jogo com teclas de giro ou uma tecla dedicada de direção do olhar; este jogo é deliberadamente simplificado, então o referencial é o mapa. Registrada no documento de design, seção "Som espacial relativo ao MAPA" — que supersede o modelo relativo ao olhar.
- **A mudança é uma só, no motor (`audio.js`, `setListener`):** a POSIÇÃO do ouvinte continua seguindo o jogador; a ORIENTAÇÃO virou fixa no mapa — frente (0, 0, -1) (norte), cima (0, 1, 0) — e o `player.facing` é ignorado de propósito. Os pontos de chamada (`mine.js` ×3, `arena.js` ×1) não mudaram: a assinatura ficou e só a posição é lida. A arena divide o motor e herda a regra. A atribuição direta sem `setTargetAtTime` (rodada A) fica como estava.
- **Auditoria de caminhos (o que NÃO muda):** sons posicionais são só os do `play()` com posição (PannerNode) — farol, bips de objeto/rocha/passagem, inimigo, zonas. Os sons do MINIGAME foram conferidos um a um e nenhum passa pelo ouvinte: o brilho (`glint`) e os tiques são `playUi` com o pan da coluna do sítio, e tick metálico, trinca, baque de ponto aberto, colapso e extração são `play()` SEM posição (diretos) — comportamento idêntico ao validado. Auditados e fora da regra, registrados no documento de design: a varredura de navegação da arena (`nav-audio.js`, só da página de teste) classifica frente/lados pelo olhar com pans de UI, e a ordem dos bips de passagem numa varredura é sequência de leitura a partir do olhar (a posição de cada bip é a da brecha).
- **Verificação:** `node --check` em todos os JS de `prototype/src/realtime/`; teste unitário do `audio.js` com contexto falso gravador (32 asserções: frente fixa (0,0,-1) e cima (0,1,0) com o facing em norte/leste/sul/oeste/diagonal, posição seguindo o jogador, e o caminho de cada som auditado — PannerNode × playUi × direto); harness do controlador real jogando o mapa 1 (173 asserções: saída cavada de verdade e, em quatro estações em volta dela × quatro facings, a direção relativa de cada bip IDÊNTICA nos quatro facings e igual à geometria do mapa — oeste (+4, 0), leste (−2, 0), sul (0, +4), sobre a saída (0, 0) — mais a oclusão do farol no mapa 2 e a regressão do diálogo); suíte da simulação (59 asserções: oclusão, conclusões dos mapas 1–3, armadilhas, elixires, minigame). **Ainda não validado:** o ouvido do Anderson no Tauri.

## 20/12/2026 — NADA é relativo ao olhar: ordem da varredura no mapa + auditoria completa do facing

- **A regra, na forma final do Anderson:** "nada deve ser relativo ao olhar". A rodada anterior tinha fixado o OUVINTE no mapa; sobrava um comportamento informacional relativo ao olhar, registrado no documento como "só a sequência de leitura": a ORDEM dos bips de uma varredura de passagens começava do facing (frente → direita → trás → esquerda de quem olha). Com a extensão da regra, isso acabou: a varredura agora corre em sentido HORÁRIO a partir do NORTE DO MAPA (norte → leste → sul → oeste), a mesma venha o último passo de onde vier — ângulo polar `atan2(dx, -dy)` a partir do jogador, empate no mesmo raio resolvido pela brecha mais perto. A posição de cada bip não mudou: continua nascendo na brecha.
- **Esclarecimentos do designer, registrados no documento de design:** (1) a regra é sobre SOM/INFORMAÇÃO — a orientação VISUAL do personagem é boa e desejável: quando o sprite substituir o círculo (fatia de arte), a direção desenhada ajuda quem enxerga; desenho não é referencial, e o `facing` guardado (última direção de movimento) passa a servir SÓ ao desenho. (2) O escopo é DESTE jogo: a regra nasce do desenho deliberadamente simplificado do Retrievers (sem teclas de giro nem tecla de olhar), não é lei universal dos outros projetos dele.
- **Auditoria completa do `facing` na mina (`mine-sim.js`, `mine.js`, `audio.js`):** usos do valor guardado — dados de spawn dos três mapas e `createPlayer` (guarda), atualização a cada passo de movimento (última direção), `setListener` (IGNORA o facing desde a rodada anterior) e o risco de orientação no canvas (desenho — classe confirmada pelo designer: fica, é intenção). Lógica direcional sem a palavra facing, conferida uma a uma: teclas mapeiam para eixos fixos do mapa (`input.js`); movimento anda-até-encostar nos eixos do mundo; mira do golpe = quebrável mais próximo ao alcance com linha de visão; alvo da rocha = mais próxima ao alcance com linha de visão (a preferência pelo hemisfério do olhar morreu na Correção A); escavação = sítio sob os pés → rocha ao alcance → chão sob os pés; baú e porta = mais próximo ao alcance; anúncios do tremor nomeiam os OITO VENTOS DO MAPA a partir do delta de células; a onda do tremor se espalha em ordem horária A PARTIR DO NORTE; scanner de passagens e listas de objetos/rochas em vista são raio + linha de visão a partir da posição; sons de batida são de material, sem direção nenhuma. Minigame conferido: cursor e sons vivem na GRADE do sítio (pan do brilho = coluna da grade) — absoluto, sem olhar. `nav-audio.js` é da página de teste da arena, fora do jogo e fora do escopo: listado, intocado. **Conclusão: a ordem da varredura era o ÚNICO comportamento informacional relativo ao olhar que restava.**
- **Verificação:** `node --check` nos três arquivos; suíte NOVA da ordem da varredura (controlador real + áudio gravador; mapa 3, célula (13,9), três brechas — norte exato, leste exato, noroeste): 17/17, com a ordem (27,17) → (29,19) → (25,17) IDÊNTICA sob os quatro facings (sob a regra antiga, facing leste daria L,NO,N e facing sul N,NO,L — a suíte separa as regras). Regressões: suíte da simulação 59/59 (oclusão, conclusões dos mapas 1–3, armadilhas, elixires, minigame), harness do controlador do modelo relativo ao mapa 173/173 (inclui a regressão do diálogo: mundo pausa, Enter avança), unitário do áudio 32/32. A suíte antiga da Frente 2 (modelo relativo ao olhar) falha 10 asserções — as que afirmam o modelo SUPERSEDIDO (ouvinte seguindo o facing); é a expectativa velha morrendo, não regressão: a suíte que a substitui está verde. **Ainda não validado:** o ouvido do Anderson no Tauri.

## 20/12/2026 — Correção de sequência: a lição do sítio vem ANTES do minigame

- **A correção (do Anderson, no playtest):** depois de desenterrar o tesouro, o jogo explicava como se opera o minigame — "depois que já terminei a coisa, não precisa saber como faz". A lição do primeiro sítio nascia no evento de entrada, mas, como diálogo não abre durante o minigame, ela ficava na fila e só abria quando o sítio FECHAVA (extração, colapso ou Esc): ensinava depois de jogado.
- **A inversão (só controlador, `mine.js`):** na PRIMEIRA descoberta, a entrada no minigame fica SEGURADA (`pendingSiteEntry`): a simulação cria o sítio e marca `state.minigame` no passo da descoberta, como sempre, mas a cena espera — a lição abre no topo do quadro seguinte (o anúncio da descoberta, "Um brilho maior que moedas!", tem o quadro dele antes), o mundo fica pausado na caixa, o painel do minigame nem desenha, e o ramo do minigame não roda. Quando a lição fecha, `closeDialogue` solta a entrada: a leitura do ponto inicial do cursor é anunciada nesse momento (ela é o anúncio da ENTRADA — com a entrada segurada, esperava junto) e o minigame assume no quadro seguinte. A condição de abertura de diálogo no topo do quadro ganhou a exceção da entrada segurada, e o ramo do diálogo passou a sincronizar também o vetor do minigame (`prevMgMove`), para uma direção segurada durante a caixa não virar um passo do cursor na abertura.
- **O comportamento adiado morreu:** extração, colapso e Esc não disparam diálogo nenhum — a lição já foi dada. Reentrada num sítio abandonado (resumed) e segundo sítio na mesma sessão entram direto, como já era a regra da bandeira de uma vez por tópico. Texto da lição, sons e anúncios de entrada e o miolo do minigame: intocados.
- **Docs:** o documento de design ganhou o esclarecimento na seção de diálogos (a lição do primeiro sítio abre ANTES do minigame, com a entrada segurada; nenhum diálogo nasce ao sair do sítio).
- **Verificação:** `node --check` em `mine.js`; harness do controlador com DOM/áudio falsos jogando pelo teclado simulado (34 asserções: a lição abre antes de o minigame abrir — descoberta anunciada, leitura do cursor ainda NÃO anunciada, cursor e camadas inertes sob setas e Espaço durante a caixa, mundo pausado em tempo e posição — e o minigame abre ao fechar, com a leitura do cursor; Esc sem diálogo e com o sítio intacto; reentrada imediata e sem diálogo; extração pelo caminho seguro sem diálogo ao sair; segundo sítio plantado na mesma sessão entrando direto, sem lição; a lição abrindo exatamente uma vez na sessão; e a regressão do caminho genérico de diálogos pela lição da primeira armadilha); suíte da simulação (15 asserções: conclusão dos mapas 1, 2 e 3, armadilha de dano, elixir, minigame extraindo e desmoronando, abandono por Esc). **Ainda não validado:** playtest do Anderson.

## 20/12/2026 — Passagens: o gatilho vira ALINHAMENTO (o bip é o "dá pra virar AQUI")

- **O incômodo que sobrou (do Anderson, jogando):** os sons de caminho ainda estavam "um tantinho confusos" — o bip chegava um pouco antes do caminho de verdade. O modelo que ele ditou, nas palavras dele: "estou andando numa direção e se houverem caminhos disponíveis à medida em que ando, os beeps devem indicar essa possibilidade assim que eu estiver alinhado a essas passagens". E a justificativa: com bip só de PROXIMIDADE, não dá pra saber quando se está apenas PERTO de uma passagem e quando se CHEGOU ao ponto onde dá pra virar nela — a proximidade só diz que existe uma passagem em algum lugar por perto; o bip do alinhamento marca o ponto ACIONÁVEL, o "dá pra virar AQUI". Registrado no documento de design, seção "Passagens — o bip é o ALINHAMENTO".
- **O gatilho novo (só controlador, `mine.js`):** a cada quadro, o conjunto de brechas ALINHADAS = as do censo de sempre (`scanPassagePoints`: brecha flanqueada por paredes, dentro de VIEW_RADIUS, com linha de visão) cuja LINHA ou COLUNA é a da célula do Buscador. Bipa a brecha que ENTROU no conjunto (borda de entrada contra o quadro anterior), uma vez por entrada; continuar andando alinhado não repete; sair do alinhamento (linha E coluna, ou raio/linha de visão) rearma — e brecha que NASCE alinhada (a quebrável que vira passagem com o Buscador já na linha dela) bipa no quadro em que aparece. Alinhamentos simultâneos (cruzamento) saem em sequência rápida de 110 ms, nunca acorde, na ordem fixa no mapa (norte, sentido horário). Brecha diagonal continua sendo só uma célula: a régua é a mesma.
- **O que foi REMOVIDO:** a maquinaria inteira do gatilho antigo — estabilidade (o mesmo conjunto em duas avaliações seguidas), o fôlego `PASSAGE_SWEEP_COOLDOWN` entre varreduras, os conjuntos pendente/anunciado e a avaliação só em mudança de célula. Os ganchos de teste acompanharam: `getSweepCount`/`getLastSweep` viraram `getPassageTriggerCount`/`getLastAlignment`. O CENSO não mudou uma vírgula: o que é passagem, o raio e a linha de visão são os mesmos de antes — mudou só o QUANDO.
- **Docs:** documento de design ganhou a seção do alinhamento (com a justificativa do designer) e o boletim da ordem na seção "NADA é relativo ao olhar" foi ajustado ao vocabulário novo; a ajuda (`docs/ajuda-prototipo.md`) trocou a descrição morta (varredura que se firma + ordem a partir do olhar) pelo modelo do alinhamento.
- **Verificação:** `node --check` em `mine.js`/`mine-sim.js`; suíte NOVA do gatilho (controlador real + AudioContext gravador): 21/21 — (a) mapa 3, andando para leste pela linha 10, a brecha (14,9) bipou exatamente UM bip, já com o jogador na coluna 14 (nada uma célula antes); (b) mapa 2, entrar no alinhamento da (5,9) bipa uma vez, atravessá-la andando alinhado não repete, sair da linha e voltar bipa de novo; (c) aproximação diagonal da (10,1), perto e em vista, sem nunca alinhar: ZERO bips; (d) mapa 3, cruzamento em (14,8): três bips num único disparo, na ordem do mapa — (29,19) → (27,17) → (25,17); (e) rota natural do mapa 2 com exatamente DOIS bips (um por brecha, cada um no seu alinhamento), conclusão do mapa pela porta e a cena de transição pausando o mundo. Regressões: suíte da simulação 15/15 (censo dos três mapas conferido posição a posição, oclusão por LOS — a (10,1) some atrás do Muro B —, conclusão do mapa 1, armadilha/elixir/minigame do mapa 3) e a suíte da lição do sítio 34/34 (diálogos e minigame intactos). Transparência: as rodadas de falha do caminho foram dos MEUS testes, não do jogo — teleporte para dentro de uma célula de muro no mapa 3, a expectativa de LOS ignorando o atalho de adjacência diagonal já validado, o contrato de entrada da simulação lido errado (ela consome PULSOS de borda, `digPressed`, não tecla segurada) e pernas de rota parando na COSTURA entre linhas (o círculo do Buscador roça a caixa da linha vizinha; a colisão sem deslize lateral é a regra certa — as pernas agora andam pelo meio das linhas). **Ainda não validado:** o ouvido do Anderson no Tauri.
