import type { NameBook } from '@/home/names';
import { pick, whole } from '@/home/random';

const CLIENTS = [
  'Salitre',
  'Jacaranda',
  'Colibrí',
  'Valle Alto',
  'Retama',
  'Candil',
  'La Pérgola',
  'Olmeda',
  'Brisa Norte',
  'Tejado Azul',
];
const WORK = ['diseño', 'propuesta', 'web', 'boda', 'exposición', 'catálogo', 'tienda', 'folleto'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];

/** What a file name starts with, and the folder such files are in. */
const SUBJECTS = [
  ['Factura', 'Facturas'],
  ['Contrato', 'Contratos'],
  ['Notas de reunión', 'Reuniones'],
  ['Manual', 'Manuales'],
];

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `Factura ${year}-${month} ${pick(r, CLIENTS)}`,
        () => `Contrato ${pick(r, CLIENTS)} ${pick(r, WORK)} (firmado)`,
        () => `${pick(r, CLIENTS)} - presupuesto ${pick(r, WORK)} v${1 + whole(r, 5)}`,
        () => `Manual ${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)} ${pick(r, WORK)} copia ${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `Gastos ${year}-${month}`,
        () => `Lista de facturas ${year}-${month}`,
        () => `${pick(r, CLIENTS)} pedidos ${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `Grabación ${year}-${month}-${day}`,
        () => `Entrevista ${pick(r, CLIENTS)} ${1 + whole(r, 40)}`,
        () => `Pista ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `Notas de reunión ${year}-${month}-${day}`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} borrador`,
        () => `${pick(r, CLIENTS)} carta ${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `Captura de pantalla ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: 'Escritorio', files: ['Plano del local.pdf', 'Foto de portada.jpg', 'Pendientes.docx'] },
    downloads: {
      title: 'Descargas',
      files: ['arke-setup.zip', 'Informe mensual.xlsx', 'IMG_2041.jpg', 'Entrevista 07.mp3'],
    },
    documents: {
      title: 'Documentos',
      files: ['Contrato Salitre web (firmado).pdf', 'Propuesta borrador.docx', 'Gastos 2026-12.xlsx', 'theme.json'],
    },
    design: { title: 'Diseño', files: ['Portada v3.png', 'Portada v2.png', 'Tipografías.pdf', 'Recursos.zip'] },
    trip: { title: 'Kioto 2026-11', files: ['DSC02417.jpg', 'DSC02431.jpg', 'DSC02466.jpg', 'Itinerario.pdf'] },
    family: { title: 'Familia', files: ['IMG_0815.jpg', 'IMG_0816.jpg', 'Tarta de cumpleaños.jpg', 'Graduación.jpg'] },
    recipes: {
      title: 'Recetas',
      files: ['Tortilla de patatas.docx', 'Croquetas (abuela).pdf', 'Lista de la compra.xlsx'],
    },
  },
  places: [
    { share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\Fotos\\${year}\\${month}` },
    {
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        const subject = SUBJECTS.find(([start]) => name.startsWith(start));
        return `C:\\Users\\iris\\Documents\\${subject ? subject[1] : year}`;
      },
    },
    {
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\Proyectos\\${year}\\${pick(r, CLIENTS)} ${pick(r, WORK)}`,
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
    { share: 7, kinds: ['audio'], folder: (r) => `D:\\Música\\${pick(r, CLIENTS)}` },
    { share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\Copias\\${year}` },
    {
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\Compartido\\${pick(r, ['Administración', 'Ventas', 'Diseño'])}`,
    },
    { share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
