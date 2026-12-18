# Produção audiovisual 1.1

## Cenários e composição

Cada uma das seis arenas possui uma ilustração independente em 2:1, produzida para este jogo e codificada em WebP com qualidade 96. Os arquivos têm 1774 × 887 pixels de origem. A resolução lógica da física continua em 960 × 480. O fundo utiliza o enquadramento da quadra, separado da simulação. A passagem de desenho lê o tamanho CSS e a densidade da tela, com teto de 4096 pixels de largura. Em QHD, o fundo bitmap é escalado quando necessário. O HUD, os textos, as formas das raquetes, o primeiro plano e as partículas são desenhados separadamente.

| Arquivo | Arena |
| --- | --- |
| arenas/neon.webp | Neon District |
| arenas/data.webp | Data Center |
| arenas/void.webp | Void Network |
| arenas/corrupt.webp | Corrupted Mainframe |
| arenas/quantum.webp | Quantum Reactor |
| arenas/firewall.webp | Firewall Core |

O módulo scenery.js compõe o contraste, as luzes, as partículas e o deslocamento relativo das bordas. O shader de campo é uma camada aditiva opcional. Desative Luz e ambiente em Configurações para reduzir movimento e brilho. A retícula fica atrás da interface.

## Formas e tipografia

| Recurso | Conteúdo |
| --- | --- |
| frames/ | 21 raquetes vetoriais em SVG transparente, com vista de 144 × 448. A borda esquerda de contato é fixa |
| identity/ | Logo em camadas e ícone vetorial |
| scenes/district.webp | Arte original do menu, preservada da versão 1.0 |
| sprites/chips.png | Folha de 10 × 8 células de 24 × 24. Linha por família |
| sprites/paddles.png | Raquetes originais do jogador, 4 quadros de 16 × 48 por linha |
| sprites/spark.png | Explosão em 8 quadros de 32 × 32 |
| fonts/ | Adwaita Sans variável e Adwaita Mono Bold em subconjuntos latinos incorporados, com [licença SIL OFL 1.1](fonts/OFL.txt) |
| shaders/field.js | Pulso, distorção e luz ao redor da bola em WebGL |

Para regenerar a arte vetorial e seu índice, use `python3 frames.py` na raiz. Para regenerar chips, raquetes do jogador e explosões, use `python3 sprites.py`. Em seguida, rode `python3 build.py`. A personalização da raquete do jogador é desenhada por garage.js tanto na oficina quanto na partida. Os arquivos de arte e a prévia não alteram as dimensões de colisão.

## Trilha original

Os padrões de notas e percussão residem em audio/score.js. O sintetizador de src/audio.js usa um único agendador e controla o ganho de música e o de efeitos separadamente. Cada faixa possui linha de atraso própria. A transição dura 360 ms. Uma terceira solicitação de música desconecta imediatamente a faixa mais antiga.

| Faixa | Uso | BPM base |
| --- | --- | ---: |
| Sinal da meia-noite | Menu | 94 |
| Circuito 734 | Synthwave | 121 |
| Fundição | Techno industrial | 133 |
| Salto de bit | Chiptune | 147 |
| Desvio orbital | Eletrônica experimental | 110 |
| Limiar vermelho | Dark synth | 106 |
| Zero absoluto | Chefes | 139 |
| Bazar de néon | Loja | 89 |

A arena e o progresso da run influenciam a seleção. O jogador ouve a mesma faixa quando retoma o mesmo combate na sessão. Não há downloads de samples ou de fontes em serviços externos.
