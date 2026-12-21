import type { ChecklistItem, NewChecklistItemInput } from "@/models";
import { generateId } from "@/utils/id";
import { readCollection, writeCollection } from "./asyncStorageClient";

const COLLECTION_KEY = "checklist";

export async function listChecklistByTrip(tripId: string): Promise<ChecklistItem[]> {
  const items = await readCollection<ChecklistItem>(COLLECTION_KEY);
  return items
    .filter((item) => item.tripId === tripId)
    .sort((a, b) => a.order - b.order);
}

export async function addChecklistItem(
  input: NewChecklistItemInput
): Promise<ChecklistItem> {
  const items = await readCollection<ChecklistItem>(COLLECTION_KEY);
  const tripItems = items.filter((item) => item.tripId === input.tripId);
  const item: ChecklistItem = {
    id: generateId(),
    isDone: false,
    order: tripItems.length,
    ...input,
  };
  await writeCollection(COLLECTION_KEY, [...items, item]);
  return item;
}

export async function toggleChecklistItem(
  itemId: string
): Promise<ChecklistItem | undefined> {
  const items = await readCollection<ChecklistItem>(COLLECTION_KEY);
  let updatedItem: ChecklistItem | undefined;
  const nextItems = items.map((item) => {
    if (item.id !== itemId) return item;
    updatedItem = { ...item, isDone: !item.isDone };
    return updatedItem;
  });
  await writeCollection(COLLECTION_KEY, nextItems);
  return updatedItem;
}

export async function removeChecklistItem(itemId: string): Promise<void> {
  const items = await readCollection<ChecklistItem>(COLLECTION_KEY);
  await writeCollection(
    COLLECTION_KEY,
    items.filter((item) => item.id !== itemId)
  );
}
