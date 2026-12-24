import type { NameBook } from '@/home/names';
import { pick, whole } from '@/home/random';

const CLIENTS = ['青葉', '海風', 'こもれび', '小春', 'どんぐり', '白樺', '月見草', 'ひだまり', '波音', '雪灯り'];
const WORK = ['デザイン', '企画', 'Webサイト', '結婚式', '展示会', 'カタログ', '店舗', '動画'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `請求書_${year}-${month}_${pick(r, CLIENTS)}`,
        () => `契約書_${pick(r, CLIENTS)}_${pick(r, WORK)}（締結済）`,
        () => `${pick(r, CLIENTS)}_${pick(r, WORK)}_見積書_v${1 + whole(r, 5)}`,
        () => `取扱説明書_${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)}_${pick(r, WORK)}_バックアップ_${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `収支_${year}年${Number(month)}月`,
        () => `請求書一覧_${year}-${month}`,
        () => `${pick(r, CLIENTS)}_受注_${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `録音_${year}-${month}-${day}`,
        () => `インタビュー_${pick(r, CLIENTS)}_${1 + whole(r, 40)}`,
        () => `Track ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `議事録_${year}-${month}-${day}`,
        () => `${pick(r, CLIENTS)}_${pick(r, WORK)}_初稿`,
        () => `${pick(r, CLIENTS)}_送付状_${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `スクリーンショット ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: 'デスクトップ', files: ['会場図面.pdf', '表紙写真.jpg', 'やること.docx'] },
    downloads: {
      title: 'ダウンロード',
      files: ['arke-setup.zip', '月次レポート.xlsx', 'IMG_2041.jpg', 'インタビュー_海風_7.mp3'],
    },
    documents: {
      title: 'ドキュメント',
      files: ['契約書_青葉_Webサイト（締結済）.pdf', '海風_企画_初稿.docx', '収支_2026年12月.xlsx', 'theme.json'],
    },
    design: { title: 'デザイン', files: ['トップページ_v3.png', 'トップページ_v2.png', '書体メモ.pdf', '素材.zip'] },
    trip: { title: '京都_2026-11', files: ['DSC02417.jpg', 'DSC02431.jpg', 'DSC02466.jpg', '旅程.pdf'] },
    family: { title: '家族', files: ['IMG_0815.jpg', 'IMG_0816.jpg', '誕生日ケーキ.jpg', '卒業式.jpg'] },
    recipes: { title: 'レシピ', files: ['肉じゃが.docx', '祖母の餃子.pdf', '買い物リスト.xlsx'] },
  },
  places: [
    { share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\写真\\${year}\\${month}` },
    {
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        const subject = ['請求書', '契約書', '議事録', '取扱説明書'].find((s) => name.startsWith(s));
        return `C:\\Users\\iris\\Documents\\${subject ?? year}`;
      },
    },
    {
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\プロジェクト\\${year}\\${pick(r, CLIENTS)}_${pick(r, WORK)}`,
    },
    {
      share: 15,
      kinds: ['code'],
      folder: (r) => `D:\\コード\\${pick(r, ['blog', 'shop', 'tools', 'player'])}\\${pick(r, ['src', 'src', 'tests'])}`,
    },
    {
      share: 9,
      kinds: ['archive', 'pdf', 'photo', 'audio', 'sheet'],
      folder: () => 'C:\\Users\\iris\\Downloads',
    },
    { share: 7, kinds: ['audio'], folder: (r) => `D:\\音楽\\${pick(r, CLIENTS)}` },
    { share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\バックアップ\\${year}` },
    {
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\共有\\${pick(r, ['総務', '営業', 'デザイン'])}`,
    },
    { share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
