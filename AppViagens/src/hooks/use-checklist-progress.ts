import { useCallback } from 'react';

import { Collections, listAllChecklist } from '@/storage';

import { useLiveQuery } from './use-live-query';

export type ChecklistProgress = { done: number; total: number; ratio: number };

const COLLECTIONS = [Collections.checklist];
const EMPTY: Record<string, ChecklistProgress> = {};

/** Checklist completion for every trip, keyed by trip id. */
export function useChecklistProgress() {
  const fetchProgress = useCallback(async () => {
    const items = await listAllChecklist();
    const byTrip: Record<string, ChecklistProgress> = {};
    for (const item of items) {
      const entry = byTrip[item.tripId] ?? { done: 0, total: 0, ratio: 0 };
      entry.total += 1;
      if (item.isDone) entry.done += 1;
      entry.ratio = entry.done / entry.total;
      byTrip[item.tripId] = entry;
    }
    return byTrip;
  }, []);

  return useLiveQuery(COLLECTIONS, fetchProgress, EMPTY).data;
}
