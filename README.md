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
| `pnpm build && pnpm lighthouse` | Accessibility, search engines and speed, with the reports in `.lighthouseci` |
| `pnpm check:links` | Asks every address the site links to whether it is still there |
| `pnpm sync:icons ../Arke` | Copies the icons from an Arke checkout |
| `pnpm sync:changelog ../Arke v0.15.0` | Copies the changelogs of that release |

With each Arke release, run `sync:changelog` and update `src/lib/release.ts`; a test checks that both name the same one.

## Going live

The site is at [arke.page](https://arke.page): a container on a server that runs nginx, with Cloudflare in front.
Nothing is deployed by itself. On the server:

```sh
bash deploy/update.sh             # gets main, builds it, starts it on http://127.0.0.1:13590 and checks arke.page
sudo bash deploy/nginx/setup.sh   # only once, and after a change to arke.page.conf
```

`setup.sh` gets the certificate and adds the site to nginx, so the domain has to lead to the server before it runs.
Cloudflare's SSL mode has to be "Full (strict)"; with "Flexible" the site would send visitors in circles.

Cloudflare keeps the pages too, close to the visitors. That takes a cache rule for the host name `arke.page`: "Eligible
for cache", edge TTL "Use cache-control header if present, bypass cache if not", browser TTL "Respect origin". The site
says how long (`src/start.ts`): after five minutes the next visitor still gets the old page at once, and the one after
that the new one. Pages from before an update find their scripts and pictures, because the container keeps the files of
earlier builds for 30 days (`deploy/start.sh`, `server/routes/assets`).

The first screen shows the real Arke to visitors whose computer can run it. It is built apart from the site, with
`bash arke-web/build.sh <Arke checkout>` on the server, see [arke-web/README.md](arke-web/README.md).

Visits are counted by Plausible and errors are collected by GlitchTip, both on the same server and both without cookies.
They are named in `.env`, see `.env.example`; without it nothing is counted or reported. Browsers only ever talk to
`arke.page`: nginx passes the visits on, and the site itself the errors (`server/glitchtip.ts`), so the address of the
GlitchTip project is not in the pages. To leave yourself out of the numbers, run
`localStorage.plausible_ignore = 'true'` in the console of your browser.

## Where things are

- `src/routes`: the pages (TanStack Start, rendered on the server).
- `server/routes`: `robots.txt`, `llms.txt`, the sitemap, the files of earlier builds, and where pages report errors.
- `src/lib/errors.ts` and `visits.ts`: what a page reports. The code for errors is only loaded once there is one.
- `public`: the icons browsers look for by themselves, made by `scripts/site-icons.mjs`.
- `src/home`: the first screen. `Hero.tsx` is the markup, `scene.ts` ties the rest together: the sky and the falling
  pieces are WebGL (`sky.ts`, `shards.ts`, `shaders.ts`), the window is plain HTML (`explorer.ts`,
  `workspaces.ts`, `preview.ts`, `menu.ts`), and the curved text and buttons are SVG (`orbit.ts`).
- `src/home/real`: the real Arke, in place of that window. `load.ts` decides who gets it and downloads it once the mouse
  has moved, `files.ts` gives it the files and folders of the window it takes over from, and `window.ts` tells the page
  what happens to them. Everything has to work in both.
- `arke-web`: how Arke is built for browsers.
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
- `src/stage`: the one bow of all other pages. `stage.ts` keeps it while the pages change and moves it to where the next
  page wants it (`shape.ts`, `journey.ts`), out of the view for the documentation. Beside the changelog it is the table of
  contents: `rail.ts` puts the names on it, `glide.ts` goes to a section. The bow of the first page is taken over from
  its place and handed back there.
- `src/changelog`: the changelog page. `parse.ts` reads Arke's own `CHANGELOG.md`, and `lines.ts` draws the bow with one
  line for each change. The page comes with the newest release; the others are loaded after it.
- `src/docs`: the documentation. The texts are Markdown files in `src/locales`, turned into HTML on the server
  (`render.ts`) and listed in `pages.ts`; the keyboard (`Keyboard.tsx`) and the search examples (`SearchGuide.tsx`) can
  be tried on the page. `Finder.tsx` searches all pages, shortcuts and filters.
- `src/components`: what these pages share, such as the layout of their texts (`article.css`).
- What keeps the pictures light is in `src/home` and shared by all screens: `wake.ts` starts the graphics driver away from
  the page, `gl.ts` compiles on the side and draws only what is in view, `pacer.ts` skips frames on fast screens, and
  `sharpness.ts` lowers the resolution when the graphics card needs too long.
- `src/locales`: every text on the page, with a folder for each language: the texts, the documentation, Arke's changelog
  and the names of the made-up files. What Arke or Windows has a word for is written as it is there.
- `src/i18n`: every page has its language in its address. An address without one leads to the language the visitor chose
  before, or to that of the browser (`visitor.ts`). To add a language, put it into `locales.ts`; the type checker and the
  tests say what else it needs.
- `src/assets/arke`: icons that belong to Arke.

To look at a pull request without building it, get the site from its CI run: `gh run download <run> -n site -D .output`,
then `pnpm start`.

Commits follow [Conventional Commits](https://www.conventionalcommits.org), the same way as in Arke.

## License

- **Code**: [AGPL-3.0](LICENSE), like Arke.
- **The Arke name and logo**: not licensed. Give a website made from this code its own.
- **Texts and pictures** (the JSON files and `docs` in `src/locales`, and `src/assets/photos`): all rights reserved.

[NOTICE](NOTICE) has the details, [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) is about other people's work.

Copyright © 2026 Koimsurai
