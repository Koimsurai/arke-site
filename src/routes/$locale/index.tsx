import { createFileRoute } from '@tanstack/react-router';
import { SiteHeader } from '@/components/SiteHeader';
import { Desk } from '@/desk/Desk';
import { Download } from '@/download/Download';
import { Hero } from '@/home/Hero';
import { textsIn } from '@/i18n/texts';
import { fontFor } from '@/lib/fonts';
import { Search } from '@/search/Search';
import { Speed } from '@/speed/Speed';

export const Route = createFileRoute('/$locale/')({
  // The words in the sky, for someone who comes from another page or language.
  loader: ({ context: { locale } }) => {
    const { nav, hero } = textsIn(locale).common;
    return fontFor(locale, JSON.stringify([nav, hero]));
  },
  component: Home,
});

function Home() {
  return (
    <main>
      <SiteHeader home />
      <Hero />
      <Speed />
      <Search />
      <Desk />
      <Download />
    </main>
  );
}
