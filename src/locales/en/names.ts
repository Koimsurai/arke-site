import type { NameBook } from '@/home/names';
import { pick, whole } from '@/home/random';

const CLIENTS = [
  'Harlow',
  'Northgate',
  'Fernway',
  'Saltmarsh',
  'Juniper',
  'Greenfield',
  'Kestrel',
  'Pinecone',
  'Maple',
  'Oakhurst',
];
const WORK = ['design', 'proposal', 'website', 'wedding', 'exhibition', 'catalog', 'storefront', 'video'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `Invoice ${year}-${month} ${pick(r, CLIENTS)}`,
        () => `Contract ${pick(r, CLIENTS)} ${pick(r, WORK)} (signed)`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} quote v${1 + whole(r, 5)}`,
        () => `Manual ${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)} ${pick(r, WORK)} backup ${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `Budget ${year}-${month}`,
        () => `Invoice list ${year}-${month}`,
        () => `${pick(r, CLIENTS)} orders ${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `Recording ${year}-${month}-${day}`,
        () => `Interview ${pick(r, CLIENTS)} ${1 + whole(r, 40)}`,
        () => `Track ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `Meeting notes ${year}-${month}-${day}`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} draft`,
        () => `${pick(r, CLIENTS)} letter ${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `Screenshot ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: 'Desktop', files: ['Floor plan.pdf', 'Cover photo.jpg', 'To do.docx'] },
    downloads: {
      title: 'Downloads',
      files: ['arke-setup.zip', 'Monthly report.xlsx', 'IMG_2041.jpg', 'Interview 07.mp3'],
    },
    documents: {
      title: 'Documents',
      files: ['Contract Harlow website (signed).pdf', 'Proposal draft.docx', 'Budget 2026-12.xlsx', 'theme.json'],
    },
    design: { title: 'Design', files: ['Home v3.png', 'Home v2.png', 'Type notes.pdf', 'Assets.zip'] },
    trip: { title: 'Kyoto 2026-11', files: ['DSC02417.jpg', 'DSC02431.jpg', 'DSC02466.jpg', 'Itinerary.pdf'] },
    family: { title: 'Family', files: ['IMG_0815.jpg', 'IMG_0816.jpg', 'Birthday cake.jpg', 'Graduation.jpg'] },
    recipes: { title: 'Recipes', files: ['Apple pie.docx', 'Dumplings (Grandma).pdf', 'Shopping list.xlsx'] },
  },
  places: [
    { share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\Photos\\${year}\\${month}` },
    {
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        const subject = ['Invoice', 'Contract', 'Meeting', 'Manual'].find((s) => name.startsWith(s));
        return `C:\\Users\\iris\\Documents\\${subject ? `${subject}s` : year}`;
      },
    },
    {
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\Projects\\${year}\\${pick(r, CLIENTS)} ${pick(r, WORK)}`,
    },
    {
      share: 15,
      kinds: ['code'],
      folder: (r) => `D:\\Code\\${pick(r, ['blog', 'shop', 'tools', 'player'])}\\${pick(r, ['src', 'src', 'tests'])}`,
    },
    {
      share: 9,
      kinds: ['archive', 'pdf', 'photo', 'audio', 'sheet'],
      folder: () => 'C:\\Users\\iris\\Downloads',
    },
    { share: 7, kinds: ['audio'], folder: (r) => `D:\\Music\\${pick(r, CLIENTS)}` },
    { share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\Backup\\${year}` },
    {
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\Shared\\${pick(r, ['Admin', 'Sales', 'Design'])}`,
    },
    { share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
