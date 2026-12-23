/** A page does not wait longer than this many milliseconds for its letters. */
const PATIENCE = 700;

/**
 * The Chinese font comes in many small pieces. Each one that arrives late makes the browser lay out the whole page
 * again, which can be seen. So the pieces for a text are fetched before the page with it is shown.
 */
export async function fontFor(text: string): Promise<void> {
  if (typeof document === 'undefined') return;
  const letters = [...new Set(text)].join('');
  const late = new Promise((resolve) => {
    setTimeout(resolve, PATIENCE);
  });
  // Without the font the page is still readable.
  await Promise.race([document.fonts.load('500 16px "Noto Serif TC"', letters).catch(() => null), late]);
}
