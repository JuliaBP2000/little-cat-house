# Little Cat House

Um gatinho virtual em pixel art para o GeekMagic SmallTV Ultra.

![Gatinho laranja perto da janela](cat.gif)

## No display

1. Salve [cat.gif](cat.gif) no computador. No GitHub, use Download raw file.
2. Na mesma rede Wi-Fi do display, abra o IP do aparelho no navegador.
3. No álbum de fotos, envie o arquivo em Picture management.
4. Desative a reprodução automática do álbum e selecione cat.gif para manter o gatinho na tela.

O GIF de 240 × 240 pixels usa o álbum em tela cheia. A área de clima aceita apenas 80 × 80 pixels. Os menus podem variar conforme a versão do [firmware original](https://ae01.alicdn.com/kf/S7b41c9de13834633a4e53a3b6d7e2a14v.pdf).

## Desenvolvimento

Abra index.html no navegador para testar a cena offline. Edite scene.js na grade de 80 × 80, ampliada 3 vezes. Para recriar o GIF com Node.js, execute:

~~~sh
npm ci
node export.cjs
~~~

## Firmware experimental para o Ultra

Requer Node.js e PlatformIO Core. Na raiz do projeto, gere a arte e compile com os comandos abaixo.

~~~sh
node art.cjs
pio run -e ultra
~~~

A saída fica em `.pio/build/ultra/firmware.bin`. O programa reproduz a animação em loop, sem rede, relógio ou atualização por Wi-Fi. A arte fica na flash e cada linha usa um buffer de 480 bytes. Repita a geração após alterar scene.js.

### Antes de instalar

Não envie este binário pela interface original. Ele substitui o sistema do aparelho e não mantém o painel web. Use cat.gif para experimentar sem trocar o firmware.

O perfil ESP-12E com 4 MB é uma hipótese para a unidade com firmware Ultra-V9.0.51. A [referência comunitária do ESPHome](https://devices.esphome.io/devices/geekmagic-ultra/) indica ST7789V, SPI modo 3, relógio GPIO14, MOSI GPIO13, DC GPIO0, reset GPIO2 e iluminação ativa em nível baixo no GPIO5.

1. Conferir a revisão da placa, os contatos seriais e o tamanho real da flash. A porta USB de alimentação não fornece conexão serial segundo a referência.
2. Confirmar acesso ao bootloader por UART de 3,3 V. Fazer duas leituras completas da flash e comparar os hashes SHA-256. Guardar as cópias fora do repositório, pois podem conter dados da rede.
3. Validar a recuperação com a imagem original em hardware de teste equivalente antes de substituir o sistema. Conferir cores, orientação e iluminação no teste físico.
