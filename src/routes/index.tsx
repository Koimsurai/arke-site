import { createFileRoute } from '@tanstack/react-router';
import { Hero } from '@/home/Hero';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  return (
    <main>
      <Hero />
    </main>
  );
}
