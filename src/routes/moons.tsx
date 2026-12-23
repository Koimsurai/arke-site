import { createFileRoute } from '@tanstack/react-router';
import { Hero } from '@/home/Hero';
import { Speed } from '@/speed/Speed';

/** The other version of the second screen, only here to compare the two. */
export const Route = createFileRoute('/moons')({ component: Home });

function Home() {
  return (
    <main>
      <Hero />
      <Speed />
    </main>
  );
}
