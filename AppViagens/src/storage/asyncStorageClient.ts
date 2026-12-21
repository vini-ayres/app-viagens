import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY_PREFIX = "@appviagens/";

export async function readCollection<T>(key: string): Promise<T[]> {
  const raw = await AsyncStorage.getItem(KEY_PREFIX + key);
  if (!raw) return [];
  return JSON.parse(raw) as T[];
}

export async function writeCollection<T>(key: string, items: T[]): Promise<void> {
  await AsyncStorage.setItem(KEY_PREFIX + key, JSON.stringify(items));
}

export async function clearCollection(key: string): Promise<void> {
  await AsyncStorage.removeItem(KEY_PREFIX + key);
}
