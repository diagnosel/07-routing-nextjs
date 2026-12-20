import axios from 'axios';
import type { Note } from '@/types/note';
import { notehub } from './client';

export async function fetchNoteById(
  id: Note['id'],
  signal?: AbortSignal,
): Promise<Note | null> {
  try {
    const { data } = await notehub.get<Note>(
      `/notes/${encodeURIComponent(id)}`,
      {
        signal,
      },
    );
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404)
      return null;
    throw error;
  }
}
