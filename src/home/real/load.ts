import regular from '@expo-google-fonts/noto-sans-thai/400Regular/NotoSansThai_400Regular.ttf?url';
import medium from '@expo-google-fonts/noto-sans-thai/500Medium/NotoSansThai_500Medium.ttf?url';
import semiBold from '@expo-google-fonts/noto-sans-thai/600SemiBold/NotoSansThai_600SemiBold.ttf?url';
import bold from '@expo-google-fonts/noto-sans-thai/700Bold/NotoSansThai_700Bold.ttf?url';
import type { Locale } from '@/i18n/locales';

/** What Arke offers when it is built for browsers: `crates/app/src/web/page.rs` in its repository. */
export interface Arke {
  /** Puts a file there. `size` can be more than its bytes, and `age` is in minutes. */
  arke_file(path: string, bytes: Uint8Array, size: number, age: number): void;
  /** Makes a folder, if there is none. Its `age` is in minutes, until something is put into it. */
  arke_folder(path: string, age: number): void;
  /** Fills a folder on a thread of its own; `names` has one in each line. */
  arke_many(folder: string, names: string, sizes: Float64Array, times: Float64Array): void;
  /** The numbers of the files made by `arke_many`, once they are there. */
  arke_many_ids(): Uint32Array | undefined;
  arke_font(bytes: Uint8Array): void;
  arke_start(folder: string, locale: string, utcOffset: number, parallelism: number): void;
  /** Goes up whenever a file changes. */
  arke_changes(): number;
  /** Lines of number, whether it is a folder, and name. */
  arke_list(folder: string): string;
  arke_ids(folder: string): Uint32Array;
  /** The folder that is shown, then a line for the number of each selected file, at most `most`. */
  arke_selected(most: number): string;
  /** Draws the window in the next frame. */
  arke_redraw(): void;
  arke_reveal(path: string): void;
  arke_delete(path: string): void;
  arke_undo(): void;
  arke_can_undo(): boolean;
  arke_on_caption(does: (button: string) => void): void;
}

interface Program extends Arke {
  default(options: { module_or_path: WebAssembly.Module }): Promise<{ memory: WebAssembly.Memory }>;
}

const FONTS = ['Regular', 'Medium', 'SemiBold', 'Bold'].map((weight) => `fonts/Inter-${weight}.otf`);
/** Threads that stand ready. The page must not wait, so one has to be there before Arke asks for it. */
const SPARE = 24;

type Device = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
  /** Only browsers built on Chromium have it. The others are still to be tried. */
  userAgentData?: object;
};

/** Whether this computer and its connection are good enough for the real Arke. Everyone else keeps the light one. */
async function isUpToIt(): Promise<boolean> {
  const { gpu, hardwareConcurrency, deviceMemory = 8, connection, userAgentData } = navigator as Partial<Device>;
  if (!crossOriginIsolated || !gpu || !userAgentData) return false;
  if ((hardwareConcurrency ?? 0) < 8 || deviceMemory < 8) return false;
  if (connection?.saveData || (connection?.effectiveType ?? '4g') !== '4g') return false;
  if (!matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1100px)').matches) return false;
  // Arke draws its own colours, and a screen reader finds nothing in a picture.
  if (matchMedia('(forced-colors: active)').matches) return false;
  // Some browsers have WebGPU and then cannot draw with it. Arke would try WebGL instead, which breaks it, so this asks
  // for all that Arke asks for.
  const adapter = await gpu.requestAdapter({ powerPreference: 'high-performance' });
  if (!adapter || adapter.info.isFallbackAdapter) return false;
  const { maxTextureDimension2D } = adapter.limits;
  const device = await adapter.requestDevice({ requiredLimits: { maxTextureDimension2D } });
  const drawn = document.createElement('canvas').getContext('webgpu');
  device.destroy();
  return drawn !== null && (await gpu.requestAdapter()) !== null;
}

async function fetched(url: string): Promise<Response> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response;
}

const bytesOf = async (url: string) => new Uint8Array(await (await fetched(url)).arrayBuffer());

/**
 * Letters that Inter does not have. Chinese, Japanese and Korean ones come from the browser, but Arke does not ask it
 * for others.
 */
const LETTERS: Partial<Record<Locale, string[]>> = { th: [regular, medium, semiBold, bold] };

export async function addLetters(arke: Arke, locale: Locale) {
  for (const font of await Promise.all((LETTERS[locale] ?? []).map(bytesOf))) arke.arke_font(font);
}

async function load(): Promise<Arke | null> {
  if (!(await isUpToIt())) return null;
  const now = await fetch('/arke/now');
  // This server has none.
  if (!now.ok) return null;
  const base = `/arke/${(await now.text()).trim()}/`;
  const [program, module, fonts] = await Promise.all([
    import(/* @vite-ignore */ `${base}arke_web.js`) as Promise<Program>,
    WebAssembly.compileStreaming(fetched(`${base}arke_web_bg.wasm`)),
    Promise.all(FONTS.map((font) => bytesOf(base + font))),
  ]);
  const { memory } = await program.default({ module_or_path: module });
  const addWorker = () =>
    new Promise<void>((resolve, reject) => {
      const worker = new Worker(`${base}worker.js`, { type: 'module', name: 'arke' });
      worker.addEventListener('message', ({ data }) => {
        if (data === 'ready') resolve();
        // It has something to do now, so the next one takes its place.
        else if (data === 'taken') addWorker().catch(console.warn);
        else console.warn('Arke:', data);
      });
      worker.addEventListener('error', (event) => reject(new Error(event.message || 'no worker')));
      worker.postMessage({ module, memory });
    });
  await Promise.all(Array.from({ length: SPARE }, addWorker));
  for (const font of fonts) program.arke_font(font);
  return program;
}

/** If something has not happened by then, in milliseconds, it never will. */
const PATIENCE = 10_000;

export const pause = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

/** Asks again and again until there is an answer. */
export async function until<T>(ask: () => T | undefined): Promise<T> {
  const since = performance.now();
  for (;;) {
    const answer = ask();
    if (answer !== undefined) return answer;
    if (performance.now() - since > PATIENCE) throw new Error('it does not answer');
    await pause(20);
  }
}

let arke: Promise<Arke | null> | null = null;

/** Downloads the real Arke, or finds out that this is not the place for it. Never fails: there is always the light one. */
export function loadArke(): Promise<Arke | null> {
  arke ??= load().catch((error: unknown) => {
    console.warn('Arke:', error);
    return null;
  });
  return arke;
}
