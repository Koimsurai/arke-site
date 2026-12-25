import { createFileRoute, notFound } from '@tanstack/react-router';
import { MissingPage } from '@/docs/Docs';

/** Every address without a page. The frame of the documentation has all ways to go on from there. */
export const Route = createFileRoute('/$locale/$')({
  loader: () => {
    throw notFound();
  },
  notFoundComponent: MissingPage,
});
