# Search syntax

`Ctrl+F` searches the folder you are in, `Ctrl+Shift+F` its subfolders too, and `Ctrl+K` the whole PC. All three understand the same things, and you can try them in the box below.

## Find a name

If you type several words, Arke finds the files that have all of them, in any order.

A few letters are enough, too: `rprt` finds `report`. Results like these usually wait under “Similar results” so they don't get mixed up with the real matches, and are only listed right away when there is nothing else. If you never want to see them, put a single quote in front, as in `'report`.

`*` and `?` work as they do in File Explorer: `*` stands for any number of characters and `?` for exactly one. When you use them, you have to describe the whole name. To find files that start with report, write `report*`. `report?` would look for report with exactly one more character after it.

## Sizes in words

If you don't remember the numbers, use one of these words after `size:`. They mean the same as in Everything:

| Word | File size |
| --- | --- |
| `empty` | 0 |
| `tiny` | Up to 10 KB |
| `small` | 10 KB to 100 KB |
| `medium` | 100 KB to 1 MB |
| `large` | 1 MB to 16 MB |
| `huge` | 16 MB to 128 MB |
| `gigantic` | Over 128 MB |

## How results are sorted

If you only type filters and no name, the newest files come first, because then you are usually looking for something recent. When you [search the whole PC](/docs/computer), the files you open often are at the top.
