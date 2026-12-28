# Going live

The site is at [arke.page](https://arke.page): a container on a server that runs nginx, with Cloudflare in front.
Changes of the site are not deployed by themselves. On the server:

```sh
bash deploy/update.sh             # gets main, builds it, starts it on http://127.0.0.1:13590 and checks arke.page
sudo bash deploy/nginx/setup.sh   # only once, and after a change to arke.page.conf
```

`setup.sh` gets the certificate and adds the site to nginx, so the domain has to lead to the server before it runs.
Cloudflare's SSL mode has to be "Full (strict)"; with "Flexible" the site would send visitors in circles.

## The cache

Cloudflare keeps the pages too, close to the visitors. That takes a cache rule for the host name `arke.page`: "Eligible
for cache", edge TTL "Use cache-control header if present, bypass cache if not", browser TTL "Respect origin". The site
says how long (`src/start.ts`): after five minutes the next visitor still gets the old page at once, and the one after
that the new one. Pages from before an update find their scripts and pictures, because the container keeps the files of
earlier builds for 30 days (`deploy/start.sh`, `server/routes/assets`).

## New versions of Arke

The site follows Arke's releases by itself. Cron runs `deploy/follow.sh` every hour on the server:

- **GitHub does the work.** When there is a new release, the server starts `.github/workflows/arke.yml` there. It writes
  the version and the changelog into the site, runs the tests and commits to `main`. It also builds that release for
  browsers, because the first screen shows the real Arke to visitors whose computer can run it, starts it in a browser,
  and keeps it as a release of this repository.
- **The server gets the result** the next time. When `main` has a new version of Arke, it puts the site online, and goes
  back to the one before if that fails. When there is a new Arke for browsers, it downloads it into `.arke-web`.

Until everything worked, visitors keep what they have. An issue says what failed. The server starts the workflow because
GitHub's own schedules may not start for hours. `gh` has to be signed in on the server for that; what the last run did is
in `~/.cache/arke-site/log`.

How Arke is built for browsers is part of Arke (`web/README.md` there), and its CI checks that it still can be. It needs
WebGPU, and shared memory for its threads. Browsers only allow that on pages that are isolated from others, which is why
the site sends the headers `cross-origin-opener-policy` and `cross-origin-embedder-policy`.

## Visits and errors

Visits are counted by Plausible and errors are collected by GlitchTip, both on the same server and both without cookies.
They are named in `.env`, see [`.env.example`](../.env.example); without it nothing is counted or reported. Browsers only
ever talk to `arke.page`: nginx passes the visits on, and the site itself the errors (`server/glitchtip.ts`), so the
address of the GlitchTip project is not in the pages. To leave yourself out of the numbers, run
`localStorage.plausible_ignore = 'true'` in the console of your browser.
