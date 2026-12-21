# Cyber Pong Reboot 1.6.0

## Antes de entrar na arena

A prévia mostra a habilidade do rival, as especializações e as regras do campo. Os 21 pilotos escolhem entre 13 módulos. A Víbora pode explorar as pontas da raquete, o Tank pode aparar gols fortes ou soldar placas, e a Hydra pode lançar réplicas concentradas ou em leque. Enxame combina com os ataques de multiplicação e devolve até 12 EN por lançamento.

Em `src/rig.js`, cada adversário tem uma lista própria. O sorteio depende da seed, do nó, da classe, do oponente, do setor e da dificuldade. Usa uma sequência independente da rota, da física e das ofertas. Cada módulo custa um ou dois pontos. O orçamento varia de um a seis pontos, com até dois módulos nos comuns, três nos elites e quatro nos chefes. Cada família só pode ocupar uma posição. Solda tem duas cargas, e Cerâmica só absorve quatro pontos de um gol com dano mínimo de 12 a cada sete segundos.

A Camuflagem Óptica é exclusiva dos adversários. Um aviso visual e sonoro antecipa o desaparecimento. O Phantom fica completamente oculto por 2,1 s. Outros pilotos compatíveis ficam ocultos por 1,7 s. Há 0,2 s de transição em cada ponta e dez segundos entre ativações. A IA procura uma devolução alcançável e reserva tempo para a reação. A colisão continua ativa. A visibilidade da bola independe da camuflagem.

## Movimento e dificuldade

O piloto atualiza a estimativa de uma faixa de interceptação, reconsidera o ângulo conforme o tempo restante e se recupera observando a faixa de saída. Uma defesa sob pressão reduz a margem para fintas. Pivô encurta o intervalo de observação quando é preciso inverter a direção. A aceleração e o limite de velocidade da raquete continuam regidos pelo piloto.

Os três primeiros níveis ganharam alguns milissegundos de antecipação. Os níveis avançados aproveitam aberturas para Swing e fazem uso mais frequente de habilidades. Em Ruptura, uma devolução ofensiva bem posicionada tem menor dispersão angular. Os atributos básicos de dano, velocidade e vida permanecem iguais.

| Dificuldade | Defesas 1.5.2 | Defesas 1.6.0 | Runs vencidas pelos bots 1.5.2 | Runs vencidas pelos bots 1.6.0 |
| --- | ---: | ---: | ---: | ---: |
| Aprendiz | 71,11% | 72,94% | 204 | 196 |
| Normal | 90,95% | 91,51% | 158 | 155 |
| Veterano | 96,23% | 96,07% | 148 | 137 |
| Insano | 98,89% | 99,01% | 59 | 58 |
| Ruptura | 99,13% | 99,29% | 16 | 15 |

Foram 2.520 lançamentos controlados por dificuldade e versão, com os mesmos pontos de partida. A outra comparação usou 240 runs por dificuldade e versão, cruzando cinco raquetes, três perfis de bot e 16 índices de seed. O total de vitórias passou de 585 para 561 em 1.200 runs por versão. Nenhum dos 9.001 combates simulados da 1.6.0 excedeu o limite de tempo do simulador. As diferenças de apenas uma vitória em Insano e Ruptura pedem cautela. A percepção humana de dificuldade e movimento ainda precisa de partidas com jogadores.

## O que o relatório mede

- A duração soma a simulação e o tempo ativo de decisão nos encontros, no mapa e nas recompensas. Pausa, segundo plano e tempo fora da run ficam de fora.
- Dano causado e recebido usam a diferença real de vida. O maior golpe é o maior impacto de gol aplicado. Dano direto de habilidades também entra no total. Custos voluntários de vida não contam como dano inimigo.
- Cada bônus de impacto acompanha a bola até o gol. Os bônus ocupam faixas sucessivas na ordem em que foram aplicados. O teto é a vida efetivamente removida. Bolas defendidas ou bloqueadas não concedem dano de gol. Réplicas contribuem para o total sem repetir o bônus da bola que as gerou.
- Os chips registram ativações, cura, energia, escudos, bloqueios, créditos e réplicas conforme sua função. Um efeito ativado pode render zero se o recurso estiver cheio. Os passivos de combate registram sua entrada em funcionamento. O contador de réplicas só aumenta quando uma bola do jogador é criada dentro do limite físico.
- Os créditos excluem o saldo de partida. A loja registra apenas transações aceitas, incluindo revenda e os descontos realizados após arredondamentos e limites. Reparos contam apenas a vida restaurada.
- O histórico mantém até 40 registros. A build final contém os níveis equipados. Chips já removidos que tiveram contribuição aparecem identificados. Uma run antiga em andamento conserva os chips e o equipamento do duelo já iniciado. Os novos contadores começam na atualização. Relatórios legados indicam dados ausentes.

## Chefes e acessibilidade

As seis entradas usam o tempo do saque inicial. Enter oculta a apresentação. Também é possível ativar Pular entrada dos chefes ou Reduzir animações em Configurações. Cada chassi tem motivo sonoro, geometria, transformação por fase e fragmentação próprios. A singularidade junto à barra de Overdrive usa três arcos em torno de um núcleo, ciano ao carregar e dourado com carga completa. O disparo armado mantém a indicação rosa.

## Verificação

Foram aprovados 109 testes. O teste de geração examinou 26.880 combinações de parâmetros, com 497 pares distintos de adversário e conjunto de módulos. Também foram carregados e salvos novamente 105 perfis criados com o código da 1.5.2. A suíte de desktop concluiu runs com entradas simuladas a 60, 120, 144 e 165 Hz.

No Firefox sem janela, a inspeção cobriu os seis chefes, o desaparecimento e a volta ao histórico após uma vitória. Foram feitas capturas em 412 × 850, 844 × 390, Full HD e QHD. No Fedora KDE 44, o AppImage executou o diagnóstico em JavaScriptCore, incluindo três setores, histórico, escrita do perfil e retomada a frio. A interface em uma sessão gráfica nativa e os dispositivos físicos de entrada e áudio não foram testados.

Para repetir as medições, indique a pasta do checkout desejado no lugar de `.` nos dois comandos de simulação.

```sh
npm test
node tools/returns.js . 120
node tools/sim.js 16 .
python3 desktop/package.py
dist/CyberPong-1.6.0-x86_64.AppImage --self-test
python3 tools/firefox.py /tmp/cp160 intro-{0..5} change-{0..5} broken-{0..5} cloak hidden ready high armed
CP_VIEWPORT=800,540 python3 tools/firefox.py /tmp/cp160 run-history
```

SHA-256 do AppImage distribuído

`068538adc3b65382e33c8e3c692745de9a0d1e74f583bb843f5f1dc9ea9fe791`
