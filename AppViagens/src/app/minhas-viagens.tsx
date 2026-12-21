import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { Link, router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProgressBar } from '@/components/progress-bar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Radius, Shadow } from '@/constants/style';
import { Spacing } from '@/constants/theme';
import { useTrips } from '@/hooks/use-trips';
import type { Trip } from '@/models';
import { daysUntil, formatDateBR } from '@/utils/dates';
import { getTripCoverUri } from '@/utils/images';

export default function TripsListScreen() {
  const { trips, isLoading } = useTrips();

  const { featuredTrip, otherTrips } = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const upcoming = trips
      .filter((trip) => trip.endDate >= todayIso)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    const past = trips
      .filter((trip) => trip.endDate < todayIso)
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
    const [featured, ...restUpcoming] = upcoming.length > 0 ? upcoming : past;
    const rest = upcoming.length > 0 ? [...restUpcoming, ...past] : past.slice(1);
    return { featuredTrip: featured, otherTrips: rest };
  }, [trips]);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedView style={styles.header}>
          <ThemedText type="subtitle">Minhas Viagens</ThemedText>
        </ThemedView>

        {!isLoading && trips.length === 0 && (
          <ThemedView style={styles.emptyState}>
            <ThemedText themeColor="textSecondary">
              Nenhuma viagem cadastrada ainda. Toque no botão abaixo para começar.
            </ThemedText>
          </ThemedView>
        )}

        <ScrollView contentContainerStyle={styles.content}>
          {featuredTrip && <FeaturedTripCard trip={featuredTrip} />}

          {otherTrips.length > 0 && (
            <View style={styles.previousSection}>
              <ThemedText type="smallBold" style={styles.previousTitle}>
                Viagens Anteriores
              </ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.previousRow}>
                {otherTrips.map((trip) => (
                  <TripThumbnailCard key={trip.id} trip={trip} />
                ))}
              </ScrollView>
            </View>
          )}
        </ScrollView>

        <Pressable style={styles.fab} onPress={() => router.push('/nova-viagem')}>
          <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={18} tintColor="#ffffff" />
          <ThemedText type="smallBold" style={styles.fabLabel}>
            Nova Viagem
          </ThemedText>
        </Pressable>
      </SafeAreaView>
    </ThemedView>
  );
}

function FeaturedTripCard({ trip }: { trip: Trip }) {
  const remainingDays = daysUntil(trip.startDate);

  return (
    <Link href={{ pathname: '/viagem/[id]', params: { id: trip.id } }} asChild>
      <Pressable>
        {({ pressed }) => (
          <View style={[styles.featuredCard, pressed && styles.cardPressed]}>
            <Image source={{ uri: getTripCoverUri(trip) }} style={styles.featuredImage} contentFit="cover" />
            <View style={styles.featuredOverlay} />
            <View style={styles.featuredContent}>
              <ThemedText type="smallBold" style={styles.lightLabel}>
                {trip.title}
              </ThemedText>
              <ThemedText type="small" style={styles.lightLabel}>
                {trip.destination}
              </ThemedText>
              <ThemedText type="small" style={styles.lightLabel}>
                {remainingDays >= 0 ? `Faltam ${remainingDays} dias` : 'Em andamento ou concluída'} ·{' '}
                {formatDateBR(trip.startDate)} — {formatDateBR(trip.endDate)}
              </ThemedText>
              {remainingDays >= 0 && (
                <View style={styles.featuredProgress}>
                  <ProgressBar progress={Math.max(0, 1 - remainingDays / 30)} tint="#ffffff" />
                </View>
              )}
            </View>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

function TripThumbnailCard({ trip }: { trip: Trip }) {
  return (
    <Link href={{ pathname: '/viagem/[id]', params: { id: trip.id } }} asChild>
      <Pressable>
        {({ pressed }) => (
          <View style={[styles.thumbnailCard, pressed && styles.cardPressed]}>
            <Image source={{ uri: getTripCoverUri(trip) }} style={styles.thumbnailImage} contentFit="cover" />
            <View style={styles.thumbnailOverlay} />
            <View style={styles.thumbnailContent}>
              <ThemedText type="smallBold" style={styles.lightLabel}>
                {trip.title}
              </ThemedText>
              <ThemedText type="small" style={styles.lightLabel}>
                {trip.destination}
              </ThemedText>
            </View>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

const ABSOLUTE_FILL = {
  position: 'absolute' as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six * 2,
    gap: Spacing.four,
  },
  emptyState: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  featuredCard: {
    borderRadius: Radius.large,
    overflow: 'hidden',
    height: 220,
    ...Shadow.card,
  },
  featuredImage: {
    ...ABSOLUTE_FILL,
  },
  featuredOverlay: {
    ...ABSOLUTE_FILL,
    experimental_backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.75) 100%)',
  },
  featuredContent: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: Spacing.three,
    gap: Spacing.half,
  },
  featuredProgress: {
    marginTop: Spacing.two,
  },
  previousSection: {
    gap: Spacing.two,
  },
  previousTitle: {
    paddingHorizontal: Spacing.half,
  },
  previousRow: {
    gap: Spacing.three,
    paddingVertical: Spacing.half,
  },
  thumbnailCard: {
    width: 140,
    height: 110,
    borderRadius: Radius.medium,
    overflow: 'hidden',
    ...Shadow.card,
  },
  thumbnailImage: {
    ...ABSOLUTE_FILL,
  },
  thumbnailOverlay: {
    ...ABSOLUTE_FILL,
    experimental_backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.7) 100%)',
  },
  thumbnailContent: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: Spacing.two,
    gap: 2,
  },
  lightLabel: {
    color: '#ffffff',
  },
  cardPressed: {
    opacity: 0.85,
  },
  fab: {
    position: 'absolute',
    right: Spacing.four,
    bottom: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: '#208AEF',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.pill,
    ...Shadow.card,
  },
  fabLabel: {
    color: '#ffffff',
  },
});
