# Cyber Pong Reboot 1.5.0

## O que muda ao jogar

O menu deixa a arte do duelo visível. A seleção de raquete apresenta a carcaça animada, a passiva e o chip inicial em separado. Na rede do porto, o marcador triangular indica sua posição. A linha ciano em movimento mostra os destinos disponíveis. Passe o mouse ou use o foco para consultar um encontro e os caminhos que ele preserva. No toque, selecione o destino e confirme pelo botão Entrar ou por um segundo toque.

O mercado do Bit separa a compra de equipamentos e serviços da área de melhoria e venda. A diferença entre níveis aparece destacada no texto do efeito. O catálogo mostra os 80 chips, seus três níveis e atalhos de combinação. São sugestões para montar uma build. Elas não concedem bônus ocultos. As aquisições têm som e cor por categoria, com acordes próprios para as raras e lendárias.

A interface usa títulos vetoriais, textos locais em peso variável e indicadores monoespaçados. Os novos ajustes de contraste e animação ficam em Acessibilidade. Foram preservados os atributos de combate, os preços, as ofertas, as regras e a geração de rotas da 1.4.0. O perfil continua na chave `cyberpong.reboot.v1`. Para manter o perfil na web, use a mesma origem e o mesmo navegador. Em HTML aberto como arquivo local, o navegador pode separar o armazenamento por caminho. A instalação Linux mantém seu perfil XDG.

## Captura e controles

Na 1.4.0, alternar de absoluto para relativo podia manter a captura desligada. A solicitação ainda dependia da última entrada ou de uma indicação de ponteiro fino. Agora o modo relativo pede captura ao entrar ou retomar, na própria interação, antes da primeira pintura. A escolha explícita de desativar a captura fica salva. Entradas por toque, caneta e controle dispensam o pedido. Um perfil antigo em modo relativo com captura desativada conserva essa escolha. Para reativar, use Configurações → Controles → Captura automática.

O pedido tenta o modo bruto e repete sem essa opção se ela for incompatível. A negativa ou a ausência de resposta exibe uma orientação na arena. O clique para capturar é consumido, inclusive quando o navegador emite dois tipos de evento para o mesmo botão e concede a captura entre eles. O próximo clique usa Swing. Esc, perda de foco e perda de captura pausam o duelo. A faixa de 0,5× a 50× e o cálculo do deslocamento permanecem iguais.

## Auditoria do Multiball

A 1.4.0 já contava o primeiro Perfect do combate. A Spectra inicia com Dual Core I. Os dois efeitos tinham a mesma aparência e podiam ocorrer juntos. A versão atual guarda o uso da passiva por combate, registra a origem de cada réplica e mostra os nomes sob os chips. Em um duelo salvo antes da atualização, o contador de Perfect da bola principal informa se a passiva já foi gasta. A troca de saque, ponto, fase, pausa e restauração não recarrega a passiva.

| Fonte | Gatilho e quantidade |
| --- | --- |
| Spectra | Uma cópia no primeiro Perfect da bola principal por duelo. |
| Dual Core I | Uma tentativa por Perfect da principal, com 55% de chance de uma cópia. |
| Dual Core II e III | Uma garantida por Perfect da principal e 1% ou 39% de chance de outra. |
| Fork | A cada quatro defesas da principal no duelo, cria 1, 2 ou 3 cópias. |
| Tempestade | Cada Swing que acerta a principal gera 1, 2 ou 3 cópias. Um Perfect com Swing também conta. |
| Cluster | Cada disparo efetivo de Overdrive na principal gera 3, 5 ou 7 cópias. Armar ou cancelar não dispara o chip. |
| Singularity | Um Perfect na principal com quatro ou mais famílias ativas gera 2, 4 ou 7 cópias e tenta conceder um escudo. A recarga é de 1,5 s. |
| Fragmentar e Salva | A próxima devolução da principal durante a preparação válida gera uma ou duas cópias. A defesa de uma réplica não consome a preparação. A IA paga 36 ou 49 EN e respeita a recarga do adversário e da fase. |
| Reação em Cadeia | Por troca, altera a perda de dano e o teto do conjunto conforme o nível e até três chips de multiplicação. Não cria bolas. |

A bola só volta a ativar os efeitos de uma face depois de tocar a oposta. A fila registra a origem na ordem de processamento e respeita o limite de 36 bolas simultâneas. As cópias duram até 5,6 s ou três contatos. Elas têm orçamento de dano por lado e saque, podem devolver até 6 EN por lado e troca e não disparam combo, cura, créditos ou novas cópias. Os demais chips capazes de modificar o dano ou a trajetória de uma réplica continuam na lista explícita de efeitos permitidos em `src/volley.js`.

O teste combinado no nível III forçou todos os resultados favoráveis e produziu 23 cópias numa única rebatida, com seis fontes distintas. O segundo disparo saturou o limite de 36 bolas sem recursão. Os testes também cobrem os cinco modelos de raquete, os 80 chips em três níveis, os 21 oponentes, as regras de arena, a recarga da Singularity, a inibição temporária de chips e o ponto exato da probabilidade do Dual Core.

## Comparação de IA

A decisão tática continua levando em conta ameaça, energia, recuperação e ângulo. O deslocamento usa uma postura intermediária, uma leitura gradual do corredor, correções de contato, retorno à guarda e cobertura durante a vez do jogador. O caminho usa o tempo de reação, o perfil e a margem física disponíveis. Uma defesa urgente dispensa a preparação longa. A postura não consome novos sorteios.

Foram aplicados 320 lançamentos para cada combinação de 21 oponentes e cinco dificuldades. São 6.720 por dificuldade, 33.600 por versão. A taxa de defesa mede devoluções do adversário nesse exercício. As vitórias de bots vêm de outra simulação com 420 runs por dificuldade, três níveis de habilidade e cinco raquetes. Os resultados não estimam a taxa de vitória de pessoas.

| Dificuldade | Defesa 1.4 | Defesa 1.5 | Vitória de bots 1.4 | Vitória de bots 1.5 |
| --- | ---: | ---: | ---: | ---: |
| Aprendiz | 70,804% | 70,313% | 84,524% | 83,810% |
| Normal | 90,640% | 90,699% | 66,667% | 64,762% |
| Veterano | 96,176% | 96,176% | 61,667% | 60,000% |
| Insano | 98,795% | 98,810% | 24,048% | 24,524% |
| Ruptura | 99,137% | 99,182% | 6,667% | 5,714% |

Houve 30.613 devoluções na 1.4 e 30.588 na 1.5, variação total de −0,074 ponto percentual. Por rival, as diferenças ficaram entre −0,69 ponto na Sentinela e +0,44 ponto em Órbita. Nas runs, os bots venceram 1.023 de 2.100 na base e 1.003 de 2.100 na revisão. Foram 16.237 e 16.036 combates respectivamente, sem esgotar o tempo de teste. O custo médio medido no exercício de devoluções foi de aproximadamente 0,00095 ms por passo na base e 0,00115 ms na revisão, incluindo a preparação do teste. Essa medida varia conforme a carga da máquina e exclui a renderização.

Os dados estão em `docs/stats/returns140.json`, `returns150.json`, `140.json` e `150.json`. Para reproduzir o exercício, aponte o primeiro argumento para a raiz da versão em teste. Para repetir as runs, execute o simulador em cada versão.

```sh
node tools/returns.js . 320
node tools/sim.js 28
npm test
python3 build.py
python3 tools/firefox.py /tmp/cyberpong-full
CP_VIEWPORT=3840,2160 python3 tools/firefox.py /tmp/cyberpong-4k home setup map fight shop loot codex settings
CP_MOTION=120 python3 tools/firefox.py /tmp/cyberpong-motion setup map boss bought loot
```

## Verificação de entrega

- As oito suítes totalizam 82 testes aprovados. Os testes de entrada simulam 60, 120, 144 e 165 Hz e percorrem três setores com pausa, retomada, loja e vitória. Nos três casos relativos, cada sequência registrou 16 capturas e 16 liberações. O caso absoluto registrou zero.
- O Firefox em modo sem janela renderizou 31 estados em Full HD, oito em QHD, oito em 4K, 21 em 412 × 850 e seis em 844 × 390. Mais dez capturas mostram instantes das animações em 120 e 380 ms. A última imagem registra uma run de três setores concluída a 800 × 540 com entradas de mouse simuladas. As outras telas utilizam estados de teste para repetir as condições visuais. A galeria contém 85 imagens em WebP.
- A revisão corrigiu a largura da órbita da raquete no celular, o espaço para a prévia do mapa em paisagem, a posição da indicação do Multiball e a densidade da comparação de upgrades. As imagens de movimento registram a composição em instantes definidos e não medem fluidez na GPU.
- No Fedora 44 x86-64, o executável Linux, o AppImage, o conteúdo extraído e o binário do pacote Arch passaram pelos diagnósticos offline com JavaScriptCore, gravação e retomada. O AppImage usa as bibliotecas GTK 3 e WebKitGTK 4.1 do sistema. A instalação pelo pacman em um Arch real não foi executada.
- O pacote Windows reúne o iniciador existente e a página atualizada. Requer Microsoft Edge. Foram conferidos o executável e o HTML dentro do ZIP, sem execução no Windows. As distribuições são locais, sem assinatura.
- O ambiente bloqueou a criação do barramento da sessão KDE isolada. A permissão efetiva do sistema para capturar um mouse físico, as janelas nativas Wayland e X11 e a latência de hardware ainda exigem teste nesses ambientes.
