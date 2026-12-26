// Asks every address the site links to whether it is still there: pnpm check:links
// The links within the site have a unit test. This one needs the network, so it is not part of CI.
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const files = globSync(['src/locales/*/docs/*.md', 'src/lib/release.ts', 'NOTICE', '*.md', 'docs/*.md'], { cwd: root });

/** Each address with the files it is in. */
const found = new Map();
for (const file of files) {
  // What is written as code is an example.
  const text = readFileSync(join(root, file), 'utf8').replace(
    file.endsWith('.md') ? /```[\s\S]*?```|`[^`\n]*`/g : /$^/,
    '',
  );
  for (const [match] of text.matchAll(/https?:\/\/[^\s"'`<>()\]]+/g)) {
    const address = match.replace(/[.,;:]+$/, '').replace(/#.*$/, '');
    // The start of the addresses of the downloads, which are in the documentation.
    if (address.includes('${') || address.endsWith('/latest/download')) continue;
    found.set(address, new Set([...(found.get(address) ?? []), file.replaceAll('\\', '/')]));
  }
}

/** Some servers do not know HEAD, and some turn away many questions at once: those get more time. */
async function ask(address, wait = 5000) {
  try {
    for (const method of ['HEAD', 'GET']) {
      const response = await fetch(address, { method, signal: AbortSignal.timeout(20_000) });
      if (response.ok) return null;
      if (method === 'GET' && (![408, 429].includes(response.status) || wait > 20_000)) return response.status;
    }
  } catch (error) {
    if (wait > 20_000) return error.cause?.code ?? error.message;
  }
  await new Promise((resolve) => setTimeout(resolve, wait));
  return ask(address, wait * 3);
}

const queue = [...found.keys()];
let broken = 0;
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let address = queue.pop(); address; address = queue.pop()) {
      const problem = await ask(address);
      if (!problem) continue;
      // Some sites only answer browsers. That says nothing about the page.
      if (problem === 403) {
        console.log(`${address} has to be looked at by hand`);
        continue;
      }
      broken += 1;
      console.error(`${problem}  ${address}\n      in ${[...found.get(address)].join(', ')}`);
    }
  }),
);
console.log(`${found.size} links, ${broken} broken`);
process.exitCode = broken ? 1 : 0;
