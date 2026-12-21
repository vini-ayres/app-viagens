import type { NewTripInput, Trip } from "@/models";
import { generateId } from "@/utils/id";
import { nowIso } from "@/utils/dates";
import { Collections, readCollection, updateCollection } from "./asyncStorageClient";
import { deleteChecklistByTrip } from "./checklistRepository";
import { deleteDocumentsByTrip } from "./documentsRepository";
import { deleteItineraryByTrip } from "./itineraryRepository";

const COLLECTION_KEY = Collections.trips;

export async function listTrips(): Promise<Trip[]> {
  return readCollection<Trip>(COLLECTION_KEY);
}

export async function getTrip(tripId: string): Promise<Trip | undefined> {
  const trips = await listTrips();
  return trips.find((trip) => trip.id === tripId);
}

export function createTrip(input: NewTripInput): Promise<Trip> {
  return updateCollection<Trip, Trip>(COLLECTION_KEY, (trips) => {
    const timestamp = nowIso();
    const trip: Trip = {
      id: generateId(),
      createdAt: timestamp,
      updatedAt: timestamp,
      ...input,
    };
    return [[...trips, trip], trip];
  });
}

export function updateTrip(
  tripId: string,
  updates: Partial<NewTripInput>
): Promise<Trip | undefined> {
  return updateCollection<Trip, Trip | undefined>(COLLECTION_KEY, (trips) => {
    let updatedTrip: Trip | undefined;
    const nextTrips = trips.map((trip) => {
      if (trip.id !== tripId) return trip;
      updatedTrip = { ...trip, ...updates, updatedAt: nowIso() };
      return updatedTrip;
    });
    return [nextTrips, updatedTrip];
  });
}

export async function deleteTrip(tripId: string): Promise<void> {
  await deleteDocumentsByTrip(tripId);
  await deleteChecklistByTrip(tripId);
  await deleteItineraryByTrip(tripId);
  await updateCollection<Trip, void>(COLLECTION_KEY, (trips) => [
    trips.filter((trip) => trip.id !== tripId),
    undefined,
  ]);
}
