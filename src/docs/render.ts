import { Marked } from 'marked';

interface Section {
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

const idOf = (title: string) => title.replace(/\s+/g, '-');

const marked = new Marked({
  renderer: {
    heading({ tokens, depth, text }) {
      return `<h${depth} id="${idOf(text)}">${this.parser.parseInline(tokens)}</h${depth}>`;
    },
  },
});

/** Turns a page into HTML. Our own files only: nothing in them is made harmless. */
export function renderPage(markdown: string): Page {
  const tokens = marked.lexer(markdown);
  const [first, ...rest] = tokens;
  if (first.type !== 'heading' || first.depth !== 1) throw new Error('a page starts with its title');
  const start = rest.findIndex((token) => token.type === 'heading');
  const cut = start < 0 ? rest.length : start;
  const intro = rest.slice(0, cut);
  const sections = rest.flatMap((token) =>
    token.type === 'heading' && token.depth === 2
      ? [{ id: idOf(token.text as string), title: (token.text as string).replaceAll('`', '') }]
      : [],
  );
  const html = marked.parser(intro);
  return {
    title: first.text as string,
    intro: html,
    body: marked.parser(rest.slice(cut)),
    summary: html.replace(/<[^>]+>/g, '').trim(),
    sections,
  };
}
