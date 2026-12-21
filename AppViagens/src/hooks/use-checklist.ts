import { useCallback, useEffect, useState } from 'react';

import type { ChecklistCategory, ChecklistItem } from '@/models';
import {
  addChecklistItem,
  listChecklistByTrip,
  removeChecklistItem,
  toggleChecklistItem,
} from '@/storage';

export function useChecklist(tripId: string) {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    setItems(await listChecklistByTrip(tripId));
  }, [tripId]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const found = await listChecklistByTrip(tripId);
      if (isMounted) {
        setItems(found);
        setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [tripId]);

  const addItem = useCallback(
    async (label: string, category: ChecklistCategory) => {
      await addChecklistItem({ tripId, label, category });
      await reload();
    },
    [tripId, reload]
  );

  const toggleItem = useCallback(
    async (itemId: string) => {
      await toggleChecklistItem(itemId);
      await reload();
    },
    [reload]
  );

  const deleteItem = useCallback(
    async (itemId: string) => {
      await removeChecklistItem(itemId);
      await reload();
    },
    [reload]
  );

  return { items, isLoading, addItem, toggleItem, deleteItem };
}
