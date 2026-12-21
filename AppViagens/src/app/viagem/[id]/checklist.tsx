import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryPills } from '@/components/category-pills';
import { PrimaryButton } from '@/components/primary-button';
import { ProgressBar } from '@/components/progress-bar';
import { SegmentedControl } from '@/components/segmented-control';
import { Surface } from '@/components/surface';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CHECKLIST_CATEGORY_OPTIONS } from '@/constants/categories';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useChecklist } from '@/hooks/use-checklist';
import { useTheme } from '@/hooks/use-theme';
import { useTripId } from '@/hooks/use-trip-id';
import type { ChecklistCategory, ChecklistItem } from '@/models';

type Tab = 'todo' | 'mala';

const TODO_CATEGORIES = CHECKLIST_CATEGORY_OPTIONS.filter((option) => option.value !== 'bagagem');

export default function ChecklistScreen() {
  const id = useTripId();
  const { items, addItem, toggleItem, deleteItem } = useChecklist(id);
  const [tab, setTab] = useState<Tab>('todo');
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState<ChecklistCategory>('documentos');
  const theme = useTheme();

  const tabItems = useMemo(
    () => items.filter((item) => (tab === 'mala' ? item.category === 'bagagem' : item.category !== 'bagagem')),
    [items, tab]
  );

  const doneCount = tabItems.filter((item) => item.isDone).length;
  const progress = tabItems.length > 0 ? doneCount / tabItems.length : 0;

  const groups = useMemo(() => {
    if (tab === 'mala') return [];
    return TODO_CATEGORIES.map((option) => ({
      category: option.value,
      label: option.label,
      items: tabItems.filter((item) => item.category === option.value),
    })).filter((group) => group.items.length > 0);
  }, [tabItems, tab]);

  async function handleAdd() {
    if (!label.trim()) return;
    await addItem(label.trim(), tab === 'mala' ? 'bagagem' : category);
    setLabel('');
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedView style={styles.header}>
          <ThemedText type="subtitle">Checklist</ThemedText>
        </ThemedView>

        <View style={styles.segmentWrapper}>
          <SegmentedControl
            options={[
              { value: 'todo', label: 'To-Do Pré-Viagem' },
              { value: 'mala', label: 'Mala' },
            ]}
            selected={tab}
            onSelect={setTab}
          />
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          <Surface style={styles.progressCard}>
            <ThemedText type="smallBold">Checklist da viagem</ThemedText>
            <ProgressBar progress={progress} tint="#1F9254" />
            <ThemedText type="small" themeColor="textSecondary">
              {tabItems.length > 0 ? `${Math.round(progress * 100)}% concluído` : 'Nenhum item ainda'}
            </ThemedText>
          </Surface>

          {tab === 'mala' ? (
            <View style={styles.group}>
              {tabItems.map((item) => (
                <ChecklistRow
                  key={item.id}
                  item={item}
                  onToggle={() => toggleItem(item.id)}
                  onDelete={() => deleteItem(item.id)}
                />
              ))}
            </View>
          ) : (
            groups.map((group) => (
              <View key={group.category} style={styles.group}>
                <ThemedText type="small" themeColor="textSecondary">
                  {group.label}
                </ThemedText>
                {group.items.map((item) => (
                  <ChecklistRow
                    key={item.id}
                    item={item}
                    onToggle={() => toggleItem(item.id)}
                    onDelete={() => deleteItem(item.id)}
                  />
                ))}
              </View>
            ))
          )}
        </ScrollView>

        <ThemedView type="backgroundElement" style={styles.addSection}>
          {tab === 'todo' && (
            <CategoryPills options={TODO_CATEGORIES} selected={category} onSelect={setCategory} />
          )}
          <View style={styles.addRow}>
            <TextInput
              placeholder={tab === 'mala' ? 'Novo item da mala' : 'Novo item da checklist'}
              placeholderTextColor={theme.textSecondary}
              value={label}
              onChangeText={setLabel}
              onSubmitEditing={handleAdd}
              style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundSelected }]}
            />
            <PrimaryButton label="Adicionar" onPress={handleAdd} />
          </View>
        </ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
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

  return (
    <View style={styles.row}>
      <Pressable style={styles.rowMain} onPress={onToggle}>
        <SymbolView
          name={{
            ios: item.isDone ? 'checkmark.circle.fill' : 'circle',
            android: item.isDone ? 'check_circle' : 'radio_button_unchecked',
            web: item.isDone ? 'check_circle' : 'radio_button_unchecked',
          }}
          size={20}
          tintColor={item.isDone ? '#1F9254' : theme.textSecondary}
        />
        <ThemedText
          style={item.isDone ? styles.doneLabel : undefined}
          themeColor={item.isDone ? 'textSecondary' : 'text'}>
          {item.label}
        </ThemedText>
      </Pressable>
      <Pressable onPress={onDelete} hitSlop={8}>
        <SymbolView
          name={{ ios: 'trash', android: 'delete', web: 'delete' }}
          size={16}
          tintColor={theme.textSecondary}
        />
      </Pressable>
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
  segmentWrapper: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  list: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  progressCard: {
    gap: Spacing.two,
  },
  group: {
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    flexShrink: 1,
  },
  doneLabel: {
    textDecorationLine: 'line-through',
  },
  addSection: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    gap: Spacing.two,
  },
  addRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
});
