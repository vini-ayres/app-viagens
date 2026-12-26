/**
 * Applies a new relative order to a subset of items (e.g. one checklist
 * category or one itinerary day) by re-assigning the `order` values that the
 * subset already occupied, so items outside the subset keep their positions.
 * Returns a new array; only the `order` field of subset items changes.
 */
export function assignOrder<T extends { id: string; order: number }>(
  items: T[],
  orderedIds: string[]
): T[] {
  const inSubset = new Set(orderedIds);
  const slots = items
    .filter((item) => inSubset.has(item.id))
    .map((item) => item.order)
    .sort((a, b) => a - b);
  // Legacy data may hold duplicate order values; keep slots strictly increasing.
  for (let i = 1; i < slots.length; i += 1) {
    if (slots[i] <= slots[i - 1]) slots[i] = slots[i - 1] + 1e-6;
  }

  const orderById = new Map(orderedIds.map((id, index) => [id, slots[index]]));
  return items.map((item) => {
    const order = orderById.get(item.id);
    return order === undefined ? item : { ...item, order };
  });
}
