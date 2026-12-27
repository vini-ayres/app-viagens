import { todayIso } from './dates';

export type TripPhase = 'planning' | 'ongoing' | 'done';
export type TripStatus = { phase: TripPhase; label: string; color: string };

const STATUS: Record<TripPhase, Omit<TripStatus, 'phase'>> = {
  planning: { label: 'Planejando', color: '#2BC0D9' },
  ongoing: { label: 'Em andamento', color: '#D97C32' },
  done: { label: 'Concluída', color: '#1F9254' },
};

/**
 * The only place that decides a trip's status, from its dates alone:
 * before the start = planning; between start and end (inclusive) = ongoing;
 * after the end = done. `today` is local time and can be injected for tests.
 */
export function getTripStatus(
  trip: { startDate: string; endDate: string },
  today: string = todayIso()
): TripStatus {
  const phase: TripPhase =
    trip.endDate < today ? 'done' : trip.startDate <= today ? 'ongoing' : 'planning';
  return { phase, ...STATUS[phase] };
}
