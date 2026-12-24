// Copies Arke's own words for its menus, places and pages from an Arke checkout, so the windows on the site say the
// same as the program: pnpm sync:texts <path to the Arke repository>. It needs yq.
import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const KEYS = {
  browse: [
    'place.profile',
    'place.desktop',
    'place.downloads',
    'place.documents',
    'col.location',
    'search.results_in',
    'filter.computer_placeholder',
  ],
  menus: [
    'menu.cut',
    'menu.copy',
    'menu.paste',
    'menu.paste_into',
    'menu.rename',
    'menu.delete',
    'menu.open',
    'menu.open_in_new_tab',
    'menu.open_in_split',
    'menu.move_to_new_folder',
    'menu.compress',
    'menu.extract_here',
    'menu.add_to_shelf',
    'menu.copy_path',
    'menu.properties',
    'menu.new',
    'menu.new_sub_folder',
    'menu.new_text_file',
    'menu.view',
    'menu.refresh',
    'menu.undo',
    'menu.select_all',
    'ctx.view_details',
    'ctx.view_list',
    'ctx.view_icons',
    'ctx.view_photos',
    'ctx.new_folder',
    'ctx.split_on',
    'window.minimize',
    'window.maximize',
    'window.close',
  ],
  operations: [
    'drive.local',
    'recycle.title',
    'recycle.empty',
    'recycle.restore',
    'recycle.purge',
    'recycle.restore_all',
    'recycle.empty_bin',
    'recycle.col_from',
    'recycle.col_deleted',
    'shelf.title',
    'shelf.empty',
    'shelf.copy_here',
    'shelf.move_here',
    'shelf.clear',
    'shelf.remove',
    'ops.new_folder_name',
    'ops.new_text_file_name',
  ],
  settings: [
    'settings.title',
    'settings.appearance',
    'settings.show_extensions',
    'settings.sort_by',
    'settings.ascending',
    'settings.descending',
    'settings.folders',
    'settings.folders_first',
    'settings.folders_always_first',
    'settings.folders_mixed',
  ],
  workspace: [
    'home.title',
    'home.recent',
    'home.drives',
    'home.space',
    'sidebar.this_pc',
    'sidebar.network',
    'sidebar.network_hint',
    'sidebar.favorites',
    'sidebar.tabs',
    'sidebar.new_tab',
    'cmd.refresh',
    'cmd.quick_look',
    'cmd.toggle_sidebar',
  ],
};

const [checkout] = process.argv.slice(2);
if (!checkout) {
  console.error('usage: pnpm sync:texts <path to the Arke repository>');
  process.exit(1);
}

const locales = join(import.meta.dirname, '../src/locales');
const texts = Object.fromEntries(
  readdirSync(locales, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => [name, {}]),
);
for (const [file, keys] of Object.entries(KEYS)) {
  const source = join(checkout, 'crates/app/locales', `${file}.yml`);
  const all = JSON.parse(
    execFileSync('yq', ['-o', 'json', '.', source], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }),
  );
  for (const key of keys) {
    const [group, name] = key.split('.');
    const languages = all[key] ?? all[group]?.[name];
    for (const [locale, ours] of Object.entries(texts)) {
      const text = languages?.[locale];
      if (!text) throw new Error(`${file}.yml has no ${key} in ${locale}`);
      ours[group] ??= {};
      ours[group][name] = text.replaceAll(/%\{(\w+)\}/g, '{{$1}}');
    }
  }
}
for (const [locale, ours] of Object.entries(texts)) {
  writeFileSync(join(locales, locale, 'arke.json'), `${JSON.stringify(ours, null, 2)}\n`);
}
