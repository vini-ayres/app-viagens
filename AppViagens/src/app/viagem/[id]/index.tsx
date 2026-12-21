import { router, useLocalSearchParams } from 'expo-router';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTrip } from '@/hooks/use-trip';
import { countNights, formatDateBR } from '@/utils/dates';

export default function TripSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { trip, isLoading, removeTrip } = useTrip(id);

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <ThemedText themeColor="textSecondary">Carregando...</ThemedText>
        </SafeAreaView>
      </ThemedView>
    );
  }

  if (!trip) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <ThemedText themeColor="textSecondary">Viagem não encontrada.</ThemedText>
        </SafeAreaView>
      </ThemedView>
    );
  }

  function handleDelete() {
    Alert.alert('Excluir viagem', `Excluir "${trip!.title}" e todos os seus dados?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await removeTrip();
          router.replace('/');
        },
      },
    ]);
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.content}>
          <ThemedText type="subtitle">{trip.title}</ThemedText>
          <ThemedText themeColor="textSecondary">{trip.destination}</ThemedText>

          <ThemedView type="backgroundElement" style={styles.infoCard}>
            <InfoRow label="Ida" value={formatDateBR(trip.startDate)} />
            <InfoRow label="Volta" value={formatDateBR(trip.endDate)} />
            <InfoRow label="Duração" value={`${countNights(trip.startDate, trip.endDate)} noites`} />
          </ThemedView>

          {trip.notes && (
            <ThemedView style={styles.notes}>
              <ThemedText type="small" themeColor="textSecondary">
                Notas
              </ThemedText>
              <ThemedText>{trip.notes}</ThemedText>
            </ThemedView>
          )}

          <ThemedView style={styles.actions}>
            <PrimaryButton
              label="Editar viagem"
              variant="secondary"
              onPress={() => router.push({ pathname: '/nova-viagem', params: { id: trip.id } })}
            />
            <PrimaryButton label="Excluir viagem" variant="destructive" onPress={handleDelete} />
          </ThemedView>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold">{value}</ThemedText>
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
  content: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  infoCard: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  notes: {
    gap: Spacing.half,
  },
  actions: {
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
});
