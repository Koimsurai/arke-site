# Instalar

O Arke roda no Windows 11 e no Windows 10, a partir da versão 1809. É gratuito e não pede conta. Também existe uma [prévia para Linux](/docs/linux).

## Qual arquivo baixar

| PC | Instalador | Portátil |
| --- | --- | --- |
| A maioria dos PCs | [arke-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-setup.exe) | [arke.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke.exe) |
| Notebooks com processador ARM, como o Snapdragon | [arke-arm64-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64-setup.exe) | [arke-arm64.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64.exe) |

Para a maioria das pessoas, o certo é o instalador, e instalar o Arke só para você não exige permissão de administrador. Se quiser apenas dar uma olhada, ou levar o Arke em um pen drive, baixe a versão portátil: um único exe que roda de qualquer lugar. As duas versões fazem exatamente as mesmas coisas e se atualizam sozinhas.

## Instalar com o Scoop

Se você usa o [Scoop](https://scoop.sh):

```
scoop bucket add arke https://github.com/Koimsurai/scoop-bucket
scoop install arke/arke
```

## Se o Windows mostrar um aviso

O Arke ainda não tem assinatura de código, então é provável que o SmartScreen apareça na primeira vez. Clique em “Mais informações” e depois em “Executar assim mesmo”.

> [!WARNING]
> Antes disso, confira se o arquivo veio deste site, do GitHub ou do Scoop. Alguém [criou sites falsos do Arke com downloads que traziam um trojan](https://github.com/Koimsurai/Arke/issues/1034). Eles já saíram do ar, mas podem surgir outros. O Arke verdadeiro nunca pede permissão de administrador na primeira vez que é aberto. Se o seu pedir, recuse.

O SHA-256 de cada arquivo está na [página da versão](https://github.com/Koimsurai/Arke/releases/latest), para você mesmo conferir.

## A primeira vez que você abre

A página de boas-vindas pergunta qual gerenciador de arquivos você usava antes e deixa o Arke do mesmo jeito: um ou dois cliques para abrir as coisas, pastas antes dos arquivos ou não, e assim por diante. Se escolher o errado, tudo bem. Dá para mudar tudo isso depois nas Configurações.

Na mesma página você escolhe a aparência e se as pastas abertas por outros programas aparecem no Arke. Se preferir ficar com o Explorador de Arquivos por enquanto, dá para mudar de ideia depois: veja [Definir o Arke como padrão](/docs/default).
