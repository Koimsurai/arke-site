import type { NameBook } from '@/home/names';
import { pick, whole } from '@/home/random';

const CLIENTS = [
  'Журавль',
  'Белый мыс',
  'Тихий дом',
  'Полынь',
  'Рябина',
  'Северок',
  'Можжевельник',
  'Лисий хвост',
  'Вереск',
  'Дубрава',
];
const WORK = ['дизайн', 'концепция', 'сайт', 'свадьба', 'выставка', 'каталог', 'витрина', 'видео'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `Счет ${year}-${month} ${pick(r, CLIENTS)}`,
        () => `Договор ${pick(r, CLIENTS)} ${pick(r, WORK)} (подписан)`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} смета v${1 + whole(r, 5)}`,
        () => `Инструкция ${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)} ${pick(r, WORK)} бэкап ${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `Бюджет ${year}-${month}`,
        () => `Реестр счетов ${year}-${month}`,
        () => `${pick(r, CLIENTS)} заказ ${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `Запись ${year}-${month}-${day}`,
        () => `Интервью ${pick(r, CLIENTS)} ${1 + whole(r, 40)}`,
        () => `Трек ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `Протокол встречи ${year}-${month}-${day}`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} черновик`,
        () => `${pick(r, CLIENTS)} письмо ${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `Снимок экрана ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: 'Рабочий стол', files: ['План зала.pdf', 'Фото для обложки.jpg', 'Список дел.docx'] },
    downloads: {
      title: 'Загрузки',
      files: ['arke-setup.zip', 'Отчет за месяц.xlsx', 'IMG_2041.jpg', 'Интервью 07.mp3'],
    },
    documents: {
      title: 'Документы',
      files: ['Договор Журавль сайт (подписан).pdf', 'Концепция черновик.docx', 'Бюджет 2026-12.xlsx', 'theme.json'],
    },
    design: { title: 'Дизайн', files: ['Главная v3.png', 'Главная v2.png', 'Заметки о шрифтах.pdf', 'Материалы.zip'] },
    trip: { title: 'Киото 2026-11', files: ['DSC02417.jpg', 'DSC02431.jpg', 'DSC02466.jpg', 'Маршрут.pdf'] },
    family: { title: 'Семья', files: ['IMG_0815.jpg', 'IMG_0816.jpg', 'Торт на день рождения.jpg', 'Выпускной.jpg'] },
    recipes: { title: 'Рецепты', files: ['Борщ.docx', 'Бабушкины пельмени.pdf', 'Список покупок.xlsx'] },
  },
  places: [
    { share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\Фото\\${year}\\${month}` },
    {
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        // «Счет 2026-03 …» is in the folder «Счета»: only the last letter differs.
        const subject = ['Счета', 'Договоры', 'Протоколы', 'Инструкции'].find((s) => name.startsWith(s.slice(0, -1)));
        return `C:\\Users\\iris\\Documents\\${subject ?? year}`;
      },
    },
    {
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\Проекты\\${year}\\${pick(r, CLIENTS)} ${pick(r, WORK)}`,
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
    { share: 7, kinds: ['audio'], folder: (r) => `D:\\Музыка\\${pick(r, CLIENTS)}` },
    { share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\Бэкапы\\${year}` },
    {
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\Общая\\${pick(r, ['Бухгалтерия', 'Продажи', 'Дизайн'])}`,
    },
    { share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
