import { createFileRoute, useElementScrollRestoration, useHydrated } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { SiteHeader } from '@/components/SiteHeader';
import { Desk } from '@/desk/Desk';
import { Download } from '@/download/Download';
import { listenUntil } from '@/home/dom';
import { Hero } from '@/home/Hero';
import { prepareHero } from '@/home/scene';
import { textsIn } from '@/i18n/texts';
import { fontFor } from '@/lib/fonts';
import { Search } from '@/search/Search';
import { Speed } from '@/speed/Speed';
import { stageNow } from '@/stage/current';

export const Route = createFileRoute('/$locale/')({
  // The words in the sky, for someone who comes from another page or language.
  loader: ({ context: { locale } }) => {
    if (typeof document !== 'undefined') prepareHero(locale);
    const { nav, hero } = textsIn(locale).common;
    return fontFor(locale, JSON.stringify([nav, hero]));
  },
  component: Home,
});

/** The last two share a bow, which cannot be laid out without its end. */
const Ending = () => (
  <>
    <Desk />
    <Download />
  </>
);

const FURTHER_DOWN = [
  { id: 'speed', Part: Speed },
  { id: 'search', Part: Search },
  { id: 'ending', Part: Ending },
];

function Home() {
  // Nobody who comes here from another page sees more than the first screen at first, and laying out the others would
  // keep the page standing still before it changes. So they follow once the bow has arrived, or when they are wanted.
  const further = useElementScrollRestoration({ getElement: () => window })?.scrollY;
  const hydrated = useHydrated();
  const [there, setThere] = useState(() => (!hydrated || further || location.hash ? FURTHER_DOWN.length : 0));

  useEffect(() => {
    if (there === FURTHER_DOWN.length) return;
    const life = new AbortController();
    const { signal } = life;
    let frame = 0;
    if (there) frame = requestAnimationFrame(() => setThere(there + 1));
    else {
      void stageNow()
        ?.still()
        .then(() => !signal.aborted && setThere(1));
      const listen = listenUntil(signal);
      const all = () => setThere(FURTHER_DOWN.length);
      for (const type of ['scroll', 'wheel', 'touchmove', 'keydown']) listen(window, type, all, { passive: true });
    }
    return () => {
      life.abort();
      cancelAnimationFrame(frame);
    };
  }, [there]);

  return (
    <main>
      <SiteHeader home />
      <Hero />
      {FURTHER_DOWN.slice(0, there).map(({ id, Part }) => (
        <Part key={id} />
      ))}
      {/* Without room for them the scroll bar would come late and push everything aside. */}
      {there < FURTHER_DOWN.length && <div className="h-[300vh]" />}
    </main>
  );
}
