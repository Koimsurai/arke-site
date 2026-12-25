# Le nom, le soutien et les remerciements

Arke est un projet open source que je développe seul. Il est écrit en Rust, tout le code source est sur [GitHub](https://github.com/Koimsurai/Arke), et la licence est l'AGPL-3.0.

## Pourquoi ce nom ?

Arke (prononcez « AR-ki ») vient de la mythologie grecque. Sa sœur jumelle, Iris, est la déesse de l'arc-en-ciel et la messagère des dieux. Au départ, je voulais l'appeler Iris : rapide, belle, et toujours en train de porter quelque chose d'un endroit à un autre. Mais Iris, tout le monde la connaît déjà.

Arke avait elle aussi des ailes chatoyantes, jusqu'à ce qu'elle rejoigne le camp des Titans et que Zeus les lui retire. On dit parfois qu'elle est le second arc-en-ciel, plus pâle, à côté de celui de sa sœur. Cherchez-la la prochaine fois que vous en verrez un double.

Le nom est aussi un clin d'œil au navigateur Arc.

## Soutenir Arke

Le plus simple est de mettre une étoile sur [GitHub](https://github.com/Koimsurai/Arke), ce qui aide d'autres personnes à le trouver. Prendre le temps de signaler un problème m'aide beaucoup aussi.

Si vous voulez donner de l'argent, il y a [Ko-fi](https://ko-fi.com/koimsurai), ou [Afdian](https://afdian.com/a/koimsurai) pour WeChat Pay et Alipay. Il sert uniquement aux outils d'IA avec lesquels je développe et aux PC de test. Un don ne débloque rien, et ne rien donner ne pose aucun problème.

## Signaler un problème ou proposer une idée

Si quelque chose ne marche pas ou s'il vous manque une fonctionnalité, ouvrez une [issue](https://github.com/Koimsurai/Arke/issues). S'il en existe déjà une, un 👍 dessus suffit : c'est ainsi que sont comptées les [fonctionnalités les plus demandées](https://github.com/Koimsurai/Arke/issues/1716).

Merci de ne pas publier les problèmes de sécurité. Signalez-les-moi en privé sur la [page Security](https://github.com/Koimsurai/Arke/security) de GitHub.

Les traductions sont faites avec une IA, puis vérifiées. Si une phrase sonne bizarrement, dites-le-moi avec le [formulaire de traduction](https://github.com/Koimsurai/Arke/issues/new?template=translation.yml).

Je n'accepte pas encore les pull requests. C'est prévu aux alentours de la 1.0, et les raisons sont dans [CONTRIBUTING.md](https://github.com/Koimsurai/Arke/blob/main/CONTRIBUTING.fr.md).

## Sur quoi Arke s'appuie

- L'interface est construite sur [GPUI](https://github.com/zed-industries/gpui), qui vient de l'éditeur Zed.
- La syntaxe de recherche suit celle d'[Everything](https://www.voidtools.com/).
- L'apparence doit beaucoup à [Files](https://files.community/).
- Les onglets dans la barre latérale viennent du navigateur Arc.
- Merci aussi à la communauté [LINUX DO](https://linux.do).

## Qui a parlé d'Arke ?

- [Windows Weekly 1013](https://twit.tv/shows/windows-weekly/episodes/1013), comme application recommandée de l'épisode (en anglais)
- [Thurrott](https://www.thurrott.com/windows/windows-11/344630/tip-get-this-free-rust-based-file-explorer-replacement) (en anglais)
- [Neowin](https://www.neowin.net/news/all-new-windows-11-file-explorer-shows-insane-speed-feats-vs-official-microsoft-app/) (en anglais)
- [Wccftech](https://wccftech.com/this-free-rust-based-windows-11-file-explorer-alternative-sends-20000-files-to-the-recycle-bin-in-just-0-2-seconds-over-200x-faster-than-microsofts-own/) (en anglais)
- [La lettre hebdomadaire de Ruan Yifeng, n° 420](https://www.ruanyifeng.com/blog/2026/11/weekly-issue-420.html) (en chinois)
- [Mado no Mori](https://forest.watch.impress.co.jp/docs/review/2163895.html) (en japonais)
- [WinFuture](https://winfuture.de/news,163197.html) (en allemand)
- [IT-Connect](https://www.it-connect.fr/arke-alternative-explorateur-fichiers-windows/)

## Le compiler vous-même

Il vous faut Windows 10 ou 11, les outils de build MSVC et rustup. Récupérez le code source et exécutez ceci dans son dossier pour lancer Arke :

```
cargo arke
```

L'organisation du code est décrite dans [architecture.md](https://github.com/Koimsurai/Arke/blob/main/docs/architecture.md) (en anglais).
