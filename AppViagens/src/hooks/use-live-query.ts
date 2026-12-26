import { useEffect, useState } from 'react';

import { subscribeToCollection } from '@/storage';

/**
 * Runs `fetcher` on mount and again whenever one of the given collections is
 * written to, so every screen showing the same data stays in sync no matter
 * which screen made the change. `fetcher` must be referentially stable
 * (wrap it in useCallback) and `collections` should be a module-level array.
 */
export function useLiveQuery<T>(
  collections: readonly string[],
  fetcher: () => Promise<T>,
  initialValue: T
) {
  const [data, setData] = useState<T>(initialValue);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      const result = await fetcher();
      if (isMounted) {
        setData(result);
        setIsLoading(false);
      }
    };

    load();
    const unsubscribers = collections.map((key) => subscribeToCollection(key, load));

    return () => {
      isMounted = false;
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [collections, fetcher]);

  return { data, setData, isLoading };
}
