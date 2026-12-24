import type { NameBook } from '@/home/names';
import { pick, whole } from '@/home/random';

const CLIENTS = ['솔바람', '먼산', '하루결', '나무결', '바다빛', '푸른들', '솔방울', '모래톱', '단풍길', '여우비'];
const WORK = ['디자인', '기획안', '웹사이트', '웨딩', '전시', '카탈로그', '매장', '영상'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `세금계산서 ${year}-${month} ${pick(r, CLIENTS)}`,
        () => `계약서 ${pick(r, CLIENTS)} ${pick(r, WORK)} (서명 완료)`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} 견적서 v${1 + whole(r, 5)}`,
        () => `사용 설명서 ${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)} ${pick(r, WORK)} 백업 ${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `${year}년 ${Number(month)}월 정산`,
        () => `세금계산서 목록 ${year}-${month}`,
        () => `${pick(r, CLIENTS)} 주문서 ${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `녹음 ${year}-${month}-${day}`,
        () => `인터뷰 ${pick(r, CLIENTS)} ${1 + whole(r, 40)}`,
        () => `Track ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `회의록 ${year}-${month}-${day}`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} 초안`,
        () => `${pick(r, CLIENTS)} 공문 ${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `스크린샷 ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: '바탕 화면', files: ['전시장 평면도.pdf', '표지 사진.jpg', '할 일.docx'] },
    downloads: { title: '다운로드', files: ['arke-setup.zip', '월간 보고서.xlsx', 'IMG_2041.jpg', '인터뷰 07.mp3'] },
    documents: {
      title: '문서',
      files: ['계약서 솔바람 웹사이트 (서명 완료).pdf', '기획안 초안.docx', '2026년 12월 정산.xlsx', 'theme.json'],
    },
    design: { title: '디자인', files: ['메인 화면 v3.png', '메인 화면 v2.png', '서체 메모.pdf', '소스 모음.zip'] },
    trip: { title: '교토 2026-11', files: ['DSC02417.jpg', 'DSC02431.jpg', 'DSC02466.jpg', '여행 일정.pdf'] },
    family: { title: '가족', files: ['IMG_0815.jpg', 'IMG_0816.jpg', '생일 케이크.jpg', '졸업식.jpg'] },
    recipes: { title: '요리법', files: ['김치찌개.docx', '할머니 만두.pdf', '장보기 목록.xlsx'] },
  },
  places: [
    { share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\사진\\${year}\\${month}` },
    {
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        const subject = ['세금계산서', '계약서', '회의록', '사용 설명서'].find((s) => name.startsWith(s));
        return `C:\\Users\\iris\\Documents\\${subject ?? year}`;
      },
    },
    {
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\프로젝트\\${year}\\${pick(r, CLIENTS)} ${pick(r, WORK)}`,
    },
    {
      share: 15,
      kinds: ['code'],
      folder: (r) => `D:\\코드\\${pick(r, ['blog', 'shop', 'tools', 'player'])}\\${pick(r, ['src', 'src', 'tests'])}`,
    },
    {
      share: 9,
      kinds: ['archive', 'pdf', 'photo', 'audio', 'sheet'],
      folder: () => 'C:\\Users\\iris\\Downloads',
    },
    { share: 7, kinds: ['audio'], folder: (r) => `D:\\음악\\${pick(r, CLIENTS)}` },
    { share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\백업\\${year}` },
    {
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\공유\\${pick(r, ['총무', '영업', '디자인'])}`,
    },
    { share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
