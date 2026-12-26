import { useCallback } from 'react';

import { assignOrder } from '@/utils/reorder';
import type { ItineraryItem, NewItineraryItemInput } from '@/models';
import {
  addItineraryItem,
  Collections,
  listItineraryByTrip,
  removeItineraryItem,
  reorderItineraryItems,
} from '@/storage';

import { useLiveQuery } from './use-live-query';

const COLLECTIONS = [Collections.itinerary];
const EMPTY: ItineraryItem[] = [];

export function useItinerary(tripId: string) {
  const fetchItems = useCallback(() => listItineraryByTrip(tripId), [tripId]);
  const { data, setData, isLoading } = useLiveQuery(COLLECTIONS, fetchItems, EMPTY);

  const addItem = useCallback(
    async (input: Omit<NewItineraryItemInput, 'tripId'>) => {
      await addItineraryItem({ tripId, ...input });
    },
    [tripId]
  );

  /** Applies the new order to the screen right away, then saves it. */
  const reorderItems = useCallback(
    async (orderedIds: string[]) => {
      setData((current) => assignOrder(current, orderedIds));
      await reorderItineraryItems(orderedIds);
    },
    [setData]
  );

  return { items: data, isLoading, addItem, reorderItems, deleteItem: removeItineraryItem };
}
