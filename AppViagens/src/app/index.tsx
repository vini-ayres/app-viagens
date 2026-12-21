import { Link, router } from 'expo-router';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTrips } from '@/hooks/use-trips';
import type { Trip } from '@/models';
import { formatDateBR } from '@/utils/dates';

export default function TripsListScreen() {
  const { trips, isLoading } = useTrips();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedView style={styles.header}>
          <ThemedText type="subtitle">Minhas Viagens</ThemedText>
          <PrimaryButton label="Nova Viagem" onPress={() => router.push('/nova-viagem')} />
        </ThemedView>

        {!isLoading && trips.length === 0 && (
          <ThemedView style={styles.emptyState}>
            <ThemedText themeColor="textSecondary">
              Nenhuma viagem cadastrada ainda. Toque em &quot;Nova Viagem&quot; para começar.
            </ThemedText>
          </ThemedView>
        )}

        <FlatList
          data={trips}
          keyExtractor={(trip) => trip.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <TripRow trip={item} />}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

function TripRow({ trip }: { trip: Trip }) {
  return (
    <Link href={{ pathname: '/viagem/[id]/index', params: { id: trip.id } }} asChild>
      <Pressable>
        {({ pressed }) => (
          <ThemedView type="backgroundElement" style={[styles.card, pressed && styles.cardPressed]}>
            <ThemedText type="smallBold">{trip.title}</ThemedText>
            <ThemedText themeColor="textSecondary">{trip.destination}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {formatDateBR(trip.startDate)} — {formatDateBR(trip.endDate)}
            </ThemedText>
          </ThemedView>
        )}
      </Pressable>
    </Link>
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
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  list: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
    paddingBottom: Spacing.six,
  },
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.half,
  },
  cardPressed: {
    opacity: 0.7,
  },
  emptyState: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
  },
});
