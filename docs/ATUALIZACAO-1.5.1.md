# Cyber Pong Reboot 1.5.1

A base é a versão 1.5.0 da branch `cyber-pong-reboot`, commit `496df4953d3cd5c672da3040089d76240ce4d091`. Os arquivos de física, combate, adversários, controle de movimento, economia, rotas, progressão, sprites, cenários e composições musicais permaneceram idênticos à base.

## Interface

O menu inicial voltou a usar o alfabeto de sete linhas e os ícones clássicos. Duas raquetes e uma bola identificam Continuar. O relógio identifica Histórico. O menu não repete os dados da run. Um anel identifica o nó atual no mapa. Os comandos de navegação, os destinos e as regras de escolha continuam os mesmos.

Swing e Overdrive ficam junto ao jogador na parte inferior esquerda. Os consumíveis e os Cyberchips têm áreas próprias. F e Espaço continuam ativos e aparecem em Como jogar.

O instrumento em `src/charge.js` lê a energia, o custo, o estado armado e a contagem de disparos de `Battle`. Cada transição de carga incompleta para completa toca uma sequência de três notas no canal de efeitos. Cancelar o disparo, voltar da pausa e carregar um perfil com o ataque pronto não repetem o som. A descarga mostra primeiro o débito e depois o reembolso. A Volt com 100 EN mantém 20 após pagar 80. Com custo de 100 EN, Quantum Loop III devolve 52 quando disponível.

Os menus cobrem a arena com o cenário do porto sobre uma base opaca. A simulação só avança em combate. Antes da solicitação de captura, a retomada retira a classe de pausa e torna a arena visível, ainda no evento de entrada. As transições e a barra respeitam a redução de movimento.

## Testes

Os 89 testes em nove arquivos passaram. Os testes de carga verificaram os valores de 0 a 100 nas cinco raquetes, as transições, a ausência de alteração do combate, o aviso sonoro e o modo de movimento reduzido. A navegação pela pausa preservou o estado serializado da luta e os atalhos.

O teste de integração executou o mesmo roteiro na 1.5.0 e na 1.5.1. Cada linha teve resultados idênticos entre as duas versões, incluindo o número de quadros. São entradas simuladas, sem medição de latência física.

| Entrada | Hz | Vitórias | Rebatidas | Perfect | Overdrives | Capturas e liberações |
|---|---:|---:|---:|---:|---:|---:|
| Pointer Events | 60 | 12 | 58 | 57 | 15 | 16 de cada |
| Pointer Events e mouse | 120 | 12 | 53 | 52 | 14 | 16 de cada |
| Mouse | 144 | 12 | 53 | 52 | 14 | 16 de cada |
| Absoluta | 165 | 12 | 48 | 48 | 13 | 0 |

Na revisão visual em navegador, foram conferidos o menu inicial com e sem progresso, carga, disparo armado, descarga, dez chips, pausa, inventário, manual, configurações, oficina e retorno à luta. As janelas de teste incluíram 412 × 850, 844 × 390, Full HD, QHD e 4K. A verificação em Chrome incluiu uma run automatizada com 12 vitórias e o fluxo interativo de entrar, pausar, salvar, continuar e retomar.

No Chrome em nuvem, as duas versões pediram captura durante o gesto e com a arena visível. O ambiente recusou ambas com `WrongDocumentError`. Foi possível verificar o aviso de mouse livre. A concessão de Pointer Lock foi exercitada nos testes com adaptadores simulados.

## Distribuição

O AppImage, a extração, o executável Linux e o binário extraído do pacote Arch passaram pelo diagnóstico de três setores em JavaScriptCore, incluindo gravação e retomada em uma nova instância. O teste foi executado em Linux x86-64 com WebKitGTK 2.54. A validação do pacote Arch incluiu o conteúdo extraído e o arquivo de entrada do aplicativo. O pacote Windows mantém o iniciador x64 da 1.5.0 e usa o HTML atualizado no Microsoft Edge.

O HTML incorporado nos pacotes de desktop foi comparado byte a byte com o HTML portátil. Cada arquivo do ZIP Netlify foi comparado com a árvore de origem. Não houve teste nativo da interface no Windows, instalação com pacman, teste de hardware de áudio nem captura física no Fedora ou Arch.

## Como reproduzir

Na raiz do projeto, com Python 3, Node.js e Firefox instalados, execute os comandos a seguir. O último usa um perfil de teste temporário.

```sh
python3 build.py
npm test
python3 tools/firefox.py dist/validacao saved empty fight high ready armed discharge returned bag prefs manual wardrobe run
```

Para variar a janela, defina `CP_VIEWPORT=2560,1440` ou `CP_VIEWPORT=412,850`. Para observar a animação em andamento, use `CP_MOTION=165`. Esses parâmetros afetam apenas as capturas geradas pelo teste.

## SHA-256 das distribuições


```text
832d012b1148b77e227e3264bdbe38515f470d7322221839ea8d4deb9c4d4bfd  CyberPong-1.5.1-Linux.zip
006502e6ed5565c0ddcdc6934e1e0177f98ad89aa8b93c0ea67f8fa5c747713d  CyberPong-1.5.1-Netlify.zip
6f3a9244aaea4b9fa76d75d7cf923ebf78cb219d3032f82eba44d173ee363e56  CyberPong-1.5.1-Windows.zip
2e06144e0abaf82d2635d9dead21deedeec054f0dfd5fb237400eaaadfb1fc89  CyberPong-1.5.1-x86_64.AppImage
2c57af429e22317387193ec9b86b37d1e7dd74c276d0bda1839b5886131d099e  CyberPong-1.5.1.html
533d7e009c70c75dc882711b2a6888532e7969a0645fc3a94b28bb072c016c46  cyber-pong-reboot-1.5.1-1-x86_64.pkg.tar.zst
```
