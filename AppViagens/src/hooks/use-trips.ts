import type { Trip } from '@/models';
import { Collections, listTrips, seedIfEmpty } from '@/storage';

import { useLiveQuery } from './use-live-query';

const COLLECTIONS = [Collections.trips];
const EMPTY: Trip[] = [];

async function fetchTrips(): Promise<Trip[]> {
  await seedIfEmpty();
  return listTrips();
}

export function useTrips() {
  const { data, isLoading } = useLiveQuery(COLLECTIONS, fetchTrips, EMPTY);
  return { trips: data, isLoading };
}
