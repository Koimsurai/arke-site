import type { NameBook } from '@/home/names';
import { pick, whole } from '@/home/random';

const CLIENTS = ['เมฆขาว', 'ลมทะเล', 'ใบหม่อน', 'ดอกปีบ', 'เรือนไผ่', 'หิ่งห้อย', 'ทุ่งหญ้า', 'ริมคลอง', 'ฝนแรก', 'ลูกสน'];
const WORK = ['งานออกแบบ', 'ข้อเสนอ', 'เว็บไซต์', 'งานแต่ง', 'นิทรรศการ', 'แคตตาล็อก', 'หน้าร้าน', 'วิดีโอ'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `ใบแจ้งหนี้ ${year}-${month} ${pick(r, CLIENTS)}`,
        () => `สัญญา ${pick(r, CLIENTS)} ${pick(r, WORK)} (เซ็นแล้ว)`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} ใบเสนอราคา v${1 + whole(r, 5)}`,
        () => `คู่มือ ${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)} ${pick(r, WORK)} สำรอง ${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `งบประมาณ ${year}-${month}`,
        () => `สรุป ใบแจ้งหนี้ ${year}-${month}`,
        () => `${pick(r, CLIENTS)} ใบสั่งซื้อ ${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `บันทึกเสียง ${year}-${month}-${day}`,
        () => `สัมภาษณ์ ${pick(r, CLIENTS)} ${1 + whole(r, 40)}`,
        () => `แทร็ก ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `บันทึกประชุม ${year}-${month}-${day}`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} ฉบับร่าง`,
        () => `${pick(r, CLIENTS)} จดหมาย ${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `ภาพหน้าจอ ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: 'เดสก์ท็อป', files: ['แปลนร้าน.pdf', 'ภาพปก.jpg', 'สิ่งที่ต้องทำ.docx'] },
    downloads: {
      title: 'ดาวน์โหลด',
      files: ['arke-setup.zip', 'รายงานประจำเดือน.xlsx', 'IMG_2041.jpg', 'สัมภาษณ์ 07.mp3'],
    },
    documents: {
      title: 'เอกสาร',
      files: ['สัญญา เมฆขาว เว็บไซต์ (เซ็นแล้ว).pdf', 'ข้อเสนอ ฉบับร่าง.docx', 'งบประมาณ 2026-12.xlsx', 'theme.json'],
    },
    design: { title: 'งานออกแบบ', files: ['หน้าแรก v3.png', 'หน้าแรก v2.png', 'โน้ตเรื่องฟอนต์.pdf', 'ไฟล์ประกอบ.zip'] },
    trip: { title: 'เกียวโต 2026-11', files: ['DSC02417.jpg', 'DSC02431.jpg', 'DSC02466.jpg', 'แผนเที่ยว.pdf'] },
    family: { title: 'ครอบครัว', files: ['IMG_0815.jpg', 'IMG_0816.jpg', 'เค้กวันเกิด.jpg', 'วันรับปริญญา.jpg'] },
    recipes: { title: 'สูตรอาหาร', files: ['ผัดกะเพรา.docx', 'แกงเขียวหวาน (สูตรคุณยาย).pdf', 'รายการซื้อของ.xlsx'] },
  },
  places: [
    { share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\รูปภาพ\\${year}\\${month}` },
    {
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        const subject = ['ใบแจ้งหนี้', 'สัญญา', 'บันทึกประชุม', 'คู่มือ'].find((s) => name.startsWith(s));
        return `C:\\Users\\iris\\Documents\\${subject ?? year}`;
      },
    },
    {
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\โปรเจกต์\\${year}\\${pick(r, CLIENTS)} ${pick(r, WORK)}`,
    },
    {
      share: 15,
      kinds: ['code'],
      folder: (r) => `D:\\โค้ด\\${pick(r, ['blog', 'shop', 'tools', 'player'])}\\${pick(r, ['src', 'src', 'tests'])}`,
    },
    {
      share: 9,
      kinds: ['archive', 'pdf', 'photo', 'audio', 'sheet'],
      folder: () => 'C:\\Users\\iris\\Downloads',
    },
    { share: 7, kinds: ['audio'], folder: (r) => `D:\\เพลง\\${pick(r, CLIENTS)}` },
    { share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\สำรองข้อมูล\\${year}` },
    {
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\ส่วนกลาง\\${pick(r, ['ธุรการ', 'ฝ่ายขาย', 'ออกแบบ'])}`,
    },
    { share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
