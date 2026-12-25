# Installation

Arke fonctionne sous Windows 11 et sous Windows 10, à partir de la version 1809. Il est gratuit et ne demande aucun compte. Il existe aussi une [préversion pour Linux](/docs/linux).

## Quel fichier télécharger ?

| PC | Installateur | Portable |
| --- | --- | --- |
| La plupart des PC | [arke-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-setup.exe) | [arke.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke.exe) |
| PC portables à processeur ARM, comme Snapdragon | [arke-arm64-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64-setup.exe) | [arke-arm64.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64.exe) |

L'installateur convient à la plupart des gens, et il n'y a pas besoin des droits d'administrateur pour installer Arke seulement pour soi. Si vous voulez juste jeter un coup d'œil, ou l'emporter sur une clé USB, prenez la version portable : un seul exe qui s'exécute de n'importe où. Les deux font exactement la même chose et se mettent à jour toutes seules.

## Installer avec Scoop

Si vous utilisez [Scoop](https://scoop.sh) :

```
scoop bucket add arke https://github.com/Koimsurai/scoop-bucket
scoop install arke/arke
```

## Si Windows affiche un avertissement

Arke n'a pas encore de signature de code. SmartScreen se manifestera donc sans doute la première fois. Choisissez « Informations complémentaires », puis « Exécuter quand même ».

> [!WARNING]
> Avant cela, vérifiez que le fichier vient bien de ce site, de GitHub ou de Scoop. Quelqu'un a [mis en ligne de faux sites d'Arke dont les téléchargements contenaient un cheval de Troie](https://github.com/Koimsurai/Arke/issues/1034). Ils ont disparu, mais d'autres peuvent apparaître. Le vrai Arke ne demande jamais les droits d'administrateur au premier lancement. Si le vôtre le fait, refusez.

Le SHA-256 de chaque fichier est sur la [page de la version](https://github.com/Koimsurai/Arke/releases/latest), vous pouvez donc le vérifier vous-même.

## Le premier lancement

La page de bienvenue demande quel gestionnaire de fichiers vous utilisiez avant et règle Arke de la même façon : ouvrir en un clic ou deux, placer ou non les dossiers avant les fichiers, etc. Si vous vous trompez, ce n'est pas grave. Tout peut être changé plus tard dans les paramètres.

Sur la même page, vous choisissez une apparence et vous décidez si les dossiers ouverts par d'autres programmes s'affichent dans Arke. Si vous gardez l'Explorateur de fichiers pour l'instant, vous pourrez toujours changer d'avis plus tard : voyez [Utiliser Arke par défaut](/docs/default).
