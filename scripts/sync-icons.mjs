// Copies the icons the site uses from an Arke checkout, so the window on the page looks like the
// real one: pnpm sync:icons <path to the Arke repository>
import { copyFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const [checkout] = process.argv.slice(2);
if (!checkout) {
  console.error('usage: pnpm sync:icons <path to the Arke repository>');
  process.exit(1);
}

const target = join(import.meta.dirname, '../src/assets/arke');
for (const folder of ['icons', 'files', 'places']) {
  for (const name of readdirSync(join(target, folder))) {
    copyFileSync(join(checkout, 'crates/ui/assets', folder, name), join(target, folder, name));
  }
}
copyFileSync(join(checkout, 'crates/app/assets/brand/arke.svg'), join(target, 'logo.svg'));
