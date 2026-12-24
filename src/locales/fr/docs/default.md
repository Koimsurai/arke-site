# Utiliser Arke par défaut

Activez « Ouvrir les dossiers dans Arke » dans Paramètres › Intégration. Les dossiers que d'autres programmes ouvrent s'afficheront alors dans Arke, y compris avec « Afficher dans le dossier » de votre navigateur. Si un jour vous voulez retrouver l'Explorateur de fichiers, désactivez ce réglage et tout redevient comme avant.

## Ouvrir aussi Arke avec Win+E

C'est un autre réglage, juste en dessous : « Win+E et l'icône de l'Explorateur de fichiers ouvrent aussi Arke ». Il faut l'activer à part.

Si l'Explorateur de fichiers s'ouvre quand même, cela vient très probablement d'un changement dans Windows. Depuis fin 2026, certains PC envoient Win+E directement à l'Explorateur de fichiers sans demander quel programme utiliser. Arke peut encore l'intercepter tant qu'il est en cours d'exécution. Laissez donc Paramètres › Général › « Continuer à s'exécuter après la fermeture des fenêtres » activé. Pour l'icône de l'Explorateur de fichiers dans la barre des tâches, en revanche, je ne peux rien faire. Détachez-la et épinglez Arke à la place.

## L'Explorateur de fichiers apparaît un instant quand j'ouvre un dossier du bureau

Le bureau fait en réalité partie de l'Explorateur de fichiers. Sur certains PC, il ouvre les dossiers lui-même. Arke doit alors attendre que la fenêtre apparaisse pour prendre le relais et la fermer, et vous la voyez un instant. Cela n'arrive pas avec les dossiers ouverts depuis un autre endroit. Je suis ce problème dans [#1862](https://github.com/Koimsurai/Arke/issues/1862).

## Avec QTTabBar, certains dossiers ne s'ouvrent pas dans Arke

QTTabBar transforme les nouvelles fenêtres de l'Explorateur de fichiers en onglets. Arke ne voit donc jamais de nouvelle fenêtre à reprendre. Les deux fonctions se gênent et il faut choisir : désactivez l'option de QTTabBar qui ouvre les nouvelles fenêtres en onglets, ou désactivez « Ouvrir les dossiers dans Arke ».

## Pourquoi les fenêtres Ouvrir et Enregistrer des autres programmes ne changent pas

Ces fenêtres s'exécutent à l'intérieur de l'autre programme. Pour les remplacer, il faudrait glisser un morceau d'Arke dans chaque programme de votre PC. À la moindre erreur, c'est votre navigateur ou Word qui planterait, et vous ne sauriez jamais que c'est la faute d'Arke. J'y ai passé beaucoup de temps. Ce que j'ai trouvé et ce que j'en pense pour l'instant se trouve dans [cette discussion](https://github.com/Koimsurai/Arke/discussions/1288).

## J'ai supprimé l'exe et les dossiers ne s'ouvrent plus

Si « Ouvrir les dossiers dans Arke » était activé quand vous avez supprimé le fichier, Windows cherche toujours un Arke qui n'est plus là. Téléchargez-le de nouveau (la version portable suffit) et exécutez ceci dans un terminal :

```
arke --restore-explorer
```

Les dossiers s'ouvrent de nouveau dans l'Explorateur de fichiers, et vous pouvez ensuite supprimer cette copie d'Arke.
