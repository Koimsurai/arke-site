import type { NameBook } from '@/home/names';
import { pick, whole } from '@/home/random';

const CLIENTS = [
  'Лелека',
  'Тиха гавань',
  'Волошка',
  'Синій глек',
  'Жолудь',
  'Дубовий гай',
  'Горобина',
  'Сонях',
  'Полин',
  'Стара пристань',
];
const WORK = ['дизайн', 'концепція', 'сайт', 'весілля', 'виставка', 'каталог', 'вітрина', 'відео'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `Рахунок ${year}-${month} ${pick(r, CLIENTS)}`,
        () => `Договір ${pick(r, CLIENTS)} ${pick(r, WORK)} (підписано)`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} кошторис v${1 + whole(r, 5)}`,
        () => `Інструкція ${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)} ${pick(r, WORK)} бекап ${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `Бюджет ${year}-${month}`,
        () => `Реєстр рахунків ${year}-${month}`,
        () => `${pick(r, CLIENTS)} замовлення ${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `Запис ${year}-${month}-${day}`,
        () => `Розмова ${pick(r, CLIENTS)} ${1 + whole(r, 40)}`,
        () => `Трек ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `Протокол зустрічі ${year}-${month}-${day}`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} чернетка`,
        () => `${pick(r, CLIENTS)} лист ${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `Знімок екрана ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: 'Робочий стіл', files: ['План зали.pdf', 'Фото для обкладинки.jpg', 'Список справ.docx'] },
    downloads: {
      title: 'Завантаження',
      files: ['arke-setup.zip', 'Звіт за місяць.xlsx', 'IMG_2041.jpg', 'Розмова 07.mp3'],
    },
    documents: {
      title: 'Документи',
      files: ['Договір Лелека сайт (підписано).pdf', 'Концепція чернетка.docx', 'Бюджет 2026-12.xlsx', 'theme.json'],
    },
    design: { title: 'Дизайн', files: ['Головна v3.png', 'Головна v2.png', 'Нотатки про шрифти.pdf', 'Матеріали.zip'] },
    trip: { title: 'Кіото 2026-11', files: ['DSC02417.jpg', 'DSC02431.jpg', 'DSC02466.jpg', 'Маршрут.pdf'] },
    family: { title: 'Родина', files: ['IMG_0815.jpg', 'IMG_0816.jpg', 'Святковий торт.jpg', 'Випускний.jpg'] },
    recipes: { title: 'Рецепти', files: ['Борщ.docx', 'Бабусині вареники.pdf', 'Список покупок.xlsx'] },
  },
  places: [
    { share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\Фото\\${year}\\${month}` },
    {
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        // «Рахунок 2026-03 …» is in the folder «Рахунки», «Договір …» in «Договори»: the words start the same.
        const subject = ['Рахунки', 'Договори', 'Протоколи', 'Інструкції'].find((s) => name.startsWith(s.slice(0, 4)));
        return `C:\\Users\\iris\\Documents\\${subject ?? year}`;
      },
    },
    {
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\Проєкти\\${year}\\${pick(r, CLIENTS)} ${pick(r, WORK)}`,
    },
    {
      share: 15,
      kinds: ['code'],
      folder: (r) => `D:\\Код\\${pick(r, ['blog', 'shop', 'tools', 'player'])}\\${pick(r, ['src', 'src', 'tests'])}`,
    },
    {
      share: 9,
      kinds: ['archive', 'pdf', 'photo', 'audio', 'sheet'],
      folder: () => 'C:\\Users\\iris\\Downloads',
    },
    { share: 7, kinds: ['audio'], folder: (r) => `D:\\Музика\\${pick(r, CLIENTS)}` },
    { share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\Бекапи\\${year}` },
    {
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\Спільна\\${pick(r, ['Бухгалтерія', 'Продажі', 'Дизайн'])}`,
    },
    { share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
