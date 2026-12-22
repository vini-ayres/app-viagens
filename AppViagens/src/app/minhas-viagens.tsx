import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge } from '@/components/badge';
import { BottomActionBar } from '@/components/bottom-action-bar';
import { EmptyState } from '@/components/empty-state';
import { ADD_ICON, PrimaryButton } from '@/components/primary-button';
import { ProgressBar } from '@/components/progress-bar';
import { ScreenHeader } from '@/components/screen-header';
import { Surface } from '@/components/surface';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Layout } from '@/constants/layout';
import { Brand, Radius, Shadow, withOpacity } from '@/constants/style';
import { Spacing } from '@/constants/theme';
import { type ChecklistProgress, useChecklistProgress } from '@/hooks/use-checklist-progress';
import { useDocumentCount } from '@/hooks/use-document-count';
import { useTrips } from '@/hooks/use-trips';
import type { Trip } from '@/models';
import { daysUntil, formatDateBR } from '@/utils/dates';
import { getTripCoverUri } from '@/utils/images';
import type { SymbolName } from '@/utils/symbol';

/** Groups "Lisboa", "lisboa, Portugal" and "Lisboa " as the same destination. */
function normalizeDestination(destination: string): string {
  return destination
    .split(',')[0]
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export default function TripsListScreen() {
  const { trips, isLoading } = useTrips();
  const progressByTrip = useChecklistProgress();
  const documentCount = useDocumentCount();
  const { width: windowWidth } = useWindowDimensions();
  // Three tiles fit with a small peek of the next one, hinting at the carousel.
  const statTileWidth = Math.floor((windowWidth - Layout.screenPadding * 2 - Layout.cardGap * 2) / 3) - 6;

  const { featuredTrip, otherTrips, upcomingCount, pastCount, checklistDone, checklistTotal, visitedCount } = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const upcoming = trips
      .filter((trip) => trip.endDate >= todayIso)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    const past = trips
      .filter((trip) => trip.endDate < todayIso)
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
    const ordered = [...upcoming, ...past];
    let done = 0;
    let total = 0;
    for (const trip of upcoming) {
      done += progressByTrip[trip.id]?.done ?? 0;
      total += progressByTrip[trip.id]?.total ?? 0;
    }
    const visited = new Set(past.map((trip) => normalizeDestination(trip.destination)));
    return {
      featuredTrip: ordered[0] as Trip | undefined,
      otherTrips: ordered.slice(1),
      upcomingCount: upcoming.length,
      pastCount: past.length,
      checklistDone: done,
      checklistTotal: total,
      visitedCount: visited.size,
    };
  }, [trips, progressByTrip]);

  const nextDays = featuredTrip && upcomingCount > 0 ? Math.max(0, daysUntil(featuredTrip.startDate)) : null;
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

          {hasTrips && (
            <Animated.View entering={FadeInDown.duration(350)} style={styles.statsBleed}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statsRow}>
              <StatTile
                width={statTileWidth}
                icon={{ ios: 'clock', android: 'schedule', web: 'schedule' }}
                tint={Brand.primary}
                label="Próxima viagem"
                value={nextDays === null ? '—' : nextDays === 0 ? 'Hoje' : `${nextDays} dias`}
              />
              <StatTile
                width={statTileWidth}
                icon={{ ios: 'suitcase', android: 'luggage', web: 'luggage' }}
                tint="#D97C32"
                label="A caminho"
                value={String(upcomingCount)}
              />
              <StatTile
                width={statTileWidth}
                icon={{ ios: 'checkmark.seal', android: 'verified', web: 'verified' }}
                tint={Brand.success}
                label="Concluídas"
                value={String(pastCount)}
              />
              <StatTile
                width={statTileWidth}
                icon={{ ios: 'folder', android: 'folder', web: 'folder' }}
                tint="#B259D9"
                label="Documentos"
                value={String(documentCount)}
              />
              <StatTile
                width={statTileWidth}
                icon={{ ios: 'checklist', android: 'checklist', web: 'checklist' }}
                tint={Brand.success}
                label="Tarefas feitas"
                value={checklistTotal > 0 ? `${checklistDone}/${checklistTotal}` : '—'}
              />
              <StatTile
                width={statTileWidth}
                icon={{ ios: 'mappin.and.ellipse', android: 'place', web: 'place' }}
                tint={Brand.primary}
                label="Destinos visitados"
                value={String(visitedCount)}
              />
            </ScrollView>
            </Animated.View>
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
                    <TripThumbnailCard trip={trip} />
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

function StatTile({
  width,
  icon,
  tint,
  label,
  value,
}: {
  width: number;
  icon: SymbolName;
  tint: string;
  label: string;
  value: string;
}) {
  return (
    <Surface style={[styles.statTile, { width }]}>
      <View style={[styles.statIcon, { backgroundColor: withOpacity(tint, 0.15) }]}>
        <SymbolView name={icon} size={16} tintColor={tint} />
      </View>
      <ThemedText type="smallBold">{value}</ThemedText>
      <ThemedText
        type="small"
        themeColor="textSecondary"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        style={{ fontSize: 12 }}>
        {label}
      </ThemedText>
    </Surface>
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
  const countdown = isPast
    ? 'Viagem concluída'
    : remainingDays > 0
      ? `Faltam ${remainingDays} dias`
      : 'Em andamento';

  return (
    <Link href={{ pathname: '/viagem/[id]', params: { id: trip.id } }} asChild>
      <Pressable>
        {({ pressed }) => (
          <View style={[styles.featuredCard, pressed && styles.cardPressed]}>
            <Image
              source={{ uri: getTripCoverUri(trip) }}
              style={styles.fill}
              contentFit="cover"
              transition={300}
            />
            <View style={[styles.fill, styles.featuredOverlay]} />
            <View style={styles.featuredContent}>
              <Badge label={countdown} variant="info" />
              <ThemedText type="subtitle" style={styles.lightLabel}>
                {trip.destination}
              </ThemedText>
              <ThemedText type="small" style={styles.lightLabel}>
                {trip.title} · {formatDateBR(trip.startDate)} — {formatDateBR(trip.endDate)}
              </ThemedText>
              {progress && (
                <View style={styles.featuredProgress}>
                  <ProgressBar progress={progress.ratio} tint="#ffffff" />
                  <ThemedText type="small" style={styles.lightLabel}>
                    Checklist {Math.round(progress.ratio * 100)}% ({progress.done}/{progress.total})
                  </ThemedText>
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
  const isPast = trip.endDate < new Date().toISOString().slice(0, 10);

  return (
    <Link href={{ pathname: '/viagem/[id]', params: { id: trip.id } }} asChild>
      <Pressable>
        {({ pressed }) => (
          <View style={[styles.thumbnailCard, pressed && styles.cardPressed]}>
            <Image
              source={{ uri: getTripCoverUri(trip) }}
              style={styles.fill}
              contentFit="cover"
              transition={300}
            />
            <View style={[styles.fill, styles.thumbnailOverlay]} />
            <View style={styles.thumbnailContent}>
              {isPast && <Badge label="Concluída" variant="success" />}
              <ThemedText type="smallBold" style={styles.lightLabel} numberOfLines={1}>
                {trip.destination}
              </ThemedText>
              <ThemedText type="small" style={styles.lightLabel}>
                {formatDateBR(trip.startDate).slice(0, 5)} — {formatDateBR(trip.endDate).slice(0, 5)}
              </ThemedText>
            </View>
          </View>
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
  statsBleed: {
    marginHorizontal: -Layout.screenPadding,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Layout.cardGap,
    paddingHorizontal: Layout.screenPadding,
    paddingBottom: Spacing.two,
  },
  statTile: {
    gap: Spacing.one,
    padding: Spacing.three,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.small,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  featuredCard: {
    borderRadius: Radius.large,
    overflow: 'hidden',
    height: 240,
    ...Shadow.card,
  },
  featuredOverlay: {
    experimental_backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0) 25%, rgba(0,0,0,0.8) 100%)',
  },
  featuredContent: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: Layout.cardGap,
    gap: Spacing.one,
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
  thumbnailCard: {
    width: 156,
    height: 120,
    borderRadius: Radius.medium,
    overflow: 'hidden',
    ...Shadow.card,
  },
  thumbnailOverlay: {
    experimental_backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.75) 100%)',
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
    transform: [{ scale: 0.99 }],
  },
});
