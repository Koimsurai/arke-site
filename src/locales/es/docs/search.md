# Sintaxis de búsqueda

`Ctrl+F` busca en la carpeta en la que está, `Ctrl+Shift+F` también en sus subcarpetas y `Ctrl+K` en todo el equipo. Los tres entienden lo mismo, y puede probarlo en el cuadro de abajo.

## Buscar un nombre

Si escribe varias palabras, Arke encuentra los archivos que las tienen todas, en cualquier orden.

También bastan unas pocas letras: `rprt` encuentra `report`. Estos resultados suelen quedar aparte, en «Resultados similares», para que no se mezclen con las coincidencias de verdad, y solo se muestran directamente cuando no hay nada más. Si no quiere verlos nunca, ponga una comilla simple delante, como en `'report`.

`*` y `?` funcionan como en el Explorador de archivos: `*` equivale a cualquier cantidad de caracteres y `?` a uno exactamente. Al usarlos hay que describir el nombre completo. Para encontrar los archivos que empiezan por report, escriba `report*`. Con `report?` buscaría report seguido de exactamente un carácter más.

## Tamaños con palabras

Si no recuerda los números, use una de estas palabras después de `size:`. Significan lo mismo que en Everything:

| Palabra | Tamaño del archivo |
| --- | --- |
| `empty` | 0 |
| `tiny` | Hasta 10 KB |
| `small` | De 10 KB a 100 KB |
| `medium` | De 100 KB a 1 MB |
| `large` | De 1 MB a 16 MB |
| `huge` | De 16 MB a 128 MB |
| `gigantic` | Más de 128 MB |

## Cómo se ordenan los resultados

Si solo escribe filtros y ningún nombre, los archivos más recientes van primero, porque en ese caso se suele buscar algo reciente. Al [buscar en todo el equipo](/docs/computer), los archivos que abre a menudo aparecen arriba.
