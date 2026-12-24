import type { ReactNode } from 'react';
import { eyePath } from '@/home/geometry';
import './tries.css';

/** The line from the first screen, opened up around a text. It is stretched to the width that there is. */
const FLAT = { width: 260, centreY: 100_024 };
const EYE = { angle: 0, radius: 100_000, half: 78, height: 20, tip: 46 };
/** The rest of the line, up to the eye of the neighbour. */
const LINES = 'M0 24H6M254 24H260';

interface Try {
  id: string;
  label: ReactNode;
  meaning: string;
  onTry: () => void;
}

/** What there is to try below a window: one line that opens around each of them. */
export function Tries({ items, className }: { items: readonly Try[]; className: string }) {
  return (
    <div className={`tries ${className}`}>
      {items.map(({ id, label, meaning, onTry }) => (
        <button key={id} type="button" onClick={onTry}>
          <svg viewBox="0 0 260 48" preserveAspectRatio="none" aria-hidden="true">
            <path className="line" d={LINES} />
            <path className="rim" d={eyePath(FLAT, EYE)} />
            <path className="fill" d={eyePath(FLAT, EYE, 3.4)} />
            {[5.3, 7.2, 9.1].map((inset) => (
              <path key={inset} className="engraved" d={eyePath(FLAT, EYE, inset, true)} />
            ))}
          </svg>
          {label}
          <span>{meaning}</span>
        </button>
      ))}
    </div>
  );
}
