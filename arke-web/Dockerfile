# Builds Arke for browsers. Run build.sh, which says where Arke's source is.
FROM rust:1-bookworm AS tools
RUN apt-get update && apt-get install -y --no-install-recommends brotli fonts-inter && rm -rf /var/lib/apt/lists/*
# Threads on the web need a standard library that is built along, and std/ replaces parts of exactly this one.
ENV RUSTUP_TOOLCHAIN=nightly-2026-12-24
RUN rustup toolchain install "$RUSTUP_TOOLCHAIN" --profile minimal --component rust-src --target wasm32-unknown-unknown
# The same version as wasm-bindgen in Arke's Cargo.lock.
RUN cargo install --locked --root /usr/local wasm-bindgen-cli@0.2.130
# The one in Debian is too old and breaks the program.
RUN curl -fsSLo /tmp/binaryen.tar.gz \
    https://github.com/WebAssembly/binaryen/releases/download/version_133/binaryen-version_133-x86_64-linux.tar.gz \
  && echo '2dc9c7813f5375db93d96ead4b78222fcc3e2677bbb832297af4797782a37489  /tmp/binaryen.tar.gz' | sha256sum -c \
  && tar -xzf /tmp/binaryen.tar.gz -C /opt && rm /tmp/binaryen.tar.gz
COPY std/ /tmp/std/
RUN cp -r /tmp/std/. "$(rustc --print sysroot)/lib/rustlib/src/rust/library/std/src/"

FROM tools AS build
WORKDIR /arke
COPY --from=arke . .
COPY arke.patch /tmp/
RUN git apply /tmp/arke.patch
ARG VERSION
ENV ARKE_UNPORTED=1 ARKE_VERSION=$VERSION ARKE_CHANNEL=stable ARKE_COMMIT=web RUSTC_BOOTSTRAP=1
ENV RUSTFLAGS='-A warnings --cfg getrandom_backend="wasm_js" \
-C target-feature=+atomics,+bulk-memory,+mutable-globals -C link-arg=--allow-undefined \
-C link-arg=--shared-memory -C link-arg=--max-memory=2147483648 -C link-arg=--import-memory \
-C link-arg=--export=__wasm_init_tls -C link-arg=--export=__tls_size -C link-arg=--export=__tls_align \
-C link-arg=--export=__tls_base'
RUN cargo build -Z build-std=std,panic_abort --target wasm32-unknown-unknown --target-dir /target -p arke-web --release --locked
RUN mkdir -p /out/fonts \
  && wasm-bindgen --target web --no-typescript --out-dir /out /target/wasm32-unknown-unknown/release/arke_web.wasm \
  && cp /usr/share/fonts/opentype/inter/Inter-Regular.otf /usr/share/fonts/opentype/inter/Inter-Medium.otf \
    /usr/share/fonts/opentype/inter/Inter-SemiBold.otf /usr/share/fonts/opentype/inter/Inter-Bold.otf /out/fonts/
RUN /opt/binaryen-version_133/bin/wasm-opt -Os --enable-threads --enable-bulk-memory --enable-bulk-memory-opt \
    --enable-mutable-globals --enable-reference-types --enable-sign-ext --enable-nontrapping-float-to-int \
    --enable-multivalue --enable-simd /out/arke_web_bg.wasm -o /tmp/small.wasm \
  && mv /tmp/small.wasm /out/arke_web_bg.wasm
COPY worker.js /out/
RUN cat THIRD_PARTY_NOTICES.md THIRD_PARTY_LICENSES.md > /out/licenses.txt
RUN find /out -type f -exec brotli -q 11 -w 24 -k {} +

FROM scratch
COPY --from=build /out /
