# Third-party notices

The packages and fonts the website is made with are listed in `package.json`. Each build writes the
license texts of everything that ends up in the browser to `licenses.txt`, which is served with the
site. The fonts are Instrument Serif, Source Serif 4, Noto Serif (TC, SC, JP, KR and Thai) and Noto Sans
Thai, all under the SIL Open Font License 1.1.

The pictures in `src/assets/photos` are not photographs. `scripts/photos/render.mjs` draws them with
`scene.glsl`; no other pictures are used in them.

## Arke in the browser

`arke-web/std` has files of the [Rust standard library](https://github.com/rust-lang/rust) with changes,
and `arke-web/arke.patch` contains `gpui-pre-web` (from [GPUI](https://github.com/zed-industries/zed)) and
[parking_lot_core](https://github.com/Amanieu/parking_lot), also with changes. The standard library and
parking_lot_core are under the MIT License or the Apache License 2.0, gpui-pre-web is under the Apache
License 2.0. The patch has their license texts, and every build has those of all of Arke's parts in
`licenses.txt`.

## Hash without Sine

The function `h2` in `scripts/photos/scene.glsl` is `hash12` from
[Hash without Sine](https://www.shadertoy.com/view/4djSRW).

```text
MIT License

Copyright (c) 2014 David Hoskins

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
