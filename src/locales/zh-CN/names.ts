import type { NameBook } from '@/home/names';
import { pick, whole } from '@/home/random';

const CLIENTS = ['禾光', '远山', '日常', '木作', '海风', '小满', '青田', '北泽', '松果', '微尘'];
const WORK = ['设计稿', '策划', '网站', '婚礼', '展览', '画册', '店面', '视频'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `发票 ${year}-${month} ${pick(r, CLIENTS)}`,
        () => `合同 ${pick(r, CLIENTS)}${pick(r, WORK)}（已签）`,
        () => `${pick(r, CLIENTS)}${pick(r, WORK)}报价 v${1 + whole(r, 5)}`,
        () => `说明书 ${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)}${pick(r, WORK)} 备份 ${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `${year} 年 ${Number(month)} 月 收支`,
        () => `发票明细 ${year}-${month}`,
        () => `${pick(r, CLIENTS)} 订单 ${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `录音 ${year}-${month}-${day}`,
        () => `采访 ${pick(r, CLIENTS)} ${1 + whole(r, 40)}`,
        () => `Track ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `会议记录 ${year}-${month}-${day}`,
        () => `${pick(r, CLIENTS)}${pick(r, WORK)} 初稿`,
        () => `${pick(r, CLIENTS)} 往来邮件 ${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `屏幕截图 ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: '桌面', files: ['展厅平面图.pdf', '封面照片.jpg', '待办.docx'] },
    downloads: { title: '下载', files: ['arke-setup.zip', '月报.xlsx', 'IMG_2041.jpg', '采访 07.mp3'] },
    documents: {
      title: '文档',
      files: ['合同 禾光网站（已签）.pdf', '策划 初稿.docx', '2026 年 12 月 收支.xlsx', 'theme.json'],
    },
    design: { title: '设计稿', files: ['首页 v3.png', '首页 v2.png', '字体说明.pdf', '素材.zip'] },
    trip: { title: '京都 2026-11', files: ['DSC02417.jpg', 'DSC02431.jpg', 'DSC02466.jpg', '行程.pdf'] },
    family: { title: '家人', files: ['IMG_0815.jpg', 'IMG_0816.jpg', '生日蛋糕.jpg', '毕业典礼.jpg'] },
    recipes: { title: '菜谱', files: ['红烧肉.docx', '外婆的水饺.pdf', '采购清单.xlsx'] },
  },
  places: [
    { share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\照片\\${year}\\${month}` },
    {
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        const subject = ['发票', '合同', '会议记录', '说明书'].find((s) => name.startsWith(s));
        return `C:\\Users\\iris\\Documents\\${subject ?? year}`;
      },
    },
    {
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\项目\\${year}\\${pick(r, CLIENTS)}${pick(r, WORK)}`,
    },
    {
      share: 15,
      kinds: ['code'],
      folder: (r) => `D:\\代码\\${pick(r, ['blog', 'shop', 'tools', 'player'])}\\${pick(r, ['src', 'src', 'tests'])}`,
    },
    {
      share: 9,
      kinds: ['archive', 'pdf', 'photo', 'audio', 'sheet'],
      folder: () => 'C:\\Users\\iris\\Downloads',
    },
    { share: 7, kinds: ['audio'], folder: (r) => `D:\\音乐\\${pick(r, CLIENTS)}` },
    { share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\备份\\${year}` },
    {
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\共享\\${pick(r, ['行政', '业务', '设计'])}`,
    },
    { share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
