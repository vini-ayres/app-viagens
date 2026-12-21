import { useCallback, useEffect, useState } from 'react';

import type { NewTripInput, Trip } from '@/models';
import { deleteTrip, getTrip, updateTrip } from '@/storage';

export function useTrip(tripId: string) {
  const [trip, setTrip] = useState<Trip | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    setTrip(await getTrip(tripId));
  }, [tripId]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const found = await getTrip(tripId);
      if (isMounted) {
        setTrip(found);
        setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [tripId]);

  const editTrip = useCallback(
    async (updates: Partial<NewTripInput>) => {
      const updated = await updateTrip(tripId, updates);
      setTrip(updated);
      return updated;
    },
    [tripId]
  );

  const removeTrip = useCallback(async () => {
    await deleteTrip(tripId);
  }, [tripId]);

  return { trip, isLoading, editTrip, removeTrip, reload };
}
