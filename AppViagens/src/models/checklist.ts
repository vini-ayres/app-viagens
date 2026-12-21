export type ChecklistCategory =
  | "documentos"
  | "bagagem"
  | "antes_de_viajar"
  | "outro";

export type ChecklistItem = {
  id: string;
  tripId: string;
  label: string;
  isDone: boolean;
  category: ChecklistCategory;
  order: number;
};

export type NewChecklistItemInput = Pick<
  ChecklistItem,
  "tripId" | "label" | "category"
>;
