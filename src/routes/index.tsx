import { createFileRoute } from '@tanstack/react-router';
import { Hero } from '@/home/Hero';
import { Speed } from '@/speed/Speed';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  return (
    <main>
      <Hero />
      <Speed />
    </main>
  );
}
