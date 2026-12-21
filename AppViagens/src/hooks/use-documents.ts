import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { useCallback } from 'react';

import type { DocumentCategory, TripDocument } from '@/models';
import {
  addDocument,
  Collections,
  copyPickedFileToVault,
  listDocumentsByTrip,
  removeDocument,
} from '@/storage';

import { useLiveQuery } from './use-live-query';

const COLLECTIONS = [Collections.documents];
const EMPTY: TripDocument[] = [];

export function useDocuments(tripId: string) {
  const fetchDocuments = useCallback(() => listDocumentsByTrip(tripId), [tripId]);
  const { data, isLoading } = useLiveQuery(COLLECTIONS, fetchDocuments, EMPTY);

  const importDocument = useCallback(
    async (category: DocumentCategory) => {
      const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
      if (result.canceled) return;

      const asset = result.assets[0];
      const localUri = await copyPickedFileToVault(asset.uri, asset.name);
      await addDocument({
        tripId,
        name: asset.name,
        originalFileName: asset.name,
        mimeType: asset.mimeType ?? 'application/octet-stream',
        sizeBytes: asset.size ?? 0,
        localUri,
        category,
      });
    },
    [tripId]
  );

  const openDocument = useCallback(async (document: TripDocument) => {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(document.localUri);
    }
  }, []);

  return {
    documents: data,
    isLoading,
    importDocument,
    openDocument,
    deleteDocument: removeDocument,
  };
}
