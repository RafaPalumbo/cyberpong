# Cyber Pong Reboot 1.6.1

Edição de desenvolvimento para Linux x86-64. A base é a versão 1.6.0 da branch `cyber-pong-reboot`. As mudanças mantêm a chave do perfil, a rede de encontros, a economia, os cenários, a capa, as folhas de sprites, o indicador de Overdrive e o mapeamento do mouse.

## Como testar a Hydra

Cole o código inteiro no campo da seed, sem espaços. Os dois códigos escolhem Spectra em Veterano, no modo Clássico e com todos os grupos de conteúdo. O primeiro combate é contra a Hydra em campo sem modificador de arena.

| Código | Especialização | Efeito no desvio da Salva |
| --- | --- | --- |
| `TESTE14~2303` | Leque | 150 passa a 183 px/s de cada lado da referência |
| `TESTE86~2303` | Pinça | 150 passa a 102 px/s de cada lado da referência |

A prévia apresenta o nome e a descrição do equipamento antes da entrada. A Salva precisa ser preparada pela Hydra e lançada em uma defesa da principal. Para provocar uma oportunidade, rebata para a parte alcançável da quadra enquanto estiver fora do centro. O desvio se soma à curva da devolução. No ensaio automatizado com entradas controladas, a primeira seed produziu cinco salvas e a segunda, sete. A repetição da primeira reproduziu os tempos de ativação, a pontuação e o resultado.

## Regras de combate

Apenas Fragmentar e Salva, em rivais com a habilidade carregada, geram uma ou duas réplicas. O código identifica o adversário, o golpe, a troca e a bola de origem. Devolver uma réplica preserva a origem. Réplicas não geram novas bolas. Sua contribuição de energia é limitada a 6 por lado em cada troca. Escudos e dano decrescente têm orçamento por lançamento e por lado. Dois lançamentos distintos na mesma troca não apagam os limites um do outro.

Se a principal sair, as réplicas que já estão em voo continuam valendo. Depois de três defesas ou 5,6 s, a bola ainda pode marcar naquele voo. A defesa seguinte a dissipa. O saque só começa quando a quadra estiver vazia. Gols no mesmo passo são resolvidos pela ordem de cruzamento da linha. Num empate exato vale primeiro a principal e depois a ordem de criação. Um contato ou gol não pode ser consumido duas vezes. O primeiro dano letal sem resgate encerra o combate.

Cada defesa aumenta o ritmo base da bola em 5,3% da distância até 880 px/s. Perfect usa 13,3% e mantém os 7 pontos de dano extra. Impulsos de Swing, Overdrive e chips são tratados em separado. A velocidade de base reinicia no saque seguinte. A colisão interpola a altura no cruzamento da face e o passo da física continua em 1/120 s.

### Spectra e Cyberchips

A Refração quântica desloca a principal em até 96 px após a rede, no sentido da metade da raquete usada para o Perfect. O centro preserva o voo direto. A Spectra começa com Reação em Cadeia I. A migração conserva IDs, níveis, preços, raridades, estatísticas históricas e estoque. Descarta as antigas cópias aliadas em trânsito sem marcar gols fictícios.

| Equipamento | Efeito nos níveis I, II e III |
| --- | --- |
| Dual Core | Um Perfect armazena 12, 21 ou 28 de dano para a próxima defesa da principal. A reserva não acumula. |
| Fork | Na quarta defesa da principal e a cada quatro seguintes, desvia o voo em 110, 185 ou 235 px/s ao cruzar a rede. |
| Cluster | Se o inimigo defender um Overdrive da principal, recebe 13, 22 ou 29 de dano direto. |
| Reação em Cadeia | Perfects consecutivos somam 6, 10 ou 13 de dano por elo. O teto é de três elos. Uma defesa comum ou nova troca encerra a cadeia. |
| Tempestade | Swing na principal soma 14, 24 ou 31 de dano e 145 px/s. O rival devolve com mais 95 px/s, sujeito ao limite. |
| Singularity | Com quatro famílias, Perfect na principal multiplica o dano por 1,45, 1,75 ou 1,95 e gera um escudo. Recarga de 1,5 s. |

## Auditoria dos adversários

A geração e o orçamento da 1.6.0 foram mantidos. A versão anterior guardava apenas o último indicador de especialização e alguns efeitos não emitiam sinal. A seleção do ângulo também podia substituir parte do ajuste da Mira. Agora o ajuste é aplicado à decisão final. O Gume e as especializações de Salva entram na avaliação de oportunidades da IA. Cada efeito tem sinal próprio com limite de frequência visual e sonora. O monitor registra a mudança efetiva mesmo quando a indicação é abreviada.

Em uma sessão de desenvolvimento, `window.cyberPongDiagnostics()` devolve uma cópia do diagnóstico da luta atual. Inclui seed, nó, rival, dificuldade, setor, classe, orçamento, custo, equipamento, habilidades, contagens e os 128 últimos efeitos com horário, fase e alteração. Ao reabrir uma luta, o registro recomeça no instante de retomada. A build, as recargas, os golpes em andamento e as estatísticas da run são persistentes.

O [registro dos 756 duelos](stats/rig161.json) contém as ativações e uma amostra de cada efeito. A validação compara o estado com e sem cada módulo. As 13 especializações chegaram a produzir efeitos. Uma habilidade condicional pode terminar um duelo sem uso quando não encontra uma oportunidade válida. O teste inclui 36 lutas por adversário e 753 retomadas por serialização. Os rivais criaram 1.313 réplicas.

A Camuflagem Óptica continua exclusiva dos rivais compatíveis. O custo caiu de 22 para 15 EN e a recarga, de 10 para 6,6 s. Há um aviso de 340 ms e transições de 200 ms. A invisibilidade total dura 2,1 s no Phantom e 1,7 s nos demais. Em 75 duelos por versão, o Phantom passou de 4,22 a 6,46 ativações por minuto de simulação. O menor intervalo observado na 1.6.1 foi 7,02 s.

## Som e apresentações

As [15 partituras](../assets/README.md) incluem seis temas de batalha e três de chefe. A troca de tela desconecta a faixa, suas notas e o retorno de eco antes de conectar a próxima. A pausa interrompe a música e preserva a posição musical da luta. Os chefes têm entradas, motivos sonoros, efeitos de fase e destruições próprios. Enter ignora a introdução. Também há opções para pular entradas ou reduzir movimento. Alertas do rival, impactos do jogador e fases têm áreas próprias. A bola é desenhada por cima das mensagens.

## Acesso e salvamentos

`releasePolicy.development` em `src/access.js` habilita o conteúdo para testes, inclusive o modo infinito desde a configuração. Essa opção não grava conquistas. Desativá-la e recompilar aplica a sequência Vector, Bastião, Volt, Spectra e Ronin. Cada vitória válida contra o chefe do terceiro setor habilita o avanço correspondente, em qualquer dificuldade. Dificuldades, modos e desafios continuam livres. O perfil reconhece vitórias anteriores registradas no histórico.

## Verificação

Execute a partir da raiz do projeto. O teste de compatibilidade usa uma cópia separada do código da 1.6.0. O ensaio WebKitGTK usa uma sessão gráfica de teste e diretórios temporários.

```sh
python3 build.py
npm test
node tools/audit.js
node tools/compatibility.js ../r160
node tools/sim.js 16 .
python3 tools/webkit.py
python3 desktop/package.py
./dist/CyberPong-1.6.1-x86_64.AppImage --check
./dist/CyberPong-1.6.1-x86_64.AppImage --self-test
```

- 123 testes automáticos aprovados, incluindo 960 combinações dos seis chips reprogramados e os 80 chips isolados nos três níveis.
- 26.880 verificações de geração em 21 rivais, cinco dificuldades, quatro profundidades e 64 seeds. A comparação com o código anterior preservou 200 configurações de rotas e especializações. Foram retomadas 50 partidas geradas pela 1.6.0 com réplicas de ambas as origens.
- [1.200 runs simuladas](stats/161.json) totalizaram 9.366 combates sem expirar o limite de tempo. As 597 vitórias são de bots com três níveis de habilidade. Não representam a taxa esperada de jogadores humanos.
- Os testes de entrada cobriram 60, 120, 144 e 165 Hz simulados. O autoteste do AppImage executou três setores offline e retomou o arquivo gravado em outro contexto JavaScriptCore.
- No WebKitGTK, foram verificados os seis chefes, os avisos, a camuflagem, a seleção de raquetes, os resultados e a restauração do histórico. Uma run instrumentada acompanhou a música de cada encontro, incluindo pausa, retomada, loja e vitória. O teste estéreo renderizou quatro segundos das 15 faixas e conferiu silêncio após 200 trocas seguidas de pausa.

A compilação e o teste gráfico ocorreram em Debian 13 x86-64, WebKitGTK 2.54 e X11 virtual sem GPU física. Houve pausas de proteção quando a sessão virtual travou por mais de 850 ms. O AppImage também foi exercitado com entradas sintéticas na janela e perfis de teste de outra versão. A validação manual em Fedora KDE e Arch, especialmente Wayland, deve verificar a captura com mouse físico, latência, fluidez com GPU e a mixagem em equipamentos de áudio.
