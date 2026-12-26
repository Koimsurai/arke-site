# Going live

The site is at [arke.page](https://arke.page): a container on a server that runs nginx, with Cloudflare in front.
Nothing is deployed by itself. On the server:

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

## The real Arke

The first screen shows the real Arke to visitors whose computer can run it. It is built apart from the site, with
`bash arke-web/build.sh <Arke checkout>`, see [arke-web/README.md](../arke-web/README.md). Without it everyone gets the
window that the site draws itself.

## Visits and errors

Visits are counted by Plausible and errors are collected by GlitchTip, both on the same server and both without cookies.
They are named in `.env`, see [`.env.example`](../.env.example); without it nothing is counted or reported. Browsers only
ever talk to `arke.page`: nginx passes the visits on, and the site itself the errors (`server/glitchtip.ts`), so the
address of the GlitchTip project is not in the pages. To leave yourself out of the numbers, run
`localStorage.plausible_ignore = 'true'` in the console of your browser.
