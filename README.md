# arke.page

[![ci](https://github.com/Koimsurai/arke-site/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Koimsurai/arke-site/actions/workflows/ci.yml)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue)](LICENSE)

The source of [arke.page](https://arke.page), the website of [Arke](https://github.com/Koimsurai/Arke), a file manager
for Windows.

[![The first screen: Arke, open under a rainbow](.github/screenshots/home.jpg)](https://arke.page)

- **The site is a folder.** Everything on the first screen is a file in the window below it: delete `Arke.txt` and the
  title falls into the planet, rename it and the page changes, open the rainbow and there are 100,000 files in it.
- **That window is the real Arke**, built for browsers with WebGPU. Computers that cannot run it get a lighter one that
  looks the same and does the most important things.
- **The speed comparison runs at the speed that was measured**, with the numbers from Arke's
  [benchmarks](https://github.com/Koimsurai/Arke/blob/main/docs/benchmarks.md).
- **The documentation can be tried on the page**: press the keys, type a search.
- **15 languages**, each with its own addresses.
- **No tracking**: browsers talk to nobody but `arke.page`, and its only cookie remembers the language you chose.

It is made with React 19, TanStack Start, Vite+, Tailwind CSS 4 and WebGL without a 3D library.
[docs/architecture.md](docs/architecture.md) says where everything is.

## Running it

Needs Node 24 or later and pnpm.

```sh
git clone https://github.com/Koimsurai/arke-site.git
cd arke-site
pnpm install
pnpm dev                              # http://localhost:13998
```

The real Arke is not part of this, and without it the lighter window stays. To have it, unpack `arke-web.tar.gz` from the
[releases](https://github.com/Koimsurai/arke-site/releases) into a folder and name that folder in the environment
variable `ARKE_WEB`.

| Command | What it does |
| --- | --- |
| `pnpm typecheck` / `pnpm lint` / `pnpm lint:css` | Types, code and CSS checks |
| `pnpm format` | Formats everything |
| `pnpm test` | Unit tests |
| `pnpm build && pnpm e2e` | Builds the site and tests it in a browser (`E2E_CHANNEL=msedge` uses the installed Edge) |
| `pnpm build && pnpm e2e:arke` | Starts the real Arke that is in `.arke-web`, or in the folder `ARKE_WEB` names |
| `pnpm build && pnpm lighthouse` | Accessibility, search engines and speed, with the reports in `.lighthouseci` |
| `pnpm check:links` | Asks every address the site links to whether it is still there |
| `pnpm sync:icons ../Arke` | Copies the icons from an Arke checkout |
| `pnpm sync:release ../Arke v0.15.0` | Brings changelogs, version, size and stars to that release |

To look at a pull request without building it, get the site from its CI run: `gh run download <run> -n site -D .output`,
then `pnpm start`.

Commits follow [Conventional Commits](https://www.conventionalcommits.org), the same way as in Arke;
`git config core.hooksPath .githooks` checks them. How the site gets onto its server, and how it follows the releases of
Arke, is in [docs/deployment.md](docs/deployment.md).

## Something wrong?

Mistakes on the site, in the documentation or in a translation are welcome as
[issues](https://github.com/Koimsurai/arke-site/issues); [CONTRIBUTING.md](CONTRIBUTING.md) says more. Problems with Arke
itself go to [Arke's issues](https://github.com/Koimsurai/Arke/issues).

## License

- **Code**: [AGPL-3.0](LICENSE), like Arke.
- **The Arke name and logo**: not licensed. Give a website made from this code its own.
- **Texts and pictures** (the JSON files and `docs` in `src/locales`, `src/assets/photos`, `src/assets/share.jpg` and
  `.github/screenshots`): all rights reserved.

[NOTICE](NOTICE) has the details, [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) is about other people's work.

Copyright © 2026 Koimsurai
