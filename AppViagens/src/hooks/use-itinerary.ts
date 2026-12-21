import { useCallback } from 'react';

import type { ItineraryItem, NewItineraryItemInput } from '@/models';
import {
  addItineraryItem,
  Collections,
  listItineraryByTrip,
  removeItineraryItem,
} from '@/storage';

import { useLiveQuery } from './use-live-query';

const COLLECTIONS = [Collections.itinerary];
const EMPTY: ItineraryItem[] = [];

export function useItinerary(tripId: string) {
  const fetchItems = useCallback(() => listItineraryByTrip(tripId), [tripId]);
  const { data, isLoading } = useLiveQuery(COLLECTIONS, fetchItems, EMPTY);

  const addItem = useCallback(
    async (input: Omit<NewItineraryItemInput, 'tripId'>) => {
      await addItineraryItem({ tripId, ...input });
    },
    [tripId]
  );

  return { items: data, isLoading, addItem, deleteItem: removeItineraryItem };
}
