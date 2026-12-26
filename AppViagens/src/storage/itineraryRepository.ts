import type { ItineraryItem, NewItineraryItemInput } from "@/models";
import { generateId } from "@/utils/id";
import { assignOrder } from "@/utils/reorder";
import { Collections, readCollection, updateCollection } from "./asyncStorageClient";

const COLLECTION_KEY = Collections.itinerary;

export async function listItineraryByTrip(tripId: string): Promise<ItineraryItem[]> {
  const items = await readCollection<ItineraryItem>(COLLECTION_KEY);
  return items
    .filter((item) => item.tripId === tripId)
    .sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order);
}

export function addItineraryItem(input: NewItineraryItemInput): Promise<ItineraryItem> {
  return updateCollection<ItineraryItem, ItineraryItem>(COLLECTION_KEY, (items) => {
    const sameDayItems = items.filter(
      (item) => item.tripId === input.tripId && item.date === input.date
    );
    const item: ItineraryItem = {
      id: generateId(),
      order: sameDayItems.reduce((max, current) => Math.max(max, current.order), -1) + 1,
      ...input,
    };
    return [[...items, item], item];
  });
}

export function updateItineraryItem(
  itemId: string,
  updates: Partial<NewItineraryItemInput>
): Promise<void> {
  return updateCollection<ItineraryItem, void>(COLLECTION_KEY, (items) => [
    items.map((item) => (item.id === itemId ? { ...item, ...updates } : item)),
    undefined,
  ]);
}

export function removeItineraryItem(itemId: string): Promise<void> {
  return updateCollection<ItineraryItem, void>(COLLECTION_KEY, (items) => [
    items.filter((item) => item.id !== itemId),
    undefined,
  ]);
}

export function deleteItineraryByTrip(tripId: string): Promise<void> {
  return updateCollection<ItineraryItem, void>(COLLECTION_KEY, (items) => [
    items.filter((item) => item.tripId !== tripId),
    undefined,
  ]);
}

/** Persists a new order for the given items (ids listed in their new sequence). */
export function reorderItineraryItems(orderedIds: string[]): Promise<void> {
  return updateCollection<ItineraryItem, void>(COLLECTION_KEY, (items) => [
    assignOrder(items, orderedIds),
    undefined,
  ]);
}
