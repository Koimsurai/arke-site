/** What a page is called and about, for search engines and for link previews. */
export const aboutPage = (title: string, description: string) => [
  { title },
  { name: 'description', content: description },
  { property: 'og:title', content: title },
  { property: 'og:description', content: description },
];
