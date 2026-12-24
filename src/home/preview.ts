import type { TFunction } from 'i18next';
import { LANGUAGES, type Locale } from '@/i18n/locales';
import { find } from './dom';
import type { Explorer } from './explorer';
import { counted, escapeHtml, formatSize, formatTime } from './format';
import { folderIcon, kindIcon, largeKindIcon, lineIcon } from './icons';
import { FILE_COUNT, KINDS } from './library';
import { labelOf, type PartId, type SiteFile } from './site-files';

const WIDTH = 240;
const HEIGHT = 150;
const PAPER = '#f1efe9';
const BOW = ['#c9412f', '#d8792c', '#cfa43f', '#5f9a55', '#3f939c', '#4a68c4', '#7a4fa8'];
/** The fonts of the titles, which depend on the language of the page. */
const serif = () => getComputedStyle(document.documentElement).getPropertyValue('--font-serif');

type Pen = CanvasRenderingContext2D;

const bowColor = (k: number) => BOW[Math.min(6, Math.floor(k * 7))];

/** A band of engraved arcs: the bow and the planet in small. */
function arcs(g: Pen, y: number, from: number, to: number, count: number, color: (k: number) => string, seed: number) {
  for (let i = 0; i < count; i++) {
    const k = i / (count - 1);
    g.strokeStyle = color(k);
    for (let a = -2.6; a < -0.5; a += 0.05) {
      const light = 0.5 + 0.5 * Math.sin(i * 2.7 + a * 3 + seed) * Math.cos(i * 0.9 - a * 5);
      g.globalAlpha = 0.25 + 0.75 * light;
      g.lineWidth = 0.4 + 1.3 * light;
      g.beginPath();
      g.arc(WIDTH / 2, y, from + (to - from) * k, a, a + 0.056);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}

function word(g: Pen, text: string, size: number, color = PAPER) {
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `400 ${size}px ${serif()}`;
  const { width } = g.measureText(text);
  if (width > 212) g.font = `400 ${(size * 212) / width}px ${serif()}`;
  g.fillText(text, WIDTH / 2, 76);
  g.textBaseline = 'alphabetic';
}

function eye(g: Pen, height: number, inset: number) {
  g.beginPath();
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 40; i++) {
      const along = side * (i / 20 - 1) * -100;
      const k = Math.min(1, (100 - Math.abs(along)) / 46);
      g.lineTo(WIDTH / 2 + along, 76 + side * Math.max(0, height * k * k * (3 - 2 * k) - inset));
    }
  }
  g.closePath();
}

function starField(g: Pen) {
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(236,234,226,${next() * next() * 0.9 + 0.05})`;
    const size = next() * next() * 1.3 + 0.3;
    g.beginPath();
    g.arc(next() * WIDTH, next() * HEIGHT, size, 0, 7);
    g.fill();
  }
}

function smallWindow(g: Pen) {
  arcs(g, 150, 96, 112, 6, () => '#8d8b85', 2);
  g.fillStyle = '#17181b';
  g.strokeStyle = 'rgba(255,255,255,.35)';
  g.lineWidth = 1;
  g.beginPath();
  g.roundRect(46, 54, 148, 100, 6);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.12)';
  for (let i = 0; i < 5; i++) g.fillRect(92, 72 + i * 13, 88 - ((i * 17) % 40), 4);
  for (let i = 0; i < 4; i++) g.fillRect(56, 72 + i * 13, 24, 4);
}

/** The pane on the right: a picture of what is selected and its details. */
export class Preview {
  private readonly picture: HTMLCanvasElement;
  private readonly large: HTMLElement;

  constructor(
    private readonly root: HTMLElement,
    private readonly t: TFunction,
    private readonly locale: Locale,
    private readonly explorer: Explorer,
    private readonly files: SiteFile[],
  ) {
    this.picture = find<HTMLCanvasElement>(root, '#picture');
    this.large = find(root, '#large-icon');
  }

  show() {
    const { root, t, explorer, locale } = this;
    const { place, selection, only } = explorer;
    const part = place === 'site' ? this.files.find((f) => f === only)?.part : undefined;
    const ordinary = only !== undefined && !part;
    this.picture.hidden = ordinary;
    this.large.hidden = !ordinary;
    if (ordinary) this.large.innerHTML = largeKindIcon(KINDS[only.kind]);
    else this.paint(part ?? (place === 'rainbow' ? 'rainbow' : 'folder'));

    find(root, '#preview-icon').innerHTML = only ? kindIcon(KINDS[only.kind]) : folderIcon;
    find(root, '#preview-name').textContent =
      only?.name ?? (selection.size ? t('window.selectedItems', counted(selection.size, locale)) : explorer.title);

    const size = t('window.columns.size');
    let details: [icon: string, name: string, value: string][];
    if (only) {
      const kind = KINDS[only.kind];
      details = [
        ['page-line', t('window.columns.kind'), t(`kinds.${kind}`)],
        [
          'drive',
          size,
          kind === 'folder' ? t('window.items', counted(FILE_COUNT, locale)) : formatSize(only.size, locale),
        ],
        ['calendar', t('window.columns.time'), formatTime(only.time, locale)],
      ];
    } else if (selection.size) details = [['drive', size, formatSize(explorer.selectedSize, locale)]];
    else {
      details = [
        ['page-line', t('window.columns.kind'), t('window.folderKind')],
        ['drive', t('window.contents'), t('window.items', counted(explorer.length, locale))],
      ];
    }
    find(root, '#details').innerHTML = details
      .map(([icon, name, value]) => `<dt>${lineIcon(icon)}${name}</dt><dd>${escapeHtml(value)}</dd>`)
      .join('');
  }

  private paint(what: PartId | 'folder') {
    const g = this.picture.getContext('2d');
    if (!g) return;
    this.picture.width = WIDTH * 2;
    this.picture.height = HEIGHT * 2;
    g.scale(2, 2);
    const label = (part: PartId) => {
      const file = this.files.find((f) => f.part === part);
      return file ? labelOf(file) : '';
    };
    const pictures: Record<PartId | 'folder', () => void> = {
      title: () => word(g, label('title'), 64),
      tagline: () => word(g, label('tagline'), 19),
      download: () => {
        g.strokeStyle = 'rgba(236,232,220,.6)';
        g.lineWidth = 0.9;
        eye(g, 23, 0);
        g.stroke();
        g.fillStyle = PAPER;
        eye(g, 23, 4);
        g.fill();
        word(g, label('download'), 17, '#241d12');
      },
      nav: () => {
        g.font = `15px ${serif()}`;
        g.textAlign = 'center';
        const names = [this.t('nav.docs'), this.t('nav.changelog'), this.t('nav.download'), 'GitHub'];
        [...names, LANGUAGES[this.locale]].forEach((text, i) => {
          g.fillStyle = `rgba(236,234,226,${0.95 - i * 0.16})`;
          g.fillText(text, WIDTH / 2, 37 + i * 22);
        });
      },
      rainbow: () => arcs(g, 190, 112, 152, 20, bowColor, 1),
      window: () => smallWindow(g),
      night: () => starField(g),
      folder: () => {
        if (!this.files.some((f) => f.part === 'rainbow' && f.gone)) arcs(g, 205, 142, 176, 16, bowColor, 1);
        arcs(g, 205, 92, 106, 7, () => '#e9e6dc', 4);
      },
    };
    pictures[what]();
  }
}
