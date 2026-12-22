import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated, {
  FadeInDown,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { BottomActionBar } from "@/components/bottom-action-bar";
import { CategoryIconTile } from "@/components/category-icon-tile";
import { EmptyState } from "@/components/empty-state";
import { FocusFade } from "@/components/focus-fade";
import { HomeButton } from "@/components/home-button";
import { ADD_ICON, PrimaryButton } from "@/components/primary-button";
import { ScreenHeader } from "@/components/screen-header";
import { Surface } from "@/components/surface";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import {
  DOCUMENT_CATEGORY_ICON,
  DOCUMENT_CATEGORY_LABEL,
  DOCUMENT_CATEGORY_OPTIONS,
} from "@/constants/categories";
import { Layout } from "@/constants/layout";
import { CategoryTint } from "@/constants/style";
import { Spacing } from "@/constants/theme";
import { useDocuments } from "@/hooks/use-documents";
import { useTheme } from "@/hooks/use-theme";
import { useTripId } from "@/hooks/use-trip-id";
import type { DocumentCategory, TripDocument } from "@/models";
import { formatDateBR } from "@/utils/dates";

export default function DocumentVaultScreen() {
  const id = useTripId();
  const { documents, isLoading, importDocument, deleteDocument } =
    useDocuments(id);
  const [activeCategory, setActiveCategory] = useState<DocumentCategory | null>(
    null,
  );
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

  const totalBytes = documents.reduce(
    (sum, document) => sum + document.sizeBytes,
    0,
  );
  const visibleDocuments = activeCategory
    ? documents.filter((document) => document.category === activeCategory)
    : documents;

  function handleDelete(document: TripDocument) {
    Alert.alert("Excluir documento", `Excluir "${document.name}" do cofre?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: () => deleteDocument(document.id),
      },
    ]);
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <FocusFade>
          <ScreenHeader
            right={<HomeButton />}
            title="Documentos"
            subtitle={
              documents.length > 0
                ? `${documents.length} ${documents.length === 1 ? "arquivo" : "arquivos"} · ${formatFileSize(totalBytes)} salvos no aparelho`
                : "Guardados no aparelho, disponíveis offline"
            }
          />

          <ScrollView
            contentContainerStyle={[styles.content, styles.overlapPad]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.grid}>
              {DOCUMENT_CATEGORY_OPTIONS.map((option, index) => (
                <CategoryIconTile
                  key={option.value}
                  index={index}
                  icon={DOCUMENT_CATEGORY_ICON[option.value]}
                  tint={CategoryTint[option.value]}
                  label={option.label}
                  count={countByCategory[option.value]}
                  selected={activeCategory === option.value}
                  onPress={() =>
                    setActiveCategory((current) =>
                      current === option.value ? null : option.value,
                    )
                  }
                />
              ))}
            </View>

            {!isLoading && visibleDocuments.length === 0 && (
              <EmptyState
                icon={{ ios: "lock.doc", android: "folder", web: "folder" }}
                tint="#B259D9"
                title={
                  activeCategory
                    ? "Nada nesta categoria"
                    : "Seu cofre está vazio"
                }
                subtitle="Importe passagens, reservas, seguro e outros arquivos. Eles ficam guardados no aparelho."
                actionLabel="Adicionar arquivo"
                onAction={() => importDocument(activeCategory ?? "outro")}
              />
            )}

            {visibleDocuments.map((document, index) => (
              <Animated.View
                key={document.id}
                entering={FadeInDown.delay(index * 50).duration(300)}
                exiting={FadeOut.duration(200)}
                layout={LinearTransition}
              >
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: "/visualizar-documento",
                      params: { docId: document.id },
                    })
                  }
                >
                  {({ pressed }) => (
                    <Surface
                      style={[styles.card, pressed && styles.cardPressed]}
                    >
                      <View style={styles.cardInfo}>
                        <ThemedText type="smallBold" numberOfLines={1}>
                          {document.name}
                        </ThemedText>
                        <ThemedText type="small" themeColor="textSecondary">
                          {DOCUMENT_CATEGORY_LABEL[document.category]} ·{" "}
                          {formatFileSize(document.sizeBytes)} ·{" "}
                          {formatDateBR(document.importedAt.slice(0, 10))}
                        </ThemedText>
                      </View>
                      <Pressable
                        onPress={() => handleDelete(document)}
                        hitSlop={12}
                      >
                        <SymbolView
                          name={{
                            ios: "trash",
                            android: "delete",
                            web: "delete",
                          }}
                          size={18}
                          tintColor={theme.textSecondary}
                        />
                      </Pressable>
                    </Surface>
                  )}
                </Pressable>
              </Animated.View>
            ))}
          </ScrollView>

          <BottomActionBar overlap>
            <PrimaryButton
              label="Adicionar Arquivo"
              icon={ADD_ICON}
              fullWidth
              onPress={() => importDocument(activeCategory ?? "outro")}
            />
          </BottomActionBar>
        </FocusFade>
      </SafeAreaView>
    </ThemedView>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes <= 0) return "0 KB";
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
  overlapPad: {
    paddingBottom: Layout.sectionGap + Layout.actionOverlap,
  },
  content: {
    padding: Layout.screenPadding,
    paddingTop: Spacing.two,
    gap: Layout.cardGap,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Layout.cardGap,
    marginBottom: Spacing.two,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.three,
  },
  cardPressed: {
    opacity: 0.7,
  },
  cardInfo: {
    gap: Spacing.half,
    flexShrink: 1,
  },
});
