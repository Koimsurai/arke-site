import { ErrorComponent, type ErrorComponentProps } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { loadAgain } from '@/lib/again';

/** In the place of a page that cannot be shown. The error is only told if loading the page again did not help. */
export function Broken({ error }: ErrorComponentProps) {
  const [told, setTold] = useState(false);
  useEffect(() => {
    if (loadAgain()) return;
    const frame = requestAnimationFrame(() => setTold(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return told ? <ErrorComponent error={error} /> : null;
}
