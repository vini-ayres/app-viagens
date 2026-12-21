import type { NewTripDocumentInput, TripDocument } from "@/models";
import { generateId } from "@/utils/id";
import { nowIso } from "@/utils/dates";
import { readCollection, writeCollection } from "./asyncStorageClient";
import { deleteVaultFile } from "./fileStorage";

const COLLECTION_KEY = "documents";

export async function listDocumentsByTrip(tripId: string): Promise<TripDocument[]> {
  const documents = await readCollection<TripDocument>(COLLECTION_KEY);
  return documents.filter((document) => document.tripId === tripId);
}

export async function addDocument(input: NewTripDocumentInput): Promise<TripDocument> {
  const documents = await readCollection<TripDocument>(COLLECTION_KEY);
  const document: TripDocument = {
    id: generateId(),
    importedAt: nowIso(),
    ...input,
  };
  await writeCollection(COLLECTION_KEY, [...documents, document]);
  return document;
}

export async function removeDocument(documentId: string): Promise<void> {
  const documents = await readCollection<TripDocument>(COLLECTION_KEY);
  const target = documents.find((document) => document.id === documentId);
  if (target) {
    deleteVaultFile(target.localUri);
  }
  await writeCollection(
    COLLECTION_KEY,
    documents.filter((document) => document.id !== documentId)
  );
}
