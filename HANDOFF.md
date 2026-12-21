# Cyber Pong: Reboot — passagem de desenvolvimento

**Branch** `cyber-pong-reboot` · **Versão** 1.6.1 de desenvolvimento · **Base** [46f7892](https://github.com/RafaPalumbo/cyberpong/commit/46f78922dbe4a3cb328231a814fb06d4daf00ca3)

**Próximo passo** — validar o AppImage em hardware real antes da atualização artística. Comece pela matriz de testes abaixo. Preserve a física, o controle relativo, a economia, as seeds, o mapa, o histórico, a capa, os cenários e o HUD de Overdrive. Mantenha a campanha original na `main`.

## Arquitetura e pontos de entrada

- **Motor compartilhado** — `index.html`, `style.css` e módulos JavaScript sem dependências de npm. `src/main.js` controla telas, pausa, captura e o loop. A renderização usa `requestAnimationFrame` e a simulação avança em passos de 1/120 s. `src/pointer.js` converte deslocamentos relativos para coordenadas da arena de 960 × 480. Não multiplique o delta do mouse pelo tempo novamente.
- **Combate** — `src/combat.js` contém `Battle`. `physics.js` trata colisões, `rally.js` controla os voos e `volley.js` mantém os limites por lançamento. `ai.js`, `rival.js` e `rig.js` separam decisões, movimento e especializações. `balance.js` e `chips.js` concentram parâmetros e efeitos. Preserve os índices dos chips usados nos saves.
- **Run** — `src/world.js` gera rotas e códigos de seed. `economy.js` trata compras e recompensas, `progress.js` trata progresso e histórico, `ledger.js` registra efeitos reais e `access.js` controla desbloqueios.
- **Apresentação** — `src/ui.js` monta as telas. `render.js`, `cinema.js` e `callouts.js` desenham a arena, os chefes e os avisos. `src/audio.js` decide a música e encerra as vozes anteriores. `src/music.js` sintetiza os instrumentos de `assets/audio/score.js`.
- **Build** — `build.py` incorpora scripts, estilos, fontes e imagens no HTML portátil e regenera `sw.js`. Ao criar um módulo, inclua-o na lista `scripts` na ordem de execução correta. Edite os fontes, não o conteúdo gerado em `dist/`.
- **Linux** — `desktop/linux.c` usa GTK 3 para a janela e WebKitGTK 4.1 para carregar o HTML em memória, sem servidor. O desktop usa Canvas 2D com WebGL desativado. A composição do WebKit pode usar GPU. Na ausência de `/dev/dri` e `/dev/nvidia0`, o programa seleciona software automaticamente. A ponte nativa trata tela cheia, permissão de Pointer Lock e persistência.
- **Perfil** — JSON-GLib valida o JSON antes da gravação. A chave local é `cyberpong.reboot.v1`. A cópia nativa fica em `${XDG_DATA_HOME:-$HOME/.local/share}/cyber-pong-reboot/profile.json`. Sem cópia válida, o jogo tenta o armazenamento local do WebKit. O navegador e o aplicativo não sincronizam perfis. Feche o jogo antes de copiar o perfil.
- **Distribuição** — `desktop/package.py` compila o executável ELF e monta um AppImage tipo 2 x86-64 com SquashFS. `desktop/appimage.h` permite leitura direta sem FUSE. O pacote contém os recursos do jogo, mas depende das bibliotecas GTK, WebKitGTK, JavaScriptCore e JSON-GLib do sistema.

## Estado funcional em 46f7892

Já existem cinco raquetes, cinco dificuldades, 80 Cyberchips, 15 oponentes comuns, seis chefes, seis arenas, três setores e modo infinito. A rede ramificada, lojas, eventos, desafios, relatórios por chip, histórico e retomada estão integrados. A versão 1.6.1 mantém a geração de especializações da 1.6.0 e corrige a aplicação e a comunicação dos efeitos.

- **Multiball exclusivo dos rivais.** Só Fragmentar e Salva criam réplicas ao defender a principal. Refletir uma réplica conserva sua origem. O gol da principal deixa os demais voos terminarem antes do saque. A ordem de cruzamento resolve gols simultâneos, com prioridade da principal em empate exato. O primeiro dano fatal sem resgate encerra a luta.
- **Spectra** usa Refração quântica. Um Perfect fora do centro desloca a principal até 96 px após a rede. Dual Core, Fork, Cluster, Reação em Cadeia, Tempestade e Singularity ganharam funções sem duplicação. A migração elimina réplicas aliadas antigas sem marcar gols e mantém níveis, preços, raridades e histórico.
- **Ritmo e IA.** A velocidade base aumenta a cada defesa até 880 px/s. Perfect acelera mais. Swing e Overdrive conservam impulsos próprios. A Camuflagem Óptica continua exclusiva de rivais compatíveis, custa 15 EN e tem recarga de 6,6 s. A prévia mostra a build. Durante o duelo, `window.cyberPongDiagnostics()` expõe a atribuição, o orçamento, as contagens e os últimos 128 efeitos na sessão de desenvolvimento.
- **Audiovisual.** Há 15 composições, incluindo seis de combate e três de chefes. A mudança de faixa desliga também o eco anterior. Os seis chefes têm apresentações, fases e destruições próprias. Enter pula a entrada. Há opções de acessibilidade para pular as entradas e reduzir movimentos.
- **Desenvolvimento.** `releasePolicy.development = true` libera conteúdo sem simular conquistas. Mantenha assim durante os testes. Para o lançamento, o modo comercial já implementado libera as raquetes na ordem Vector → Bastião → Volt → Spectra → Ronin por vitória com a anterior, em qualquer dificuldade. Modos, desafios e dificuldades permanecem livres.

## Build e execução no Linux x86-64

Use Python 3.10+, GCC, Git, Node.js 22+ e npm. O empacotador usa a biblioteca padrão do Python e vincula as bibliotecas compartilhadas por nome. Não é preciso executar `npm install`.

Em um clone novo, execute o bloco abaixo. Se já estiver no checkout, use apenas `git switch cyber-pong-reboot` na raiz e confira `git status`.

```bash
git clone --branch cyber-pong-reboot https://github.com/RafaPalumbo/cyberpong.git
cd cyberpong
git log -1 --oneline
```

Dependências no Fedora KDE

```bash
sudo dnf install git gcc python3 nodejs npm gtk3 webkit2gtk4.1 json-glib
```

Dependências no Arch Linux

```bash
sudo pacman -S --needed git gcc python nodejs npm gtk3 webkit2gtk-4.1 json-glib
```

Na raiz do projeto, feche a instância em execução antes de substituir o binário.

```bash
node --version
python3 --version
python3 desktop/package.py
APP=./dist/CyberPong-1.6.1-x86_64.AppImage
chmod +x "$APP"
"$APP" --check
"$APP" --self-test
"$APP"
```

O empacotador já chama `build.py`, gera os ZIPs Linux e Netlify, confere a extração e testa o AppImage, o AppRun extraído e `dist/CyberPong`. O diagnóstico `--check` verifica carregamento, HTML e ícone. O `--self-test` executa três setores em JavaScriptCore com entradas simuladas e retoma um perfil temporário.

Alternativas independentes na mesma sessão de terminal

```bash
"$APP" --software
"$APP" --fullscreen
GDK_BACKEND=wayland "$APP"
GDK_BACKEND=x11 "$APP"
```

Use o backend disponível. Em uma sessão Wayland, forçar X11 pode testar XWayland. Registre essa diferença. Para gerar só o HTML, rode `python3 build.py`. Para testar o fonte modular, rode `python3 -m http.server 8000 --bind 127.0.0.1` e abra `http://127.0.0.1:8000/`.

## Testes reproduzíveis e resultados da 1.6.1

Execute na raiz após o build. Os dois comandos de simulação escrevem JSON. O ensaio WebKitGTK exige sessão gráfica.

```bash
npm test
node tools/audit.js > /tmp/cyberpong-rig161.json
node tools/sim.js 16 . > /tmp/cyberpong-sim161.json
python3 tools/webkit.py
```

Para comparar com a 1.6.0, use um diretório separado e o commit exato. O bloco pressupõe que `../cyberpong-160` ainda não existe.

```bash
git worktree add --detach ../cyberpong-160 b5b64639dff3212aa3caaecac43b550bb3b87e26
node tools/compatibility.js ../cyberpong-160
```

Resultados registrados em Debian 13 x86-64, WebKitGTK 2.54 e X11 virtual sem GPU física

| Verificação | Resultado |
| --- | --- |
| Suíte automatizada | 123 aprovados, zero falhas. Inclui os 80 chips nos três níveis e 960 combinações sem duplicação pelo jogador |
| Especializações | 26.880 verificações de geração. 756 duelos concluídos, 13 efeitos medidos, 1.313 réplicas inimigas e 753 retomadas |
| Compatibilidade | 50 partidas geradas pela 1.6.0 retomadas e 200 configurações de rotas e equipamento preservadas |
| Bots | 1.200 runs, 9.366 combates e zero expirações. As 597 vitórias não estimam a taxa de vitória humana |
| Aplicativo e controles | Abertura em X11 virtual, pausa, retomada e partidas com entradas sintéticas. Cadências simuladas de 60, 120, 144 e 165 Hz |
| Imagem e áudio | Seis chefes, HUD, avisos, camuflagem e histórico conferidos. Quatro segundos de cada faixa renderizados em estéreo, silêncio após 200 trocas e pausa, run instrumentada até a vitória |

Para repetir a comparação com a Hydra, cole `TESTE14~2303` para Leque ou `TESTE86~2303` para Pinça no campo de seed. Ambas começam com Spectra em Veterano. A abertura das réplicas varia em +22% e −32%, respectivamente. A repetição da primeira seed com as mesmas entradas reproduziu os eventos e a pontuação.

## Pendências de validação manual

Houve pausas automáticas ao ultrapassar 850 ms sem quadros na sessão virtual. Verifique se o problema ocorre em hardware físico antes de alterar a proteção. Os comandos de instalação da seção de build também precisam de confirmação nas distribuições de destino.

- [ ] **Fedora KDE e Arch Linux x86-64** — testar o AppImage sem internet em Wayland nativo e em X11 quando disponível. Conferir abertura, janela, tela cheia, troca de foco, encerramento e retomada de um perfil copiado da 1.6.0.
- [ ] **Mouse físico** — verificar captura ao entrar e retomar, ausência de Swing acidental, Esc, Alt+Tab e liberação nos menus. Testar relativo, absoluto, captura manual e suavização. Comparar a distância percorrida e medir a latência entre movimento e resposta na tela em diferentes DPI, escalas e taxas de atualização.
- [ ] **GPU e fluidez** — comparar a execução padrão com `--software` em Full HD e QHD, além de 4K se disponível. Registrar FPS, tempos de quadro e pausas durante chefes, Salva e efeitos de luz. Verificar capa incompleta, tela branca e retorno do filtro azul.
- [ ] **Áudio físico** — ouvir em fones e alto-falantes durante uma run longa. Conferir volumes independentes, loops completos, cortes, distorção e sobreposição ao alternar menu, loja, combate, pausa, vitória e derrota.
- [ ] **Jogabilidade humana** — avaliar dificuldade, leitura da Refração, aceleração nas trocas longas, frequência da Camuflagem e gols com réplicas ainda em voo. Comparar as duas seeds da Hydra.
- [ ] **Antes da edição comercial** — só após aprovação, desativar o modo de desenvolvimento, recompilar e verificar a sequência de desbloqueios em perfil novo e migrado. A reformulação da capa, dos cenários, portais e barreiras ficou para uma etapa artística posterior.

Em cada falha, anote commit, distribuição, sessão, backend, GPU e driver, resolução, Hz, seed completa, raquete, passos, resultado esperado e observado. Guarde uma cópia do perfil que reproduz o caso.

## Referências

[Notas da 1.6.1](docs/ATUALIZACAO-1.6.1.md) · [Auditoria dos adversários](docs/stats/rig161.json) · [Simulações](docs/stats/161.json) · [Desktop](desktop/README.md) · [Trilha e assets](assets/README.md)
