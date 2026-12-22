import type { NewTripDocumentInput, TripDocument } from "@/models";
import { generateId } from "@/utils/id";
import { nowIso } from "@/utils/dates";
import { Collections, readCollection, updateCollection } from "./asyncStorageClient";
import { deleteVaultFile } from "./fileStorage";

const COLLECTION_KEY = Collections.documents;

export async function listDocumentsByTrip(tripId: string): Promise<TripDocument[]> {
  const documents = await readCollection<TripDocument>(COLLECTION_KEY);
  return documents.filter((document) => document.tripId === tripId);
}

export function addDocument(input: NewTripDocumentInput): Promise<TripDocument> {
  return updateCollection<TripDocument, TripDocument>(COLLECTION_KEY, (documents) => {
    const document: TripDocument = {
      id: generateId(),
      importedAt: nowIso(),
      ...input,
    };
    return [[...documents, document], document];
  });
}

export function removeDocument(documentId: string): Promise<void> {
  return updateCollection<TripDocument, void>(COLLECTION_KEY, (documents) => {
    const target = documents.find((document) => document.id === documentId);
    if (target) deleteVaultFile(target.localUri);
    return [documents.filter((document) => document.id !== documentId), undefined];
  });
}

export function deleteDocumentsByTrip(tripId: string): Promise<void> {
  return updateCollection<TripDocument, void>(COLLECTION_KEY, (documents) => {
    documents
      .filter((document) => document.tripId === tripId)
      .forEach((document) => deleteVaultFile(document.localUri));
    return [documents.filter((document) => document.tripId !== tripId), undefined];
  });
}

export async function getDocument(documentId: string): Promise<TripDocument | undefined> {
  const documents = await readCollection<TripDocument>(COLLECTION_KEY);
  return documents.find((document) => document.id === documentId);
}

export function listAllDocuments(): Promise<TripDocument[]> {
  return readCollection<TripDocument>(COLLECTION_KEY);
}
