import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomActionBar } from '@/components/bottom-action-bar';
import { EmptyState } from '@/components/empty-state';
import { ADD_ICON, PrimaryButton } from '@/components/primary-button';
import { ProgressBar } from '@/components/progress-bar';
import { ScreenHeader } from '@/components/screen-header';
import { SearchField } from '@/components/search-field';
import { Surface } from '@/components/surface';
import { ThemedText } from '@/components/themed-text';
import { TripCoverCard } from '@/components/trip-cover-card';
import { ThemedView } from '@/components/themed-view';
import { Layout } from '@/constants/layout';
import { Brand } from '@/constants/style';
import { useTheme } from '@/hooks/use-theme';
import { Spacing } from '@/constants/theme';
import { type ChecklistProgress, useChecklistProgress } from '@/hooks/use-checklist-progress';
import { useTrips } from '@/hooks/use-trips';
import type { Trip } from '@/models';
import { daysUntil, formatDateBR } from '@/utils/dates';
import { getTripStatus } from '@/utils/trip-status';

/** Lowercase, accent-free text for forgiving matching ("sao paulo" finds "São Paulo"). */
function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export default function TripsListScreen() {
  const { trips, isLoading } = useTrips();
  const progressByTrip = useChecklistProgress();
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const { width: windowWidth } = useWindowDimensions();
  const gridCardWidth = Math.floor((windowWidth - Layout.screenPadding * 2 - Layout.cardGap) / 2);

  const trimmedQuery = query.trim();
  const { featuredTrip, otherTrips, upcomingCount } = useMemo(() => {
    const upcoming = trips
      .filter((trip) => getTripStatus(trip).phase !== 'done')
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    const past = trips
      .filter((trip) => getTripStatus(trip).phase === 'done')
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
    const needle = normalizeText(trimmedQuery);
    const ordered = [...upcoming, ...past].filter(
      (trip) =>
        !needle ||
        normalizeText(trip.title).includes(needle) ||
        normalizeText(trip.destination).includes(needle)
    );
    return {
      featuredTrip: ordered[0] as Trip | undefined,
      otherTrips: ordered.slice(1),
      upcomingCount: upcoming.length,
    };
  }, [trips, trimmedQuery]);

  const hasTrips = trips.length > 0;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScreenHeader
          title="Minhas Viagens"
          subtitle={hasTrips ? `${trips.length} ${trips.length === 1 ? 'viagem' : 'viagens'} no seu mapa` : undefined}
        />

        {hasTrips && (
          <View style={styles.search}>
            <SearchField value={query} onChangeText={setQuery} placeholder="Buscar por título ou destino" />
          </View>
        )}

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}>
          {!isLoading && !hasTrips && (
            <EmptyState
              icon={{ ios: 'airplane', android: 'flight', web: 'flight' }}
              title="Sua próxima aventura começa aqui"
              subtitle="Cadastre sua primeira viagem para organizar documentos, checklist e roteiro em um só lugar."
              actionLabel="Nova viagem"
              onAction={() => router.push('/nova-viagem')}
            />
          )}

          {hasTrips && !featuredTrip && (
            <Surface style={styles.noResults}>
              <SymbolView
                name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
                size={28}
                tintColor={theme.textSecondary}
              />
              <ThemedText themeColor="textSecondary" style={styles.noResultsText}>
                {`Nenhuma viagem encontrada para '${trimmedQuery}'`}
              </ThemedText>
            </Surface>
          )}

          {featuredTrip && (
            <Animated.View entering={FadeInDown.delay(80).duration(400)} style={styles.otherSection}>
              <ThemedText type="smallBold">Próxima viagem</ThemedText>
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
              <View style={styles.grid}>
                {otherTrips.map((trip, index) => (
                  <Animated.View key={trip.id} entering={FadeInDown.delay(160 + index * 70).duration(400)}>
                    <TripCoverCard
                      trip={trip}
                      size="grid"
                      width={gridCardWidth}
                      caption={`${formatDateBR(trip.startDate).slice(0, 5)} — ${formatDateBR(trip.endDate).slice(0, 5)}`}
                    />
                  </Animated.View>
                ))}
              </View>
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Layout.cardGap,
  },
  search: {
    paddingHorizontal: Layout.screenPadding,
    paddingVertical: Spacing.two,
  },
  noResults: {
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Layout.sectionGap,
  },
  noResultsText: {
    textAlign: 'center',
  },
  progressLabel: {
    color: 'rgba(255,255,255,0.85)',
  },
});
