import type { Kind } from '../library';
import { pick, whole, type Random } from '../random';

interface FileDate {
  year: number;
  month: string;
  day: string;
}

export interface NameBook {
  /** One maker per kind of file, in the order of `SPREAD` in library.ts. */
  makers: ((random: Random, date: FileDate) => string)[];
  folders: Record<'desktop' | 'downloads' | 'documents' | 'design', { title: string; files: string[] }>;
  /** Where the files of the made-up computer on the search screen are, the biggest place first. */
  places: {
    label: string;
    share: number;
    /** A kind that is listed twice is twice as common there. */
    kinds: Kind[];
    folder: (random: Random, date: FileDate, name: string) => string;
  }[];
}

const CLIENTS = ['禾光', '遠山', '日常', '木作', '海風', '小滿', '青田', '北澤', '松果', '微塵'];
const WORK = ['設計稿', '企劃', '網站', '婚禮', '展覽', '型錄', '店面', '影片'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `發票 ${year}-${month} ${pick(r, CLIENTS)}`,
        () => `合約 ${pick(r, CLIENTS)}${pick(r, WORK)}（已簽）`,
        () => `${pick(r, CLIENTS)}${pick(r, WORK)}報價 v${1 + whole(r, 5)}`,
        () => `說明書 ${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)}${pick(r, WORK)} 備份 ${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `${year} 年 ${Number(month)} 月 收支`,
        () => `發票明細 ${year}-${month}`,
        () => `${pick(r, CLIENTS)} 訂單 ${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `錄音 ${year}-${month}-${day}`,
        () => `訪談 ${pick(r, CLIENTS)} ${1 + whole(r, 40)}`,
        () => `Track ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `會議紀錄 ${year}-${month}-${day}`,
        () => `${pick(r, CLIENTS)}${pick(r, WORK)} 初稿`,
        () => `${pick(r, CLIENTS)} 往來信件 ${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `螢幕擷取畫面 ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: '桌面', files: ['展場平面圖.pdf', '封面照片.jpg', '待辦.docx'] },
    downloads: { title: '下載', files: ['arke-setup.zip', '月報.xlsx', 'IMG_2041.jpg', '訪談 07.mp3'] },
    documents: {
      title: '文件',
      files: ['合約 禾光網站（已簽）.pdf', '企劃 初稿.docx', '2026 年 12 月 收支.xlsx', 'theme.json'],
    },
    design: { title: '設計稿', files: ['首頁 v3.png', '首頁 v2.png', '字體說明.pdf', '素材.zip'] },
  },
  places: [
    { label: '照片', share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\照片\\${year}\\${month}` },
    {
      label: '文件',
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        const subject = ['發票', '合約', '會議紀錄', '說明書'].find((s) => name.startsWith(s));
        return `C:\\Users\\iris\\Documents\\${subject ?? year}`;
      },
    },
    {
      label: '專案',
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\專案\\${year}\\${pick(r, CLIENTS)}${pick(r, WORK)}`,
    },
    {
      label: '程式碼',
      share: 15,
      kinds: ['code'],
      folder: (r) => `D:\\程式碼\\${pick(r, ['blog', 'shop', 'tools', 'player'])}\\${pick(r, ['src', 'src', 'tests'])}`,
    },
    {
      label: '下載',
      share: 9,
      kinds: ['archive', 'pdf', 'photo', 'audio', 'sheet'],
      folder: () => 'C:\\Users\\iris\\Downloads',
    },
    { label: '音樂', share: 7, kinds: ['audio'], folder: (r) => `D:\\音樂\\${pick(r, CLIENTS)}` },
    { label: '備份', share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\備份\\${year}` },
    {
      label: 'NAS',
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\共用\\${pick(r, ['行政', '業務', '設計'])}`,
    },
    { label: '桌面', share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
