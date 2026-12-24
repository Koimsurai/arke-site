# Syntaxe de recherche

`Ctrl+F` cherche dans le dossier où vous êtes, `Ctrl+Shift+F` aussi dans ses sous-dossiers, et `Ctrl+K` dans tout le PC. Les trois comprennent la même syntaxe, que vous pouvez essayer dans le champ ci-dessous.

## Trouver un nom

Si vous tapez plusieurs mots, Arke trouve les fichiers qui les contiennent tous, dans n'importe quel ordre.

Quelques lettres suffisent aussi : `rprt` trouve `report`. Ces résultats attendent d'habitude sous « Résultats similaires », pour ne pas se mélanger aux vraies correspondances, et ne s'affichent directement que s'il n'y a rien d'autre. Si vous ne voulez jamais les voir, mettez une apostrophe devant, comme dans `'report`.

`*` et `?` fonctionnent comme dans l'Explorateur de fichiers : `*` remplace un nombre quelconque de caractères et `?` exactement un. Quand vous les utilisez, il faut décrire le nom en entier. Pour trouver les fichiers qui commencent par report, écrivez `report*`. `report?` chercherait report suivi d'exactement un caractère.

## Les tailles en toutes lettres

Si vous ne retenez pas les chiffres, mettez l'un de ces mots après `size:`. Ils ont le même sens que dans Everything :

| Mot | Taille du fichier |
| --- | --- |
| `empty` | 0 |
| `tiny` | Jusqu'à 10 Ko |
| `small` | De 10 Ko à 100 Ko |
| `medium` | De 100 Ko à 1 Mo |
| `large` | De 1 Mo à 16 Mo |
| `huge` | De 16 Mo à 128 Mo |
| `gigantic` | Plus de 128 Mo |

## Dans quel ordre les résultats s'affichent

Si vous ne tapez que des filtres, sans nom, les fichiers les plus récents viennent en premier, car c'est en général quelque chose de récent que l'on cherche alors. Quand vous [recherchez dans tout le PC](/docs/computer), les fichiers que vous ouvrez souvent sont en haut.
