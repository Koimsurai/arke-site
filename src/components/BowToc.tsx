import { useEffect, useRef, useState, type RefObject } from 'react';
import { stageNow } from '@/stage/current';
import { glideTo } from '@/stage/glide';
import { Rail } from '@/stage/rail';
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
  /** Where the bow stands before the text begins, if the page opens with it. */
  sky?: RefObject<HTMLElement | null>;
  /** Tells where every section begins on the bow, whenever that changes. */
  onPlaces?: (places: ReadonlyMap<string, number>) => void;
}

/** The table of contents: the names beside the bow, see stage/rail.ts. On a phone it opens a list instead. */
export function BowToc({ label, items, text, sky, onPlaces }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<Rail | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const stage = stageNow();
    if (!stage || !rootRef.current || !text.current) return;
    const life = new AbortController();
    const rail = new Rail({
      stage,
      root: rootRef.current,
      text: text.current,
      sky: sky?.current ?? undefined,
      onPlaces,
      signal: life.signal,
    });
    railRef.current = rail;
    stage.enter(rail);
    return () => life.abort();
  }, [text, sky, onPlaces]);

  useEffect(() => railRef.current?.rename(), [items]);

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

  const go = (id: string) => {
    const section = document.getElementById(id);
    if (!section || !text.current) return;
    history.replaceState(history.state, '', `#${id}`);
    void glideTo(section, text.current);
  };

  return (
    <div className="bow-toc" ref={rootRef} data-open={open || undefined}>
      <button
        type="button"
        className="bow-toc-grip"
        aria-label={label}
        aria-expanded={open}
        hidden={!items.length}
        onClick={() => setOpen(!open)}
      />
      <nav aria-label={label} hidden={!items.length}>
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
