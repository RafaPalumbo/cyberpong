# Cyber Pong Reboot 1.6.1 para desktop

## Arch Linux x86-64

O pacote local inclui o executável, o ícone, o atalho do sistema e a licença das fontes. O pacman resolve as bibliotecas de sistema declaradas. Se alguma estiver faltando, a instalação precisa de acesso aos repositórios ou ao cache. Depois, o jogo roda offline.

Em um terminal aberto na pasta do download, instale o pacote local e inicie o jogo pelo menu ou com o segundo comando.

```sh
sudo pacman -U ./cyber-pong-reboot-1.6.1-1-x86_64.pkg.tar.zst
cyber-pong-reboot
```

Se o compositor apresentar problemas, execute `cyber-pong-reboot --software`. Para o diagnóstico offline use `cyber-pong-reboot --self-test`. A instalação exige GTK 3, WebKitGTK 4.1 e as dependências registradas em `desktop/arch/PKGBUILD`. O pacote é local, sem assinatura. O AppImage foi compilado no Debian 13 x86-64. A validação foi feita fora do Arch. Para compilar no próprio Arch, execute `makepkg -s` na pasta `desktop/arch` do checkout. O empacotador alternativo para uma máquina sem makepkg é `python3 desktop/arch/package.py` na raiz.

## Linux x86-64

No Fedora KDE, baixe o AppImage. Nas propriedades do arquivo, habilite a execução e abra-o. Pelo terminal, na pasta onde salvou o arquivo, use os comandos abaixo.

```sh
chmod +x CyberPong-1.6.1-x86_64.AppImage
./CyberPong-1.6.1-x86_64.AppImage
```

O ZIP Linux inclui o executável avulso `CyberPong`, com os mesmos recursos incorporados. Extraia-o, dê permissão com `chmod +x CyberPong` se necessário e abra `./CyberPong`.

As duas edições usam GTK 3, WebKitGTK 4.1, JavaScriptCore e JSON-GLib do sistema. O jogo funciona offline com essas bibliotecas instaladas. O aplicativo não inicia um servidor nem abre o navegador padrão. No Fedora, os pacotes principais são `gtk3`, `webkit2gtk4.1` e `json-glib`. A verificação abaixo informa se o carregador encontra as bibliotecas, o ícone e a página.

```sh
./CyberPong-1.6.1-x86_64.AppImage --check
./CyberPong-1.6.1-x86_64.AppImage --self-test
```

O segundo comando roda a lógica do HTML distribuído em JavaScriptCore, com tela e mouse simulados. Ele joga três setores, grava um checkpoint em um diretório temporário privado e o restaura em outro contexto. O teste não acessa seu perfil. Uma linha PASS indica que o teste terminou. O diagnóstico não abre uma janela nem mede a GPU.

## Controles da versão 1.6.1

Use F ou clique esquerdo para Swing. Espaço ou clique direito dispara o Overdrive quando a barra fica dourada. O rosa indica que o disparo está armado para a próxima rebatida da bola principal.

A captura automática começa ativada no modo relativo. Entrar na arena e Retomar pedem a captura imediatamente. Se o sistema bloquear o pedido, o aviso na quadra explica como capturar. Esse clique não dispara Swing. Quem já desativou a captura pode reativá-la em Configurações, na seção Controles. O jogo pede movimento bruto e tenta captura convencional se o sistema recusar a opção de movimento bruto. Os deltas deslocam a raquete diretamente, sem passar pela velocidade do teclado. A altura útil da arena limita o alcance. Gelo ainda reduz a mobilidade e a velocidade transferida à bola continua limitada.

Abra **Esc e depois Configurações**. Os valores salvos de 0,5× a 50× continuam válidos. O padrão inicial é 2,5× no Linux e 1× na web. Experimente 1× se o ganho alto da versão anterior agora parecer excessivo. No modo relativo, desligar a captura automática permite capturar clicando na quadra. O modo absoluto deixa o cursor livre e ignora o ganho. A suavização é opcional e começa desligada.

Quando o jogo passa mais de 850 ms sem receber quadros durante um duelo, a partida é pausada assim que a imagem volta. O cursor é liberado para retomar em segurança. O jogo não consegue intervir enquanto o sistema operacional estiver travado.

## Janela e mouse

- Use Alt + Enter ou o botão de tela cheia do menu. Para iniciar em tela cheia, acrescente `--fullscreen`.
- A janela pode ser redimensionada. O desenho usa a cadência da tela e a simulação continua a 120 passos por segundo. O aplicativo permite aceleração gráfica conforme a disponibilidade do sistema. Sem os dispositivos gráficos do sistema, o aplicativo recorre à renderização por software. Para investigar problemas com o driver, abra com `--software`.
- Mova o mouse para controlar a raquete. Clique esquerdo ativa Swing e direito ativa Overdrive. O jogo pede captura ao entrar e retomar. Se for recusada, o mouse continua funcionando dentro da quadra e um clique tenta recapturar.
- Esc pausa e libera o ponteiro. A perda de foco ou de captura também pausa. Em Configurações, selecione **Absoluto** para usar o cursor livre. W/S, setas, F e Espaço continuam disponíveis.

## Dados

O aplicativo Linux mantém a chave `cyberpong.reboot.v1` do WebKitGTK e grava uma cópia do perfil em `$XDG_DATA_HOME/cyber-pong-reboot/profile.json`, normalmente `~/.local/share/cyber-pong-reboot/profile.json`. Se essa cópia ainda não existir, tenta abrir o perfil da versão anterior no mesmo WebKitGTK. O AppImage e o avulso usam o mesmo perfil local. Feche uma versão antes de abrir outra. A versão web e o aplicativo não sincronizam os perfis.

## Windows x64

Extraia o ZIP e mantenha `CyberPong-Reboot.html` junto de `CyberPong.exe`. O iniciador abre o mesmo jogo offline em uma janela de aplicativo do Microsoft Edge instalado. O jogo usa o armazenamento do navegador. Mantenha o mesmo perfil e caminho do HTML para retomar o progresso. Os pacotes são distribuídos sem assinatura.

## Construção

Na raiz do projeto com GCC, Python 3.10 ou posterior e as bibliotecas do sistema, execute o empacotador. A compilação Linux usa declarações da ABI pública em `platform.h`. O empacotador também gera o ZIP para Netlify. Para gerar somente a distribuição web, acrescente `--web-only`.

```sh
python3 desktop/package.py
```

O AppImage tipo 2 usa uma imagem SquashFS 4.0 sem compressão. O carregador próprio lê o HTML diretamente, confere seu SHA-256 e entrega os bytes ao WebKitGTK. O aplicativo roda sem montar FUSE. Para extrair em uma pasta vazia, use `--appimage-extract` e abra `squashfs-root/AppRun`. O arquivo `index.html` extraído precisa permanecer ao lado de `AppRun`. A opção `--appimage-offset` informa onde começa o SquashFS. A construção compara todos os arquivos após a extração e exige o diagnóstico das três formas de execução.

Para recompilar o iniciador Windows com MinGW-w64, use o comando abaixo após gerar o HTML.

```sh
x86_64-w64-mingw32-gcc -Os -nostdlib -fno-builtin -fno-stack-protector -mwindows -Wl,-e,start -o dist/CyberPong.exe desktop/windows.c -lkernel32 -luser32 -lshell32 -lshlwapi
```
