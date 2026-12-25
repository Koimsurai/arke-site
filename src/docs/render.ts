import { Lexer, Marked, type Token } from 'marked';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';

export interface Section {
  id: string;
  title: string;
}

export interface Page {
  title: string;
  /** HTML: what comes before the first section, and everything after it. */
  intro: string;
  body: string;
  /** The first sentences as plain text, for search engines. */
  summary: string;
  sections: Section[];
}

/** A piece of a page as plain text, for the search. The first one is what comes before the sections, with no id. */
export interface Passage extends Section {
  text: string;
}

const idOf = (title: string) => title.replace(/\s+/g, '-');

const CALLOUT = /^\[!(NOTE|WARNING)\]\s*/;

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/**
 * French has spaces before some signs, and no line may break there. In Polish and Ukrainian no line ends with a word of
 * one letter. The files have ordinary spaces, which can be seen.
 */
function typeset(text: string, locale: Locale): string {
  if (locale === 'fr') {
    return text.replace(/ (?=[;!?])/g, '\u202f').replace(/ (?=[:»%])|(?<=«) |(?<=\d) (?=\d{3}|[KMG]o\b)/g, '\u00a0');
  }
  if (locale !== 'pl' && locale !== 'uk') return text;
  return text.replace(/(?<=(?:^|[\s(„«])\p{L}) |(?<=\d) (?=\d{3}(?!\d)|[KMGКМГ][BБ])/gu, '\u00a0');
}

/** What the HTML has that is not in the page itself. */
export interface Around {
  /** Our own links get it, so the files can say `/docs/search`. */
  locale: Locale;
  /** On the button of a command. */
  copy: string;
}

const writerFor = ({ locale, copy }: Around) =>
  new Marked({
    renderer: {
      text(token) {
        token.text = typeset(token.text, locale);
        return false;
      },
      link({ href, tokens }) {
        if (!href.startsWith('/')) return false;
        return `<a href="/${locale}${encodeURI(href)}">${this.parser.parseInline(tokens)}</a>`;
      },
      heading({ tokens, depth, text }) {
        const id = idOf(text);
        return `<h${depth} id="${id}"><a href="#${id}">${this.parser.parseInline(tokens)}</a></h${depth}>`;
      },
      // A quote that begins with [!NOTE] or [!WARNING], as on GitHub.
      blockquote({ tokens, text }) {
        const kind = CALLOUT.exec(text);
        if (!kind) return `<blockquote>${this.parser.parse(tokens)}</blockquote>`;
        const inside = this.parser.parse(Lexer.lex(text.slice(kind[0].length)));
        return `<div role="note" class="callout ${kind[1].toLowerCase()}">${inside}</div>`;
      },
      // Docs.tsx copies the text when the button is clicked.
      code({ text }) {
        return `<div class="code"><pre><code>${escape(text)}</code></pre><button type="button">${copy}</button></div>`;
      },
      // Wide ones scroll by themselves on a phone.
      table(token) {
        const row = (cells: typeof token.header, tag: string) =>
          `<tr>${cells.map((cell) => `<${tag}>${this.parser.parseInline(cell.tokens)}</${tag}>`).join('')}</tr>`;
        const head = row(token.header, 'th');
        return `<div class="wide"><table><thead>${head}</thead><tbody>${token.rows.map((cells) => row(cells, 'td')).join('')}</tbody></table></div>`;
      },
    },
  });

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };

const plain = (html: string) =>
  html
    .replace(/<button.*?<\/button>/g, ' ')
    .replace(/<\/(?:p|li|td|th|tr|h\d|pre)>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(amp|lt|gt|quot|#39);/g, (_, name: string) => ENTITIES[name])
    .replace(/\s+/g, ' ')
    .trim();

const isSection = (token: Token) => token.type === 'heading' && token.depth === 2;

const sectionOf = (token: Token, locale = DEFAULT_LOCALE): Section => {
  const text = 'text' in token ? String(token.text) : '';
  return { id: idOf(text), title: typeset(text.replaceAll('`', ''), locale) };
};

function read(markdown: string) {
  const [first, ...rest] = Lexer.lex(markdown);
  if (first.type !== 'heading' || first.depth !== 1) throw new Error('a page starts with its title');
  const start = rest.findIndex((token) => token.type === 'heading');
  return { title: String(first.text), rest, cut: start < 0 ? rest.length : start };
}

/** Turns a page into HTML. Our own files only: nothing in them is made harmless. */
export function renderPage(markdown: string, around: Around): Page {
  const { title, rest, cut } = read(markdown);
  const marked = writerFor(around);
  const intro = marked.parser(rest.slice(0, cut));
  return {
    title,
    intro,
    body: marked.parser(rest.slice(cut)),
    summary: plain(intro),
    sections: rest.filter(isSection).map((token) => sectionOf(token, around.locale)),
  };
}

/** Adds a last section with links, each an address after the language and what it says. */
export function withLinks(page: Page, locale: Locale, title: string, links: readonly [string, string][]): Page {
  const id = 'elsewhere';
  const items = links.map(([to, text]) => `<li><a href="/${locale}${encodeURI(to)}">${escape(text)}</a></li>`);
  return {
    ...page,
    body: `${page.body}<h2 id="${id}"><a href="#${id}">${escape(title)}</a></h2><ul>${items.join('')}</ul>`,
    sections: [...page.sections, { id, title }],
  };
}

/** The same page for the search: its sections as plain text, where links and buttons do not show. */
export function passagesOf(markdown: string): Passage[] {
  const { title, rest } = read(markdown);
  const marked = writerFor({ locale: DEFAULT_LOCALE, copy: '' });
  const starts = [0, ...rest.flatMap((token, i) => (isSection(token) ? [i] : []))];
  return starts.map((start, i) => {
    const tokens = rest.slice(start, starts.at(i + 1));
    return i === 0
      ? { id: '', title, text: plain(marked.parser(tokens)) }
      : { ...sectionOf(tokens[0]), text: plain(marked.parser(tokens.slice(1))) };
  });
}
