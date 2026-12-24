# Questions fréquentes

Ce sont celles qu'on me pose le plus souvent sur GitHub. Si la vôtre n'y est pas, posez-la dans les [discussions](https://github.com/Koimsurai/Arke/discussions). Si quelque chose ne marche pas, le plus rapide est de passer par Paramètres › À propos et mises à jour › « Signaler un problème » : la version et le journal sont remplis pour vous, les noms de votre compte, de votre PC et de vos fichiers sont masqués, et vous voyez tout avant l'envoi.

## Arke est-il payant ?

Non. Il n'y a pas de version payante, tout le monde a toutes les fonctionnalités, et il n'y a ni publicité ni compte. Si vous voulez soutenir le projet, [voici comment](/docs/project#Soutenir-Arke).

## Puis-je l'utiliser au travail ?

Oui. Vous n'avez rien à payer, ni à me demander. L'AGPL concerne ceux qui modifient Arke puis le distribuent, ou qui proposent leur version modifiée comme service en réseau. Dans ces cas seulement, il faut publier son code source. La simple utilisation n'est soumise à aucune restriction.

## Est-ce qu'Arke va dérégler mon PC ?

Arke ne touche pas à Windows pour une fonctionnalité que vous n'avez pas activée. La page [Ce qu'Arke change sur votre PC](/docs/system) dit ce que chacune modifie, et si vous ne voulez plus d'Arke, vous pouvez [tout supprimer](/docs/update#Supprimer-Arke).

## Pourquoi Windows ou mon antivirus affiche-t-il un avertissement ?

Arke n'a pas encore de signature de code. Pour SmartScreen et les antivirus, les fichiers d'une nouvelle version sont donc toujours inconnus. La [page de la version](https://github.com/Koimsurai/Arke/releases/latest) donne le SHA-256 et l'analyse VirusTotal de chaque fichier.

Si vous voulez en avoir le cœur net, GitHub CLI peut vous dire si un fichier a vraiment été compilé par mon dépôt :

```
gh attestation verify arke-setup.exe -R Koimsurai/Arke
```

## Comment savoir si j'ai téléchargé le vrai Arke ?

Je ne publie la version Windows que sur GitHub et Scoop, avec un miroir sur SourceForge. La version Linux se trouve sur GitHub et dans les dépôts d'[arke-packages](https://github.com/Koimsurai/arke-packages). Tout ce qui se trouve ailleurs n'est pas de moi. `arke-explorer.com` et `github.com/arke-file-explorer`, par exemple, ont été pris à [diffuser des chevaux de Troie](https://github.com/Koimsurai/Arke/issues/1034).

## Win+E ouvre mon dossier utilisateur au lieu des lecteurs

Dans Paramètres › Onglets et fenêtres, réglez « Les nouvelles fenêtres s'ouvrent sur » sur Accueil. Vos lecteurs et vos favoris s'y trouvent.

## Certains éléments du menu contextuel mettent une éternité à apparaître

Ils sont ajoutés par d'autres programmes, et Arke doit attendre leur réponse. Avec TortoiseSVN ou un service de stockage en ligne, cela peut prendre plusieurs secondes. Arke affiche tout de suite les éléments qu'il a vus la dernière fois, vous pouvez donc cliquer dessus sans attendre. Si l'un d'eux ne répond jamais à temps, signalez-le-moi.

## Peut-on afficher les résultats de recherche sous forme d'icônes ?

Pas encore. Les résultats des sous-dossiers et de tout le PC n'ont que l'affichage Détails. Pour les icônes et l'affichage Photos, le suivi se fait dans [#1211](https://github.com/Koimsurai/Arke/issues/1211).

## Impossible de copier des fichiers sur mon téléphone

Déverrouillez votre téléphone Android après l'avoir branché, puis choisissez « Transfert de fichiers » dans la notification USB. Les iPhone et la plupart des appareils photo laissent un PC lire les fichiers, mais jamais en écrire. C'est pareil dans l'Explorateur de fichiers.

## Arke ne s'ouvre pas

Joignez le journal à votre ticket. Sans lui, j'ai peu de chances de trouver la cause. Il se trouve dans `%LOCALAPPDATA%\Arke\arke.log` sous Windows et dans `~/.local/state/arke/arke.log` sous Linux.

## Y aura-t-il une version pour Linux ou Mac ?

Il existe déjà une [préversion pour Linux](/docs/linux).

Je ferai une version pour Mac, c'est certain, et un premier essai a montré qu'Arke y fonctionne. Je n'ai simplement pas encore de Mac pour tester, je ne peux donc pas dire quand. Je donnerai des nouvelles dans [#1314](https://github.com/Koimsurai/Arke/discussions/1314).
