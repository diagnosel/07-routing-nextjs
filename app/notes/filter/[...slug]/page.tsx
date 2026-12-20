import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query';
import { fetchNotes } from '@/lib/api';
import { notFound } from 'next/navigation';
import { NOTE_TAGS } from '@/types/note';
import NotesClient from '../../Notes.client';

export const dynamic = 'force-dynamic';

export default async function FilteredNotes({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const [filter] = slug;
  const tag = NOTE_TAGS.find((noteTag) => noteTag === filter);

  if (slug.length !== 1 || (filter !== 'all' && !tag)) {
    notFound();
  }

  const queryClient = new QueryClient();
  const queryKey = ['notes', tag, '', 1];

  await queryClient.prefetchQuery({
    queryKey,
    queryFn: ({ signal }) => fetchNotes({ search: '', page: 1, tag, signal }),
  });

  // Prefetch stores errors instead of throwing them to the route boundary.
  if (queryClient.getQueryState(queryKey)?.status === 'error') {
    throw new Error('Please try again later.');
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient key={filter} tag={tag} />
    </HydrationBoundary>
  );
}
