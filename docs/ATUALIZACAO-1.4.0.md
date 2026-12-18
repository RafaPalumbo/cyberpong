# Cyber Pong Reboot 1.4.0

## O que muda ao jogar

A raquete acompanha o mouse no próximo quadro desenhado. Se você aumentava o ganho para compensar o atraso, comece por 1× em **Esc → Configurações**. A sensibilidade já salva continua valendo. O modo relativo oferece captura automática ao entrar e retomar. Com essa opção desligada, clique na quadra para capturar. O modo absoluto deixa o ponteiro livre.

As barras dos dois lados têm dez blocos de 10% cada. Um jogador com 65 de 100 HP vê seis blocos inteiros e meio bloco. O cálculo usa a integridade original. A faixa clara registra a perda recente, a dourada indica crítico e a verde destaca recuperação. Os ícones acima da barra separam escudos de vida. A barra pulsa com um quarto de vida ou menos.

### Rede do setor

Cada setor novo contém 11 nós em cinco etapas. A conexão selecionada abre apenas os destinos ligados ao nó atual. Passe o mouse ou mova o foco para destacar as conexões que sua escolha preserva.

1. Vença o duelo de entrada.
2. Opte por evento, combate ou desafio. O objetivo do desafio vale 32 CR adicionais.
3. Siga para uma loja, uma estação de reparo ou um cofre, conforme as conexões disponíveis. O cofre permite escolher um entre dois chips, substituir um instalado ou receber os 12 CR da opção de descarte. A escolha substitui uma visita a outro serviço.
4. Enfrente o combate da rota. A elite rende 29 CR e tem recompensas premium. Os demais destinos variam com a seed.
5. Todas as rotas convergem no chefe. Derrote-o para concluir o setor.

A rede usa um sorteio separado para as ligações. A run grava os nós, os conteúdos, as saídas, o percurso, os itens já oferecidos e o estado da batalha. Somente o próximo setor cria outra rede. Um save anterior sem rede termina o setor corrente com a distribuição antiga. O setor seguinte usa ramificações. Um código da versão antiga iniciado do zero gera a distribuição da versão atual. A chave do perfil, os preços, os custos dos upgrades e o saldo salvo foram preservados.

## Inteligência dos 21 adversários

| Componente | Regra da versão 1.4.0 |
| --- | --- |
| Movimento | Cada piloto leva de 75 a 240 ms para atingir a velocidade de referência. A aceleração limitada e a distância de frenagem evitam inversões instantâneas durante o deslocamento livre. |
| Leitura | A dificuldade determina o intervalo de reação e o horizonte de previsão. Cada perfil modifica antecipação, erro residual e comportamento de ataque. A IA observa o campo e extrapola efeitos visíveis, sem consultar teclas ou sorteios futuros. |
| Recuperação | Depois de uma devolução, cobre a faixa recente, considera o histórico de contatos e volta para a posição de espera do piloto. |
| Multiball | Cada ameaça recebe uma previsão de tempo, ponto de contato, distância alcançável e dano marginal. A IA avalia coberturas em sequência, ignora cópias expiradas ou sem dano e muda a mira conforme a margem de defesa. |
| Swing | Um arco rosa mostra o alcance. Custa 9 EN por 185 ms, estende a defesa em 36 unidades horizontais e 22 verticais e usa uma recarga própria. |
| Overdrive | Custa 78 EN. Exige oportunidade de ataque, energia e tempo para avisar. A IA reavalia a jogada ao fim do aviso. Cópias não consomem o disparo reservado. |

As personalidades ficam em `src/rival.js`, os custos e fases em `src/balance.js` e a seleção de ações em `src/ai.js`.

## Como funciona a salva

Na versão anterior uma réplica podia contribuir com dano próximo do integral e receber o bônus de Reação em Cadeia separadamente. A nova regra contabiliza o dano das réplicas em conjunto por lado e por saque. A principal conserva o cálculo de dano normal.

- Uma cópia tem núcleo vazado, expira após 5,6 segundos ou três contatos defensivos e não se divide. O teto técnico continua em 36 bolas.
- O grupo base rende até 58% da força da réplica mais forte que marcou. A maior contribuição vale 32% da força da respectiva bola. Cada posição seguinte usa 57% do fator da anterior.
- O cálculo considera as melhores contribuições em ordem decrescente e desconta o dano já aplicado. Assim, uma bola fraca que atravessa primeiro não reduz o valor de uma forte posterior. O estado fica no checkpoint. Cada lado tem seu próprio limite.
- **Reação em Cadeia** substitui o bônus fixo de 21/39/53 por cópia por 21/39/53 pontos percentuais de teto para o grupo. Cada um de até três chips geradores aumenta esse bônus em 17%. No nível III com três geradores, o limite chega a 138,03%. A primeira contribuição sobe a 54,26% e o fator entre posições a 66,54%.
- Cada defesa de réplica rende 2 EN, até 6 EN por lado por saque. Não gera combos, Perfect contabilizado, cura por gol, créditos, escudos ou novas ativações de Feedback. Modificadores passivos de trajetória e de dano ainda contam. Segunda Vida continua protegendo de um golpe fatal.
- Um escudo bloqueia a principal ou o grupo de cópias. Cópias esgotadas não consomem escudos. A proteção de 650 ms após uma principal sofrida foi mantida. Uma cópia não dispara essa janela para anular a principal.

### Medição sem defesa

A ferramenta `tools/salvo.js` usa a seed TEST, Spectra e um alvo com 10.000 de integridade. O teste força cada bola a marcar. Mede o teto da combinação numa situação controlada e não representa o dano médio de uma partida.

| Configuração com Perfect e Overdrive após o contato | Bolas | 1.3.0 | 1.4.0 |
| --- | ---: | ---: | ---: |
| Dual Core I | 3 | 93 | 65 |
| Dual Core III, Cluster III e Tempestade III | 13 | 429 | 81 |
| As três anteriores com Reação em Cadeia III | 13 | 1.065 | 121 |
| Conjunto completo de sete chips do ensaio | 20 | 1.583 | 121 |

No último caso, a principal conserva 51 pontos. As 19 réplicas somam 70. O conjunto inclui também Singularity III, Faraday III e Dínamo I. Armar o Overdrive antes do contato produz os mesmos 121 pontos contra o alvo sem defesa. Mais bolas continuam ajudando a alcançar ângulos diferentes.

## Simulações

Foram 2.100 runs completas de bots com 28 seeds, cinco raquetes, cinco dificuldades e três perfis de habilidade. Os bots tomam decisões em intervalos discretos e usam o movimento limitado por velocidade. Esta amostra avalia a curva de desafio e as decisões de rota. Ela não estima a taxa de vitória de jogadores humanos com mouse.

| Dificuldade | Vitórias em 420 | Percentual |
| --- | ---: | ---: |
| Aprendiz | 355 | 84,5% |
| Normal | 280 | 66,7% |
| Veterano | 259 | 61,7% |
| Insano | 101 | 24,0% |
| Ruptura | 28 | 6,7% |

Foram 16.237 encontros, 1.023 vitórias de run e nenhum combate interrompido pelo limite de tempo. Os bots experientes venceram 24 de 140 runs em Ruptura. A queda entre Veterano e Insano merece acompanhamento em partidas humanas.

### Confrontos contra chefes

Cada versão passou por 2.640 confrontos em Ruptura, com seis chefes do setor 3, 11 configurações e duas raquetes. Cada célula mostra vitórias em 120 duelos. O bot começa com cerca de 63% da integridade e 55 EN. Os chips são fornecidos diretamente. O teste mede a força com a build montada, sem estimar a frequência de aquisição.

| Configuração | Ronin 1.3 → 1.4 | Volt 1.3 → 1.4 |
| --- | ---: | ---: |
| Vampire III, Faraday I, Loop III, Cashback III e Precisão III | 81 → 77 | 73 → 74 |
| Dual Core, Cluster, Tempestade, Singularity e Faraday, todos III | 120 → 25 | 120 → 24 |
| Mesma base com Reação em Cadeia III no lugar de Faraday | 120 → 37 | 120 → 26 |
| Dual Core, Cluster, Reação em Cadeia, Supernova e Glass Cannon, todos III | 107 → 110 | 119 → 120 |

A configuração híbrida exige cinco chips em nível máximo e dobra o dano recebido. Ela e a configuração de energia `capacitor` continuam muito fortes. A diferença entre versões inclui a mudança da IA. O ensaio sem defesa isola o cálculo das réplicas.

## Entrada e validação

O controle antigo convertia um destino de mouse em deslocamento limitado pela velocidade da raquete. Agora o modo relativo solicita movimento bruto quando disponível, com alternativa convencional. A posição acumula o delta vertical vezes o ganho e a razão entre 480 e a altura CSS da quadra. Cada pacote entra uma vez, sem multiplicação pelo tempo do quadro ou pela densidade do Canvas. O modo absoluto usa a posição do cursor dentro do retângulo da arena. O renderizador publica o destino mesmo quando ainda não houve outro passo de física a 120 Hz. Gelo e impulso angular continuam limitados. A suavização opcional tem constante de tempo de 25 ms.

- 66 testes automatizados passaram, incluindo mil redes, migração, trajetórias dos 21 adversários, retorno de save com réplicas, barras fracionárias, escudos, três mil cento e sessenta pares de chips e cache offline.
- O teste de deslocamento verificou 1.890 resultados em nove cadências entre 30 e 360 Hz, seis alturas CSS e cinco sensibilidades. O pacote fez runs com entradas simuladas a 60, 120, 144 e 165 Hz, com captura, perda de foco, fallback, loja e retomada.
- Firefox em modo sem janela executou o DOM, o Canvas e uma run completa com mouse simulado. Na versão final a seed WIN terminou com 12 vitórias, 55 Perfect Hits e 15 Overdrives. A inspeção visual incluiu 412 × 850, 1600 × 900 e 2560 × 1440.
- No Fedora 44 x86-64, o AppImage, o AppRun extraído, o binário avulso e o executável extraído do pacote Arch passaram pelo autoteste em JavaScriptCore. O teste grava um perfil isolado e o reabre em outro contexto. Os arquivos do pacote Arch e o atalho foram verificados após a extração.
- O ambiente de teste não disponibilizou uma sessão gráfica GTK em Wayland ou X11. Definir o backend e executar o autoteste não mede captura física, latência de hardware ou aceleração gráfica. A instalação via pacman em Arch e a execução em Windows continuam sem validação local. O ZIP Windows mantém o iniciador anterior e inclui o novo HTML.

### Reprodução

Use Node.js 22 ou mais recente e Python 3.10 ou mais recente. Para comparar com a 1.3.0, passe o caminho do checkout anterior como argumento de `tools/salvo.js` e `tools/synergy.js`. Os dados estão em `docs/stats`.

```sh
python3 build.py
for suite in tests/*.test.js; do node "$suite" || exit 1; done
node tools/sim.js 28
node tools/synergy.js
node tools/salvo.js
python3 tools/firefox.py /tmp/cyber-pong-teste map mobile fight health run
python3 desktop/package.py
python3 desktop/arch/package.py
```
