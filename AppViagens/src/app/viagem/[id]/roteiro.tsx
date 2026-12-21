import { SymbolView } from 'expo-symbols';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useItinerary } from '@/hooks/use-itinerary';
import { useTheme } from '@/hooks/use-theme';
import { useTrip } from '@/hooks/use-trip';
import type { ItineraryItem } from '@/models';
import { formatDateBR, listDatesBetween } from '@/utils/dates';

export default function ItineraryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { trip } = useTrip(id);
  const { items, addItem, deleteItem } = useItinerary(id);
  const [openDayDate, setOpenDayDate] = useState<string | null>(null);

  const days = useMemo(() => {
    if (!trip) return [];
    return listDatesBetween(trip.startDate, trip.endDate);
  }, [trip]);

  if (!trip) return null;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedView style={styles.header}>
          <ThemedText type="subtitle">Roteiro Diário</ThemedText>
        </ThemedView>

        <ScrollView contentContainerStyle={styles.list}>
          {days.map((date) => (
            <DaySection
              key={date}
              date={date}
              items={items.filter((item) => item.date === date)}
              isAdding={openDayDate === date}
              onToggleAdd={() => setOpenDayDate((current) => (current === date ? null : date))}
              onDelete={deleteItem}
              onAdd={async (input) => {
                await addItem({ date, ...input });
                setOpenDayDate(null);
              }}
            />
          ))}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function DaySection({
  date,
  items,
  isAdding,
  onToggleAdd,
  onAdd,
  onDelete,
}: {
  date: string;
  items: ItineraryItem[];
  isAdding: boolean;
  onToggleAdd: () => void;
  onAdd: (input: { time?: string; title: string; location?: string; notes?: string }) => Promise<void>;
  onDelete: (itemId: string) => void;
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
    setTime('');
    setTitle('');
    setLocation('');
  }

  return (
    <View style={styles.daySection}>
      <View style={styles.dayHeader}>
        <ThemedText type="smallBold">{formatDateBR(date)}</ThemedText>
        <Pressable onPress={onToggleAdd} hitSlop={8}>
          <SymbolView
            name={{ ios: isAdding ? 'minus.circle' : 'plus.circle', android: 'add_circle', web: 'add_circle' }}
            size={22}
            tintColor="#208AEF"
          />
        </Pressable>
      </View>

      {items.length === 0 && !isAdding && (
        <ThemedText type="small" themeColor="textSecondary">
          Sem itens neste dia.
        </ThemedText>
      )}

      {items.map((item) => (
        <View key={item.id} style={styles.itemRow}>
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
          </View>
          <Pressable onPress={() => onDelete(item.id)} hitSlop={8}>
            <SymbolView
              name={{ ios: 'trash', android: 'delete', web: 'delete' }}
              size={16}
              tintColor={theme.textSecondary}
            />
          </Pressable>
        </View>
      ))}

      {isAdding && (
        <ThemedView type="backgroundElement" style={styles.addForm}>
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
          <PrimaryButton label="Adicionar ao roteiro" onPress={handleAdd} />
        </ThemedView>
      )}
    </View>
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
  list: {
    padding: Spacing.four,
    gap: Spacing.four,
    paddingBottom: Spacing.six,
  },
  daySection: {
    gap: Spacing.two,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemInfo: {
    gap: Spacing.half,
    flexShrink: 1,
  },
  addForm: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  input: {
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
});
