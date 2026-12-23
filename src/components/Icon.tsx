import { lineIcon } from '@/home/icons';

/** One of Arke's own line icons, inlined so it takes the colour of the text around it. */
export function Icon({ name }: { name: string }) {
  // eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml -- our own SVG files
  return <span className="contents" dangerouslySetInnerHTML={{ __html: lineIcon(name) }} />;
}
