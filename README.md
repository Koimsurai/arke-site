# arke-site

The website of [Arke](https://github.com/Koimsurai/Arke), a file manager for Windows.

The site is a folder. Everything on the first screen is a file in the window below it: delete `Arke.txt` and the title
falls into the planet, rename it and the page changes, open the rainbow and there are 100,000 files in it.

## Working on it

Needs Node 24 or later and pnpm.

```sh
pnpm install
git config core.hooksPath .githooks   # checks commit messages
pnpm dev                              # http://localhost:13998
```

| Command | What it does |
| --- | --- |
| `pnpm typecheck` / `pnpm lint` / `pnpm lint:css` | Types, code and CSS checks |
| `pnpm format` | Formats everything |
| `pnpm test` | Unit tests |
| `pnpm build && pnpm e2e` | Builds the site and tests it in a browser (`E2E_CHANNEL=msedge` uses the installed Edge) |
| `pnpm sync:icons ../Arke` | Copies the icons from an Arke checkout |

## Where things are

- `src/routes`: the pages (TanStack Start, rendered on the server).
- `src/home`: the first screen. `Hero.tsx` is the markup, `scene.ts` ties the rest together: the sky and the falling
  pieces are WebGL (`sky.ts`, `shards.ts`, `shaders.ts`), the window is plain HTML (`explorer.ts`, `preview.ts`,
  `menu.ts`), and the curved text and buttons are SVG (`orbit.ts`).
- `src/speed`: the second screen. The same files go into Arke and into File Explorer, side by side at the speed that was
  measured: `pour.ts` runs the windows and `stream.ts` draws the files on their way, which come down from the first
  screen. The numbers are in `tasks.ts`; they come from Arke's `docs/benchmarks.md`.
- `src/search`: the third screen, a made-up computer (`computer.ts`) that is searched on every key. `query.ts` reads the
  search syntax and `finder.ts` keeps the list and the picture together. The picture is the bow seen from right beside
  it, made of file names that stream past: `ribbon.ts` is its course through space, `lanes.ts` picks the names and
  lights the ones that were found, and `field.ts` draws it. It comes out from under a window on the second screen, so
  its canvas starts up there.
- `src/desk`: the fourth screen, with tabs, two panes and Quick Look. `desk.ts` holds what the window shows and knows
  Arke's rules, `hands.ts` turns pointer and keys into changes and can also show them by itself. The photos are drawn by
  `scripts/photos/render.mjs`, all with the bow in the same place, and `lights.mjs` makes the soft light around them.
- `src/download`: the last screen, where the bow ends in the download button.
- `src/bow`: the bow of these two screens. `course.ts` is its way from the photo to the button, measured on the page, so
  that both canvases show parts of one line; `strands.ts` draws it.
- What keeps the pictures light is in `src/home` and shared by all screens: `wake.ts` starts the graphics driver away from
  the page, `gl.ts` compiles on the side and draws only what is in view, `pacer.ts` skips frames on fast screens, and
  `sharpness.ts` lowers the resolution when the graphics card needs too long.
- `src/locales`: every text on the page.
- `src/assets/arke`: icons that belong to Arke.

To look at a pull request without building it, get the site from its CI run: `gh run download <run> -n site -D .output`,
then `pnpm start`.

Commits follow [Conventional Commits](https://www.conventionalcommits.org), the same way as in Arke.

## License

[AGPL-3.0](LICENSE), like Arke.
