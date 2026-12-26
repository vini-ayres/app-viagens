import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOutUp,
} from "react-native-reanimated";
import {
  NestedReorderableList,
  reorderItems as moveItem,
  ScrollViewContainer,
  useIsActive,
  type ReorderableListReorderEvent,
} from "react-native-reorderable-list";
import { SafeAreaView } from "react-native-safe-area-context";

import { BottomActionBar } from "@/components/bottom-action-bar";
import { DragHandle } from "@/components/drag-handle";
import { CategoryPills } from "@/components/category-pills";
import { EmptyState } from "@/components/empty-state";
import { FocusFade } from "@/components/focus-fade";
import { HomeButton } from "@/components/home-button";
import { ADD_ICON, PrimaryButton } from "@/components/primary-button";
import { ProgressBar } from "@/components/progress-bar";
import { ScreenHeader } from "@/components/screen-header";
import { SegmentedControl } from "@/components/segmented-control";
import { Surface } from "@/components/surface";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { CHECKLIST_CATEGORY_OPTIONS } from "@/constants/categories";
import { Layout } from "@/constants/layout";
import { Brand, Radius } from "@/constants/style";
import { Spacing } from "@/constants/theme";
import { useChecklist } from "@/hooks/use-checklist";
import { useTheme } from "@/hooks/use-theme";
import { useTripId } from "@/hooks/use-trip-id";
import type { ChecklistCategory, ChecklistItem } from "@/models";

type Tab = "todo" | "mala";

const TODO_CATEGORIES = CHECKLIST_CATEGORY_OPTIONS.filter(
  (option) => option.value !== "bagagem",
);

export default function ChecklistScreen() {
  const id = useTripId();
  const { items, isLoading, addItem, toggleItem, deleteItem, reorderItems } =
    useChecklist(id);
  const [tab, setTab] = useState<Tab>("todo");
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState<ChecklistCategory>("documentos");
  const [isAdding, setIsAdding] = useState(false);
  const theme = useTheme();

  const tabItems = useMemo(
    () =>
      items.filter((item) =>
        tab === "mala"
          ? item.category === "bagagem"
          : item.category !== "bagagem",
      ),
    [items, tab],
  );

  const doneCount = tabItems.filter((item) => item.isDone).length;
  const progress = tabItems.length > 0 ? doneCount / tabItems.length : 0;

  const groups = useMemo(() => {
    if (tab === "mala") return [];
    return TODO_CATEGORIES.map((option) => ({
      category: option.value,
      label: option.label,
      items: tabItems.filter((item) => item.category === option.value),
    })).filter((group) => group.items.length > 0);
  }, [tabItems, tab]);

  async function handleAdd() {
    if (!label.trim()) return;
    await addItem(label.trim(), tab === "mala" ? "bagagem" : category);
    setLabel("");
  }

  const renderRow = ({ item }: { item: ChecklistItem }) => (
    <ChecklistRow
      item={item}
      onToggle={() => toggleItem(item.id)}
      onDelete={() => deleteItem(item.id)}
    />
  );

  /** Saves the new order of one list (a category, or the whole packing list). */
  function reorderList(list: ChecklistItem[]) {
    return ({ from, to }: ReorderableListReorderEvent) =>
      reorderItems(moveItem(list, from, to).map((item) => item.id));
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <FocusFade>
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <ScreenHeader
              right={<HomeButton />}
              title="Checklist"
              subtitle={
                tabItems.length > 0
                  ? `${doneCount} de ${tabItems.length} concluídos`
                  : "Organize tudo antes de viajar"
              }
            />

            <View style={styles.segmentWrapper}>
              <SegmentedControl
                options={[
                  { value: "todo", label: "To-Do Pré-Viagem" },
                  { value: "mala", label: "Mala" },
                ]}
                selected={tab}
                onSelect={setTab}
              />
            </View>

            <ScrollViewContainer
              contentContainerStyle={[styles.list, !isAdding && styles.overlapPad]}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Surface style={styles.progressCard}>
                <View style={styles.progressHeader}>
                  <ThemedText type="smallBold">Progresso</ThemedText>
                  <ThemedText type="smallBold" style={{ color: Brand.success }}>
                    {Math.round(progress * 100)}%
                  </ThemedText>
                </View>
                <ProgressBar progress={progress} tint={Brand.success} />
              </Surface>

              {!isLoading && tabItems.length === 0 && (
                <EmptyState
                  icon={
                    tab === "mala"
                      ? { ios: "suitcase", android: "luggage", web: "luggage" }
                      : {
                          ios: "checklist",
                          android: "checklist",
                          web: "checklist",
                        }
                  }
                  tint={tab === "mala" ? "#D97C32" : Brand.success}
                  title="Nada por aqui ainda"
                  subtitle={
                    tab === "mala"
                      ? "Liste o que vai na mala para não esquecer nada."
                      : "Adicione tarefas para se organizar antes da viagem."
                  }
                />
              )}

              {tab === "mala" ? (
                <NestedReorderableList
                  data={tabItems}
                  keyExtractor={(item) => item.id}
                  renderItem={renderRow}
                  onReorder={reorderList(tabItems)}
                  shouldUpdateActiveItem
                  scrollEnabled={false}
                  ItemSeparatorComponent={ItemGap}
                />
              ) : (
                groups.map((group) => (
                  <Animated.View
                    key={group.category}
                    entering={FadeInDown.duration(300)}
                    style={styles.group}
                  >
                    <ThemedText type="small" themeColor="textSecondary">
                      {group.label}
                    </ThemedText>
                    <NestedReorderableList
                      data={group.items}
                      keyExtractor={(item) => item.id}
                      renderItem={renderRow}
                      onReorder={reorderList(group.items)}
                      shouldUpdateActiveItem
                      scrollEnabled={false}
                      ItemSeparatorComponent={ItemGap}
                    />
                  </Animated.View>
                ))
              )}
            </ScrollViewContainer>

            <BottomActionBar overlap={!isAdding}>
              {isAdding && (
                <Animated.View
                  entering={FadeInDown.duration(250)}
                  exiting={FadeOutUp.duration(200)}
                  style={styles.addForm}
                >
                  {tab === "todo" && (
                    <CategoryPills
                      options={TODO_CATEGORIES}
                      selected={category}
                      onSelect={setCategory}
                    />
                  )}
                  <View style={styles.addRow}>
                    <TextInput
                      autoFocus
                      placeholder={
                        tab === "mala" ? "Novo item da mala" : "Nova tarefa"
                      }
                      placeholderTextColor={theme.textSecondary}
                      value={label}
                      onChangeText={setLabel}
                      onSubmitEditing={handleAdd}
                      returnKeyType="done"
                      style={[
                        styles.input,
                        {
                          color: theme.text,
                          backgroundColor: theme.backgroundElement,
                        },
                      ]}
                    />
                    <PrimaryButton label="Salvar" onPress={handleAdd} />
                  </View>
                </Animated.View>
              )}
              <PrimaryButton
                label={isAdding ? "Fechar" : "Adicionar Tarefa"}
                icon={isAdding ? undefined : ADD_ICON}
                variant={isAdding ? "secondary" : "primary"}
                fullWidth
                onPress={() => setIsAdding((current) => !current)}
              />
            </BottomActionBar>
          </KeyboardAvoidingView>
        </FocusFade>
      </SafeAreaView>
    </ThemedView>
  );
}

function ItemGap() {
  return <View style={styles.itemGap} />;
}

function ChecklistRow({
  item,
  onToggle,
  onDelete,
}: {
  item: ChecklistItem;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const theme = useTheme();
  const isActive = useIsActive();

  return (
    <>
      <Surface style={[styles.row, isActive && styles.lifted]}>
        <Pressable style={styles.rowMain} onPress={onToggle}>
          <Animated.View
            key={item.isDone ? "done" : "todo"}
            entering={FadeIn.duration(220)}
          >
            <SymbolView
              name={{
                ios: item.isDone ? "checkmark.circle.fill" : "circle",
                android: item.isDone
                  ? "check_circle"
                  : "radio_button_unchecked",
                web: item.isDone ? "check_circle" : "radio_button_unchecked",
              }}
              size={22}
              tintColor={item.isDone ? Brand.success : theme.textSecondary}
            />
          </Animated.View>
          <ThemedText
            style={[styles.label, item.isDone ? styles.doneLabel : undefined]}
            themeColor={item.isDone ? "textSecondary" : "text"}
          >
            {item.label}
          </ThemedText>
        </Pressable>
        <Pressable onPress={onDelete} hitSlop={12}>
          <SymbolView
            name={{ ios: "trash", android: "delete", web: "delete" }}
            size={16}
            tintColor={theme.textSecondary}
          />
        </Pressable>
        <DragHandle />
      </Surface>
    </>
  );
}

const styles = StyleSheet.create({
  itemGap: {
    height: Spacing.three,
  },
  lifted: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  segmentWrapper: {
    paddingHorizontal: Layout.screenPadding,
    paddingVertical: Layout.cardGap,
  },
  overlapPad: {
    paddingBottom: Layout.sectionGap + Layout.actionOverlap,
  },
  list: {
    paddingHorizontal: Layout.screenPadding,
    paddingBottom: Layout.sectionGap,
    gap: Layout.sectionGap,
  },
  progressCard: {
    gap: Spacing.three,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  group: {
    gap: Spacing.three,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.three,
  },
  rowMain: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    flexShrink: 1,
    flexGrow: 1,
  },
  label: {
    flexShrink: 1,
  },
  doneLabel: {
    textDecorationLine: "line-through",
  },
  addForm: {
    gap: Spacing.three,
  },
  addRow: {
    flexDirection: "row",
    gap: Spacing.two,
    alignItems: "center",
  },
  input: {
    flex: 1,
    borderRadius: Radius.small,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 16,
  },
});
