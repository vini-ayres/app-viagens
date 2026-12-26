import { router } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomActionBar } from '@/components/bottom-action-bar';
import { EmptyState } from '@/components/empty-state';
import { ADD_ICON, PrimaryButton } from '@/components/primary-button';
import { ProgressBar } from '@/components/progress-bar';
import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { TripCoverCard } from '@/components/trip-cover-card';
import { ThemedView } from '@/components/themed-view';
import { Layout } from '@/constants/layout';
import { Brand } from '@/constants/style';
import { Spacing } from '@/constants/theme';
import { type ChecklistProgress, useChecklistProgress } from '@/hooks/use-checklist-progress';
import { useTrips } from '@/hooks/use-trips';
import type { Trip } from '@/models';
import { daysUntil, formatDateBR } from '@/utils/dates';

export default function TripsListScreen() {
  const { trips, isLoading } = useTrips();
  const progressByTrip = useChecklistProgress();

  const { featuredTrip, otherTrips, upcomingCount } = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const upcoming = trips
      .filter((trip) => trip.endDate >= todayIso)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    const past = trips
      .filter((trip) => trip.endDate < todayIso)
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
    const ordered = [...upcoming, ...past];
    return {
      featuredTrip: ordered[0] as Trip | undefined,
      otherTrips: ordered.slice(1),
      upcomingCount: upcoming.length,
    };
  }, [trips]);

  const hasTrips = trips.length > 0;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScreenHeader
          title="Minhas Viagens"
          subtitle={hasTrips ? `${trips.length} ${trips.length === 1 ? 'viagem' : 'viagens'} no seu mapa` : undefined}
        />

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {!isLoading && !hasTrips && (
            <EmptyState
              icon={{ ios: 'airplane', android: 'flight', web: 'flight' }}
              title="Sua próxima aventura começa aqui"
              subtitle="Cadastre sua primeira viagem para organizar documentos, checklist e roteiro em um só lugar."
              actionLabel="Nova viagem"
              onAction={() => router.push('/nova-viagem')}
            />
          )}

          {featuredTrip && (
            <Animated.View entering={FadeInDown.delay(80).duration(400)}>
              <FeaturedTripCard
                trip={featuredTrip}
                isPast={upcomingCount === 0}
                progress={progressByTrip[featuredTrip.id]}
              />
            </Animated.View>
          )}

          {otherTrips.length > 0 && (
            <View style={styles.otherSection}>
              <ThemedText type="smallBold">Outras viagens</ThemedText>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.otherRow}>
                {otherTrips.map((trip, index) => (
                  <Animated.View key={trip.id} entering={FadeInDown.delay(160 + index * 70).duration(400)}>
                    <TripCoverCard
                      trip={trip}
                      size="compact"
                      caption={`${formatDateBR(trip.startDate).slice(0, 5)} — ${formatDateBR(trip.endDate).slice(0, 5)}`}
                    />
                  </Animated.View>
                ))}
              </ScrollView>
            </View>
          )}
        </ScrollView>

        {hasTrips && (
          <BottomActionBar aboveTabBar={false} extraBottom={32}>
            <PrimaryButton
              label="Nova Viagem"
              icon={ADD_ICON}
              fullWidth
              onPress={() => router.push('/nova-viagem')}
            />
          </BottomActionBar>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

function FeaturedTripCard({
  trip,
  isPast,
  progress,
}: {
  trip: Trip;
  isPast: boolean;
  progress?: ChecklistProgress;
}) {
  const remainingDays = daysUntil(trip.startDate);
  const dates = `${formatDateBR(trip.startDate)} — ${formatDateBR(trip.endDate)}`;
  const hasPhoto = Boolean(trip.coverImageUri);
  const caption = !isPast && remainingDays > 0 ? `${dates} · faltam ${remainingDays} dias` : dates;

  return (
    <TripCoverCard
      trip={trip}
      caption={caption}
      footer={
        progress && (
          <View style={styles.featuredProgress}>
            <ProgressBar progress={progress.ratio} tint={hasPhoto ? '#ffffff' : Brand.primary} />
            <ThemedText
              type="small"
              themeColor="textSecondary"
              style={hasPhoto ? styles.progressLabel : undefined}>
              Checklist {Math.round(progress.ratio * 100)}% ({progress.done}/{progress.total})
            </ThemedText>
          </View>
        )
      }
    />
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
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.two,
    paddingBottom: Layout.sectionGap,
    gap: Layout.sectionGap,
  },
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  featuredProgress: {
    marginTop: Spacing.two,
    gap: Spacing.one,
  },
  otherSection: {
    gap: Spacing.three,
  },
  otherRow: {
    gap: Layout.cardGap,
    paddingVertical: Spacing.one,
  },
  progressLabel: {
    color: 'rgba(255,255,255,0.85)',
  },
});
