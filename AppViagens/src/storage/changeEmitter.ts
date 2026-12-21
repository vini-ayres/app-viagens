type Listener = () => void;

const listeners = new Map<string, Set<Listener>>();

export function subscribeToCollection(key: string, listener: Listener): () => void {
  const set = listeners.get(key) ?? new Set<Listener>();
  set.add(listener);
  listeners.set(key, set);
  return () => {
    set.delete(listener);
  };
}

export function notifyCollectionChanged(key: string): void {
  listeners.get(key)?.forEach((listener) => listener());
}
