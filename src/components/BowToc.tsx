import { useEffect, useRef, useState, type RefObject } from 'react';
import { railOf } from './rail';
import './bow-toc.css';

interface TocItem {
  id: string;
  title: string;
  /** Named only when there is room, such as a patch release. */
  minor?: boolean;
}

interface Props {
  label: string;
  items: readonly TocItem[];
  /** The text it goes along with. */
  text: RefObject<HTMLElement | null>;
}

/** Jumps far, glides near: past hundreds of changes there is nothing to see on the way. */
function go(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  const far = Math.abs(section.getBoundingClientRect().top) > 4 * innerHeight;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  section.scrollIntoView({ block: 'start', behavior: far || calm ? 'auto' : 'smooth' });
  history.replaceState(history.state, '', `#${id}`);
}

/** The table of contents: a bow beside the text, see rail.ts. On a phone it stands at the edge and opens a list. */
export function BowToc({ label, items, text }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !text.current) return;
    const life = new AbortController();
    railOf({
      root,
      text: text.current,
      names: [...root.querySelectorAll<HTMLElement>('[data-id]')],
      signal: life.signal,
    });
    return () => life.abort();
  }, [items, text]);

  useEffect(() => {
    if (!open) return;
    const life = new AbortController();
    const { signal } = life;
    document.addEventListener(
      'pointerdown',
      (event) => {
        if (!(event.target instanceof Element && event.target.closest('.bow-toc'))) setOpen(false);
      },
      { signal },
    );
    addEventListener('keydown', (event) => event.key === 'Escape' && setOpen(false), { signal });
    return () => life.abort();
  }, [open]);

  return (
    <div className="bow-toc" ref={rootRef} data-open={open || undefined}>
      <canvas aria-hidden="true" />
      <button
        type="button"
        className="bow-toc-grip"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      />
      <nav aria-label={label}>
        <ol>
          {items.map(({ id, title, minor }) => (
            <li key={id} data-id={id} data-minor={minor ? '' : undefined}>
              <a
                href={`#${id}`}
                onClick={(event) => {
                  event.preventDefault();
                  setOpen(false);
                  go(id);
                }}
              >
                {title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
