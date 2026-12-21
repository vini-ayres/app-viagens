import { useCallback, useEffect, useState } from 'react';

import type { NewTripInput, Trip } from '@/models';
import { createTrip, listTrips, seedIfEmpty } from '@/storage';

export function useTrips() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    setTrips(await listTrips());
  }, []);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      await seedIfEmpty();
      const items = await listTrips();
      if (isMounted) {
        setTrips(items);
        setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const addTrip = useCallback(
    async (input: NewTripInput) => {
      const trip = await createTrip(input);
      await reload();
      return trip;
    },
    [reload]
  );

  return { trips, isLoading, addTrip, reload };
}
