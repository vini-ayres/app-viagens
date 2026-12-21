import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { useCallback, useEffect, useState } from 'react';

import type { DocumentCategory, TripDocument } from '@/models';
import { addDocument, copyPickedFileToVault, listDocumentsByTrip, removeDocument } from '@/storage';

export function useDocuments(tripId: string) {
  const [documents, setDocuments] = useState<TripDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    setDocuments(await listDocumentsByTrip(tripId));
  }, [tripId]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const found = await listDocumentsByTrip(tripId);
      if (isMounted) {
        setDocuments(found);
        setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [tripId]);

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
      await reload();
    },
    [tripId, reload]
  );

  const openDocument = useCallback(async (document: TripDocument) => {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(document.localUri);
    }
  }, []);

  const deleteDocument = useCallback(
    async (documentId: string) => {
      await removeDocument(documentId);
      await reload();
    },
    [reload]
  );

  return { documents, isLoading, importDocument, openDocument, deleteDocument };
}
