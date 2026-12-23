import { createFileRoute } from '@tanstack/react-router';
import { Desk } from '@/desk/Desk';
import { Download } from '@/download/Download';
import { Hero } from '@/home/Hero';
import { Search } from '@/search/Search';
import { Speed } from '@/speed/Speed';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  return (
    <main>
      <Hero />
      <Speed />
      <Search />
      <Desk />
      <Download />
    </main>
  );
}
