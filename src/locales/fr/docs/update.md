# Mettre à jour et supprimer

Environ une fois par heure, Arke regarde sur GitHub s'il existe une nouvelle version. Si oui, il la télécharge en arrière-plan et l'installe la prochaine fois que vous redémarrez Arke. La page [Nouveautés](/changelog) dit ce que chaque version apporte.

## Quand Arke ne se met pas à jour

Arke ne se met pas à jour pendant que vous copiez quelque chose, et ne télécharge rien sur une connexion limitée, comme le partage de connexion d'un téléphone.

Si vous ne voulez pas du tout de mises à jour automatiques, désactivez-les dans Paramètres › À propos et mises à jour.

## Quand votre antivirus bloque Arke

Sans signature, chaque nouvelle version a l'air d'un fichier totalement inconnu, et certains antivirus bloquent d'abord et posent des questions ensuite. Si une mise à jour est bloquée en cours de route, Arke revient à la version que vous aviez et vous le dit. Autorisez `arke.exe` dans votre antivirus et relancez la mise à jour.

## Supprimer Arke

Utilisez « Supprimer Arke de ce PC » dans Paramètres › À propos et mises à jour. Arke vous montre d'abord ce qui va être supprimé. Ensuite, les dossiers s'ouvrent de nouveau dans l'Explorateur de fichiers, et le service, les raccourcis, les mots de passe enregistrés et toutes les données ont disparu. Si vous pensez revenir un jour, cochez « Conserver mes paramètres ».

Si vous l'avez installé avec Scoop, exécutez ceci à la fin :

```
scoop uninstall arke
```
