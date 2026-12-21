# Cyber Pong: Reboot

![Identidade do jogo](assets/identity/logo.svg)

Um roguelike de Pong para um jogador. Defenda a esquerda, transforme rebatidas em energia e monte uma raquete com Cyberchips. A arte, o som e as regras desta versão foram criados para o Reboot.

![Duelo no terraço](assets/scenes/duel.webp)

## Versão 1.6.1 para testes

O [guia da atualização](docs/ATUALIZACAO-1.6.1.md) descreve a Refração da Spectra, os seis chips revisados, a nova regra das réplicas inimigas, a música e a auditoria das especializações. Há [instruções para executar o AppImage no Linux](desktop/README.md).

Para comparar a Hydra no primeiro duelo, cole `TESTE14~2303` ou `TESTE86~2303` no campo da seed. Na primeira configuração a Salva se abre mais. Na segunda, as réplicas ficam mais juntas.

## Atualização 1.6.0

Antes de entrar na arena, confira as especializações do rival. Os 21 adversários mantêm suas habilidades principais e recebem combinações próprias da seed. Durante a Camuflagem Óptica, siga a bola até o contato. O Phantom permanece invisível por 2,1 segundos.

Os chefes têm apresentações diferentes durante o saque. Enter pula a entrada. Ao fim da run, confira a build e as contribuições de cada chip. Para rever uma partida registrada, abra Histórico e escolha Relatório.

A edição desta atualização é o AppImage para Linux x86-64. Veja as [instruções de execução](desktop/README.md) e o [relatório de testes e balanceamento](docs/ATUALIZACAO-1.6.0.md).

## Atualização 1.5.2

Na 1.5.2, a Spectra passou a iniciar com Reação em Cadeia I. A 1.6.1 substituiu a passiva antiga pela Refração, inclusive nas partidas salvas.

O menu principal retoma o estilo da 1.5.0. Os botões mantêm o espaço ao receber foco, e um raio identifica a barra de Overdrive. A carga completa continua dourada e o ataque armado fica rosa. Confira a [validação da 1.5.2](docs/ATUALIZACAO-1.5.2.md) e as [instruções para desktop](desktop/README.md).

## Atualização 1.5.1

A capa recuperou a tipografia e os ícones em pixel art do menu clássico. No canto inferior esquerdo da arena, a nova barra muda de ciano para violeta e fica dourada quando o Overdrive está pronto. O rosa indica que o disparo está armado para a próxima rebatida da bola principal. Use o botão direito ou Espaço para disparar, armar ou cancelar. Para Swing, use o botão esquerdo ou F.

O inventário, as configurações, a oficina e o manual ocultam a arena durante a pausa. A retomada pede novamente a captura quando habilitada. A opção de reduzir animações mantém os estados da barra legíveis. Consulte a [validação da 1.5.1](docs/ATUALIZACAO-1.5.1.md) e as [instruções para desktop](desktop/README.md).

## Atualização 1.5.0

O mapa mostra o circuito do setor inteiro, com uma prévia para cada nó. A loja tem áreas separadas para comprar e para melhorar ou vender. A coleção mostra os três níveis de cada Cyberchip, com atalhos para combinações. Em Configurações, use Contraste alto e Reduzir animações conforme preferir.

No modo relativo, Entrar na arena e Retomar pedem a captura durante a interação. Se o navegador recusar, o aviso na quadra indica como tentar de novo. O clique de captura não gasta o Swing. O jogo mantém o ganho escolhido no perfil.

O [relatório de validação](docs/ATUALIZACAO-1.5.0.md) detalha os efeitos, os testes e a comparação da IA com a 1.4.0.

## Atualização 1.4.0

Cada setor agora mostra uma rede completa. Siga as conexões acesas até o chefe. Passe o mouse ou use o foco do teclado para destacar os caminhos que cada escolha preserva. Os adversários freiam, disputam ângulos e usam Swing e Overdrive. Os dez blocos de integridade permitem ler danos parciais. As bolas com centro vazado dividem o dano da salva.

O [relatório da versão 1.4.0](docs/ATUALIZACAO-1.4.0.md) explica os cálculos, os testes e a migração. Há [instruções para Fedora, Arch e Windows](desktop/README.md). A base da web e do aplicativo é a mesma.

## Atualização 1.3.0

O adversário lê a trajetória em intervalos, mira espaços livres e precisa de energia e tempo para usar uma habilidade. Aprenda as três fases de cada chefe na prévia. Em Insano e Ruptura, o Corte mostra a saída prevista em amarelo. Antecipe a defesa. Em trocas longas, a raquete adversária perde mobilidade. A partir do quarto Overdrive defendido na mesma troca, cada disparo defendido causa 7 de dano direto por sobrecarga.

O [relatório de balanceamento](docs/BALANCEAMENTO.md) reúne as curvas de nível, os preços, os resultados e os limites dos testes. O perfil v1 migra ao carregar. As raquetes mantêm sua estrutura original. A oficina permite partículas, rastros da bola e efeitos de rebatida. Para Arch x86-64, use o [pacote local para pacman](desktop/README.md).

## Atualização 1.2.2

Com **Capturar mouse** ligado, abra **Esc → Configurações** para escolher entre 0,5× e 50× em passos de 0,25×. O seletor rápido oferece 1×, 2,5×, 5×, 10×, 15×, 25× e 50×. O jogo preserva o valor salvo. A sensibilidade controla a distância até o alvo da raquete. Cada modelo mantém sua velocidade máxima.

## Atualização 1.2.1

O Linux agora usa luzes locais no Canvas 2D. O shader web grava cores com alfa pré-multiplicado. A sensibilidade do mouse capturado pode ser alterada em Configurações durante a pausa. O valor inicial no Linux é 2,5× e o ajuste é salvo no perfil. A inversão de direção descarta o movimento acumulado e o alvo respeita a distância entre a raquete e a parede. Interrupções do desenho superiores a 850 ms pausam o duelo na volta da imagem.

## Atualização 1.2

A nova capa mostra o duelo. O logotipo vetorial e a interface continuam separados do fundo. O controle aceita tanto eventos de ponteiro quanto de mouse. Se o navegador gerar os dois para o mesmo gesto, o movimento e o ataque são processados uma vez. O teclado, o toque, o controle, os parâmetros de combate e o perfil v1 foram preservados.

A [edição Linux x86-64](desktop/README.md) está disponível como AppImage e executável avulso. Ambos carregam o HTML portátil e usam os mesmos dados locais. Para publicação no Netlify, extraia o pacote web e publique a pasta com `index.html` na raiz. Execute `python3 desktop/package.py --web-only` para gerar a distribuição web em `dist`. O ZIP inclui o service worker e as dependências locais. Uma instalação anterior pode exigir reabrir a página após a primeira atualização do cache.

## Recursos da versão 1.1

As 21 raquetes adversárias receberam carcaças individuais, com indicação de disparo, impacto e fase. A revisão traz seis ilustrações independentes, tipografia local, áudio com troca de faixa e captura relativa do mouse. O motor de combate, os chips, os valores da economia, as probabilidades e as rotas foram preservados.

![Catálogo de raquetes](docs/raquetes.png)

Na opção **Personalizar**, selecione partículas, rastro e rebatida. As alterações aparecem na prévia e são salvas imediatamente no perfil local. Um cadeado informa a conquista necessária. As personalizações não usam Credits e não mudam os atributos. As conquistas anteriores continuam válidas.

Para instalar ou compilar os aplicativos, consulte [Linux e Windows](desktop/README.md).

## Jogar

Abra a versão portátil `CyberPong-Reboot.html` no navegador. O arquivo contém as imagens, os scripts e o sintetizador, e funciona sem internet. Para gerar esse arquivo a partir do repositório, use Python 3.10 ou mais recente.

```sh
python3 build.py
```

O resultado vai para `dist/CyberPong-Reboot.html`. A versão modular na raiz usa módulos ES e precisa de um servidor HTTP. Para rodar localmente, execute `python3 -m http.server 8080` nesta pasta e acesse [localhost](http://localhost:8080). Em localhost ou HTTPS, o service worker guarda os recursos após a primeira instalação. Execute a montagem depois de mudar o código para renovar o identificador do cache. Nenhum pacote externo é necessário.

O navegador guarda o progresso localmente em `cyberpong.reboot.v1`. Ao jogar pelo arquivo, mantenha o mesmo caminho, navegador e perfil. Navegação privada, políticas de armazenamento e certos visualizadores móveis podem impedir o salvamento. A versão HTTP e a versão portátil têm armazenamentos independentes. Para ouvir o sintetizador, primeiro interaja com o jogo.

## Controles

| Ação | Teclado | Mouse ou toque | Controle padrão |
| --- | --- | --- | --- |
| Mover | W/S ou setas | Mover ou arrastar na arena | Analógico esquerdo ou direcional |
| Swing | F | Clique esquerdo ou botão Swing | A |
| Overdrive | Espaço | Clique direito ou botão OD | X |
| Kit / célula | Q / E | Botões no rodapé | LB / RB |
| Pausar | Esc | Botão de pausa | Start |
| Inventário | I durante o duelo | Chips no rodapé | Pelo menu de pausa |
| Navegar | Setas, Tab, Enter e Esc | Clicar ou tocar | Direcional, A e B |

Entrar e retomar solicitam captura do mouse em computadores. Esc libera e pausa, assim como perder o foco ou a captura. Clique na quadra se o navegador exigir outra interação. Em **Configurações**, o modo **Absoluto** mantém o cursor livre. Em **Relativo**, você pode desativar a captura automática e clicar na quadra para capturar. A suavização começa desligada. Alt + Enter alterna entre janela e tela cheia.

A defesa automática cobre a altura da raquete. As pontas dão mais ângulo e a velocidade vertical da raquete influencia o disparo. O Swing estende o alcance por 160 ms. O Perfect Hit exige contato nos primeiros 68 ms e até 50 unidades da face, antes dos modificadores. Um Overdrive sem bola em saída fica armado até o próximo acerto. A segunda ativação cancela a reserva.

## Regras da run

Cada um dos três setores tem cinco etapas. O primeiro combate de uma run sempre tem campo livre. A segunda etapa oferece três caminhos. Os desafios rendem 32 CR extras quando você cumpre o objetivo. A conexão escolhida define quais serviços permanecem acessíveis entre loja, reparo e cofre. Depois vem um combate e, por fim, o chefe. Entre setores, o jogador recupera 18 de integridade. Ao vencer o terceiro chefe, escolha registrar a vitória ou prosseguir no infinito.

A derrota encerra a build. Começar uma nova run substitui a anterior, com aviso na configuração. Continuar uma batalha salva abre a pausa. Um registro do duelo é gravado a cada 1,5 s, na pausa e ao sair. Dados de progresso incluem conquistas, chips encontrados e até 40 resultados. A campanha e o PvP da versão anterior continuam na [branch principal](https://github.com/RafaPalumbo/cyberpong/tree/main).

A versão de desenvolvimento dá acesso imediato a todas as raquetes, dificuldades, modos, desafios e opções cosméticas. Os desbloqueios de teste não concedem conquistas. O modo infinito pode ser selecionado na configuração da run. As vitórias reais continuam registradas no perfil.

### Repetir uma configuração

Use o botão da seed no mapa. Cole o código inteiro no campo Seed da configuração de run. Exemplo `NEKO~1000` seleciona Normal, Vector, Clássico e o conjunto inicial de conteúdo. A parte anterior a `~` aceita até 24 letras ASCII, dígitos, hífens e sublinhados. A parte final preserva dificuldade, raquete, desafio e os dois desbloqueios de conteúdo. O sufixo opcional `I` indica modo infinito. Uma seed simples usa as opções atuais. A mesma versão, decisões e estado de instalação reproduzem as ofertas. As ações do jogador mudam o resultado do duelo.

### Algumas builds

- **Refração** combina Spectra, Fork e Dual Core. Escolha a metade da raquete para mudar a trajetória e encadeie Perfect Hits com Reação em Cadeia.
- **Recirculação** usa Volt, Quantum Loop, Carga Dupla e Ressonância para encadear disparos.
- **Bastião** usa Mirror Protocol, Aegis, Blindagem Ativa e Vampire Circuit para converter defesa em pressão.
- **Precisão** combina Ronin, Janela, Precisão, Critical Error e Glass Cannon. O dano recebido dobra.
- **Juros** converte reservas em dano com Dividendos. Reter Credits compete com a aquisição de slots.

## Projeto

A referência de origem foi o commit `49c5231b6b658862b7f14e33914f4b84f6adec40`. A versão anterior atualizava a simulação uma vez por quadro, misturava efeitos, colisões e UI e usava estado mutável entre módulos com dependências circulares. A nova simulação pode rodar isoladamente. O campo lógico tem 960 × 480 unidades. O relógio acumula passos de 1/120 s, com teto de 100 ms por quadro e pausa ao perder foco. O contato usa o ponto de cruzamento da face da raquete. A IA pontua as ameaças por tempo, alcance e dano com erro de previsão, deslocamento limitado e intervalos de reação.

| Arquivo | Responsabilidade |
| --- | --- |
| `src/balance.js` | Economia, fundamentos, dificuldades, custos de energia e táticas dos chefes |
| `src/world.js` | Conteúdo, PRNG, geração das rotas e códigos |
| `src/physics.js`, `src/ai.js`, `src/rival.js` | Integração, obstáculos, colisões e padrões telegrafados |
| `src/combat.js`, `src/chips.js`, `src/volley.js`, `src/rally.js`, `src/rig.js` | Estado do duelo, eventos, passivos e sinergias |
| `src/economy.js`, `src/progress.js`, `src/access.js` | Transações, contratos, salvamento e desbloqueios |
| `src/render.js`, `src/cinema.js`, `src/callouts.js`, `src/music.js`, `src/audio.js` | Efeitos Canvas, sprites e sequenciamento Web Audio |
| `src/type.js`, `src/ui.js`, `src/integrity.js`, `src/pointer.js`, `src/main.js` | Letras e ícones, telas, barras de vida, entrada e loop |
| `assets/` | [Identidade, folhas de sprites, cenários, música e shader](assets/README.md) |
| `build.py`, `sw.js` | Empacotamento portátil e cache da versão modular |

O barramento ordena cada evento pelo ID persistente do chip. A sequência da rebatida passa por contato, Swing, Perfect, crítico e Overdrive. Gol e dano têm eventos próprios. Os efeitos passivos são consultados no ponto de consumo. Apenas a defesa da principal pelo rival com Fragmentar ou Salva pode incluir novas réplicas, adicionadas após o passo de física. O limite é de 36 bolas, 5 escudos e 3 níveis por chip. Um gol da bola principal contra o jogador dá 650 ms de proteção. O dano das réplicas tem um orçamento por lado e por lançamento. A energia extra tem limite por troca. A simulação usa o gerador da partida, enquanto sorteios de mapa, chefe, loja e loot usam fluxos separados. Partículas e ruído de áudio ficam fora da simulação.

## Verificação

Use Node.js 22+ e Python 3.10+. Rode os comandos a partir da raiz.

```sh
python3 build.py
node tests/spectra.test.js
node tests/diagnostics.test.js
node tests/expansion.test.js
node tests/sources.test.js
node tests/engine.test.js
node tests/evolution.test.js
node tests/balance.test.js
node tests/release.test.js
node tests/charge.test.js
node tests/polish.test.js
node tests/desktop.test.js
node tests/offline.test.js
```

Os testes verificam geração de 1.000 seeds, colisões de alta velocidade, combinações de chips, dano, economia, estabilidade numérica das 3.160 duplas, chefes, restauração, conclusão da run e 12.000 passos com 36 bolas. O teste do pacote verifica o HTML gerado, simula entradas, percorre telas e registra chamadas de Canvas e Web Audio com adaptadores de teste.

A atualização também testa 7 combinações de tamanho e densidade, as 21 geometrias de contato, 40 trocas de faixa, recusa e perda de captura, perfis antigos e 3 runs completas com e sem personalização.

O teste de desktop joga pelo pacote distribuído, usando entradas de mouse simuladas em quatro cadências, com eventos de ponteiro, mouse, ambos e modo absoluto. Cada caso entra na loja, conclui três setores e recupera um checkpoint. O teste offline instala o cache do service worker em memória, remove a versão anterior e solicita os recursos da publicação sem rede.

Esses testes não medem a taxa de quadros do navegador, latência real, mixagem em alto-falantes ou compatibilidade física de telas e controles. Antes de uma publicação comercial, valide esses pontos em desktop e celular, incluindo modo paisagem, pausa ao sair da aba, suporte a WebGL, persistência offline e balanceamento com pessoas jogando.
