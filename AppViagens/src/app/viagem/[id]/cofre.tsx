import { SymbolView } from 'expo-symbols';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryPills } from '@/components/category-pills';
import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DOCUMENT_CATEGORY_LABEL, DOCUMENT_CATEGORY_OPTIONS } from '@/constants/categories';
import { Spacing } from '@/constants/theme';
import { useDocuments } from '@/hooks/use-documents';
import { useTheme } from '@/hooks/use-theme';
import type { DocumentCategory, TripDocument } from '@/models';
import { formatDateBR } from '@/utils/dates';

export default function DocumentVaultScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { documents, isLoading, importDocument, openDocument, deleteDocument } = useDocuments(id);
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory>('outro');
  const theme = useTheme();

  function handleDelete(document: TripDocument) {
    Alert.alert('Excluir documento', `Excluir "${document.name}" do cofre?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => deleteDocument(document.id) },
    ]);
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedView style={styles.header}>
          <ThemedText type="subtitle">Cofre de Documentos</ThemedText>
        </ThemedView>

        <ThemedView style={styles.importSection}>
          <CategoryPills
            options={DOCUMENT_CATEGORY_OPTIONS}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />
          <PrimaryButton label="Importar arquivo" onPress={() => importDocument(selectedCategory)} />
        </ThemedView>

        {!isLoading && documents.length === 0 && (
          <ThemedView style={styles.emptyState}>
            <ThemedText themeColor="textSecondary">
              Nenhum documento importado ainda. Importe passagens, reservas, seguro ou outros
              arquivos da viagem.
            </ThemedText>
          </ThemedView>
        )}

        <FlatList
          data={documents}
          keyExtractor={(document) => document.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable onPress={() => openDocument(item)}>
              {({ pressed }) => (
                <ThemedView
                  type="backgroundElement"
                  style={[styles.card, pressed && styles.cardPressed]}>
                  <View style={styles.cardInfo}>
                    <ThemedText type="smallBold">{item.name}</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {DOCUMENT_CATEGORY_LABEL[item.category]} · {formatFileSize(item.sizeBytes)} ·{' '}
                      {formatDateBR(item.importedAt.slice(0, 10))}
                    </ThemedText>
                  </View>
                  <Pressable onPress={() => handleDelete(item)} hitSlop={8}>
                    <SymbolView
                      name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                      size={18}
                      tintColor={theme.textSecondary}
                    />
                  </Pressable>
                </ThemedView>
              )}
            </Pressable>
          )}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },
  importSection: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    gap: Spacing.three,
  },
  emptyState: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  list: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
    paddingBottom: Spacing.six,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
  cardPressed: {
    opacity: 0.7,
  },
  cardInfo: {
    gap: Spacing.half,
    flexShrink: 1,
  },
});
