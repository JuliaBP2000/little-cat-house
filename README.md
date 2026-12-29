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
