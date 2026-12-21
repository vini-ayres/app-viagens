import type { NewTripInput, Trip } from "@/models";
import { generateId } from "@/utils/id";
import { nowIso } from "@/utils/dates";
import { readCollection, writeCollection } from "./asyncStorageClient";

const COLLECTION_KEY = "trips";

export async function listTrips(): Promise<Trip[]> {
  return readCollection<Trip>(COLLECTION_KEY);
}

export async function getTrip(tripId: string): Promise<Trip | undefined> {
  const trips = await listTrips();
  return trips.find((trip) => trip.id === tripId);
}

export async function createTrip(input: NewTripInput): Promise<Trip> {
  const trips = await listTrips();
  const timestamp = nowIso();
  const trip: Trip = {
    id: generateId(),
    createdAt: timestamp,
    updatedAt: timestamp,
    ...input,
  };
  await writeCollection(COLLECTION_KEY, [...trips, trip]);
  return trip;
}

export async function updateTrip(
  tripId: string,
  updates: Partial<NewTripInput>
): Promise<Trip | undefined> {
  const trips = await listTrips();
  let updatedTrip: Trip | undefined;
  const nextTrips = trips.map((trip) => {
    if (trip.id !== tripId) return trip;
    updatedTrip = { ...trip, ...updates, updatedAt: nowIso() };
    return updatedTrip;
  });
  await writeCollection(COLLECTION_KEY, nextTrips);
  return updatedTrip;
}

export async function deleteTrip(tripId: string): Promise<void> {
  const trips = await listTrips();
  await writeCollection(
    COLLECTION_KEY,
    trips.filter((trip) => trip.id !== tripId)
  );
}
