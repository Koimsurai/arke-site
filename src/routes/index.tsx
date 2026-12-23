import { createFileRoute } from '@tanstack/react-router';
import { Hero } from '@/home/Hero';
import { PourScreen } from '@/pour/PourScreen';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  return (
    <main>
      <Hero />
      <PourScreen />
    </main>
  );
}
