# Recursos do Reboot

As coordenadas das folhas começam no canto superior esquerdo. Os índices são baseados em zero. A arte usa interpolação por vizinho mais próximo no Canvas e a propriedade CSS `image-rendering: pixelated`.

| Caminho | Uso |
| --- | --- |
| `identity/logo.svg` | Letras vetoriais em degraus, extrusão e retícula do título |
| `identity/mark.svg` | Ícone de navegador |
| `scenes/district.webp` | Ilustração original do menu com gato, pôr do sol e skyline |
| `scenes/arenas.webp` | Atlas 2 × 3. Neon District, Data Center, Void Network, Corrupted Mainframe, Quantum Reactor e Firewall Core em ordem de leitura |
| `sprites/chips.png` | 10 × 8 células de 24 × 24 px. Coluna igual ao restante da divisão do ID por dez, linha igual à família |
| `sprites/paddles.png` | 4 quadros × 5 linhas de 16 × 48 px. Uma linha por raquete |
| `sprites/rivals.png` | 4 quadros × 21 linhas de 32 × 32 px. Linhas 15 a 20 reservadas aos chefes |
| `sprites/spark.png` | Explosão de 8 quadros de 32 × 32 px, reproduzida em 320 ms |
| `shaders/field.js` | Passagem aditiva em GLSL com brilho, pulsação e distorção. O Canvas mantém as indicações de perigo quando WebGL estiver indisponível |
| `audio/score.js` | Partituras de Sinal da meia-noite, Circuito 734 e Zero absoluto, envelopes de efeitos e acordes |
| `../src/type.js` | Fonte matricial do menu e pictogramas de navegação |
| `../src/audio.js` | Sintetizador, bateria, filtros, ganho, eco e compressor |

![Chips](sprites/chips.png)

A ilustração do menu e o atlas de arenas foram gerados para este projeto e codificados em WebP. A identidade, os glifos, os retratos e os demais sprites foram construídos em código. Para recompilar as folhas PNG, execute `python3 sprites.py` na raiz e depois `python3 build.py`. O sintetizador produz a música e os efeitos em tempo real, sem samples externos. O áudio segue o relógio de Web Audio e usa a intensidade do combate para alterar as camadas rítmicas.

O ajuste de CRT controla a retícula e a passagem WebGL. O tremor pode ser desligado em separado. O rastro das bolas é reduzido quando há mais de dez em campo. As opções de cores são cosméticas.
