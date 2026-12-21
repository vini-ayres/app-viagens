import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FormField } from '@/components/form-field';
import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTrip } from '@/hooks/use-trip';
import type { Trip } from '@/models';
import { createTrip, updateTrip } from '@/storage';
import { formatDateBR, parseDateInput } from '@/utils/dates';

export default function NovaViagemScreen() {
  const { id: editingTripId } = useLocalSearchParams<{ id?: string }>();
  const { trip, isLoading } = useTrip(editingTripId ?? '');

  if (editingTripId && isLoading) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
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
      if (editingTripId) {
        await updateTrip(editingTripId, input);
      } else {
        await createTrip(input);
      }
      router.back();
    } catch {
      Alert.alert('Erro ao salvar', 'Não foi possível salvar a viagem. Tente novamente.');
      setIsSaving(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.form}>
          <FormField
            label="Título da viagem"
            placeholder="Ex: Fim de ano em Lisboa"
            value={title}
            onChangeText={setTitle}
          />
          <FormField
            label="Destino"
            placeholder="Ex: Lisboa, Portugal"
            value={destination}
            onChangeText={setDestination}
          />
          <FormField
            label="Data de ida (dd/mm/aaaa)"
            placeholder="27/12/2026"
            value={startDate}
            onChangeText={setStartDate}
            keyboardType="numbers-and-punctuation"
            autoCapitalize="none"
          />
          <FormField
            label="Data de volta (dd/mm/aaaa)"
            placeholder="03/01/2027"
            value={endDate}
            onChangeText={setEndDate}
            keyboardType="numbers-and-punctuation"
            autoCapitalize="none"
          />
          <FormField
            label="Notas (opcional)"
            placeholder="Observações sobre a viagem"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />

          <PrimaryButton
            label={editingTripId ? 'Salvar alterações' : 'Criar viagem'}
            onPress={handleSubmit}
            disabled={isSaving}
          />
        </ScrollView>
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
  form: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  loadingText: {
    padding: Spacing.four,
  },
});
