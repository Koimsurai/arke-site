# Arke in the browser

The window on the first screen is first drawn by the site itself (`src/home/explorer.ts`). On computers that can run it,
the real Arke is loaded in the background and takes its place (`src/home/real`): the same program, built for browsers.
GPUI, which Arke draws its windows with, has a version for the web.

```sh
bash arke-web/build.sh ../Arke
```

This needs Docker and about 15 minutes, and puts the result into `.arke-web`. The container of the site reads it from
there, so nothing has to be restarted. Without that folder the site shows the light window to everyone.

- `arke.patch` is what has to change in Arke: a file system in memory, a recycle bin and thumbnails for it, menus as
  elements of the page, no settings that only make sense in Windows, and the crate `arke-web` with the functions the page
  calls (`src/home/real/load.ts` lists them). It is made for the commit named in `build.sh`.
- `std` replaces parts of Rust's standard library, which has no files, threads and clock on the web. It belongs to the
  toolchain named in the `Dockerfile`.
- `worker.js` is one thread.

## For a new version of Arke

Apply the patch to the new version (`git apply --3way`), settle what does not fit, and write it again with
`git diff --binary <commit>`. Then update `commit` and `version` in `build.sh`.

## What the browser needs

WebGPU, and shared memory for the threads. Browsers only allow that on pages that are isolated from others, which is why
the site sends the headers `cross-origin-opener-policy` and `cross-origin-embedder-policy`. `isUpToIt` in
`src/home/real/load.ts` decides who gets the real Arke. It is a download of about 9 MB.
