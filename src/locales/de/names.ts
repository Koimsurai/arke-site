import type { NameBook } from '@/home/names';
import { pick, whole } from '@/home/random';

const CLIENTS = [
  'Farnweg',
  'Nordtor',
  'Salzwiese',
  'Wacholder',
  'Grasgrün',
  'Turmfalke',
  'Tannzapfen',
  'Ahornhof',
  'Eichhain',
  'Moosbach',
];
const WORK = ['Design', 'Konzept', 'Website', 'Hochzeit', 'Ausstellung', 'Katalog', 'Schaufenster', 'Video'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];
/** What a file name starts with, and the folder for it. */
const SUBJECTS = [
  ['Rechnung', 'Rechnungen'],
  ['Vertrag', 'Verträge'],
  ['Besprechung', 'Besprechungen'],
  ['Anleitung', 'Anleitungen'],
] as const;

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `Rechnung ${year}-${month} ${pick(r, CLIENTS)}`,
        () => `Vertrag ${pick(r, CLIENTS)} ${pick(r, WORK)} (unterschrieben)`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} Angebot v${1 + whole(r, 5)}`,
        () => `Anleitung ${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)} ${pick(r, WORK)} Backup ${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `Budget ${year}-${month}`,
        () => `Rechnungsliste ${year}-${month}`,
        () => `${pick(r, CLIENTS)} Bestellungen ${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `Aufnahme ${year}-${month}-${day}`,
        () => `Interview ${pick(r, CLIENTS)} ${1 + whole(r, 40)}`,
        () => `Track ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `Besprechung ${year}-${month}-${day}`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} Entwurf`,
        () => `${pick(r, CLIENTS)} Brief ${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `Screenshot ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: 'Desktop', files: ['Grundriss.pdf', 'Titelfoto.jpg', 'Aufgaben.docx'] },
    downloads: {
      title: 'Downloads',
      files: ['arke-setup.zip', 'Monatsbericht.xlsx', 'IMG_2041.jpg', 'Interview 07.mp3'],
    },
    documents: {
      title: 'Dokumente',
      files: [
        'Vertrag Farnweg Website (unterschrieben).pdf',
        'Konzept Entwurf.docx',
        'Budget 2026-12.xlsx',
        'theme.json',
      ],
    },
    design: { title: 'Design', files: ['Startseite v3.png', 'Startseite v2.png', 'Schriften.pdf', 'Material.zip'] },
    trip: { title: 'Kyoto 2026-11', files: ['DSC02417.jpg', 'DSC02431.jpg', 'DSC02466.jpg', 'Reiseplan.pdf'] },
    family: {
      title: 'Familie',
      files: ['IMG_0815.jpg', 'IMG_0816.jpg', 'Geburtstagskuchen.jpg', 'Abschlussfeier.jpg'],
    },
    recipes: { title: 'Rezepte', files: ['Apfelkuchen.docx', 'Kartoffelsuppe (Oma).pdf', 'Einkaufsliste.xlsx'] },
  },
  places: [
    { share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\Fotos\\${year}\\${month}` },
    {
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        const subject = SUBJECTS.find(([one]) => name.startsWith(one));
        return `C:\\Users\\iris\\Documents\\${subject ? subject[1] : year}`;
      },
    },
    {
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\Projekte\\${year}\\${pick(r, CLIENTS)} ${pick(r, WORK)}`,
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
    { share: 7, kinds: ['audio'], folder: (r) => `D:\\Musik\\${pick(r, CLIENTS)}` },
    { share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\Backup\\${year}` },
    {
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\Freigabe\\${pick(r, ['Verwaltung', 'Vertrieb', 'Design'])}`,
    },
    { share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
