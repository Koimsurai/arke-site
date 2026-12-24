import type { NameBook } from '@/home/names';
import { pick, whole } from '@/home/random';

const CLIENTS = [
  'Mirabelle',
  'Clairbois',
  'Brindille',
  'Rivebelle',
  'Pommeraie',
  'Grandpré',
  'Capucine',
  'Hirondelle',
  'Tilleul',
  'Montfleur',
];
const WORK = ['maquette', 'logo', 'site web', 'mariage', 'exposition', 'catalogue', 'vitrine', 'vidéo'];
const MODULES = ['index', 'router', 'theme', 'session', 'parse', 'queue', 'layout', 'cache', 'worker', 'schema'];

export const names: NameBook = {
  makers: [
    (r, { year, month }) =>
      pick(r, [
        () => `Facture ${year}-${month} ${pick(r, CLIENTS)}`,
        () => `Contrat ${pick(r, CLIENTS)} ${pick(r, WORK)} (signé)`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} devis v${1 + whole(r, 5)}`,
        () => `Notice ${1000 + whole(r, 9000)}`,
      ])() + '.pdf',
    (r, { year, month, day }) =>
      `${pick(r, CLIENTS)} ${pick(r, WORK)} sauvegarde ${year}${month}${day}.${pick(r, ['zip', '7z', 'zip'])}`,
    (r) =>
      `${pick(r, MODULES)}${pick(r, ['', '-old', '-test', '.min', '-v2', '.spec'])}${whole(r, 400)}.${pick(r, ['ts', 'rs', 'json', 'css', 'py'])}`,
    (r, { year, month }) =>
      pick(r, [
        () => `Budget ${year}-${month}`,
        () => `Factures ${year}-${month}`,
        () => `${pick(r, CLIENTS)} commandes ${100 + whole(r, 900)}`,
      ])() + '.xlsx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `Enregistrement ${year}-${month}-${day}`,
        () => `Interview ${pick(r, CLIENTS)} ${1 + whole(r, 40)}`,
        () => `Piste ${String(1 + whole(r, 40)).padStart(2, '0')} ${pick(r, CLIENTS)}`,
      ])() + pick(r, ['.mp3', '.flac', '.m4a']),
    (r, { year, month, day }) =>
      pick(r, [
        () => `Réunion ${year}-${month}-${day} compte rendu`,
        () => `${pick(r, CLIENTS)} ${pick(r, WORK)} brouillon`,
        () => `${pick(r, CLIENTS)} courrier ${1 + whole(r, 90)}`,
      ])() + '.docx',
    (r, { year, month, day }) =>
      pick(r, [
        () => `IMG_${year}${month}${day}_${100000 + whole(r, 899999)}`,
        () => `DSC0${1000 + whole(r, 8999)}`,
        () => `Capture d'écran ${year}-${month}-${day} ${100000 + whole(r, 130000)}`,
      ])() + pick(r, ['.jpg', '.jpg', '.png']),
  ],
  folders: {
    desktop: { title: 'Bureau', files: ['Plan du stand.pdf', 'Photo de couverture.jpg', 'À faire.docx'] },
    downloads: {
      title: 'Téléchargements',
      files: ['arke-setup.zip', 'Rapport mensuel.xlsx', 'IMG_2041.jpg', 'Interview 07.mp3'],
    },
    documents: {
      title: 'Documents',
      files: ['Contrat Mirabelle site web (signé).pdf', 'Devis brouillon.docx', 'Budget 2026-12.xlsx', 'theme.json'],
    },
    design: { title: 'Maquettes', files: ['Accueil v3.png', 'Accueil v2.png', 'Notes typo.pdf', 'Ressources.zip'] },
    trip: { title: 'Kyoto 2026-11', files: ['DSC02417.jpg', 'DSC02431.jpg', 'DSC02466.jpg', 'Itinéraire.pdf'] },
    family: {
      title: 'Famille',
      files: ['IMG_0815.jpg', 'IMG_0816.jpg', "Gâteau d'anniversaire.jpg", 'Remise des diplômes.jpg'],
    },
    recipes: {
      title: 'Recettes',
      files: ['Tarte aux pommes.docx', 'Blanquette (mamie).pdf', 'Liste de courses.xlsx'],
    },
  },
  places: [
    { share: 24, kinds: ['photo'], folder: (_, { year, month }) => `D:\\Photos\\${year}\\${month}` },
    {
      share: 18,
      kinds: ['pdf', 'pdf', 'doc', 'doc', 'sheet'],
      folder: (_, { year }, name) => {
        const subject = ['Facture', 'Contrat', 'Réunion', 'Notice'].find((s) => name.startsWith(s));
        return `C:\\Users\\iris\\Documents\\${subject ? `${subject}s` : year}`;
      },
    },
    {
      share: 16,
      kinds: ['doc', 'sheet', 'photo', 'pdf'],
      folder: (r, { year }) => `D:\\Projets\\${year}\\${pick(r, CLIENTS)} ${pick(r, WORK)}`,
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
    { share: 7, kinds: ['audio'], folder: (r) => `D:\\Musique\\${pick(r, CLIENTS)}` },
    { share: 6, kinds: ['archive'], folder: (_, { year }) => `E:\\Sauvegarde\\${year}` },
    {
      share: 4,
      kinds: ['doc', 'sheet', 'pdf'],
      folder: (r) => `\\\\NAS\\Partage\\${pick(r, ['Administration', 'Ventes', 'Création'])}`,
    },
    { share: 1, kinds: ['photo', 'doc', 'pdf'], folder: () => 'C:\\Users\\iris\\Desktop' },
  ],
};
