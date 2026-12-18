# Cyber Pong Reboot 1.3.0

## A combinação de Ronin

Vampire Circuit III, Faraday I, Quantum Loop III, Cashback III e Precisão III continuam cabendo em cinco espaços. O ganho de energia deixou de renovar a barreira. Um erro entre ativações agora pode custar uma vida. Na prova de 120 duelos de terceiro setor em Ruptura, o conjunto venceu **81 duelos** e a proteção cobriu **21,48%** do relógio de combate. A simulação anterior teve 87 vitórias e 33 casos sem desfecho até o corte. Não interprete casos interrompidos como derrotas.

No ensaio controlado de 60 segundos, a raquete começa com 1 HP, energia cheia e faz um Perfect a cada 1,5 s. Marca um gol a cada três rebatidas. A simulação força os contatos, usa os gatilhos de produção e isola os relógios sem IA. O ensaio de duelos usa a física com a IA, seis chefes, 63% de vida arredondada para cima, 55 de energia e um bot que observa a cada 16 passos. Limite de 360 s simulados por luta.

| Medida | 1.2.2 | 1.3.0 |
| --- | --- | --- |
| Proteção em 60 s | 100,0% | 28,1% |
| Proteção em duelos | 95,24% | 21,48% |
| HP recuperados em 60 s | 69 | 24 |
| Overdrives de Ronin em 40 contatos | 40 | 20 |
| Overdrives de Volt em 40 contatos | 40 | 27 |
| Chance de crítico com Perfect | 131,5% nominal, sempre crítico | 82,5% |
| Desconto de Cashback III | 30% | 16% |
| Custo via loja com Precisão I inicial | 341 CR | 669 CR |
| Mesmo conjunto com Faraday III | 402 CR | 815 CR |

O preço de referência maximiza Cashback primeiro e presume a oferta de cada peça desejada, sem rolagens, revendas ou chips gratuitos. Na prática as recompensas podem diminuir o custo. O valor mostra o investimento em loja, sem garantir que a combinação apareça.

### Como cada parte muda o resultado

| Variante | Ronin, vitórias / 120 | Barreira | Volt, vitórias / 120 | Barreira |
| --- | --- | --- | --- | --- |
| Conjunto da captura | 81 | 21,5% | 73 | 25,1% |
| Sem Quantum Loop | 48 | 19,5% | 40 | 21,3% |
| Sem Faraday | 63 | 0,0% | 50 | 0,0% |
| Sem Vampire Circuit | 49 | 21,1% | 50 | 25,1% |
| Sem Precisão | 74 | 21,5% | 62 | 25,0% |
| Faraday III | 80 | 32,4% | 79 | 37,6% |
| Fusão e Quasar | 120 | 41,7% | 120 | 43,3% |
| Enxame | 120 | 9,0% | 120 | 16,6% |
| Risco alto | 92 | 0,0% | 75 | 0,0% |

A comparação retira um chip por vez sem preencher a vaga. Cashback só afeta a loja. Os últimos três conjuntos estão no nível III. Fusão e Quasar usam Faraday, Quantum Loop e Dínamo. Enxame usa Dual Core, Cluster, Tempestade, Singularity e Faraday. Risco alto reúne Glass Cannon, Sem Freio, Corrupted Code, Desvio Fatal e Amplificador. Os dois primeiros conquistaram todas as lutas neste recorte com a montagem pronta. Preservamos esses extremos pelo custo, raridade e número de peças. O recorte não avalia a chance de adquirir os cinco chips ao longo de uma run.

## Runs completas

O mesmo bot por perfil, 28 seeds GRID-0 a GRID-27, cinco dificuldades, cinco raquetes e todas as peças desbloqueadas geram 2.100 tentativas por versão. Política de compra com preferência por família, duplicatas e raridade. O bot usa loja, eventos, reparo e consumíveis. O tempo de leitura é de 235, 154 ou 84 ms mais uma variação de até 48 ms. A física usa passos de 1/120 s. O bot não lê os comandos da IA nem reage ao indicador amarelo de Corte. Isso pode superestimar a dificuldade para quem aprender a antecipá-lo. As taxas são de bots e não preveem o desempenho de pessoas.

| Dificuldade | Iniciante | Intermediário | Experiente | Total | Derrotas 1 / 2 / 3 | Cortes por tempo |
| --- | --- | --- | --- | --- | --- | --- |
| Aprendiz | 80,7% → 52,9% | 100,0% → 100,0% | 100,0% → 100,0% | 93,6% → 84,3% | 6 / 28 / 32 | 0 |
| Normal | 33,6% → 3,6% | 99,3% → 90,7% | 100,0% → 99,3% | 77,6% → 64,5% | 109 / 30 / 10 | 0 |
| Veterano | 5,7% → 0,7% | 92,9% → 70,7% | 100,0% → 95,7% | 66,2% → 55,7% | 158 / 19 / 9 | 0 |
| Insano | 2,1% → 0,0% | 74,3% → 22,1% | 97,1% → 56,4% | 57,9% → 26,2% | 246 / 44 / 20 | 0 |
| Ruptura | 0,0% → 0,0% | 45,7% → 3,6% | 90,0% → 21,4% | 45,2% → 8,3% | 332 / 41 / 11 | 1 |

Taxas de vitória na 1.2.2 → 1.3.0. Cada célula de perfil usa 140 tentativas. Cada linha tem 420. Os cortes de tempo após oito minutos por duelo ficam no denominador das tentativas e fora das derrotas. O jogo não encerra duelos por essa regra. A bateria passou de 18846 para 15133 encontros e de 9 para 1 cortes por tempo. A maior pressão ainda ocorre no primeiro setor. A curva merece nova medição com jogadores humanos, especialmente na transição de Aprendiz para Normal.

| Raquete | 1.2.2 | 1.3.0 | Ruptura 1.3.0 | Leitura do resultado |
| --- | --- | --- | --- | --- |
| Vector | 70,7% | 46,7% | 2,4% | Aceleração por combo tem teto. Equilíbrio entre alcance e velocidade. |
| Bastião | 77,6% | 55,7% | 13,1% | Dois escudos iniciais com Aegis favorecem a entrada, com velocidade menor. |
| Volt | 63,1% | 46,4% | 9,5% | Custo de 80 mantido. Quantum Loop III devolve 42. |
| Spectra | 67,9% | 51,0% | 13,1% | Cópia de abertura preservada. Clones causam 76% antes de Reação em Cadeia. |
| Ronin | 61,2% | 39,3% | 3,6% | Perfect ganha 18 em vez de 16 para compensar o menor alcance e o risco. |

O grupo de cada raquete inclui 420 runs, com 84 em Ruptura. As diferenças entre raquetes incluem seus chips iniciais e as escolhas dos bots.

| Média | 1.2.2 | 1.3.0 |
| --- | --- | --- |
| Tempo por luta em s | 25,02 | 35,15 |
| HP inimigos retirados por luta | 102,99 | 95,44 |
| Energia efetiva por luta após início | 264,15 | 291,21 |
| Poderes usados pelo rival por luta | 4,99 | 5,50 |
| Overdrives por luta | 2,72 | 2,97 |
| Perfect por luta | 2,52 | 3,09 |
| CR recebidos por tentativa | 605,47 | 312,42 |
| CR gastos por tentativa | 335,48 | 229,97 |
| Saldo final em CR | 304,98 | 110,45 |
| Compras de ofertas por loja | 1,31 | 0,89 |
| Melhorias diretas por loja | 1,21 | 0,86 |

As médias financeiras incluem tentativas curtas. O gasto inclui eventos, melhorias e serviços. O saldo inclui o capital inicial e as recompensas após a última loja. Houve 1713 inventários finais distintos e 2912 pares em inventários finais. A verificação unitária cobre os 3.160 pares possíveis. Os 80 chips apareceram nas aquisições. A classificação por família soma os níveis instalados e registra empates como mistos.

| Família predominante | 1.2.2 | 1.3.0 |
| --- | --- | --- |
| Ofensivo | 265 | 279 |
| Defensivo | 168 | 194 |
| Energia | 247 | 266 |
| Economia | 165 | 152 |
| Multiplicador | 274 | 277 |
| Física | 209 | 169 |
| Combo | 265 | 258 |
| Regras | 142 | 132 |
| Mista | 365 | 373 |

## Regras e economia

| Parâmetro | Anterior | Atual | Motivo |
| --- | --- | --- | --- |
| Swing / recarga | 172 / 418 ms | 160 / 440 ms | Distinguir ritmo de repetição e defesa manual. |
| Perfect | 74 ms, 53 px | 68 ms, 50 px | A precisão depende de posição e tempo. |
| Energia, defesa / Swing / Perfect | 13 / 19 / 32 | 11 / 16 / 26 | Dar valor aos geradores. |
| Crítico base e bônus Perfect | 6,5% + 20 p.p. | 5,5% + 16 p.p. | Crítico preserva ×1,65. Cada 10 p.p. acima de 100 dão 6,5% de dano extra. |
| Overdrive | 1.490 px/s e +26 | 1.460 px/s e +24 | A partir do quarto disparo defendido na mesma troca, sobrecarga causa 7 por disparo, no máximo uma vez por leque. |
| Limites técnicos | 36 bolas, 9 escudos | 36 bolas, 5 escudos, 9.999 de dano por gol | Limitar repetição e preservar multiplicadores em builds raras. |
| Abertura / recusar chip | 35 / 20 | 28 / 12 | Uma recusa não paga um serviço sozinha. |
| Duelo / arena / elite / chefe | 23 / 32 / 42 / 58 | 15 / 21 / 29 / 41 | Escolher entre segurança e um prêmio maior. |
| Desafio cumprido | +52 | +32 | Prêmio para um kit ou melhoria parcial. |
| Rebatidas | 2 CR por Perfect e por 3 elos, sem teto | 1 por Perfect, 2 por 3 elos, até 16. Chips de combate até mais 24 | Fecha a fazenda de créditos. Prêmios de vitória independentes. |
| Revenda por nível | 45% a 90% | 31% a 61% | Na regra anterior, a venda podia superar o preço de compra. |
| Atualização | 12 + 6 por uso, mínimo 1 | 16 + 9 por uso, mínimo 7 | Valor crescente mesmo após descontos. |
| Reparo 30 / kit 35 / célula 60 | 18 / 22 / 19 | 25 / 33 / 24 | Reparo local custa menos por HP que estoque portátil. |
| Estação / recuperação por setor | 45 / 25 HP | 40 / 18 HP | Dano acumulado pesa na rota. |
| Expansão | 60 + 20 por espaço | 77 + 28 por espaço | Investir em variedade ou aumentar níveis. |
| Pesos regulares por item | 36,28,20,9,3,4 | 40,29,16,6,1,3 | Escassez de lendários no início. |
| Pesos especiais / loja | 16,20,24,15,7,9 em ambos | 23,25,23,12,4,7 / 24,28,22,12,4,6 | Separar risco de combate de oferta comercial. |
| Duplicatas e escala por setor | ×2 e 0,12 | ×1,55 e 0,055. Um chip de nível II em rota regular usa 0,48 em qualquer raridade. | Evita obter o terceiro nível em toda rota. |

A compra de uma duplicata agora cobra o mesmo que melhorar no inventário. Antes a melhoria custava 62% e depois duas vezes esse preço arredondado. A tabela mostra percentuais sobre o custo-base para II e III, com arredondamento para cima antes do desconto.

| Raridade | II | III |
| --- | --- | --- |
| Comum | 78% | 122% |
| Incomum | 84% | 134% |
| Raro | 96% | 158% |
| Épico | 103% | 169% |
| Lendário | 109% | 179% |
| Corrompido | 94% | 160% |

### Contratos de evento

| Evento | 1.2.2 | 1.3.0 |
| --- | --- | --- |
| Mercador clandestino | hp -16, cash 48 ou cash 9 | hp -16, cash 34 ou cash 9 |
| Nuvem de plasma | energy 80 ou cash 18 | energy 80 ou cash 18 |
| Sala de cirurgia | cash -25, max 18, hp 18 ou hp 12 | cash -25, max 18, hp 18 ou hp 12 |
| Túnel de teste | hp -10, cell 2 ou energy 25 | hp -10, cell 2 ou energy 25 |
| Ninho de drones | cash -16, med 2 ou hp 10 | cash -28, med 2 ou hp 10 |
| Dados roubados | Corrupted Code, cash 30 ou cash 16 | Corrupted Code, cash 12 ou cash 16 |
| Bolsa orbital | max -12, cash 65 ou max 5 | max -12, cash 46 ou max 5 |
| Cabine de clonagem | hp -21, Mirror Protocol ou med 1 | hp -21, Mirror Protocol ou med 1 |
| Subestação | energy -40, hp 42 ou energy 35 | energy -40, hp 42 ou energy 35 |
| Cofre antigo | energy -55, cash 60 ou cash 13 | energy -55, cash 36 ou cash 13 |
| Leilão do cais | cash -35, slot 1 ou cash 12 | cash -48, slot 1 ou cash 12 |
| Câmara fria | cash -18, Ice Nine ou hp 11 | cash -30, Ice Nine ou hp 11 |
| Prisma quebrado | hp -8, Prisma ou cash 19 | hp -8, Prisma ou cash 19 |
| Oficina móvel | cash -22, hp 52 ou med 1 | cash -31, hp 52 ou med 1 |
| Vetor fantasma | Dual Core, max -8 ou energy 50 | Dual Core, max -8 ou energy 50 |
| Vírus benevolente | Blood Money, hp 35 ou cash 14 | Blood Money, hp 35 ou cash 14 |
| Frequência lunar | Quantum Loop, cash -23 ou cell 1 | Quantum Loop, cash -32 ou cell 1 |
| Estoque pirata | max -9, med 2, cell 1 ou cash 17 | max -9, med 2, cell 1 ou cash 17 |
| Estação abandonada | Bateria ou hp 23 | Bateria ou hp 23 |
| Núcleo instável | energy -75, Singularity ou cash 21 | energy -75, Singularity ou cash 21 |

Ajustes de contratos alinham o custo de vida e energia ao valor dos serviços. As trocas continuam tendo uma alternativa gratuita. Os contratos que já exigiam risco significativo foram preservados.

## Adversários e arenas

Antes, a IA percorria uma lista por tempo e armava o poder mesmo sem alvo. Agora ela avalia o risco, verifica combustível e recarga, avisa e reavalia quando o aviso termina. Um ataque cancelado por mudança de trajetória não consome energia. A leitura usa posição, velocidade e inclinação observadas. O rival precisa alcançar fisicamente a bola. A fadiga abre espaço em trocas longas. A preparação na primeira luta não inclui Corte. Em Insano a habilidade pode aparecer nas elites e nos chefes. Em Ruptura também surge nos duelos seguintes. Portais excluem Corte. O indicador amarelo projeta a saída, que pode mudar com campos de força e defletores.

| Nível | Reação anterior → nova em ms | Horizonte anterior → novo em ms | Incerteza inicial em px | Aviso em ms | Recarga base em s | Bolas priorizadas |
| --- | --- | --- | --- | --- | --- | --- |
| Aprendiz | 235 → 249 | 100 → 145 | 55 | 620 | 5,80 | 1 |
| Normal | 213 → 184 | 124 → 320 | 39 | 540 | 4,65 | 1 |
| Veterano | 191 → 151 | 148 → 480 | 32 | 480 | 4,10 | 2 |
| Insano | 169 → 128 | 172 → 640 | 26 | 440 | 3,65 | 3 |
| Ruptura | 147 → 105 | 196 → 780 | 21 | 400 | 3,20 | 5 |

Referência para duelo no primeiro setor. Há variação adicional de até 33 ms, antes 55 ms. A previsão dos ângulos usa alternativas reais a partir de Veterano. A IA prioriza bolas alcançáveis e compara tempo e dano. Chefes aceleram a decisão conforme a fase. A energia começa em 54, ganha 5 por segundo e 13 por devolução, com teto de 100.

| Rival | Principal | Apoio em elite ou dificuldade alta | Critério |
| --- | --- | --- | --- |
| O Porteiro | Fragmentar | Martelo | Pressionar o jogador com pouca cobertura ou após combo. |
| A Víbora | Arrancada | Saca-rolha | Fechar uma distância que ameaça a defesa. |
| Tank MK-V | Martelo | Expansão | Acelerar a finalização ou o retorno de uma bola de borda. |
| Phantom | Camuflagem | Teleporte | Reduzir a leitura da próxima devolução fora do eixo. |
| Sentinela | Blindar | Perfuração | Cobrir perigo concreto de gol por até 3,2 s. |
| Órbita | Polaridade | Distorção | Desviar o arco quando o jogador ocupa a metade inferior ou há risco. |
| Mute | Silêncio | Saca-rolha | Silenciar um chip ativo por 2,4 s, exceto contra Antivírus. |
| Cronos | Distorção | Martelo | Mudar o tempo contra pressão ou bola rápida. |
| Morsa | Prensa | Blindar | Comprimir após deslocamento ao canto, sem repetir a regra da arena. |
| Hélice | Saca-rolha | Arrancada | Aplicar curva nos retornos deslocados. |
| Parasita | Dreno | Gelo | Drenar apenas com 22 de energia disponível e disparo desarmado. |
| Atlas | Expansão | Prensa | Aumentar a cobertura sob leque ou quando a margem é pequena. |
| Proxy | Teleporte | Ruído | Inverter na rede sob deslocamento lateral. |
| Hydra | Salva | Camuflagem | Espalhar um leque em situação ofensiva, evitando excesso de bolas. |
| Geada | Gelo | Fragmentar | Aplicar gelo por 1,7 s quando o reposicionamento custa mais. |

| Habilidade | Energia | Ativações na bateria 1.3.0 |
| --- | --- | --- |
| Corte | 37 | 7981 |
| Fragmentar | 36 | 3669 |
| Arrancada | 22 | 558 |
| Martelo | 29 | 9206 |
| Camuflagem | 22 | 4079 |
| Blindar | 48 | 1707 |
| Polaridade | 30 | 4339 |
| Silêncio | 42 | 2999 |
| Distorção | 32 | 4651 |
| Prensa | 30 | 4756 |
| Saca-rolha | 21 | 10314 |
| Dreno | 31 | 4270 |
| Expansão | 28 | 4523 |
| Teleporte | 30 | 4660 |
| Salva | 49 | 2706 |
| Gelo | 36 | 7109 |
| Ruído | 23 | 889 |
| Perfuração | 38 | 3351 |
| Desvio | 32 | 343 |

### Chefes

As transições continuam em 66% e 33% de vida. Antes a lista abria os dois primeiros golpes, depois três e enfim todos em ciclo. Agora a primeira opção de cada fase recebe preferência quando útil. Nas fases 2 e 3, Corte pode se somar à lista conforme a dificuldade. Os resultados abaixo agregam todos os níveis e raquetes, só entre quem alcançou cada chefe e terminou o encontro.

**Overlord Zero** · Zero alterna Martelo, Silêncio e Salva. Force um deslocamento logo após a Arrancada. Recarga relativa ×0,94.

Fase 1 — Martelo, Fragmentar  
Fase 2 — Silêncio, Arrancada, Martelo  
Fase 3 — Salva, Silêncio, Martelo, Arrancada  
Vitórias dos bots de 92,7% para 92,8% (413/445). Duração média de 38,8 s.

**Cérbero** · Cérbero busca as pontas. Mude de lado após a curva. Na fase 3 perde a Arrancada e perfura escudos. Recarga relativa ×0,87.

Fase 1 — Arrancada, Saca-rolha  
Fase 2 — Saca-rolha, Salva, Arrancada  
Fase 3 — Perfuração, Salva, Saca-rolha  
Vitórias dos bots de 96,0% para 91,3% (711/779). Duração média de 35,8 s.

**Oráculo** · Oráculo muda o ritmo, depois a gravidade. Siga o arco após a rede e ataque os cantos. Recarga relativa ×1,00.

Fase 1 — Distorção, Teleporte  
Fase 2 — Polaridade, Distorção, Teleporte  
Fase 3 — Ruído, Teleporte, Polaridade  
Vitórias dos bots de 95,3% para 89,1% (564/633). Duração média de 51,9 s.

**Colosso** · Colosso expande e comprime o campo. Na fase 3, quebre a guarda com uma cópia ou espere expirar. Recarga relativa ×1,18.

Fase 1 — Expansão, Martelo  
Fase 2 — Prensa, Martelo, Expansão  
Fase 3 — Blindar, Martelo, Prensa  
Vitórias dos bots de 90,9% para 87,4% (590/675). Duração média de 54,6 s.

**Matriarca** · Matriarca combina leques e gelo. Receba no centro e guarde o Swing para as bolas próximas. Recarga relativa ×0,98.

Fase 1 — Fragmentar, Gelo  
Fase 2 — Gelo, Salva, Fragmentar  
Fase 3 — Polaridade, Salva, Gelo  
Vitórias dos bots de 90,8% para 87,8% (648/738). Duração média de 37,2 s.

**Arconte** · Arconte desloca o defletor e se oculta. A linha de contato continua visível. No fim, evite confiar em escudos. Recarga relativa ×0,90.

Fase 1 — Desvio, Camuflagem  
Fase 2 — Camuflagem, Silêncio, Desvio  
Fase 3 — Perfuração, Silêncio, Desvio  
Vitórias dos bots de 96,5% para 93,2% (414/444). Duração média de 43,4 s.

## Catálogo dos 80 Cyberchips

Para cada chip, o primeiro preço é o de compra. Os dois seguintes são os custos adicionais para II e III antes de descontos. Na coluna de efeitos, a regra antiga é a do nível III. A nova mostra o nível III e a sequência dos três valores principais. A contagem de aquisições inclui eventos, ofertas compradas e recompensas escolhidas. Exclui equipamento inicial e a melhoria direta de um chip já instalado.

A coluna de laboratório mostra vitórias com o chip menos vitórias sem ele em 18 tentativas por etapa. Compara duelo no setor 1 com nível I, elite no setor 2 com nível II e chefe no setor 3 com nível III. No início, a raquete usa apenas o chip em teste. Na elite, há apoio de Aegis, Dínamo e Dual Core. Contra o chefe entram também Quantum Loop, Carga Dupla e Lança Íon. Remove-se o próprio chip da base para a comparação. São 4.320 provas com o chip e controles reutilizados. Valores zero podem indicar saturação da amostra ou efeitos de loja. Não medem o valor econômico de um desconto ou de uma revenda.

### Ofensivo

| ID e chip | CR antes → agora | III antes | III agora e curva I / II / III | Motivo | Aquisições | Laboratório 1 / 2 / 3 |
| --- | --- | --- | --- | --- | --- | --- |
| 0 **Overclock** · Comum | 24 + 15 + 30 → 31 + 25 + 38 | Cada elo do combo acelera a bola em 72 até o limite. | Cada elo acelera a bola em 52, até 10 elos. **22 / 39 / 52** | Aceleração por sequência passa a ter ponto de saturação previsível. | 256 | 0 / 0 / +1 |
| 1 **Critical Error** · Incomum | 33 + 21 + 42 → 37 + 32 + 50 | Críticos causam mais 27 de dano. | Críticos somam 27 de dano. **11 / 20 / 27** | Mais retorno tardio para a especialização crítica. | 156 | 0 / 0 / 0 |
| 2 **Incinerador** · Incomum | 33 + 21 + 42 → 44 + 37 + 59 | Perfect incendeia. Causa 9 de dano direto. | Perfect incendeia e causa 9 de dano direto, até uma vez por segundo. **4 / 7 / 9** | Limita dano que atravessa defesa em leques. | 227 | 0 / 0 / +1 |
| 3 **Ice Nine** · Raro | 46 + 29 + 58 → 61 + 59 + 97 | Críticos congelam a IA por 1,05 s. | Críticos congelam por 0,74 s. Intervalo mínimo de 1,45 s. **0,35 / 0,58 / 0,74** | Abre uma brecha sem congelar o duelo inteiro. | 217 | 0 / 0 / +1 |
| 4 **Lança Íon** · Comum | 24 + 15 + 30 → 28 + 22 + 35 | Swing soma 12 de dano. | Swing soma 15 de dano. **6 / 11 / 15** | Compensa a recarga maior sem exigir Perfect. | 225 | 0 / 0 / +1 |
| 5 **Pulso EMP** · Raro | 46 + 29 + 58 → 49 + 48 + 78 | Perfect remove o escudo rival e soma 12 de dano. | Perfect remove o escudo rival e soma 21 de dano. **9 / 16 / 21** | Continua relevante contra rivais sem guarda. | 101 | 0 / 0 / +1 |
| 6 **Fio Navalha** · Incomum | 33 + 21 + 42 → 39 + 33 + 53 | Acertos nas pontas somam 36 de dano. | Nas pontas da raquete, some 40 de dano. **16 / 30 / 40** | Premia o risco de errar a borda. | 241 | 0 / 0 / +1 |
| 7 **Afterburn** · Épico | 61 + 38 + 76 → 73 + 76 + 124 | Seu Overdrive queima 27 de integridade inimiga na ativação. | Overdrive causa 30 de dano direto ao ativar. **12 / 22 / 30** | Uma queima por gasto real, útil contra defesas fortes. | 76 | 0 / 0 / +1 |
| 8 **Corrupted Code** · Corrompido | 48 + 30 + 60 → 60 + 57 + 96 | Dobra o dano base (+60). Sua raquete perde 28% de altura. | Dano base +55. Altura da raquete −28%. **23 / 41 / 55** | O recuo na defesa paga uma entrada explosiva. | 161 | 0 / 0 / +1 |
| 9 **Aríete** · Raro | 46 + 29 + 58 → 46 + 45 + 73 | Cada ricochete aliado soma 18 de dano. | Cada ricochete aliado soma 24 de dano, até 5 por disparo. **10 / 18 / 24** | Ricochetes deliberados valem mais que oscilações no teto. | 147 | 0 / 0 / +1 |

### Defensivo

| ID e chip | CR antes → agora | III antes | III agora e curva I / II / III | Motivo | Aquisições | Laboratório 1 / 2 / 3 |
| --- | --- | --- | --- | --- | --- | --- |
| 10 **Vampire Circuit** · Raro | 46 + 29 + 58 → 64 + 62 + 102 | Marcar um ponto regenera 12 de integridade. | Gols curam 9 HP. Intervalo de 2 s e limite de 24 HP por duelo com Recompilar. **4 / 7 / 9** | Evita cura integral com uma salva. Três gols espaçados ainda podem reparar 24 HP. | 104 | 0 / 0 / +1 |
| 11 **Mirror Protocol** · Épico | 61 + 38 + 76 → 82 + 85 + 139 | Um holograma reflete sua posição. Altura de 90%. | Um holograma espelhado defende com 71% da altura. **35 / 56 / 71** | Ajuda antes da primeira melhoria e preserva uma faixa vulnerável no fim. | 116 | 0 / 0 / +1 |
| 12 **Aegis** · Incomum | 33 + 21 + 42 → 46 + 39 + 62 | Comece cada duelo com 3 escudo. | Comece o duelo com 3 de escudo. **1 / 2 / 3** | Garantia por sala vale mais do que uma proteção condicional. | 353 | 0 / +1 / 0 |
| 13 **Buffer** · Comum | 24 + 15 + 30 → 32 + 25 + 40 | Reduz o dano recebido em 6 por gol. | Dano recebido −5 por gol. **2 / 4 / 5** | Evita anular quase todo o saque inicial. | 208 | 0 / 0 / +1 |
| 14 **Segunda Vida** · Lendário | 82 + 51 + 102 → 111 + 121 + 199 | Uma vez no duelo, sobrevive a dano fatal com 36 de vida. | Sobreviva ao primeiro golpe fatal do duelo com 45 HP. **19 / 34 / 45** | Preço reflete a renovação por duelo. Respeita a vida máxima. | 23 | 0 / 0 / +1 |
| 15 **Placa Larga** · Comum | 24 + 15 + 30 → 36 + 29 + 44 | Aumenta sua raquete em 48 pixels. | Altura da raquete +38 pixels. **15 / 28 / 38** | Preserva cantos vulneráveis com Bastião e Mirror. | 108 | 0 / 0 / +1 |
| 16 **Recompilar** · Incomum | 33 + 21 + 42 → 47 + 40 + 63 | A cada 4 defesas, repare 9 de integridade. | A cada 4 defesas, cure 9 HP. Limite de 24 HP por duelo com Vampire. **4 / 7 / 9** | Defesas sustentam a run sem permitir cura infinita por espera. | 98 | 0 / 0 / +1 |
| 17 **Faraday** · Raro | 46 + 29 + 58 → 68 + 66 + 108 | Overdrive ergue uma barreira invulnerável por 12 s. | Overdrive cria barreira por 3,65 s. Recarga independente de 7,5 s. **2,4 / 3,15 / 3,65** | O retorno de energia deixa de renovar a proteção. O nível III garante um intervalo descoberto de pelo menos 3,85 s. | 66 | 0 / 0 / +1 |
| 18 **Casco Frio** · Incomum | 33 + 21 + 42 → 35 + 30 + 47 | Sofrer um gol desacelera o tempo por 9 s. | Sofrer gol desacelera as próximas bolas inimigas por 8 s. **3,5 / 6 / 8** | Tempo adicional no primeiro nível inclui o novo saque. | 123 | 0 / 0 / 0 |
| 19 **Firewall Vivo** · Épico | 61 + 38 + 76 → 78 + 81 + 132 | Perfect tem 66% de chance de gerar escudo. | Perfect tem 54% de chance de gerar escudo. Intervalo de 1,5 s. **24 / 41 / 54** | Limita duplicação defensiva sem impedir builds de precisão. | 75 | 0 / 0 / +1 |

### Energia

| ID e chip | CR antes → agora | III antes | III agora e curva I / II / III | Motivo | Aquisições | Laboratório 1 / 2 / 3 |
| --- | --- | --- | --- | --- | --- | --- |
| 20 **Quantum Loop** · Raro | 46 + 29 + 58 → 71 + 69 + 113 | Recupere 90 de energia ao usar Overdrive. | Devolve 52% do custo do Overdrive. Recarga de 1,4 s. **24 / 40 / 52** | Restituição proporcional mantém o custo líquido mínimo de 48 para Ronin e 38 para Volt. A recarga impede duplicar a restituição com uma rajada. | 172 | 0 / 0 / +1 |
| 21 **Bateria** · Comum | 24 + 15 + 30 → 26 + 21 + 32 | Comece o duelo com mais 90 de energia. | Energia inicial do duelo +84. **35 / 63 / 84** | Um primeiro pico antecipado sem dominar os retornos seguintes. | 187 | 0 / 0 / +1 |
| 22 **Dínamo** · Comum | 24 + 15 + 30 → 34 + 27 + 42 | Cada defesa gera mais 18 de energia. | Defesa gera mais 14 de energia. **6 / 11 / 14** | Geração básica confiável precisa de combo para disparos seguidos. | 261 | 0 / 0 / 0 |
| 23 **Arco Voltaico** · Incomum | 33 + 21 + 42 → 36 + 31 + 49 | Ricochetes aliados geram 12 de energia. | Ricochete aliado gera 17 de energia, até 5 por disparo. **7 / 13 / 17** | Valoriza ângulos, com proteção contra oscilações. | 192 | 0 / 0 / +1 |
| 24 **Refluxo** · Incomum | 33 + 21 + 42 → 32 + 27 + 43 | Sofrer dano gera 90 de energia. | Sofrer dano gera 83 de energia. **34 / 62 / 83** | Retorno defensivo mais rápido no início. | 243 | 0 / 0 / +1 |
| 25 **Carga Dupla** · Raro | 46 + 29 + 58 → 48 + 47 + 76 | Perfect gera mais 75 de energia. | Perfect gera mais 58 de energia. **24 / 43 / 58** | O acerto técnico diferencia a recarga da geração passiva. | 287 | 0 / 0 / -1 |
| 26 **Ressonância** · Épico | 61 + 38 + 76 → 75 + 78 + 127 | Gols de Overdrive devolvem 150 de energia. | Gol de Overdrive devolve 80 de energia uma vez por disparo. **43 / 65 / 80** | Evita retorno integral por cada cópia da mesma salva. | 124 | 0 / 0 / +1 |
| 27 **Célula Solar** · Incomum | 33 + 21 + 42 → 40 + 34 + 54 | Gols geram 54 de energia. | Gols geram 48 de energia. Intervalo de 0,5 s. **20 / 36 / 48** | Premia pontos espaçados e o controle de leques. | 184 | 0 / 0 / +1 |
| 28 **Fusão** · Lendário | 82 + 51 + 102 → 104 + 114 + 187 | No combo 3 ou superior, ganhe 135 de energia por defesa. | A partir do combo 4, cada defesa gera mais 89 de energia. **37 / 67 / 89** | Energia infinita no ápice exige manter o combo. | 21 | 0 / 0 / +1 |
| 29 **Curto** · Corrompido | 48 + 30 + 60 → 52 + 49 + 84 | Overdrive custa 2 de integridade e devolve 50 de energia mais 45. | Troque 4 HP por 80 de energia por Overdrive. Sem saldo, sem restituição. **48 / 67 / 80** | Fecha a exploração com 1 HP sem eliminar a troca de vida. | 63 | -2 / 0 / 0 |

### Economia

| ID e chip | CR antes → agora | III antes | III agora e curva I / II / III | Motivo | Aquisições | Laboratório 1 / 2 / 3 |
| --- | --- | --- | --- | --- | --- | --- |
| 30 **Minerador** · Comum | 24 + 15 + 30 → 30 + 24 + 37 | Cada vitória rende mais 36 Credits. | Vitória rende mais 18 CR. **8 / 14 / 18** | Amortiza em cinco vitórias no nível inicial. | 160 | 0 / 0 / 0 |
| 31 **Caça-prêmios** · Incomum | 33 + 21 + 42 → 35 + 30 + 47 | Perfect rende mais 12 Credits. | Perfect rende mais 6 CR. **3 / 5 / 6** | Requer execução e compartilha a cota de bônus. | 146 | 0 / 0 / 0 |
| 32 **Cashback** · Comum | 24 + 15 + 30 → 33 + 26 + 41 | Desconto de 30% em compras e serviços. | Compras e serviços com 16% de desconto. **7 / 12 / 16** | 16% é menor que a diferença entre compra e revenda mesmo com Mercado Cinza III. | 119 | 0 / 0 / 0 |
| 33 **Juros** · Raro | 46 + 29 + 58 → 54 + 52 + 86 | Vitória rende 30% do saldo, até 105 Credits. | Ao vencer, receba 19% do saldo até 26 CR. **9 / 15 / 19** | Poupança compensa ao longo de vários setores. | 154 | 0 / 0 / 0 |
| 34 **Seguro** · Incomum | 33 + 21 + 42 → 31 + 27 + 42 | Receba 15 Credits ao sofrer dano. | Sofrer dano rende 13 CR. **6 / 10 / 13** | Mitiga o custo de uma falha sem financiar cura sem fim. | 127 | 0 / 0 / 0 |
| 35 **Jackpot** · Raro | 46 + 29 + 58 → 43 + 42 + 68 | Cada crítico rende 24 Credits. | Críticos rendem 15 CR. **7 / 12 / 15** | Mais acessível, limitado pela cota em builds críticas. | 126 | 0 / 0 / 0 |
| 36 **Bounty** · Incomum | 33 + 21 + 42 → 36 + 31 + 49 | Vencer elite ou chefe rende mais 90 Credits. | Elite e chefe rendem mais 38 CR. **16 / 29 / 38** | Favorece rotas perigosas em vez de pagar a loja inteira. | 203 | 0 / 0 / 0 |
| 37 **Insider** · Raro | 46 + 29 + 58 → 34 + 33 + 54 | Reduz o custo de atualizar ofertas em 15 Credits. | Atualizar ofertas custa menos 14 CR, mínimo de 7 CR. **6 / 11 / 14** | Uma rolagem barata mantém o aumento de custo nas seguintes. | 183 | 0 / 0 / 0 |
| 38 **Mercado Cinza** · Épico | 61 + 38 + 76 → 53 + 55 + 90 | Venda chips por mais 45% do preço por nível. | Venda rende mais 30 pontos percentuais por nível instalado. **12 / 22 / 30** | Permite trocar de plano sem superar o preço de aquisição. | 95 | 0 / 0 / 0 |
| 39 **Blood Money** · Corrompido | 48 + 30 + 60 → 49 + 47 + 79 | Receba 135 Credits por vitória. Dano sofrido +5. | Vitória rende 54 CR. Dano sofrido +5. **24 / 41 / 54** | Retorno alto ainda exige sobreviver ao dano acumulado. | 138 | -1 / 0 / 0 |

### Multiplicador

| ID e chip | CR antes → agora | III antes | III agora e curva I / II / III | Motivo | Aquisições | Laboratório 1 / 2 / 3 |
| --- | --- | --- | --- | --- | --- | --- |
| 40 **Infinite Feedback** · Épico | 61 + 38 + 76 → 84 + 87 + 142 | Cada gol de Overdrive soma 42 aos próximos na run. | Cada disparo de Overdrive que marcar gol soma 29 aos próximos na run, até 600. **12 / 22 / 29** | Cresce por disparo bem-sucedido, sem multiplicar acúmulos por clone. | 82 | 0 / 0 / +1 |
| 41 **Ponto Fraco** · Comum | 24 + 15 + 30 → 30 + 24 + 37 | Mais 36 pontos percentuais de chance crítica. | Chance crítica +27 pontos. Excesso acima de 100% vira dano. **11 / 20 / 27** | Mantém valor fora da janela de Perfect. | 142 | 0 / 0 / +1 |
| 42 **Amplificador** · Incomum | 33 + 21 + 42 → 45 + 38 + 61 | Perfect multiplica o dano por 1 + 1,2. | Perfect multiplica dano por 2,08. **1,42 / 1,77 / 2,08** | Modera a combinação inicial com Ronin, mantendo o pico final. | 193 | 0 / 0 / +1 |
| 43 **Ruptura** · Raro | 46 + 29 + 58 → 54 + 52 + 86 | Contra alvos abaixo de meia vida, dano × (1 + 1,8). | Abaixo de meia vida do inimigo, dano ×2,68. **1,66 / 2,23 / 2,68** | Finalizador mais forte contra chefes no nível máximo. | 143 | 0 / 0 / +1 |
| 44 **Sem Freio** · Raro | 46 + 29 + 58 → 56 + 54 + 89 | Abaixo de 40% de vida, dano × (1 + 2,4). | Abaixo de 40% da sua vida, dano ×3,9. **1,88 / 2,65 / 3,9** | Premia adiar reparos e assumir risco real. | 155 | 0 / 0 / +1 |
| 45 **Blindagem Ativa** · Raro | 46 + 29 + 58 → 52 + 50 + 83 | Com escudo, some 30 de dano. | Com escudo, some 32 de dano. **13 / 24 / 32** | Converte proteção acumulada em pressão. | 125 | 0 / 0 / 0 |
| 46 **Dividendos** · Incomum | 33 + 21 + 42 → 41 + 35 + 55 | Cada 25 Credits soma 6 de dano, até 60. | Cada 30 CR soma 6 de dano até 8 parcelas. **3 / 5 / 6** | Disputa o saldo com upgrades e cura. | 196 | 0 / 0 / +1 |
| 47 **Supernova** · Épico | 61 + 38 + 76 → 81 + 84 + 137 | Overdrive multiplica o dano por 1 + 1,5. | Overdrive multiplica o dano por 2,7. **1,48 / 1,96 / 2,7** | Amplifica Feedback sem oferecer uma recarga gratuita. | 96 | 0 / 0 / +1 |
| 48 **Precisão** · Raro | 46 + 29 + 58 → 53 + 51 + 84 | Perfect tem mais 105 pontos de chance crítica. | Perfect ganha 61 pontos de chance crítica. Excesso acima de 100% vira dano. **28 / 47 / 61** | Perfect chega a 82,5% sozinho. Ponto Fraco completa a chance e transforma o excedente em dano. | 299 | 0 / 0 / +1 |
| 49 **Glass Cannon** · Corrompido | 48 + 30 + 60 → 72 + 68 + 116 | Dano × (1 + 3,6). Dano recebido dobra. | Dano ×4,9. Dano recebido dobra. **2,04 / 3,05 / 4,9** | Aposta de sobrevivência mantém o maior teto multiplicativo. | 82 | -1 / 0 / +1 |

### Física

| ID e chip | CR antes → agora | III antes | III agora e curva I / II / III | Motivo | Aquisições | Laboratório 1 / 2 / 3 |
| --- | --- | --- | --- | --- | --- | --- |
| 50 **Black Hole** · Épico | 61 + 38 + 76 → 63 + 65 + 107 | Perfect atrai bolas ao centro vertical por 9 s. | Perfect atrai todas as bolas à linha central por 8 s. **3,4 / 6 / 8** | Um ciclo curto ajuda a defender o contra-ataque. | 72 | 0 / 0 / +1 |
| 51 **Efeito Magnus** · Comum | 24 + 15 + 30 → 24 + 19 + 30 | O movimento da raquete imprime curva de 510. | Movimento da raquete imprime curva de 530. **210 / 390 / 530** | Incentiva mover a raquete perto do contato. | 228 | -1 / 0 / +1 |
| 52 **Prisma** · Incomum | 33 + 21 + 42 → 33 + 28 + 45 | Ângulos de saída 66% mais abertos. | Ângulo de saída aberto em 69%. **28 / 51 / 69** | Facilita diagonais sem ultrapassar o ângulo de segurança. | 232 | 0 / 0 / 0 |
| 53 **Railgun** · Raro | 46 + 29 + 58 → 47 + 46 + 75 | Acertar o centro dispara um tiro reto com +660 de velocidade. | Centro dispara reto com +645 de velocidade. **255 / 470 / 645** | Remove o desvio involuntário do movimento na saída central. | 301 | 0 / 0 / +1 |
| 54 **Time Warp** · Raro | 46 + 29 + 58 → 55 + 53 + 87 | Perfect desacelera a próxima aproximação por 9 s. | Perfect desacelera aproximações inimigas por 6,3 s. **2,8 / 4,8 / 6,3** | Janela suficiente para recobrar posição. | 171 | -1 / 0 / +1 |
| 55 **Repulsor** · Comum | 24 + 15 + 30 → 25 + 20 + 31 | Amplia o alcance horizontal do Swing em 57 pixels. | Alcance horizontal do Swing +46 pixels. **19 / 34 / 46** | Alcance e precisão deixam de crescer na mesma proporção. | 95 | 0 / 0 / +1 |
| 56 **Microgravidade** · Incomum | 33 + 21 + 42 → 28 + 24 + 38 | Reduz em 96% a gravidade sobre bolas inimigas. | Gravidade da arena e Polaridade −100% nas bolas inimigas. **40 / 73 / 100** | Anula a força externa no máximo, preserva o spin. | 152 | 0 / 0 / 0 |
| 57 **Troca de Fase** · Raro | 46 + 29 + 58 → 51 + 49 + 81 | Swing tem 78% de chance de inverter a altura na rede. | Swing tem 79% de chance de inverter a altura na rede. **32 / 59 / 79** | Ajuda contra leitura longa, mantendo risco de retorno. | 201 | 0 / 0 / +1 |
| 58 **Fantasma** · Raro | 46 + 29 + 58 → 59 + 57 + 94 | A IA reage 0,33 s mais tarde após o seu Swing. | Swing atrasa a leitura rival em 0,28 s uma vez por salva. **0,12 / 0,21 / 0,28** | Não acumula segundos inteiros quando várias bolas chegam juntas. | 132 | 0 / -1 / +1 |
| 59 **Instabilidade** · Corrompido | 48 + 30 + 60 → 44 + 42 + 71 | Ângulo imprevisível. Velocidade extra de 960. | Ângulo imprevisível e velocidade extra de 740. **310 / 560 / 740** | Menor preço compensa perda de mira e saturação de velocidade. | 51 | 0 / 0 / +1 |

### Combo

| ID e chip | CR antes → agora | III antes | III agora e curva I / II / III | Motivo | Aquisições | Laboratório 1 / 2 / 3 |
| --- | --- | --- | --- | --- | --- | --- |
| 60 **Dual Core** · Raro | 46 + 29 + 58 → 62 + 60 + 98 | A cada 100% gera uma cópia. Chance por Perfect de 150%. | Perfect gera 139% de uma cópia. Cada 100% garante uma. **55 / 101 / 139** | Torna o segundo nível menos automático e mantém o leque tardio. | 301 | 0 / +1 / 0 |
| 61 **Fork** · Incomum | 33 + 21 + 42 → 44 + 37 + 59 | A cada 3 defesas, crie 3 cópia. | A cada 4 defesas, crie 3 cópias. **1 / 2 / 3** | Desacelera o crescimento sem depender de Perfect. | 225 | 0 / 0 / +1 |
| 62 **Corrente** · Comum | 24 + 15 + 30 → 29 + 23 + 36 | Cada elo do combo soma 6 de dano. | Cada elo soma 6 de dano até o elo 16. **3 / 5 / 6** | Evita dano sem limite por atrasar o ponto. | 125 | 0 / 0 / +1 |
| 63 **Cache** · Incomum | 33 + 21 + 42 → 30 + 26 + 41 | Retenha até 6 elos do combo ao sofrer gol. | Retenha até 9 elos ao sofrer um gol. **4 / 7 / 9** | Facilita recuperar Fusão e manter Corrente. | 170 | -1 / 0 / 0 |
| 64 **Ping** · Comum | 24 + 15 + 30 → 27 + 22 + 33 | A cada 3 elos receba 24 Credits. | A cada 3 elos ganhe 13 CR. **6 / 10 / 13** | Retorno por mérito no orçamento de bônus. | 234 | 0 / 0 / 0 |
| 65 **Echo Shield** · Raro | 46 + 29 + 58 → 57 + 55 + 91 | A cada 5 elos, ganhe 3 escudo. | A cada 6 elos, ganhe 3 de escudo. **1 / 2 / 3** | Evita defesa permanente em trocas curtas. | 175 | 0 / 0 / +1 |
| 66 **Cluster** · Lendário | 82 + 51 + 102 → 113 + 124 + 203 | Overdrive cria 9 cópias de cada bola lançada. | Overdrive cria 7 cópias de cada bola lançada. **3 / 5 / 7** | Ainda permite dezenas de bolas quando montado em leque. | 33 | 0 / 0 / +1 |
| 67 **Reação em Cadeia** · Épico | 61 + 38 + 76 → 69 + 72 + 117 | Cópias marcando gol causam mais 42 de dano. | Cópias que marcam gol somam 53 de dano. **21 / 39 / 53** | Compensa a perda de força de cópias com investimento específico. | 83 | 0 / 0 / +1 |
| 68 **Triângulo** · Raro | 46 + 29 + 58 → 60 + 58 + 95 | A cada 3 defesas, crítico garantido com mais 18 de dano. | A cada 3 defesas, crítico garantido e +22 de dano. **9 / 16 / 22** | Recompensa contar as defesas e sincronizar o Swing. | 163 | 0 / 0 / +1 |
| 69 **Tempestade** · Corrompido | 48 + 30 + 60 → 64 + 61 + 103 | Cada Swing cria 3 cópia. A IA devolve mais rápido. | Swing cria 3 cópias. Devoluções inimigas ficam 95 px/s mais rápidas. **1 / 2 / 3** | O leque constante abre possibilidade de contra-ataques perigosos. | 120 | 0 / 0 / 0 |

### Regras

| ID e chip | CR antes → agora | III antes | III agora e curva I / II / III | Motivo | Aquisições | Laboratório 1 / 2 / 3 |
| --- | --- | --- | --- | --- | --- | --- |
| 70 **Singularity** · Lendário | 82 + 51 + 102 → 120 + 131 + 215 | Com 4 famílias ativas, Perfect cria 6 bolas e 1 escudo. | Com 4 famílias, Perfect cria 7 bolas e 1 escudo. Intervalo de 1,5 s. **2 / 4 / 7** | Recompensa diversidade e slots sem realimentação instantânea. | 46 | 0 / 0 / +1 |
| 71 **Janela** · Comum | 24 + 15 + 30 → 28 + 22 + 35 | Perfect aceita mais 66 milissegundos de antecipação. | Perfect aceita mais 51 ms de antecipação. **21 / 38 / 51** | A janela cresce menos para preservar a execução manual. | 124 | 0 / 0 / +1 |
| 72 **Turbo** · Comum | 24 + 15 + 30 → 27 + 22 + 33 | Reduz a recarga de Swing em 195 ms. | Recarga de Swing −153 ms. **60 / 111 / 153** | Evita manter o golpe ativo quase o tempo todo. | 176 | 0 / 0 / 0 |
| 73 **Backup** · Incomum | 33 + 21 + 42 → 42 + 36 + 57 | A cada duelo, cure 21 de integridade. | Ao entrar em duelo, cure 17 HP. **7 / 13 / 17** | Cura previsível mais barata que comprar reparo a cada sala. | 263 | 0 / 0 / +1 |
| 74 **Emboscada** · Raro | 46 + 29 + 58 → 51 + 49 + 81 | O primeiro golpe do duelo causa mais 75 de dano. | Primeiro golpe do duelo recebe +82 de dano. **33 / 61 / 82** | Aumenta o prêmio sem garantir o primeiro gol. | 194 | 0 / 0 / 0 |
| 75 **Corta-luz** · Incomum | 33 + 21 + 42 → 41 + 35 + 55 | A cada 4 defesas trave o rival por 1,5 s. | A cada 4 defesas, congele o rival por 1,08 s. Intervalo de 1,45 s. **0,46 / 0,82 / 1,08** | Compartilha a janela de resistência com Ice Nine. | 175 | 0 / 0 / +1 |
| 76 **Antivírus** · Épico → Raro | 61 + 38 + 76 → 44 + 43 + 70 | Imune a bloqueio de chips. Ganhe 36 de energia ao sofrer dano. | Imune a Silêncio. Receba 54 de energia após sofrer dano. **22 / 40 / 54** | A raridade e o retorno agora compensam sua aplicação situacional. | 196 | 0 / 0 / +1 |
| 77 **Rebobinar** · Raro | 46 + 29 + 58 → 43 + 42 + 68 | Cada ponto desacelera a próxima bola por 9 s. | Marcar um ponto desacelera aproximações por 8,4 s. **3,6 / 6,4 / 8,4** | Cobre o tempo morto até o próximo saque. | 141 | -1 / 0 / +1 |
| 78 **Quasar** · Lendário | 82 + 51 + 102 → 115 + 126 + 206 | Com 3 chips de energia, Overdrive gera 3 escudo e 60 de energia. | Com 3 chips de energia, Overdrive gera 82 de energia e 1 escudo. Recarga do escudo de 7 s. **48 / 68 / 82** | A devolução de energia sustenta salvas raras. Um relógio de 7 s separa escudos. | 12 | 0 / 0 / +1 |
| 79 **Desvio Fatal** · Corrompido | 48 + 30 + 60 → 66 + 63 + 106 | Swing sempre crítico. Cada Swing custa 1 de vida e soma 27 de dano. | Por 2 HP ao iniciar Swing, garanta crítico e +32 de dano. Sem saldo, golpe normal. **13 / 24 / 32** | Impede usar vida inexistente para garantir críticos. | 83 | 0 / 0 / +1 |

## Reprodução e limites

Os arquivos da pasta stats registram contagens brutas, cortes por tempo, aquisições, gatilhos, dano e energia. Os contadores de gatilhos representam eventos aceitos pelo barramento. Atributos passivos são consultados diretamente. No laboratório, os saldos de vida incluem cura e dano. A mesma seed reproduz o sorteio de mundo dentro da versão, mas mudanças de escolha e de cadência alteram os duelos. Os intervalos de habilidade usam o tempo de jogo, que para na pausa e no congelamento de impacto.

Para repetir, use a raiz do projeto da branch cyber-pong-reboot, Node 22 ou mais recente e a versão 1.2.2 do commit 629e6fe em uma pasta separada. As ferramentas aceitam o caminho da outra cópia.

~~~sh
node tools/sim.js 28 ../baseline130
node tools/sim.js 28
node tools/synergy.js ../baseline130
node tools/synergy.js
node tools/probe.js
python3 build.py
python3 tools/firefox.py ../capturas
~~~

A suíte final teve 48 testes aprovados. Inclui todas as duplas de chips no nível III, 1.000 seeds de mapa, 12.000 passos a 36 bolas, todos os chefes, perfis anteriores, cache offline e quatro execuções completas com eventos de mouse simulados a 60, 120, 144 e 165 Hz. O teste de física mede apenas o motor. Não comprova taxa de quadros de uma GPU. O Firefox em modo sem janela executou o HTML com o DOM, Canvas e eventos sintéticos até a vitória. O AppImage, o ELF, o AppRun e o binário extraído do pacote Arch executaram a lógica em JavaScriptCore com I/O de perfil temporário no Fedora x86-64. A instalação com pacman no Arch, a execução no Windows e uma partida humana com captura física ainda precisam de confirmação.

A oficina migra o perfil v1, descarta apenas as quatro opções visuais removidas e conserva o histórico, conquistas, sensibilidade e run. Ao retomar uma luta anterior à atualização, a nova IA desarma um aviso antigo sem alvo, aplica o novo limite de escudos e ajusta barreiras ativas. Uma versão anterior do mesmo perfil local deve ser mantida no mesmo caminho e no mesmo navegador para que a leitura do armazenamento portátil seja possível.
