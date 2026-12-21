export type Trip = {
  id: string;
  title: string;
  destination: string;
  startDate: string; // ISO date (yyyy-MM-dd)
  endDate: string; // ISO date (yyyy-MM-dd)
  coverImageUri?: string;
  notes?: string;
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
};

export type NewTripInput = Pick<
  Trip,
  "title" | "destination" | "startDate" | "endDate" | "coverImageUri" | "notes"
>;
