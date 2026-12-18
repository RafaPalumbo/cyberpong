# Cyber Pong 1.1 para desktop

## Linux x86-64

Extraia o ZIP. Inicie o arquivo CyberPong. Se necessário, marque o arquivo como executável nas propriedades ou execute no terminal da pasta extraída.

```sh
chmod +x CyberPong
./CyberPong --check
./CyberPong
```

O executável incorpora o HTML completo. A interface nativa depende de GTK 3 e WebKitGTK 4.1 presentes no sistema. O comando de diagnóstico verifica as bibliotecas e a presença do HTML, sem abrir uma janela. Se uma dependência não estiver disponível, a versão portátil para navegador também funciona em Linux.

## Windows x64

Extraia o ZIP inteiro. Mantenha CyberPong-Reboot.html ao lado de CyberPong.exe. Abra o executável para iniciar a versão offline em uma janela de aplicativo do Microsoft Edge já instalado. O executável é um iniciador e não inclui o Edge. Sem Edge, abra o HTML em um navegador compatível. Os binários desta versão não têm assinatura de distribuição.

## Controles e dados

Alt + Enter alterna o modo de tela. Ao entrar na arena, o jogo pede captura do mouse. Esc libera o cursor e pausa a partida. Se o sistema recusar a captura, clique na quadra para tentar novamente ou use W/S. Em Configurações, desative Capturar mouse para usar o movimento absoluto. Em telas sensíveis ao toque, arraste o dedo sobre a arena.

As edições compartilham o motor, o formato do perfil e as regras. O perfil é local ao ambiente que roda o jogo. O aplicativo Linux utiliza a área de dados do WebKitGTK, enquanto o Windows utiliza o perfil do Edge. Não há sincronização entre ambientes. Manter o mesmo navegador, perfil e caminho do HTML é importante para retomar os dados da versão anterior.

## Construção

Na raiz do projeto, execute o empacotador. Depois compile o destino desejado. O primeiro comando de compilação usa as bibliotecas compartilhadas de uma distribuição Linux x86-64. O segundo é para a cadeia de ferramentas MinGW-w64.

```sh
python3 build.py
gcc -O2 -Wall -o dist/CyberPong desktop/linux.c -l:libwebkit2gtk-4.1.so.0 -l:libgtk-3.so.0 -l:libglib-2.0.so.0 -l:libgobject-2.0.so.0
x86_64-w64-mingw32-gcc -Os -nostdlib -fno-builtin -fno-stack-protector -mwindows -Wl,-e,start -o dist/CyberPong.exe desktop/windows.c -lkernel32 -luser32 -lshell32 -lshlwapi
```

O pacote Windows 1.1 foi compilado com GCC usando a ABI Microsoft x64, o montador COFF do LLVM e a biblioteca de importação MinGW-w64. O código em C usa apenas chamadas Win32. A distribuição de testes foi verificada estaticamente. O Linux também passou no diagnóstico de carga.

O objetivo é reutilizar o motor Web do sistema e evitar um segundo motor de jogo. Electron permitiria distribuir um Chromium de versão fixa, com um pacote maior. Tauri também pode usar o WebView do sistema, mas acrescentaria uma segunda cadeia de construção e integrações que esta versão não usa.
