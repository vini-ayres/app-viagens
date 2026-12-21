import { useCallback } from 'react';

import type { NewTripInput, Trip } from '@/models';
import { Collections, deleteTrip, getTrip, updateTrip } from '@/storage';

import { useLiveQuery } from './use-live-query';

const COLLECTIONS = [Collections.trips];

export function useTrip(tripId: string) {
  const fetchTrip = useCallback(() => getTrip(tripId), [tripId]);
  const { data, isLoading } = useLiveQuery<Trip | undefined>(COLLECTIONS, fetchTrip, undefined);

  const editTrip = useCallback(
    (updates: Partial<NewTripInput>) => updateTrip(tripId, updates),
    [tripId]
  );
  const removeTrip = useCallback(() => deleteTrip(tripId), [tripId]);

  return { trip: data, isLoading, editTrip, removeTrip };
}
