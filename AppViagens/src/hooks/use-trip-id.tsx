import { createContext, useContext, type PropsWithChildren } from 'react';

const TripIdContext = createContext<string | null>(null);

/**
 * NativeTabs' trigger screens don't reliably resolve the parent `[id]`
 * dynamic segment via useLocalSearchParams on every tab (only the tab that
 * matches the layout's own route does). The layout reads it once and
 * provides it through context so every tab screen gets the same value.
 */
export function TripIdProvider({ id, children }: PropsWithChildren<{ id: string }>) {
  return <TripIdContext.Provider value={id}>{children}</TripIdContext.Provider>;
}

export function useTripId(): string {
  const id = useContext(TripIdContext);
  if (id === null) {
    throw new Error('useTripId must be used within a TripIdProvider');
  }
  return id;
}
