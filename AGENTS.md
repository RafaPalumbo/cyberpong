# Cyber Pong Reboot — instruções para Codex e Claude Code

Trabalhe na branch `cyber-pong-reboot`. Confira `git status -sb` antes de editar. A campanha original permanece na `main`. Consulte `HANDOFF.md` para o estado da versão 1.6.1, os resultados anteriores e a matriz de testes manuais.

## Arquitetura

Mantenha o motor web compartilhado, com `index.html`, `style.css` e módulos JavaScript sem dependências de npm. Os módulos abaixo ficam em `src/`, salvo indicação em contrário.

- **Loop e entrada.** `main.js` coordena telas, pausa, captura e renderização via `requestAnimationFrame`. Preserve a simulação em passos fixos de 1/120 s. `pointer.js` converte deslocamentos relativos para a arena de 960 × 480. Nunca multiplique novamente o delta do mouse pelo tempo.
- **Combate.** `combat.js` contém `Battle`. Separe colisões em `physics.js`, voos em `rally.js` e limites por lançamento em `volley.js`. Use `ai.js` para decisões, `rival.js` para movimento e `rig.js` para especializações. Centralize parâmetros em `balance.js` e efeitos em `chips.js`.
- **Partida e progresso.** `world.js` gera rotas e seeds. Preserve o determinismo do mapa e a economia de `economy.js`. Mantenha progresso e histórico em `progress.js`, efeitos efetivamente aplicados em `ledger.js` e desbloqueios em `access.js`.
- **Apresentação.** `ui.js` monta telas. `render.js`, `cinema.js` e `callouts.js` cuidam da arena, chefes e avisos. Preserve capa, cenários, HUD de Overdrive e opções de acessibilidade. Ao trocar de faixa, encerre vozes e eco anteriores em `audio.js`. A síntese fica em `music.js` e as composições em `assets/audio/score.js`.
- **Linux.** `desktop/linux.c` abre o HTML em memória com GTK 3 e WebKitGTK 4.1, sem servidor. Mantenha Canvas 2D com WebGL desativado, composição por GPU quando disponível e seleção automática de software sem GPU. A ponte nativa controla tela cheia, permissão de Pointer Lock e persistência.

## Regras de jogo e compatibilidade

- Preserve os índices dos Cyberchips nos saves. Ao migrar partidas antigas, remova réplicas aliadas sem marcar gols e conserve níveis, preços, raridades e histórico.
- Somente rivais com Fragmentar ou Salva criam réplicas ao defender a principal. Refletir uma réplica mantém sua origem. Após gol da principal, aguarde os demais voos antes do saque. Resolva gols pela ordem de cruzamento, priorizando a principal em empate exato. O primeiro dano fatal sem resgate encerra a luta.
- Spectra usa Refração quântica. Um Perfect fora do centro desloca a principal em até 96 px após a rede. Preserve a aceleração por defesa até 880 px/s de velocidade base, o bônus de Perfect e os impulsos próprios de Swing e Overdrive. Camuflagem Óptica exige rival compatível, 15 EN e recarga de 6,6 s.
- Mantenha `releasePolicy.development = true` durante os testes, sem simular conquistas. Só desative com aprovação para lançamento. Recompile e valide em perfis novo e migrado a sequência Vector → Bastião → Volt → Spectra → Ronin por vitória com a anterior em qualquer dificuldade. Modos, desafios e dificuldades permanecem livres.
- Preserve a chave `cyberpong.reboot.v1`. Valide o JSON com JSON-GLib antes de gravar em `${XDG_DATA_HOME:-$HOME/.local/share}/cyber-pong-reboot/profile.json`. Na ausência de cópia válida, tente o armazenamento local do WebKit. Navegador e aplicativo têm perfis independentes. Feche o jogo antes de copiar o perfil.

## Build e testes

Execute na raiz com Python 3.10+, Node.js 22+, npm e Git. Dispense `npm install`. Edite os fontes. O build regenera `sw.js` e cria `dist/CyberPong-Reboot.html`. Não edite arquivos em `dist/`. Ao adicionar módulos, registre-os em `scripts` de `build.py` na ordem de execução, com dependências antes dos consumidores.

No Windows com PowerShell e o inicializador Python, use os comandos abaixo para gerar o HTML e testar alterações de código. Se necessário, substitua `py -3` por `python` na versão indicada.

```powershell
py -3 build.py
npm.cmd test
```

Para testar os módulos, execute `py -3 -m http.server 8000 --bind 127.0.0.1` e abra `http://127.0.0.1:8000/`. No Linux use `python3` e `npm test`.

- Para mudanças de IA ou balanceamento, rode `node tools/audit.js` e `node tools/sim.js 16 .`. Ambos emitem JSON. Durante duelos em desenvolvimento, inspecione `window.cyberPongDiagnostics()`. Compare a Hydra com `TESTE14~2303` (Leque) e `TESTE86~2303` (Pinça).
- Para conferir saves, rotas e equipamentos, rode `node tools/compatibility.js ../cyberpong-160` com um checkout separado da 1.6.0 no commit `b5b64639dff3212aa3caaecac43b550bb3b87e26`.

### AppImage em Linux x86-64

Use GCC, GTK 3, WebKitGTK 4.1, JavaScriptCore e JSON-GLib do sistema. Feche o aplicativo antes de substituir o binário. O empacotador já chama `build.py`. O ensaio WebKitGTK requer sessão gráfica.

```bash
python3 desktop/package.py
APP=./dist/CyberPong-1.6.1-x86_64.AppImage
chmod +x "$APP"
"$APP" --check
"$APP" --self-test
python3 tools/webkit.py
```

Antes da atualização artística, valide o AppImage offline em hardware real no Fedora KDE e Arch, com Wayland e X11 disponíveis. Distinga XWayland de X11 nativo. Compare a execução padrão com `--software`. Confira captura e latência do mouse, foco, tela cheia, fluidez, áudio e retomada da 1.6.0. Reproduza em hardware físico as pausas vistas na sessão virtual antes de alterar a proteção de 850 ms sem quadros.

Registre falhas com commit, distribuição, sessão, backend, GPU e driver, resolução, Hz, seed completa, raquete, passos, resultado esperado e observado. Guarde uma cópia do perfil que reproduz a falha.

## Sincronização das instruções

Mantenha `AGENTS.md` e `CLAUDE.md` idênticos byte a byte. Após editar `AGENTS.md`, execute `Copy-Item -LiteralPath AGENTS.md -Destination CLAUDE.md` no PowerShell e compare os hashes com `Get-FileHash AGENTS.md, CLAUDE.md`. Versione os dois juntos.
