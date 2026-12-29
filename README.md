# Little Cat House

Um gatinho virtual em pixel art para o GeekMagic SmallTV Ultra.

![Gatinho laranja perto da janela](cat.gif)

## Relógio e clima no simulador

Abra index.html, digite o nome da cidade, clique em Buscar e escolha um resultado. O navegador salva a cidade localmente quando possível. A busca envia o nome ao [Open-Meteo](https://open-meteo.com/) e a previsão usa as coordenadas da cidade a cada 15 minutos. O relógio segue Brasília. Sem dados, a temperatura aparece como --°C. O painel é exclusivo do simulador.

## Rotina

| Horário de Brasília | Atividade |
| --- | --- |
| 07h–09h | [Café da manhã](coffee.gif) |
| 09h–11h45 e 13h–18h | [Trabalho](work.gif) |
| 11h45–12h | [Pedindo almoço](hungry.gif) |
| 12h–13h | [Almoço](eat.gif) |
| 18h–20h | [Academia](gym.gif) |
| 20h–21h | [Descanso](cat.gif) |
| 21h–22h | [Brincadeira](play.gif) |
| 22h–07h | [Sono](sleep.gif) |

O passeio continua disponível manualmente. No simulador, a janela acompanha a luz e o clima da cidade escolhida. Sem dados, o céu fica limpo e a noite vai das 18h às 6h. Use o seletor de clima para testar as seis combinações independentemente da atividade. A temperatura continua sendo a da cidade. Nos GIFs e no firmware, cada atividade tem iluminação predefinida e céu limpo.

## No display com firmware de fábrica

O álbum reproduz o GIF escolhido. A troca por horário está implementada na prévia e no firmware experimental.

1. Salve [cat.gif](cat.gif) no computador. No GitHub, use Download raw file.
2. Na mesma rede Wi-Fi do display, abra o IP do aparelho no navegador.
3. No álbum de fotos, envie o arquivo em Picture management.
4. Desative a reprodução automática do álbum e selecione cat.gif para manter o gatinho na tela.

O GIF de 240 × 240 pixels usa o álbum em tela cheia. A área de clima aceita apenas 80 × 80 pixels. Os menus podem variar conforme a versão do [firmware original](https://ae01.alicdn.com/kf/S7b41c9de13834633a4e53a3b6d7e2a14v.pdf).

## Desenvolvimento

Abra index.html no navegador para testar a cena offline. Edite scene.js na grade de 80 × 80, ampliada 3 vezes. Para recriar o GIF com Node.js, execute:

~~~sh
npm ci
node test.cjs
node export.cjs
~~~

## Firmware experimental para o Ultra

Requer Node.js e PlatformIO Core. Na raiz do projeto, gere a arte e compile com os comandos abaixo.

~~~sh
node art.cjs
pio run -e ultra
~~~

A saída fica em `.pio/build/ultra/firmware.bin`. Sem hora sincronizada, a demonstração alterna as cenas a cada 18 segundos. Para ativar a rotina, copie wifi.example.h para src/wifi.local.h, informe a rede de 2,4 GHz e a senha localmente e recompile. Os dados ficam no binário. Não compartilhe esse arquivo. O relógio sincroniza por NTP e usa UTC−3. Não há atualização sem fio. A arte fica na flash e cada linha usa um buffer de 480 bytes. Repita a geração após alterar scene.js.

### Antes de instalar

Não envie este binário pela interface original. Ele substitui o sistema do aparelho e não mantém o painel web. Use cat.gif para experimentar sem trocar o firmware.

O perfil ESP-12E com 4 MB é uma hipótese para a unidade com firmware Ultra-V9.0.51. A [referência comunitária do ESPHome](https://devices.esphome.io/devices/geekmagic-ultra/) indica ST7789V, SPI modo 3, relógio GPIO14, MOSI GPIO13, DC GPIO0, reset GPIO2 e iluminação ativa em nível baixo no GPIO5.

1. Conferir a revisão da placa, os contatos seriais e o tamanho real da flash. A porta USB de alimentação não fornece conexão serial segundo a referência.
2. Confirmar acesso ao bootloader por UART de 3,3 V. Fazer duas leituras completas da flash e comparar os hashes SHA-256. Guardar as cópias fora do repositório, pois podem conter dados da rede.
3. Validar a recuperação com a imagem original em hardware de teste equivalente antes de substituir o sistema. Conferir cores, orientação e iluminação no teste físico.

### Backup no Windows

O script backup.ps1 usa o esptool 3.0 do ambiente portátil local em ../.little-cat-tools. Com o Ultra identificado em modo de gravação e a porta UART confirmada, execute o script informando a porta, por exemplo, `.\backup.ps1 -Port COM7`. COM7 é apenas um exemplo. Ele consulta o tamanho da flash, lê duas vezes e compara os arquivos. As cópias ficam em %LOCALAPPDATA%\LittleCatHouse. Não há comando de escrita na flash. O script ainda não foi testado no aparelho.
