import { createFileRoute } from '@tanstack/react-router';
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
    </main>
  );
}
