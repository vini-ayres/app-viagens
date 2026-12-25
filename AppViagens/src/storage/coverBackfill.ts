import type { Trip } from "@/models";
import { fetchDestinationCover } from "@/utils/destination-cover";

import { readFlag, writeFlag } from "./asyncStorageClient";
import { listTrips, updateTrip } from "./tripsRepository";

const FLAG = "coversBackfilled";
let backfillPromise: Promise<void> | null = null;

async function runBackfill(): Promise<void> {
  if (await readFlag(FLAG)) return;

  const missing = (await listTrips()).filter((trip: Trip) => !trip.coverImageUri);
  let anyFound = missing.length === 0;
  for (const trip of missing) {
    const cover = await fetchDestinationCover(trip.destination);
    if (cover) {
      anyFound = true;
      await updateTrip(trip.id, { coverImageUri: cover });
    }
  }

  // If nothing at all came back we were probably offline: try again on the
  // next launch instead of giving up for good.
  if (anyFound) await writeFlag(FLAG);
}

/**
 * One-time lookup of destination photos for trips saved before smart covers
 * existed. Runs in the background; the list updates live as covers arrive.
 */
export function backfillTripCoversOnce(): Promise<void> {
  backfillPromise ??= runBackfill().catch(() => {
    backfillPromise = null;
  });
  return backfillPromise;
}
