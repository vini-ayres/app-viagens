/**
 * Trips created before the cover-photo feature (or without one set) fall back
 * to a deterministic placeholder photo, so every trip card looks finished
 * without requiring a migration of already-persisted records.
 */
export function getTripCoverUri(trip: { coverImageUri?: string; destination: string }): string {
  if (trip.coverImageUri) return trip.coverImageUri;
  return `https://picsum.photos/seed/${encodeURIComponent(trip.destination)}/800/600`;
}
