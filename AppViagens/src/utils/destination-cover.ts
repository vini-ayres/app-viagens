type WikiSearchResponse = {
  query?: {
    pages?: Record<string, { index: number; thumbnail?: { source: string } }>;
  };
};

/**
 * Looks up a representative photo for a destination on Wikipedia (free, no
 * API key). Returns undefined when offline, on timeout, or when the place has
 * no photo, so callers can fall back to the placeholder cover.
 */
export async function fetchDestinationCover(destination: string): Promise<string | undefined> {
  const query = destination.trim();
  if (!query) return undefined;

  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: query,
    gsrlimit: '5',
    prop: 'pageimages',
    piprop: 'thumbnail',
    pithumbsize: '900',
    format: 'json',
    origin: '*',
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(`https://pt.wikipedia.org/w/api.php?${params}`, {
      signal: controller.signal,
    });
    if (!response.ok) return undefined;
    const data = (await response.json()) as WikiSearchResponse;
    const pages = Object.values(data.query?.pages ?? {}).sort((a, b) => a.index - b.index);
    return pages.find((page) => page.thumbnail)?.thumbnail?.source;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timeout);
  }
}
