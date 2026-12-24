import type { NameBook } from '@/home/names';
import { pick, whole } from '@/home/random';

const CLIENTS = [
  'Aroeira',
  'Maré Baixa',
  'Jatobá',
  'Vaga-lume',
  'Sabiá',
  'Pé de Serra',
  'Cajueiro',
  'Vereda',
  'Quintal',
  'Ladeira',
];
const WORK = ['logotipo', 'proposta', 'site', 'casamento', 'exposição', 'catálogo', 'vitrine', 'vídeo'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];
/** How the names of some files start, and the folder these files are in. */
const SUBJECTS = { Nota: 'Notas fiscais', Contrato: 'Contratos', Ata: 'Atas', Manual: 'Manuais' };

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `Nota fiscal ${year}-${month} ${pick(r, CLIENTS)}`,
        () => `Contrato ${pick(r, CLIENTS)} ${pick(r, WORK)} (assinado)`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} orçamento v${1 + whole(r, 5)}`,
        () => `Manual ${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)} ${pick(r, WORK)} backup ${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `Despesas ${year}-${month}`,
        () => `Notas fiscais ${year}-${month}`,
        () => `Pedidos ${pick(r, CLIENTS)} ${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `Gravação ${year}-${month}-${day}`,
        () => `Entrevista ${pick(r, CLIENTS)} ${1 + whole(r, 40)}`,
        () => `Faixa ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `Ata de reunião ${year}-${month}-${day}`,
        () => `Rascunho ${pick(r, WORK)} ${pick(r, CLIENTS)}`,
        () => `Carta ${pick(r, CLIENTS)} ${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `Captura de tela ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: 'Área de Trabalho', files: ['Planta do estande.pdf', 'Foto de capa.jpg', 'Pendências.docx'] },
    downloads: {
      title: 'Downloads',
      files: ['arke-setup.zip', 'Relatório mensal.xlsx', 'IMG_2041.jpg', 'Entrevista 07.mp3'],
    },
    documents: {
      title: 'Documentos',
      files: ['Contrato Aroeira site (assinado).pdf', 'Rascunho proposta.docx', 'Despesas 2026-12.xlsx', 'theme.json'],
    },
    design: { title: 'Design', files: ['Home v3.png', 'Home v2.png', 'Notas sobre fontes.pdf', 'Materiais.zip'] },
    trip: { title: 'Kyoto 2026-11', files: ['DSC02417.jpg', 'DSC02431.jpg', 'DSC02466.jpg', 'Roteiro.pdf'] },
    family: { title: 'Família', files: ['IMG_0815.jpg', 'IMG_0816.jpg', 'Bolo de aniversário.jpg', 'Formatura.jpg'] },
    recipes: { title: 'Receitas', files: ['Feijoada.docx', 'Pão de queijo (vó).pdf', 'Lista de compras.xlsx'] },
  },
  places: [
    { share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\Fotos\\${year}\\${month}` },
    {
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        const subject = Object.entries(SUBJECTS).find(([start]) => name.startsWith(start));
        return `C:\\Users\\iris\\Documents\\${subject ? subject[1] : year}`;
      },
    },
    {
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\Projetos\\${year}\\${pick(r, CLIENTS)} ${pick(r, WORK)}`,
    },
    {
      share: 15,
      kinds: ['code'],
      folder: (r) => `D:\\Código\\${pick(r, ['blog', 'shop', 'tools', 'player'])}\\${pick(r, ['src', 'src', 'tests'])}`,
    },
    {
      share: 9,
      kinds: ['archive', 'pdf', 'photo', 'audio', 'sheet'],
      folder: () => 'C:\\Users\\iris\\Downloads',
    },
    { share: 7, kinds: ['audio'], folder: (r) => `D:\\Músicas\\${pick(r, CLIENTS)}` },
    { share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\Backup\\${year}` },
    {
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\Compartilhado\\${pick(r, ['Administrativo', 'Comercial', 'Design'])}`,
    },
    { share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
