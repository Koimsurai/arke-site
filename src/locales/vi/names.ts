import type { NameBook } from '@/home/names';
import { pick, whole } from '@/home/random';

const CLIENTS = [
  'Nắng',
  'Gió Đồng',
  'Sao Biển',
  'Đồi Chè',
  'Cánh Buồm',
  'Lá Thông',
  'Thềm Rêu',
  'Bến Cũ',
  'Trăng Non',
  'Hạt Dẻ',
];
const WORK = ['thiết kế', 'đề xuất', 'website', 'đám cưới', 'triển lãm', 'catalogue', 'cửa hàng', 'video'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `Hóa đơn ${year}-${month} ${pick(r, CLIENTS)}`,
        () => `Hợp đồng ${pick(r, CLIENTS)} ${pick(r, WORK)} (đã ký)`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} báo giá v${1 + whole(r, 5)}`,
        () => `Hướng dẫn sử dụng ${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)} ${pick(r, WORK)} backup ${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `Thu chi ${year}-${month}`,
        () => `Bảng kê hóa đơn ${year}-${month}`,
        () => `${pick(r, CLIENTS)} đơn hàng ${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `Ghi âm ${year}-${month}-${day}`,
        () => `Phỏng vấn ${pick(r, CLIENTS)} ${1 + whole(r, 40)}`,
        () => `Track ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `Biên bản họp ${year}-${month}-${day}`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} bản nháp`,
        () => `${pick(r, CLIENTS)} công văn ${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `Ảnh chụp màn hình ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: 'Màn hình chính', files: ['Sơ đồ mặt bằng.pdf', 'Ảnh bìa.jpg', 'Việc cần làm.docx'] },
    downloads: {
      title: 'Tải xuống',
      files: ['arke-setup.zip', 'Báo cáo tháng.xlsx', 'IMG_2041.jpg', 'Phỏng vấn 07.mp3'],
    },
    documents: {
      title: 'Tài liệu',
      files: ['Hợp đồng Nắng website (đã ký).pdf', 'Đề xuất bản nháp.docx', 'Thu chi 2026-12.xlsx', 'theme.json'],
    },
    design: { title: 'Thiết kế', files: ['Trang chủ v3.png', 'Trang chủ v2.png', 'Ghi chú font.pdf', 'Tư liệu.zip'] },
    trip: { title: 'Kyoto 2026-11', files: ['DSC02417.jpg', 'DSC02431.jpg', 'DSC02466.jpg', 'Lịch trình.pdf'] },
    family: { title: 'Gia đình', files: ['IMG_0815.jpg', 'IMG_0816.jpg', 'Bánh sinh nhật.jpg', 'Lễ tốt nghiệp.jpg'] },
    recipes: { title: 'Nấu ăn', files: ['Thịt kho.docx', 'Nem rán của bà ngoại.pdf', 'Đồ cần mua.xlsx'] },
  },
  places: [
    { share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\Ảnh\\${year}\\${month}` },
    {
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        const subject = ['Hóa đơn', 'Hợp đồng', 'Biên bản họp', 'Hướng dẫn sử dụng'].find((s) => name.startsWith(s));
        return `C:\\Users\\iris\\Documents\\${subject ?? year}`;
      },
    },
    {
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\Dự án\\${year}\\${pick(r, CLIENTS)} ${pick(r, WORK)}`,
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
    { share: 7, kinds: ['audio'], folder: (r) => `D:\\Nhạc\\${pick(r, CLIENTS)}` },
    { share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\Backup\\${year}` },
    {
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\Dùng chung\\${pick(r, ['Hành chính', 'Kinh doanh', 'Thiết kế'])}`,
    },
    { share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
