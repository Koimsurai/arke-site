# Ce qu'Arke ne fera pas

Je dis souvent non. Beaucoup de gens aiment Arke parce qu'il est simple, je refuse donc tout ce qui l'alourdirait ou le ralentirait. Voici ce qu'on me demande le plus, et les raisons de mes choix.

## Des plugins

Un plugin s'exécute à l'intérieur d'Arke. Quand il plante, on dirait que c'est Arke qui a planté. Et une fois l'interface publique, je devrais veiller, à chaque changement d'architecture, à ne pas casser les plugins des autres. C'est trop pour une seule personne.

Si vous voulez que d'autres programmes travaillent avec Arke, c'est déjà possible de l'extérieur : ils peuvent lire le dossier ouvert et les fichiers sélectionnés, ou rechercher dans tout le PC. Le [guide d'intégration](https://github.com/Koimsurai/Arke/blob/main/docs/integration.md) (en anglais) explique comment.

## Remplacer les fenêtres Ouvrir et Enregistrer des autres programmes

Windows ne prévoit rien pour cela. Il faudrait glisser un morceau d'Arke dans chaque programme, ce que les antivirus trouvent d'ailleurs suspect. Si je le fais un jour, ce sera une option désactivée par défaut. Les détails sont dans [cette discussion](https://github.com/Koimsurai/Arke/discussions/1288).

## S'exécuter en tant qu'administrateur

Un explorateur de fichiers reste ouvert toute la journée, et il est trop dangereux de lui laisser les droits les plus élevés pendant tout ce temps. Quand une opération en a besoin, comme un changement dans Program Files, Arke les demande pour cette seule opération.

## Utiliser le menu contextuel de Windows

Le menu de Windows attend que tous les programmes aient répondu. Plus vous en avez installé, plus il est lent. C'est justement ce que je veux éviter.

Vous retrouvez quand même les éléments des autres programmes dans Arke, sous « Plus d'options ». Maintenez `Shift` pendant le clic droit pour les avoir tous d'emblée, ou activez cela une fois pour toutes dans Paramètres › Menu contextuel. Si vous n'en utilisez que quelques-uns, il est plus pratique de les épingler au premier niveau.

## Un traitement à part pour un seul programme

Si je faisais une exception pour un programme, Arke cesserait de marcher chaque fois que ce programme change. Tout le monde utilise donc la même interface.

## Un navigateur web intégré

Un moteur de navigateur est plus gros qu'Arke tout entier, demande beaucoup de mémoire, et il faut sans cesse y corriger des failles de sécurité.

## Un réglage pour tout

Chaque nouvelle option est une chose de plus à comprendre pour tout le monde. Je n'en ajoute une que si les habitudes diffèrent vraiment et que je ne trouve pas de solution qui convienne à la plupart des gens.

## Les pull requests, pour l'instant

Je veux encore changer beaucoup de choses dans l'architecture et la conception, je n'en accepte donc pas pour le moment. Cela changera sans doute vers la 1.0. D'ici là, le plus utile est un [ticket](https://github.com/Koimsurai/Arke/issues) qui me dit où vous avez été bloqué. Cela m'aide plus qu'une solution toute faite.
