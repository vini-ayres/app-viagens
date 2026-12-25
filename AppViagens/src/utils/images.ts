/**
 * The trip's cover photo, or undefined when it has none (cards then show
 * their photo-less fallback layout).
 */
export function getTripCoverUri(trip: { coverImageUri?: string }): string | undefined {
  return trip.coverImageUri || undefined;
}
