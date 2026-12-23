const MARKUP = /(\*\*.+?\*\*|`[^`]+`)/;

const escaped = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Marks every place where one of the words is. */
export function Marked({ text, words }: { text: string; words: readonly string[] }) {
  if (!words.length) return text;
  // With a group in the pattern, every second part is a match.
  const parts = text.split(new RegExp(`(${words.map(escaped).join('|')})`, 'gi'));
  // eslint-disable-next-line @eslint-react/no-array-index-key -- the parts have nothing else, and no state
  return parts.map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

/** A line of text with the little Markdown changelogs use: bold and code. */
export function Rich({ text, words = [] }: { text: string; words?: readonly string[] }) {
  return text.split(MARKUP).map((part, i) => {
    /* eslint-disable @eslint-react/no-array-index-key -- the same */
    if (!(i % 2)) return <Marked key={i} text={part} words={words} />;
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
    return (
      <b key={i}>
        <Marked text={part.slice(2, -2)} words={words} />
      </b>
    );
    /* eslint-enable @eslint-react/no-array-index-key */
  });
}
