# Sintaxe de pesquisa

`Ctrl+F` pesquisa na pasta em que você está, `Ctrl+Shift+F` também nas subpastas, e `Ctrl+K` no computador inteiro. Os três entendem as mesmas coisas, e você pode testar na caixa abaixo.

## Encontrar um nome

Se você digitar várias palavras, o Arke encontra os arquivos que têm todas elas, em qualquer ordem.

Algumas letras também bastam: `rprt` encontra `report`. Resultados assim costumam ficar em “Resultados semelhantes”, para não se misturar com os que correspondem de verdade, e só aparecem direto na lista quando não há mais nada. Se nunca quiser vê-los, coloque um apóstrofo na frente, como em `'report`.

`*` e `?` funcionam como no Explorador de Arquivos: `*` representa qualquer número de caracteres e `?`, exatamente um. Ao usá-los, você precisa descrever o nome inteiro. Para encontrar arquivos que começam com report, escreva `report*`. Já `report?` procuraria report com exatamente um caractere a mais no final.

## Tamanhos em palavras

Se você não se lembra dos números, use uma destas palavras depois de `size:`. Elas significam o mesmo que no Everything:

| Palavra | Tamanho do arquivo |
| --- | --- |
| `empty` | 0 |
| `tiny` | Até 10 KB |
| `small` | 10 KB a 100 KB |
| `medium` | 100 KB a 1 MB |
| `large` | 1 MB a 16 MB |
| `huge` | 16 MB a 128 MB |
| `gigantic` | Mais de 128 MB |

## Como os resultados são ordenados

Se você digitar só filtros, sem nenhum nome, os arquivos mais novos vêm primeiro, porque nesse caso você geralmente procura algo recente. Ao [pesquisar no computador inteiro](/docs/computer), os arquivos que você abre com frequência ficam no topo.
