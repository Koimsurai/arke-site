# Ce qu'Arke change sur votre PC

Beaucoup de gens craignent qu'un nouvel explorateur de fichiers dérègle leur système. Voici donc tout ce à quoi Arke touche. Il ne fait rien pour une fonctionnalité que vous n'avez pas activée.

## Où se trouvent les fichiers

Les paramètres, les favoris, les espaces de travail et les étiquettes sont dans `%APPDATA%\Arke`. L'index de recherche, le journal et les mises à jour téléchargées sont plus volumineux et n'ont pas besoin d'être sauvegardés. Ils sont donc à part, dans `%LOCALAPPDATA%\Arke`.

Si vous donnez des étiquettes à un fichier, elles sont aussi écrites avec le fichier lui-même, à côté de son contenu, à un endroit que les programmes ne montrent normalement pas. Elles sont donc toujours là quand un autre programme déplace le fichier. Le contenu et la date de modification ne changent pas.

Les mots de passe pour SFTP, WebDAV et FTP ne sont jamais écrits dans un fichier. Ils ne sont enregistrés que si vous cochez « Mémoriser mes informations d'identification », et dans ce cas dans le Gestionnaire d'identification de Windows.

## Quelles fonctionnalités modifient Windows ?

| Fonctionnalité | Ce qui change |
| --- | --- |
| Démarrer à l'ouverture de session Windows | Un raccourci dans le dossier Démarrage |
| Afficher Arke dans le menu Démarrer | Un raccourci dans le menu Démarrer |
| L'installateur | Une entrée dans Paramètres › Applications de Windows. Il n'a besoin des droits d'administrateur que pour installer Arke pour tous les utilisateurs |
| Mises à jour en direct (service en arrière-plan) | Un service nommé `ArkeIndex`. Il lit les noms de fichiers et le journal des modifications, jamais ce que contiennent vos fichiers |
| Ouvrir les dossiers dans Arke | La façon dont les dossiers s'ouvrent dans votre compte. Les anciennes valeurs sont d'abord sauvegardées |

La dernière demande aussi les droits d'administrateur une fois de plus, pour que les programmes qui ont eux-mêmes des droits élevés, comme le Gestionnaire des tâches, puissent aussi ouvrir des dossiers dans Arke. Si vous répondez Non, tout le reste fonctionne, et seuls ces quelques programmes continuent d'utiliser l'Explorateur de fichiers.

Si vous voulez voir chaque clé du registre, il existe une [liste complète](https://github.com/Koimsurai/Arke/blob/main/docs/system-changes.md) (en anglais).

## Quand Arke se connecte à Internet

Seulement pour rechercher des mises à jour et les télécharger. Dans les deux cas, c'est auprès de GitHub, et vous pouvez le désactiver. À part cela, Arke ne se connecte que si vous ouvrez vous-même un partage réseau, SFTP, WebDAV ou FTP.

Il n'y a pas de télémétrie, je ne sais donc pas comment vous utilisez Arke. Quand quelque chose ne marche pas, j'ai vraiment besoin que vous me le disiez.

Ce site, lui, compte ses visites, sans cookies, et me prévient quand une page ne marche pas. Dans les deux cas, tout reste sur mon propre serveur.

## Tout remettre comme avant

Si vous ne voulez plus d'Arke, il peut annuler tout ce qui précède. Seules les étiquettes que vous avez données à vos fichiers restent avec eux. La page [Mettre à jour et supprimer](/docs/update#Supprimer-Arke) explique comment.
