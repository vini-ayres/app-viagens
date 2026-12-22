import { useCallback } from 'react';

import { Collections, listAllDocuments } from '@/storage';

import { useLiveQuery } from './use-live-query';

const COLLECTIONS = [Collections.documents];

/** Number of documents stored in the vault across every trip. */
export function useDocumentCount(): number {
  const fetchCount = useCallback(async () => (await listAllDocuments()).length, []);
  return useLiveQuery(COLLECTIONS, fetchCount, 0).data;
}
