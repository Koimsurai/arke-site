import type { NameBook } from '@/home/names';
import { pick, whole } from '@/home/random';

const CLIENTS = [
  'Zimorodek',
  'Biały Klif',
  'Cichy Dom',
  'Piołun',
  'Jarzębina',
  'Północna Brama',
  'Jałowiec',
  'Lisi Ogon',
  'Wrzosowisko',
  'Dębowy Gaj',
];
const WORK = ['projekt', 'oferta', 'strona www', 'ślub', 'wystawa', 'katalog', 'szyld', 'film'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `Faktura ${year}-${month} ${pick(r, CLIENTS)}`,
        () => `Umowa ${pick(r, CLIENTS)} ${pick(r, WORK)} (podpisana)`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} wycena v${1 + whole(r, 5)}`,
        () => `Instrukcja ${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)} ${pick(r, WORK)} backup ${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `Budżet ${year}-${month}`,
        () => `Zestawienie faktur ${year}-${month}`,
        () => `${pick(r, CLIENTS)} zamówienie ${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `Nagranie ${year}-${month}-${day}`,
        () => `Wywiad ${pick(r, CLIENTS)} ${1 + whole(r, 40)}`,
        () => `Utwór ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `Notatki ze spotkania ${year}-${month}-${day}`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} szkic`,
        () => `${pick(r, CLIENTS)} pismo ${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `Zrzut ekranu ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: 'Pulpit', files: ['Plan sali.pdf', 'Zdjęcie na okładkę.jpg', 'Do zrobienia.docx'] },
    downloads: {
      title: 'Pobrane',
      files: ['arke-setup.zip', 'Raport miesięczny.xlsx', 'IMG_2041.jpg', 'Wywiad 07.mp3'],
    },
    documents: {
      title: 'Dokumenty',
      files: ['Umowa Zimorodek strona www (podpisana).pdf', 'Oferta szkic.docx', 'Budżet 2026-12.xlsx', 'theme.json'],
    },
    design: {
      title: 'Grafika',
      files: ['Strona główna v3.png', 'Strona główna v2.png', 'Notatki o fontach.pdf', 'Materiały.zip'],
    },
    trip: { title: 'Kioto 2026-11', files: ['DSC02417.jpg', 'DSC02431.jpg', 'DSC02466.jpg', 'Plan podróży.pdf'] },
    family: {
      title: 'Rodzina',
      files: ['IMG_0815.jpg', 'IMG_0816.jpg', 'Tort urodzinowy.jpg', 'Zakończenie szkoły.jpg'],
    },
    recipes: { title: 'Przepisy', files: ['Szarlotka.docx', 'Pierogi babci.pdf', 'Lista zakupów.xlsx'] },
  },
  places: [
    { share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\Zdjęcia\\${year}\\${month}` },
    {
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        // “Faktura 2026-03 …” is in the folder “Faktury”: only the last letter differs.
        const subject = ['Faktury', 'Umowy', 'Notatki', 'Instrukcje'].find((s) => name.startsWith(s.slice(0, -1)));
        return `C:\\Users\\iris\\Documents\\${subject ?? year}`;
      },
    },
    {
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\Projekty\\${year}\\${pick(r, CLIENTS)} ${pick(r, WORK)}`,
    },
    {
      share: 15,
      kinds: ['code'],
      folder: (r) => `D:\\Kod\\${pick(r, ['blog', 'shop', 'tools', 'player'])}\\${pick(r, ['src', 'src', 'tests'])}`,
    },
    {
      share: 9,
      kinds: ['archive', 'pdf', 'photo', 'audio', 'sheet'],
      folder: () => 'C:\\Users\\iris\\Downloads',
    },
    { share: 7, kinds: ['audio'], folder: (r) => `D:\\Muzyka\\${pick(r, CLIENTS)}` },
    { share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\Backup\\${year}` },
    {
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\Wspólne\\${pick(r, ['Administracja', 'Sprzedaż', 'Grafika'])}`,
    },
    { share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
