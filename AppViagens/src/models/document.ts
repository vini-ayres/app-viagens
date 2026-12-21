export type DocumentCategory =
  | "passaporte"
  | "reserva"
  | "seguro"
  | "voucher"
  | "outro";

export type TripDocument = {
  id: string;
  tripId: string;
  name: string;
  originalFileName: string;
  mimeType: string;
  sizeBytes: number;
  localUri: string; // caminho no sandbox do app (cópia via expo-file-system)
  category: DocumentCategory;
  importedAt: string; // ISO datetime
};

export type NewTripDocumentInput = Pick<
  TripDocument,
  "tripId" | "name" | "originalFileName" | "mimeType" | "sizeBytes" | "localUri" | "category"
>;
