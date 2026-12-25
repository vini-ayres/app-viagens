import { toIsoDate } from './dates';

export type TripStatus = { label: string; color: string };

/** Status derived only from the trip dates (no extra field in the model). */
export function getTripStatus(trip: { startDate: string; endDate: string }): TripStatus {
  const today = toIsoDate(new Date());
  if (trip.endDate < today) return { label: 'Concluída', color: '#1F9254' };
  if (trip.startDate <= today) return { label: 'Em andamento', color: '#D97C32' };
  return { label: 'Planejando', color: '#2BC0D9' };
}
