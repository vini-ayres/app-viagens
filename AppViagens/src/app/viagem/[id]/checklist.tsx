import { SymbolView } from 'expo-symbols';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryPills } from '@/components/category-pills';
import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CHECKLIST_CATEGORY_OPTIONS } from '@/constants/categories';
import { Spacing } from '@/constants/theme';
import { useChecklist } from '@/hooks/use-checklist';
import { useTheme } from '@/hooks/use-theme';
import type { ChecklistCategory, ChecklistItem } from '@/models';

export default function ChecklistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { items, addItem, toggleItem, deleteItem } = useChecklist(id);
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState<ChecklistCategory>('documentos');
  const theme = useTheme();

  const groups = useMemo(() => {
    return CHECKLIST_CATEGORY_OPTIONS.map((option) => ({
      category: option.value,
      label: option.label,
      items: items.filter((item) => item.category === option.value),
    })).filter((group) => group.items.length > 0);
  }, [items]);

  async function handleAdd() {
    if (!label.trim()) return;
    await addItem(label.trim(), category);
    setLabel('');
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedView style={styles.header}>
          <ThemedText type="subtitle">Checklist</ThemedText>
        </ThemedView>

        <ScrollView contentContainerStyle={styles.list}>
          {groups.length === 0 && (
            <ThemedText themeColor="textSecondary">Nenhum item na checklist ainda.</ThemedText>
          )}

          {groups.map((group) => (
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
          ))}
        </ScrollView>

        <ThemedView type="backgroundElement" style={styles.addSection}>
          <CategoryPills
            options={CHECKLIST_CATEGORY_OPTIONS}
            selected={category}
            onSelect={setCategory}
          />
          <View style={styles.addRow}>
            <TextInput
              placeholder="Novo item da checklist"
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
          tintColor={item.isDone ? '#208AEF' : theme.textSecondary}
        />
        <ThemedText style={item.isDone && styles.doneLabel} themeColor={item.isDone ? 'textSecondary' : 'text'}>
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
  list: {
    padding: Spacing.four,
    gap: Spacing.four,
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
    padding: Spacing.three,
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
