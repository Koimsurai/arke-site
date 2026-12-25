import type { NameBook } from '@/home/names';
import { pick, whole } from '@/home/random';

const CLIENTS = [
  'Fiordaliso',
  'Lungofiume',
  'Pratoverde',
  'Rondinella',
  'Corbezzolo',
  'Belcolle',
  'Ventolina',
  'Pettirosso',
  'Tigliobianco',
  'Casa Ginestra',
];
const WORK = ['logo', 'proposta', 'sito web', 'matrimonio', 'mostra', 'catalogo', 'vetrina', 'video'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];

/** What a file name starts with, and the folder such files are in. */
const SUBJECTS = [
  ['Fattura', 'Fatture'],
  ['Contratto', 'Contratti'],
  ['Riunione', 'Riunioni'],
  ['Manuale', 'Manuali'],
];

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `Fattura ${year}-${month} ${pick(r, CLIENTS)}`,
        () => `Contratto ${pick(r, CLIENTS)} ${pick(r, WORK)} (firmato)`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} preventivo v${1 + whole(r, 5)}`,
        () => `Manuale ${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)} ${pick(r, WORK)} backup ${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `Spese ${year}-${month}`,
        () => `Elenco fatture ${year}-${month}`,
        () => `${pick(r, CLIENTS)} ordini ${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `Registrazione ${year}-${month}-${day}`,
        () => `Intervista ${pick(r, CLIENTS)} ${1 + whole(r, 40)}`,
        () => `Traccia ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `Riunione ${year}-${month}-${day} appunti`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} bozza`,
        () => `${pick(r, CLIENTS)} lettera ${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `Screenshot ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: 'Desktop', files: ['Pianta dello stand.pdf', 'Foto di copertina.jpg', 'Da fare.docx'] },
    downloads: {
      title: 'Download',
      files: ['arke-setup.zip', 'Resoconto mensile.xlsx', 'IMG_2041.jpg', 'Intervista 07.mp3'],
    },
    documents: {
      title: 'Documenti',
      files: ['Contratto Fiordaliso sito web (firmato).pdf', 'Proposta bozza.docx', 'Spese 2026-12.xlsx', 'theme.json'],
    },
    design: { title: 'Grafica', files: ['Home v3.png', 'Home v2.png', 'Prove caratteri.pdf', 'Materiali.zip'] },
    trip: { title: 'Kyoto 2026-11', files: ['DSC02417.jpg', 'DSC02431.jpg', 'DSC02466.jpg', 'Itinerario.pdf'] },
    family: { title: 'Famiglia', files: ['IMG_0815.jpg', 'IMG_0816.jpg', 'Torta di compleanno.jpg', 'Laurea.jpg'] },
    recipes: { title: 'Ricette', files: ['Torta di mele.docx', 'Tortellini (nonna).pdf', 'Lista della spesa.xlsx'] },
  },
  places: [
    { share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\Foto\\${year}\\${month}` },
    {
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        const subject = SUBJECTS.find(([start]) => name.startsWith(start));
        return `C:\\Users\\iris\\Documents\\${subject ? subject[1] : year}`;
      },
    },
    {
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\Progetti\\${year}\\${pick(r, CLIENTS)} ${pick(r, WORK)}`,
    },
    {
      share: 15,
      kinds: ['code'],
      folder: (r) => `D:\\Codice\\${pick(r, ['blog', 'shop', 'tools', 'player'])}\\${pick(r, ['src', 'src', 'tests'])}`,
    },
    {
      share: 9,
      kinds: ['archive', 'pdf', 'photo', 'audio', 'sheet'],
      folder: () => 'C:\\Users\\iris\\Downloads',
    },
    { share: 7, kinds: ['audio'], folder: (r) => `D:\\Musica\\${pick(r, CLIENTS)}` },
    { share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\Backup\\${year}` },
    {
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\Condivisa\\${pick(r, ['Amministrazione', 'Vendite', 'Grafica'])}`,
    },
    { share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
