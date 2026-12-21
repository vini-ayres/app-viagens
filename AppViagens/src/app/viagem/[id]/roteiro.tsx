import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DayPillSelector } from '@/components/day-pill-selector';
import { PrimaryButton } from '@/components/primary-button';
import { Surface } from '@/components/surface';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useItinerary } from '@/hooks/use-itinerary';
import { useTheme } from '@/hooks/use-theme';
import { useTrip } from '@/hooks/use-trip';
import { useTripId } from '@/hooks/use-trip-id';
import { formatDateBR, listDatesBetween } from '@/utils/dates';

export default function ItineraryScreen() {
  const id = useTripId();
  const { trip } = useTrip(id);
  const { items, addItem, deleteItem } = useItinerary(id);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const theme = useTheme();

  const days = useMemo(() => {
    if (!trip) return [];
    return listDatesBetween(trip.startDate, trip.endDate);
  }, [trip]);

  const activeDate = selectedDate ?? days[0];
  const dayItems = items
    .filter((item) => item.date === activeDate)
    .sort((a, b) => (a.time ?? '').localeCompare(b.time ?? '') || a.order - b.order);

  if (!trip || !activeDate) return null;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedView style={styles.header}>
          <ThemedText type="subtitle">Roteiro Diário</ThemedText>
        </ThemedView>

        <View style={styles.selectorWrapper}>
          <DayPillSelector
            days={days}
            selected={activeDate}
            onSelect={(date) => {
              setSelectedDate(date);
              setIsAdding(false);
            }}
            formatLabel={(date, index) => `Dia ${index + 1} · ${formatDateBR(date).slice(0, 5)}`}
          />
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          {dayItems.length === 0 && !isAdding && (
            <ThemedText themeColor="textSecondary">Sem itens neste dia.</ThemedText>
          )}

          {dayItems.map((item) => (
            <Surface key={item.id} style={styles.itemCard}>
              <View style={styles.itemRow}>
                <View style={styles.itemInfo}>
                  <ThemedText type="smallBold">
                    {item.time ? `${item.time} · ` : ''}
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
                <Pressable onPress={() => deleteItem(item.id)} hitSlop={8}>
                  <SymbolView
                    name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                    size={16}
                    tintColor={theme.textSecondary}
                  />
                </Pressable>
              </View>
            </Surface>
          ))}

          {isAdding && (
            <AddItineraryForm
              onCancel={() => setIsAdding(false)}
              onAdd={async (input) => {
                await addItem({ date: activeDate, ...input });
                setIsAdding(false);
              }}
            />
          )}
        </ScrollView>

        {!isAdding && (
          <ThemedView style={styles.fabWrapper}>
            <PrimaryButton label="Adicionar Etapa" onPress={() => setIsAdding(true)} />
          </ThemedView>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

function AddItineraryForm({
  onAdd,
  onCancel,
}: {
  onAdd: (input: { time?: string; title: string; location?: string; notes?: string }) => Promise<void>;
  onCancel: () => void;
}) {
  const theme = useTheme();
  const [time, setTime] = useState('');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');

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
        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundSelected }]}
      />
      <TextInput
        placeholder="O que vai fazer?"
        placeholderTextColor={theme.textSecondary}
        value={title}
        onChangeText={setTitle}
        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundSelected }]}
      />
      <TextInput
        placeholder="Local (opcional)"
        placeholderTextColor={theme.textSecondary}
        value={location}
        onChangeText={setLocation}
        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundSelected }]}
      />
      <View style={styles.formActions}>
        <PrimaryButton label="Cancelar" variant="secondary" onPress={onCancel} />
        <PrimaryButton label="Adicionar" onPress={handleAdd} />
      </View>
    </Surface>
  );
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
  selectorWrapper: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
  },
  list: {
    padding: Spacing.four,
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.four,
  },
  itemCard: {
    gap: Spacing.half,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  itemInfo: {
    gap: Spacing.half,
    flexShrink: 1,
  },
  addForm: {
    gap: Spacing.two,
  },
  formActions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  input: {
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
  fabWrapper: {
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.three,
  },
});
