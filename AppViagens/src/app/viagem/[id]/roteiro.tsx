import { SymbolView } from "expo-symbols";
import { useMemo, useRef, useState } from "react";
import type { ScrollViewInstance } from "react-native";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import Animated, {
  FadeInDown,
  FadeOutUp,
  LinearTransition,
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
import { DayPillSelector } from "@/components/day-pill-selector";
import { EmptyState } from "@/components/empty-state";
import { FocusFade } from "@/components/focus-fade";
import { HomeButton } from "@/components/home-button";
import { ADD_ICON, PrimaryButton } from "@/components/primary-button";
import { ScreenHeader } from "@/components/screen-header";
import { Surface } from "@/components/surface";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Layout } from "@/constants/layout";
import { Radius } from "@/constants/style";
import { Spacing } from "@/constants/theme";
import { useItinerary } from "@/hooks/use-itinerary";
import { useTheme } from "@/hooks/use-theme";
import { useTrip } from "@/hooks/use-trip";
import { useTripId } from "@/hooks/use-trip-id";
import type { ItineraryItem } from "@/models";
import { formatDateBR, listDatesBetween, toIsoDate } from "@/utils/dates";

export default function ItineraryScreen() {
  const id = useTripId();
  const { trip } = useTrip(id);
  const { items, addItem, deleteItem, reorderItems } = useItinerary(id);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);

  const days = useMemo(() => {
    if (!trip) return [];
    return listDatesBetween(trip.startDate, trip.endDate);
  }, [trip]);

  const markedDays = useMemo(
    () => Array.from(new Set(items.map((item) => item.date))),
    [items],
  );

  const activeDate = selectedDate ?? days[0];
  const dayItems = items
    .filter((item) => item.date === activeDate)
    .sort(
      (a, b) => (a.time ?? "").localeCompare(b.time ?? "") || a.order - b.order,
    );

  if (!trip || !activeDate) return null;

  const today = toIsoDate(new Date());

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
              title="Roteiro Diário"
              subtitle={`${items.length} ${items.length === 1 ? "etapa planejada" : "etapas planejadas"}`}
            />

            <View style={styles.selectorWrapper}>
              <DayPillSelector
                days={days}
                selected={activeDate}
                markedDays={markedDays}
                onSelect={(date) => {
                  setSelectedDate(date);
                  setIsAdding(false);
                }}
                formatLabel={(date, index) =>
                  date === today
                    ? "Hoje"
                    : `Dia ${index + 1} · ${formatDateBR(date).slice(0, 5)}`
                }
              />
            </View>

            <ScrollViewContainer
            // The library types its ref as the legacy ScrollView class; at runtime it is the same instance.
            ref={scrollRef as never}
            onContentSizeChange={() => {
              if (isAdding) scrollRef.current?.scrollToEnd({ animated: true });
            }}
              contentContainerStyle={[styles.list, !isAdding && styles.overlapPad]}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {dayItems.length === 0 && !isAdding && (
                <EmptyState
                  icon={{
                    ios: "sun.max",
                    android: "wb_sunny",
                    web: "wb_sunny",
                  }}
                  tint="#D97C32"
                  title="Dia livre"
                  subtitle="Nenhuma etapa planejada para este dia. Que tal adicionar uma?"
                />
              )}

              {dayItems.length > 0 && (
                <NestedReorderableList
                  data={dayItems}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <ItineraryRow item={item} onDelete={() => deleteItem(item.id)} />
                  )}
                  onReorder={({ from, to }: ReorderableListReorderEvent) =>
                    reorderItems(moveItem(dayItems, from, to).map((item) => item.id))
                  }
                  shouldUpdateActiveItem
                  scrollEnabled={false}
                  ItemSeparatorComponent={ItemGap}
                />
              )}

              {isAdding && (
                <Animated.View
                  entering={FadeInDown.duration(250)}
                  exiting={FadeOutUp.duration(200)}
                  layout={LinearTransition}
                >
                  <AddItineraryForm
                    onCancel={() => setIsAdding(false)}
                    onAdd={async (input) => {
                      await addItem({ date: activeDate, ...input });
                      setIsAdding(false);
                    }}
                  />
                </Animated.View>
              )}
            </ScrollViewContainer>

            {!isAdding && (
              <BottomActionBar overlap>
                <PrimaryButton
                  label="Adicionar Etapa"
                  icon={ADD_ICON}
                  fullWidth
                  onPress={() => setIsAdding(true)}
                />
              </BottomActionBar>
            )}
          </KeyboardAvoidingView>
        </FocusFade>
      </SafeAreaView>
    </ThemedView>
  );
}

function ItemGap() {
  return <View style={styles.itemGap} />;
}

function ItineraryRow({ item, onDelete }: { item: ItineraryItem; onDelete: () => void }) {
  const theme = useTheme();
  const isActive = useIsActive();

  return (
    <Surface style={[styles.itemRow, isActive && styles.lifted]}>
      <View style={styles.itemInfo}>
        <ThemedText type="smallBold">
          {item.time ? `${item.time} · ` : ""}
          {item.title}
        </ThemedText>
        {item.location && (
          <ThemedText type="small" themeColor="textSecondary">
            {item.location}
          </ThemedText>
        )}
        {item.notes && (
          <ThemedText type="small" themeColor="textSecondary">
            {item.notes}
          </ThemedText>
        )}
      </View>
      <View style={styles.itemActions}>
        <Pressable onPress={onDelete} hitSlop={12}>
          <SymbolView
            name={{ ios: "trash", android: "delete", web: "delete" }}
            size={16}
            tintColor={theme.textSecondary}
          />
        </Pressable>
        <DragHandle />
      </View>
    </Surface>
  );
}

function AddItineraryForm({
  onAdd,
  onCancel,
}: {
  onAdd: (input: {
    time?: string;
    title: string;
    location?: string;
    notes?: string;
  }) => Promise<void>;
  onCancel: () => void;
}) {
  const theme = useTheme();
  const [time, setTime] = useState("");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const inputStyle = [
    styles.input,
    { color: theme.text, backgroundColor: theme.backgroundSelected },
  ];

  async function handleAdd() {
    if (!title.trim()) return;
    await onAdd({
      time: time.trim() || undefined,
      title: title.trim(),
      location: location.trim() || undefined,
    });
  }

  return (
    <Surface style={styles.addForm}>
      <TextInput
        placeholder="Horário (ex: 14:00)"
        placeholderTextColor={theme.textSecondary}
        value={time}
        onChangeText={setTime}
        style={inputStyle}
      />
      <TextInput
        autoFocus
        placeholder="O que vai fazer?"
        placeholderTextColor={theme.textSecondary}
        value={title}
        onChangeText={setTitle}
        style={inputStyle}
      />
      <TextInput
        placeholder="Local (opcional)"
        placeholderTextColor={theme.textSecondary}
        value={location}
        onChangeText={setLocation}
        style={inputStyle}
      />
      <View style={styles.formActions}>
        <PrimaryButton
          label="Cancelar"
          variant="secondary"
          onPress={onCancel}
        />
        <PrimaryButton label="Adicionar" onPress={handleAdd} />
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  itemGap: {
    height: Spacing.three,
  },
  itemActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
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
  selectorWrapper: {
    paddingHorizontal: Layout.screenPadding,
    paddingVertical: Spacing.two,
  },
  overlapPad: {
    paddingBottom: Layout.sectionGap + Layout.actionOverlap,
  },
  list: {
    padding: Layout.screenPadding,
    gap: Layout.cardGap,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: Spacing.three,
  },
  itemInfo: {
    gap: Spacing.one,
    flexShrink: 1,
  },
  addForm: {
    gap: Spacing.three,
  },
  formActions: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  input: {
    borderRadius: Radius.small,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 16,
  },
});
