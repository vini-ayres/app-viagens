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
import { useTrips } from '@/hooks/use-trips';
import type { Trip } from '@/models';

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
  const { addTrip } = useTrips();
  const { editTrip } = useTrip(editingTripId ?? '');

  const [title, setTitle] = useState(trip?.title ?? '');
  const [destination, setDestination] = useState(trip?.destination ?? '');
  const [startDate, setStartDate] = useState(trip?.startDate ?? '');
  const [endDate, setEndDate] = useState(trip?.endDate ?? '');
  const [notes, setNotes] = useState(trip?.notes ?? '');

  async function handleSubmit() {
    if (!title.trim() || !destination.trim() || !startDate.trim() || !endDate.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha título, destino e as datas de ida e volta.');
      return;
    }

    const input = {
      title: title.trim(),
      destination: destination.trim(),
      startDate: startDate.trim(),
      endDate: endDate.trim(),
      notes: notes.trim() || undefined,
    };

    if (editingTripId) {
      await editTrip(input);
      router.back();
      return;
    }

    const created = await addTrip(input);
    router.replace({ pathname: '/viagem/[id]/index', params: { id: created.id } });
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
            label="Data de ida (AAAA-MM-DD)"
            placeholder="2026-12-27"
            value={startDate}
            onChangeText={setStartDate}
            autoCapitalize="none"
          />
          <FormField
            label="Data de volta (AAAA-MM-DD)"
            placeholder="2027-01-03"
            value={endDate}
            onChangeText={setEndDate}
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
