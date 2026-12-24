import { defineHandler } from 'nitro';
import { CHAPTERS, paramOf } from '../../src/docs/pages';
import { LINKS, RELEASE, SITE } from '../../src/lib/release';
import common from '../../src/locales/en/common.json';
import docs from '../../src/locales/en/docs.json';

const site = `${SITE}/en`;

/** The site in a form assistants read first, see https://llmstxt.org. In English, like all of its links. */
const text = `# Arke

> ${common.meta.description}

The current version is ${RELEASE.version}. The only official places are ${SITE} and ${LINKS.repository}.

${CHAPTERS.map(({ id, pages }) => {
  const links = pages.map(
    (page) => `- [${docs.pages[page]}](${[site, 'docs', paramOf(page)].filter(Boolean).join('/')})`,
  );
  return `## ${docs.chapters[id]}\n\n${links.join('\n')}`;
}).join('\n\n')}

## Releases

- [${common.nav.changelog}](${site}/changelog): ${common.changelog.description}
- [${common.nav.download}](${LINKS.download})
`;

export default defineHandler(() => new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } }));
