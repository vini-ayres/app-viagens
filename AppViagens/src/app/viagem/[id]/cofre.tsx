import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryIconTile } from '@/components/category-icon-tile';
import { CategoryPills } from '@/components/category-pills';
import { PrimaryButton } from '@/components/primary-button';
import { Surface } from '@/components/surface';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import {
  DOCUMENT_CATEGORY_ICON,
  DOCUMENT_CATEGORY_LABEL,
  DOCUMENT_CATEGORY_OPTIONS,
} from '@/constants/categories';
import { CategoryTint } from '@/constants/style';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useDocuments } from '@/hooks/use-documents';
import { useTheme } from '@/hooks/use-theme';
import { useTripId } from '@/hooks/use-trip-id';
import type { DocumentCategory, TripDocument } from '@/models';
import { formatDateBR } from '@/utils/dates';

export default function DocumentVaultScreen() {
  const id = useTripId();
  const { documents, isLoading, importDocument, openDocument, deleteDocument } = useDocuments(id);
  const [activeCategory, setActiveCategory] = useState<DocumentCategory | null>(null);
  const theme = useTheme();

  const countByCategory = useMemo(() => {
    const counts: Record<DocumentCategory, number> = {
      passaporte: 0,
      reserva: 0,
      seguro: 0,
      voucher: 0,
      outro: 0,
    };
    for (const document of documents) counts[document.category] += 1;
    return counts;
  }, [documents]);

  const visibleDocuments = activeCategory
    ? documents.filter((document) => document.category === activeCategory)
    : documents;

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
          <ThemedText type="subtitle">Documentos</ThemedText>
        </ThemedView>

        <FlatList
          data={visibleDocuments}
          keyExtractor={(document) => document.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.grid}>
              {DOCUMENT_CATEGORY_OPTIONS.map((option) => (
                <CategoryIconTile
                  key={option.value}
                  icon={DOCUMENT_CATEGORY_ICON[option.value]}
                  tint={CategoryTint[option.value]}
                  label={option.label}
                  count={countByCategory[option.value]}
                  selected={activeCategory === option.value}
                  onPress={() =>
                    setActiveCategory((current) => (current === option.value ? null : option.value))
                  }
                />
              ))}
            </View>
          }
          ListEmptyComponent={
            !isLoading ? (
              <ThemedText themeColor="textSecondary" style={styles.emptyState}>
                {activeCategory
                  ? 'Nenhum documento nessa categoria ainda.'
                  : 'Nenhum documento importado ainda.'}
              </ThemedText>
            ) : undefined
          }
          renderItem={({ item }) => (
            <Pressable onPress={() => openDocument(item)}>
              {({ pressed }) => (
                <Surface style={[styles.card, pressed && styles.cardPressed]}>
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
                </Surface>
              )}
            </Pressable>
          )}
        />

        <ThemedView style={styles.importSection}>
          <CategoryPills
            options={DOCUMENT_CATEGORY_OPTIONS}
            selected={activeCategory ?? 'outro'}
            onSelect={setActiveCategory}
          />
          <PrimaryButton
            label="Adicionar Arquivo"
            onPress={() => importDocument(activeCategory ?? 'outro')}
          />
        </ThemedView>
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
  list: {
    padding: Spacing.four,
    gap: Spacing.two,
    paddingBottom: Spacing.six,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.three,
    marginBottom: Spacing.four,
  },
  emptyState: {
    paddingVertical: Spacing.three,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two,
  },
  cardPressed: {
    opacity: 0.7,
  },
  cardInfo: {
    gap: Spacing.half,
    flexShrink: 1,
  },
  importSection: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    gap: Spacing.three,
  },
});
