// Asks for a picture and throws it away; see wake.ts.
try {
  new OffscreenCanvas(1, 1).getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
} finally {
  self.postMessage(null);
}
