import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { SymbolView } from 'expo-symbols';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FormField } from '@/components/form-field';
import { BottomActionBar } from '@/components/bottom-action-bar';
import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Layout } from '@/constants/layout';
import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useTrip } from '@/hooks/use-trip';
import type { Trip } from '@/models';
import { createTrip, updateTrip } from '@/storage';
import { fetchDestinationCover } from '@/utils/destination-cover';
import { formatDateBR, parseDateInput } from '@/utils/dates';

export default function NovaViagemScreen() {
  const { id: editingTripId } = useLocalSearchParams<{ id?: string }>();
  const { trip, isLoading } = useTrip(editingTripId ?? '');

  if (editingTripId && isLoading) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <ThemedText themeColor="textSecondary" style={styles.loadingText}>
            Carregando...
          </ThemedText>
        </SafeAreaView>
      </ThemedView>
    );
  }

  // Remounts the form once the trip to edit has finished loading, so each
  // field's initial value comes straight from `trip` without a sync effect.
  return <TripForm key={trip?.id ?? 'new'} editingTripId={editingTripId} trip={trip} />;
}

function TripForm({ editingTripId, trip }: { editingTripId?: string; trip?: Trip }) {
  const [title, setTitle] = useState(trip?.title ?? '');
  const [destination, setDestination] = useState(trip?.destination ?? '');
  const [startDate, setStartDate] = useState(trip ? formatDateBR(trip.startDate) : '');
  const [endDate, setEndDate] = useState(trip ? formatDateBR(trip.endDate) : '');
  const [notes, setNotes] = useState(trip?.notes ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const theme = useTheme();

  async function handleSubmit() {
    if (!title.trim() || !destination.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha o título e o destino da viagem.');
      return;
    }

    const start = parseDateInput(startDate);
    const end = parseDateInput(endDate);
    if (!start || !end) {
      Alert.alert('Datas inválidas', 'Use o formato dd/mm/aaaa nas datas de ida e volta.');
      return;
    }
    if (end < start) {
      Alert.alert('Datas inválidas', 'A data de volta não pode ser anterior à data de ida.');
      return;
    }

    const input = {
      title: title.trim(),
      destination: destination.trim(),
      startDate: start,
      endDate: end,
      notes: notes.trim() || undefined,
    };

    setIsSaving(true);
    try {
      // Smart cover: only look it up when the destination is new or changed.
      const destinationChanged = !trip || trip.destination !== input.destination;
      const coverImageUri = destinationChanged
        ? ((await fetchDestinationCover(input.destination)) ?? undefined)
        : trip?.coverImageUri;
      if (editingTripId) {
        await updateTrip(editingTripId, { ...input, coverImageUri });
      } else {
        await createTrip({ ...input, coverImageUri });
      }
      router.back();
    } catch {
      Alert.alert('Erro ao salvar', 'Não foi possível salvar a viagem. Tente novamente.');
      setIsSaving(false);
    }
  }

  const fields = [
    <FormField
      key="title"
      label="Título da viagem"
      placeholder="Ex: Fim de ano em Lisboa"
      value={title}
      onChangeText={setTitle}
      returnKeyType="next"
    />,
    <FormField
      key="destination"
      label="Destino"
      placeholder="Ex: Lisboa, Portugal"
      value={destination}
      onChangeText={setDestination}
      returnKeyType="next"
    />,
    <View key="dates" style={styles.dateRow}>
      <View style={styles.dateField}>
        <FormField
          label="Ida (dd/mm/aaaa)"
          placeholder="27/12/2026"
          value={startDate}
          onChangeText={setStartDate}
          keyboardType="numbers-and-punctuation"
          autoCapitalize="none"
        />
      </View>
      <View style={styles.dateField}>
        <FormField
          label="Volta (dd/mm/aaaa)"
          placeholder="03/01/2027"
          value={endDate}
          onChangeText={setEndDate}
          keyboardType="numbers-and-punctuation"
          autoCapitalize="none"
        />
      </View>
    </View>,
    <FormField
      key="notes"
      label="Notas (opcional)"
      placeholder="Observações sobre a viagem"
      value={notes}
      onChangeText={setNotes}
      multiline
      style={styles.notesInput}
    />,
  ];

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.safeArea}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.header}>
            <ThemedText type="subtitle" style={{ fontFamily: Fonts.rounded }}>
              {editingTripId ? 'Editar Viagem' : 'Nova Viagem'}
            </ThemedText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar"
              hitSlop={12}
              onPress={() => router.back()}
              style={[styles.closeButton, { backgroundColor: theme.backgroundElement }]}>
              <SymbolView
                name={{ ios: 'xmark', android: 'close', web: 'close' }}
                size={16}
                tintColor={theme.text}
              />
            </Pressable>
          </View>

          <ScrollView
            style={styles.safeArea}
            contentContainerStyle={styles.form}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            showsVerticalScrollIndicator={false}>
            {fields.map((field, index) => (
              <Animated.View key={field.key} entering={FadeInDown.delay(index * 60).duration(300)}>
                {field}
              </Animated.View>
            ))}
          </ScrollView>

          <BottomActionBar aboveTabBar={false}>
            <PrimaryButton
              label={editingTripId ? 'Salvar alterações' : 'Criar viagem'}
              fullWidth
              onPress={handleSubmit}
              disabled={isSaving}
            />
          </BottomActionBar>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    paddingHorizontal: Layout.screenPadding,
    paddingBottom: Layout.sectionGap,
    gap: Layout.cardGap + Spacing.two,
  },
  dateRow: {
    flexDirection: 'row',
    gap: Layout.cardGap,
  },
  dateField: {
    flex: 1,
  },
  notesInput: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  loadingText: {
    padding: Spacing.four,
  },
});
