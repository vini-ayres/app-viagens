import type { ItineraryItem, NewItineraryItemInput } from "@/models";
import { generateId } from "@/utils/id";
import { readCollection, writeCollection } from "./asyncStorageClient";

const COLLECTION_KEY = "itinerary";

export async function listItineraryByTrip(tripId: string): Promise<ItineraryItem[]> {
  const items = await readCollection<ItineraryItem>(COLLECTION_KEY);
  return items
    .filter((item) => item.tripId === tripId)
    .sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order);
}

export async function addItineraryItem(
  input: NewItineraryItemInput
): Promise<ItineraryItem> {
  const items = await readCollection<ItineraryItem>(COLLECTION_KEY);
  const sameDayItems = items.filter(
    (item) => item.tripId === input.tripId && item.date === input.date
  );
  const item: ItineraryItem = {
    id: generateId(),
    order: sameDayItems.length,
    ...input,
  };
  await writeCollection(COLLECTION_KEY, [...items, item]);
  return item;
}

export async function updateItineraryItem(
  itemId: string,
  updates: Partial<NewItineraryItemInput>
): Promise<ItineraryItem | undefined> {
  const items = await readCollection<ItineraryItem>(COLLECTION_KEY);
  let updatedItem: ItineraryItem | undefined;
  const nextItems = items.map((item) => {
    if (item.id !== itemId) return item;
    updatedItem = { ...item, ...updates };
    return updatedItem;
  });
  await writeCollection(COLLECTION_KEY, nextItems);
  return updatedItem;
}

export async function removeItineraryItem(itemId: string): Promise<void> {
  const items = await readCollection<ItineraryItem>(COLLECTION_KEY);
  await writeCollection(
    COLLECTION_KEY,
    items.filter((item) => item.id !== itemId)
  );
}
