import type { ChecklistItem, NewChecklistItemInput } from "@/models";
import { generateId } from "@/utils/id";
import { assignOrder } from "@/utils/reorder";
import { Collections, readCollection, updateCollection } from "./asyncStorageClient";

const COLLECTION_KEY = Collections.checklist;

export function listAllChecklist(): Promise<ChecklistItem[]> {
  return readCollection<ChecklistItem>(COLLECTION_KEY);
}

export async function listChecklistByTrip(tripId: string): Promise<ChecklistItem[]> {
  const items = await readCollection<ChecklistItem>(COLLECTION_KEY);
  return items
    .filter((item) => item.tripId === tripId)
    .sort((a, b) => a.order - b.order);
}

export function addChecklistItem(input: NewChecklistItemInput): Promise<ChecklistItem> {
  return updateCollection<ChecklistItem, ChecklistItem>(COLLECTION_KEY, (items) => {
    const tripItems = items.filter((item) => item.tripId === input.tripId);
    const item: ChecklistItem = {
      id: generateId(),
      isDone: false,
      order: tripItems.reduce((max, current) => Math.max(max, current.order), -1) + 1,
      ...input,
    };
    return [[...items, item], item];
  });
}

export function toggleChecklistItem(itemId: string): Promise<void> {
  return updateCollection<ChecklistItem, void>(COLLECTION_KEY, (items) => [
    items.map((item) => (item.id === itemId ? { ...item, isDone: !item.isDone } : item)),
    undefined,
  ]);
}

export function removeChecklistItem(itemId: string): Promise<void> {
  return updateCollection<ChecklistItem, void>(COLLECTION_KEY, (items) => [
    items.filter((item) => item.id !== itemId),
    undefined,
  ]);
}

export function deleteChecklistByTrip(tripId: string): Promise<void> {
  return updateCollection<ChecklistItem, void>(COLLECTION_KEY, (items) => [
    items.filter((item) => item.tripId !== tripId),
    undefined,
  ]);
}

/** Persists a new order for the given items (ids listed in their new sequence). */
export function reorderChecklistItems(orderedIds: string[]): Promise<void> {
  return updateCollection<ChecklistItem, void>(COLLECTION_KEY, (items) => [
    assignOrder(items, orderedIds),
    undefined,
  ]);
}
