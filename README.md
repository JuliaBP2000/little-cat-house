# Little Cat House

Um gatinho virtual em pixel art para o GeekMagic SmallTV Ultra.

![Gatinho laranja perto da janela](cat.gif)

## Relógio e clima no simulador

Abra index.html para ver o horário de Brasília e o clima de Porto Alegre, RS. O simulador consulta o [Open-Meteo](https://open-meteo.com/) a cada 15 minutos usando coordenadas fixas, sem solicitar a localização do dispositivo. Sem dados, a temperatura aparece como --°C. O firmware também exibe hora e temperatura.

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

O passeio continua disponível manualmente. No simulador, a janela acompanha a luz e o clima de Porto Alegre. Sem dados, o céu fica limpo e a noite vai das 18h às 6h. Use o seletor de clima para testar as seis combinações independentemente da atividade. A temperatura continua sendo a da cidade. O firmware também alterna os seis cenários. Os GIFs usam iluminação predefinida e céu limpo.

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

A saída fica em `.pio/build/ultra/firmware.bin`. Repita a geração após alterar scene.js. O gerador verifica cada linha compactada das 1.296 imagens antes de compilar. O firmware usa o relógio NTP em UTC−3 e a previsão atual de Porto Alegre a cada 15 minutos via HTTPS. Se a consulta falhar, tenta novamente após dois minutos e descarta dados com 30 minutos. A animação pode pausar durante a consulta. Sem relógio sincronizado, mostra --:-- e alterna atividades a cada 18 segundos.

### Configuração após a instalação experimental

1. O aparelho tenta a rede salva durante 15 segundos. Se não conectar, abre a rede LittleCatHouse por cinco minutos. O display mostra uma senha temporária. Conecte o celular ou PC a essa rede mesmo sem internet.
2. Abra http://192.168.4.1 e entre com o usuário admin e a senha exibida. Preencha a rede de 2,4 GHz e a senha de casa. A placa salva a configuração na flash. Se a conexão falhar em 25 segundos, o painel abre novamente. O navegador envia a hora atual como referência inicial até a sincronização por NTP. Não inclua senhas no código.
3. Para trocar a rede, inicie o aparelho fora do alcance da rede salva. O portal LittleCatHouse também permite atualizar em http://192.168.4.1/update. Para atualizar pelo computador na rede doméstica, reinicie o display e anote o IP e a senha que aparecem no rodapé por 45 segundos. Abra http://IP-DO-DISPLAY/update em até cinco minutos e entre como admin com a senha temporária. Use apenas em rede privada confiável, pois HTTP não cifra a conexão. Não encaminhe a porta para a internet. Se a rede cair ou o prazo expirar, reinicie para reabrir o acesso. Selecione Firmware e envie apenas o .bin ou .bin.gz compatível. Mantenha a alimentação estável. Não há reversão automática.
4. Teste a conexão depois de reiniciar, a troca de atividade, a leitura da hora e do clima e a recuperação caso a internet caia. O sistema original não usa este painel.

As raízes ISRG X1 e X2 em src/roots.h vêm do pacote [certifi](https://github.com/certifi/python-certifi) da Mozilla (MPL 2.0). A API é do [Open-Meteo](https://open-meteo.com/).

### Demo para filmar o display

Nos primeiros cinco minutos após o display entrar na rede doméstica, abra http://IP-DO-DISPLAY/demo e entre com admin e a senha temporária exibida no rodapé. Selecione **Iniciar do café**. A tela oculta o IP e a senha durante a sequência. Comece a filmar só depois de a faixa desaparecer.

Cada cena dura 3,6 segundos. O gatinho toma café, trabalha, pede almoço, almoça, passeia, treina, descansa, brinca e dorme. As nove cenas incluem seis variações do céu. O relógio e a temperatura exibidos são simulados. A sequência de 32,4 segundos roda três vezes e a rotina real volta sozinha. Use **Voltar à rotina** para interromper ou **Iniciar do café** para repetir. Cada comando renova o acesso por cinco minutos.

### Diagnóstico na tela

- **WiFi?** indica que a rede está desconectada. O dispositivo tenta reconectar a cada 30 segundos.
- **NTP** indica que o Wi-Fi está conectado e o relógio ainda não sincronizou. A tentativa se repete a cada minuto.
- **POA** permanece acima da condição do tempo. **...** abaixo da cidade indica que ainda não há previsão disponível. Verifique se a rede permite acesso à internet.

### Antes de instalar

Não envie este binário pela interface original. Ele substitui o sistema do aparelho e não mantém o painel web. Use cat.gif para experimentar sem trocar o firmware.

O perfil ESP-12E com 4 MB é uma hipótese para a unidade com firmware Ultra-V9.0.51. A [referência comunitária do ESPHome](https://devices.esphome.io/devices/geekmagic-ultra/) indica ST7789V, SPI modo 3, relógio GPIO14, MOSI GPIO13, DC GPIO0, reset GPIO2 e iluminação ativa em nível baixo no GPIO5.

1. Conferir a revisão da placa, os contatos seriais e o tamanho real da flash. A porta USB de alimentação não fornece conexão serial segundo a referência.
2. Confirmar acesso ao bootloader por UART de 3,3 V. Fazer duas leituras completas da flash e comparar os hashes SHA-256. Guardar as cópias fora do repositório, pois podem conter dados da rede.
3. Validar a recuperação com a imagem original em hardware de teste equivalente antes de substituir o sistema. Conferir cores, orientação e iluminação no teste físico.

### Backup no Windows

O script backup.ps1 usa o esptool 3.0 do ambiente portátil local em ../.little-cat-tools. Com o Ultra identificado em modo de gravação e a porta UART confirmada, execute o script informando a porta, por exemplo, `.\backup.ps1 -Port COM7`. COM7 é apenas um exemplo. Ele consulta o tamanho da flash, lê duas vezes e compara os arquivos. As cópias ficam em %LOCALAPPDATA%\LittleCatHouse. Não há comando de escrita na flash. O script ainda não foi testado no aparelho.

### Plano de recuperação por UART

Somente para a mesma unidade com flash confirmada de 4 MB. Antes de gravar, confira os hashes das duas cópias e o arquivo sha256.txt. Não use uma imagem parcial nem um pacote de atualização web como cópia integral.

Com o esptool 3.0, a restauração de uma cópia integral usa write_flash no endereço 0, preservando modo, frequência e tamanho com a opção keep em cada parâmetro. Essa operação sobrescreve a memória. Depois, antes do primeiro boot, releia os 4 MB e compare o SHA-256 com o original. Saia do modo de gravação e confira se a interface da GeekMagic voltou. Procedimento ainda não validado em hardware. Consulte o [repositório do fabricante](https://github.com/GeekMagicClock/smalltv-ultra) para o modelo correto.
