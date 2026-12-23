const FOLDER = 'M30 51H82Q88 51 92 56L100 67H172Q186 67 186 81V184Q186 198 172 198H30Q16 198 16 184V65Q16 51 30 51Z';
const WING =
  'M74 198C106 127.4 143.3 86.1 181.3 69.5C193.6 60.2 200.6 46.8 200.1 24C203.7 50.9 198.2 71.6 183.3 84Q194 77.8 207.7 79.9C208.1 102.6 199.4 112.9 186 117.1Q196.5 115 208 117.1C203.6 133.6 195.9 141.9 186 146V184Q186 198 172 198Z';
const WING_PLACE = 'translate(186 198) scale(1 .9) translate(-186 -198)';

/** Arke's logo as an engraving in one colour, to go with the page. */
export function Mark() {
  return (
    <svg className="mark" viewBox="8 14 210 196" fill="none" aria-hidden="true">
      <defs>
        <clipPath id="mark-folder">
          <path d={FOLDER} />
        </clipPath>
      </defs>
      <g clipPath="url(#mark-folder)" stroke="currentColor">
        {Array.from({ length: 15 }, (_, i) => 60 + i * 10).map((y, i) => (
          <path key={y} strokeWidth={(5.4 - i * 0.28).toFixed(1)} d={`M10 ${y}H190`} />
        ))}
      </g>
      <path d={FOLDER} stroke="currentColor" strokeWidth="6" />
      <path className="mark-gap" d={WING} transform={WING_PLACE} strokeWidth="16" />
      <path d={WING} transform={WING_PLACE} fill="currentColor" />
    </svg>
  );
}
