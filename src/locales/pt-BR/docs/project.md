# O nome, apoio e agradecimentos

O Arke é um projeto de código aberto que faço sozinho. É escrito em Rust, todo o código-fonte está no [GitHub](https://github.com/Koimsurai/Arke), e a licença é a AGPL-3.0.

## Por que ele se chama Arke

Arke (pronuncia-se AR-ki) vem da mitologia grega. Sua irmã gêmea, Íris, é a deusa do arco-íris e a mensageira dos deuses. No começo eu queria chamá-lo de Iris: rápida, bonita e sempre levando coisas de um lugar para outro. Mas a Íris todo mundo já conhece.

Arke também tinha asas cintilantes, até ficar do lado dos titãs e Zeus tirá-las dela. Há quem diga que ela é o segundo arco-íris, mais fraco, ao lado do da irmã, então procure por ela na próxima vez que vir um duplo.

O nome também é uma homenagem ao navegador Arc.

## Apoiar o Arke

O jeito mais fácil é dar uma estrela no [GitHub](https://github.com/Koimsurai/Arke), que ajuda mais gente a encontrá-lo. Dedicar um tempo para relatar um problema também me ajuda muito.

Se quiser contribuir com dinheiro, há o [Ko-fi](https://ko-fi.com/koimsurai) ou, para WeChat Pay e Alipay, o [Afdian](https://afdian.com/a/koimsurai). Ele vai apenas para as ferramentas de IA que uso no desenvolvimento e para PCs de teste. Contribuir não desbloqueia nada, e não contribuir não é problema nenhum.

## Relatar um problema ou sugerir algo

Se algo não funciona ou falta um recurso, abra uma [issue](https://github.com/Koimsurai/Arke/issues). Se já existir uma, basta um 👍 nela: é assim que os [recursos mais pedidos](https://github.com/Koimsurai/Arke/issues/1716) são contados.

Por favor, não publique problemas de segurança. Avise-me em particular na [página Security](https://github.com/Koimsurai/Arke/security) do GitHub.

As traduções são feitas com IA e depois revisadas. Se algo soar estranho, avise pelo [formulário de tradução](https://github.com/Koimsurai/Arke/issues/new?template=translation.yml).

Ainda não aceito pull requests. A ideia é abrir por volta da 1.0, e os motivos estão no [CONTRIBUTING.md](https://github.com/Koimsurai/Arke/blob/main/CONTRIBUTING.pt-BR.md).

## Em que ele se baseia

- A interface é construída sobre o [GPUI](https://github.com/zed-industries/gpui), do editor Zed.
- A sintaxe de pesquisa segue a do [Everything](https://www.voidtools.com/).
- O visual deve muito ao [Files](https://files.community/).
- As guias na barra lateral vêm do navegador Arc.
- Obrigado também à comunidade [LINUX DO](https://linux.do).

## Quem já falou do Arke

- [Windows Weekly 1013](https://twit.tv/shows/windows-weekly/episodes/1013), como o aplicativo indicado do episódio (em inglês)
- [Thurrott](https://www.thurrott.com/windows/windows-11/344630/tip-get-this-free-rust-based-file-explorer-replacement) (em inglês)
- [Neowin](https://www.neowin.net/news/all-new-windows-11-file-explorer-shows-insane-speed-feats-vs-official-microsoft-app/) (em inglês)
- [Wccftech](https://wccftech.com/this-free-rust-based-windows-11-file-explorer-alternative-sends-20000-files-to-the-recycle-bin-in-just-0-2-seconds-over-200x-faster-than-microsofts-own/) (em inglês)
- [Boletim semanal de Ruan Yifeng, edição 420](https://www.ruanyifeng.com/blog/2026/11/weekly-issue-420.html) (em chinês)
- [Mado no Mori](https://forest.watch.impress.co.jp/docs/review/2163895.html) (em japonês)
- [WinFuture](https://winfuture.de/news,163197.html) (em alemão)
- [IT-Connect](https://www.it-connect.fr/arke-alternative-explorateur-fichiers-windows/) (em francês)

## Compilar você mesmo

Você precisa do Windows 10 ou 11, das ferramentas de build do MSVC e do rustup. Baixe o código-fonte e execute isto na pasta dele para iniciar o Arke:

```
cargo arke
```

Como o código está organizado está em [architecture.md](https://github.com/Koimsurai/Arke/blob/main/docs/architecture.md) (em inglês).
