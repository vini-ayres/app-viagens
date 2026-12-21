export type ItineraryItem = {
  id: string;
  tripId: string;
  date: string; // ISO date (yyyy-MM-dd) — dia do roteiro
  time?: string; // HH:mm opcional
  title: string;
  location?: string;
  notes?: string;
  order: number;
};

export type NewItineraryItemInput = Pick<
  ItineraryItem,
  "tripId" | "date" | "time" | "title" | "location" | "notes"
>;
