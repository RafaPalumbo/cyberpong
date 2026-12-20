# Cyber Pong Reboot 1.5.2

## Spectra

> O primeiro Perfect Hit de cada combate duplica a bola. Ativação única por combate.

Na 1.5.1, a passiva sozinha já criava uma réplica. O kit de fábrica também equipava Dual Core I. Cada Perfect da bola principal tinha outra tentativa com 55% de chance, inclusive o primeiro. Num teste com três acertos e sorteio fixado em 0,22, as origens foram uma réplica da Spectra e três do Dual Core.

Nas novas runs de Spectra, Reação em Cadeia I ocupa o lugar de Dual Core I. Fortalece as réplicas e não cria bolas. Essa troca muda o efeito inicial e o valor de revenda do chip equipado. A economia e os atributos dos chips seguem as mesmas regras. O Dual Core continua disponível para aquisição e as runs gravadas mantêm sua lista original de chips.

O registro `spectraUsed` pertence a `run.fight`. O primeiro Perfect da bola principal marca o uso antes de enfileirar a cópia. O carregamento reconhece também o contador de Perfect e as cópias identificadas como Spectra em salvamentos antigos. Uma nova troca substitui apenas o estado da troca. Ao terminar o encontro, `advance` descarta o combate.

| Teste da Spectra sem chips | Resultado |
| --- | --- |
| Primeiro Perfect | Duas bolas, uso registrado antes da cópia |
| Segundo Perfect da mesma bola | Nenhuma nova cópia |
| Perfect após receber dano | Nenhuma nova cópia |
| Perfect após causar dano | Nenhuma nova cópia |
| Perfect no saque seguinte | Nenhuma nova cópia |
| Pausa e retomada no HTML portátil | Nenhuma nova cópia |
| Primeiro Perfect contra outro adversário | Uma cópia, depois nenhuma |

## Acabamento

O menu recupera as proporções, fontes e ícones vetoriais da 1.5.0. O botão Continuar usa uma quadra como símbolo. As setas decorativas e o subtítulo da run continuam ausentes.

No mapa a regra de foco e ponteiro reaplicava a largura mínima de 11 em. A 1920 × 1080, Entrar saltava de 147 para 253 px. A largura agora permanece em 147 px. A compressão no clique é visual, sem deslocar os vizinhos. O preenchimento dourado e o som avisam que há carga. O ícone de raio substitui a moldura giratória. O disparo armado mantém o rosa e a indicação de estado.

## Validação

Os 98 testes automatizados passaram. Quatro runs completas de referência da Vector tiveram resultados iguais nas versões 1.5.1 e 1.5.2, inclusive após retomada.

| Eventos simulados | Hz | Vitórias | Defesas | Perfect | Overdrives |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pointer | 60 | 12 | 58 | 57 | 15 |
| Pointer e mouse | 120 | 12 | 53 | 52 | 14 |
| Mouse | 144 | 12 | 53 | 52 | 14 |
| Absoluto | 165 | 12 | 48 | 48 | 13 |

O Firefox em modo sem janela executou a partida de três setores e os testes da Spectra, do menu, da pausa, do mapa e da barra. As verificações cobriram 412 × 850, 844 × 390, Full HD, QHD e 4K. A página temporária reproduz os seletores de ponteiro e clique com classes de teste, mede os estados intermediários das transições CSS e confere a redução de movimento. Em retrato, o teste considera a ponta inclinada da barra, que já ultrapassava a coluna na 1.5.1, e exige que ela caiba na tela.

Para repetir na raiz do projeto com Node.js, Python 3, Firefox e ImageMagick, execute os comandos abaixo.

```sh
python3 build.py
npm test
python3 tools/firefox.py /tmp/cp152-ui home saved setup spectra-first spectra-after high ready armed discharge returned run
CP_MOTION=360 python3 tools/firefox.py /tmp/cp152-motion entry entry-hover entry-down entry-still entry-go
```

No Fedora KDE 44, o AppImage, o AppRun extraído, o executável Linux e o binário do pacote Arch passaram pelos diagnósticos de JavaScriptCore com execução offline, gravação e retomada. O instalador e o ambiente gráfico do Arch não foram testados no Arch. No Windows foram verificados o formato PE x64, o conteúdo do ZIP e o caminho do HTML. A execução via Wine foi bloqueada na criação do socket do servidor. O iniciador requer Microsoft Edge instalado e não foi testado no Windows nativo.

O HTML de cada distribuição desktop foi comparado byte a byte com o arquivo portátil. Os recursos do ZIP Netlify foram comparados com os arquivos de origem.

## SHA-256

```text
58267dc2ba46e198c639ed2949cfad10509a7329e486b7fb2056003d01905695  CyberPong-1.5.2-Linux.zip
e16afa3e5a5f606d97316353a3eafd7a779d9467a8a5a66daa912c301fbc5a4f  CyberPong-1.5.2-Netlify.zip
9468d9680a5470d2b3f689161f921ccf08180bab15f76009f394ed8568af04e9  CyberPong-1.5.2-Windows.zip
b9225f36ed3f70eee9eeb230c2cf06e46b89049ff2dccc669d209f3acf1e2fd4  CyberPong-1.5.2-x86_64.AppImage
170737d885dcd7ee2548696b678cbb0bb7fb5080552ce43a20cdba4144ce7e90  CyberPong-1.5.2.html
b9901f7e99884fb37cd5d5fa5e11c5f4105a58e888138eb63f7329c4a68c6047  cyber-pong-reboot-1.5.2-1-x86_64.pkg.tar.zst
```
