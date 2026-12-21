import { useCallback, useEffect, useState } from 'react';

import type { ItineraryItem, NewItineraryItemInput } from '@/models';
import { addItineraryItem, listItineraryByTrip, removeItineraryItem } from '@/storage';

export function useItinerary(tripId: string) {
  const [items, setItems] = useState<ItineraryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    setItems(await listItineraryByTrip(tripId));
  }, [tripId]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const found = await listItineraryByTrip(tripId);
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
    async (input: Omit<NewItineraryItemInput, 'tripId'>) => {
      await addItineraryItem({ tripId, ...input });
      await reload();
    },
    [tripId, reload]
  );

  const deleteItem = useCallback(
    async (itemId: string) => {
      await removeItineraryItem(itemId);
      await reload();
    },
    [reload]
  );

  return { items, isLoading, addItem, deleteItem };
}
