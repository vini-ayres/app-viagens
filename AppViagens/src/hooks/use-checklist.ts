import { useCallback } from 'react';

import { assignOrder } from '@/utils/reorder';
import type { ChecklistCategory, ChecklistItem } from '@/models';
import {
  addChecklistItem,
  Collections,
  listChecklistByTrip,
  removeChecklistItem,
  reorderChecklistItems,
  toggleChecklistItem,
} from '@/storage';

import { useLiveQuery } from './use-live-query';

const COLLECTIONS = [Collections.checklist];
const EMPTY: ChecklistItem[] = [];

export function useChecklist(tripId: string) {
  const fetchItems = useCallback(() => listChecklistByTrip(tripId), [tripId]);
  const { data, setData, isLoading } = useLiveQuery(COLLECTIONS, fetchItems, EMPTY);

  const addItem = useCallback(
    async (label: string, category: ChecklistCategory) => {
      await addChecklistItem({ tripId, label, category });
    },
    [tripId]
  );

  /** Applies the new order to the screen right away, then saves it. */
  const reorderItems = useCallback(
    async (orderedIds: string[]) => {
      setData((current) => assignOrder(current, orderedIds).sort((a, b) => a.order - b.order));
      await reorderChecklistItems(orderedIds);
    },
    [setData]
  );

  return {
    items: data,
    reorderItems,
    isLoading,
    addItem,
    toggleItem: toggleChecklistItem,
    deleteItem: removeChecklistItem,
  };
}
