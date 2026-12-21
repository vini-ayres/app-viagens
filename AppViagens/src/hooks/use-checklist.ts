import { useCallback } from 'react';

import type { ChecklistCategory, ChecklistItem } from '@/models';
import {
  addChecklistItem,
  Collections,
  listChecklistByTrip,
  removeChecklistItem,
  toggleChecklistItem,
} from '@/storage';

import { useLiveQuery } from './use-live-query';

const COLLECTIONS = [Collections.checklist];
const EMPTY: ChecklistItem[] = [];

export function useChecklist(tripId: string) {
  const fetchItems = useCallback(() => listChecklistByTrip(tripId), [tripId]);
  const { data, isLoading } = useLiveQuery(COLLECTIONS, fetchItems, EMPTY);

  const addItem = useCallback(
    async (label: string, category: ChecklistCategory) => {
      await addChecklistItem({ tripId, label, category });
    },
    [tripId]
  );

  return {
    items: data,
    isLoading,
    addItem,
    toggleItem: toggleChecklistItem,
    deleteItem: removeChecklistItem,
  };
}
