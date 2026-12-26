# Where things are

TanStack Start renders the pages on the server, and Nitro serves them. There is no other backend and no database.

## The first page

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

What keeps the pictures light is in `src/home` and shared by all screens: `wake.ts` starts the graphics driver away from
the page, `gl.ts` compiles on the side and draws only what is in view, `pacer.ts` skips frames on fast screens, and
`sharpness.ts` lowers the resolution when the graphics card needs too long.

## The other pages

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

## Languages

- `src/locales`: every text on the page, with a folder for each language: the texts, the documentation, Arke's changelog
  and the names of the made-up files. What Arke or Windows has a word for is written as it is there.
- `src/i18n`: every page has its language in its address. An address without one leads to the language the visitor chose
  before, or to that of the browser (`visitor.ts`). To add a language, put it into `locales.ts`; the type checker and the
  tests say what else it needs.

## The rest

- `src/routes`: the pages.
- `server/routes`: `robots.txt`, `llms.txt`, the sitemap, the files of earlier builds, and where pages report errors.
- `src/lib/errors.ts` and `visits.ts`: what a page reports. The code for errors is only loaded once there is one.
- `src/assets/arke`: icons that belong to Arke.
- `public`: the icons browsers look for by themselves, made by `scripts/site-icons.mjs`.
