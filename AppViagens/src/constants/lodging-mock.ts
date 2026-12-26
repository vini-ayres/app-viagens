/**
 * PROTOTYPE ONLY (Etapa 1): fictitious lodging suggestions shown on the trip
 * summary to validate layout. Names, ratings and prices are invented; there is
 * no API, no real offer and no affiliate logic. Replace with real data (or
 * delete this file and the section) when lodging integration is built.
 */
export type LodgingMock = {
  id: string;
  /** Source site name, plain text only (no brand logo). */
  source: string;
  hotel: string;
  rating: string;
  pricePerNight: number;
};

export const LODGING_MOCKS: LodgingMock[] = [
  { id: 'l1', source: 'Booking.com', hotel: 'Hotel Vista Mar', rating: '4,6', pricePerNight: 289 },
  { id: 'l2', source: 'Kayak', hotel: 'Pousada Praça Central', rating: '4,3', pricePerNight: 220 },
  { id: 'l3', source: 'Booking.com', hotel: 'Residência Jardim', rating: '4,8', pricePerNight: 350 },
];
