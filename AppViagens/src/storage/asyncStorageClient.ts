import AsyncStorage from "@react-native-async-storage/async-storage";
import { notifyCollectionChanged } from "./changeEmitter";

const KEY_PREFIX = "@appviagens/";

export const Collections = {
  trips: "trips",
  documents: "documents",
  checklist: "checklist",
  itinerary: "itinerary",
} as const;

export async function readCollection<T>(key: string): Promise<T[]> {
  const raw = await AsyncStorage.getItem(KEY_PREFIX + key);
  if (!raw) return [];
  return JSON.parse(raw) as T[];
}

export async function writeCollection<T>(key: string, items: T[]): Promise<void> {
  await AsyncStorage.setItem(KEY_PREFIX + key, JSON.stringify(items));
  notifyCollectionChanged(key);
}

export async function clearCollection(key: string): Promise<void> {
  await AsyncStorage.removeItem(KEY_PREFIX + key);
  notifyCollectionChanged(key);
}

const writeQueues = new Map<string, Promise<unknown>>();

/**
 * Serializes read-modify-write cycles per collection so rapid consecutive
 * mutations (e.g. several checklist toggles) never overwrite each other.
 */
export function updateCollection<T, R>(
  key: string,
  updater: (items: T[]) => [T[], R]
): Promise<R> {
  const previous = writeQueues.get(key) ?? Promise.resolve();
  const run = previous.then(async () => {
    const items = await readCollection<T>(key);
    const [nextItems, result] = updater(items);
    await writeCollection(key, nextItems);
    return result;
  });
  writeQueues.set(
    key,
    run.catch(() => undefined)
  );
  return run;
}

export async function readFlag(name: string): Promise<boolean> {
  return (await AsyncStorage.getItem(KEY_PREFIX + name)) === "1";
}

export async function writeFlag(name: string): Promise<void> {
  await AsyncStorage.setItem(KEY_PREFIX + name, "1");
}
