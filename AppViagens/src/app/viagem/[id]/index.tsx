import { router, useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useCallback, type ReactNode } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomActionBar } from '@/components/bottom-action-bar';
import { LodgingSuggestionCard } from '@/components/lodging-suggestion-card';
import { CoverBackdrop, coverTextColors } from '@/components/cover-backdrop';
import { FocusFade } from '@/components/focus-fade';
import { HomeButton, PHOTO_BUTTON_BACKGROUND } from '@/components/home-button';
import { PrimaryButton } from '@/components/primary-button';
import { ProgressBar } from '@/components/progress-bar';
import { StatusPill } from '@/components/status-pill';
import { Surface } from '@/components/surface';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Layout } from '@/constants/layout';
import { LODGING_MOCKS } from '@/constants/lodging-mock';
import { Brand, withOpacity } from '@/constants/style';
import { Fonts, Spacing } from '@/constants/theme';
import { useChecklist } from '@/hooks/use-checklist';
import { useDocuments } from '@/hooks/use-documents';
import { useItinerary } from '@/hooks/use-itinerary';
import { useTheme } from '@/hooks/use-theme';
import { useTrip } from '@/hooks/use-trip';
import { useTripId } from '@/hooks/use-trip-id';
import { countNights, daysUntil, formatDateBR, todayIso } from '@/utils/dates';
import { getTripCoverUri } from '@/utils/images';
import { getTripStatus } from '@/utils/trip-status';
import type { SymbolName } from '@/utils/symbol';

export default function TripSummaryScreen() {
  const id = useTripId();
  const { trip, isLoading, removeTrip } = useTrip(id);
  const { items: checklistItems } = useChecklist(id);
  const { documents } = useDocuments(id);
  const { items: itineraryItems } = useItinerary(id);
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const coverUri = trip ? getTripCoverUri(trip) : undefined;
  const hasPhoto = Boolean(coverUri);

  // Light status bar icons over the photo; restored when leaving this tab.
  useFocusEffect(
    useCallback(() => {
      if (!hasPhoto) return undefined;
      setStatusBarStyle('light');
      return () => setStatusBarStyle('auto');
    }, [hasPhoto])
  );

  if (isLoading || !trip) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <ThemedText themeColor="textSecondary" style={styles.message}>
            {isLoading ? 'Carregando...' : 'Viagem não encontrada.'}
          </ThemedText>
        </SafeAreaView>
      </ThemedView>
    );
  }

  const remainingDays = daysUntil(trip.startDate);
  const nights = countNights(trip.startDate, trip.endDate);
  const doneCount = checklistItems.filter((item) => item.isDone).length;
  const checklistProgress = checklistItems.length > 0 ? doneCount / checklistItems.length : 0;
  const today = todayIso();
  const nextItineraryItem = itineraryItems
    .filter((item) => item.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? ''))[0];

  const tripStatus = getTripStatus(trip);
  const statusLabel =
    tripStatus.phase === 'planning'
      ? `Faltam ${remainingDays} ${remainingDays === 1 ? 'dia' : 'dias'}`
      : tripStatus.phase === 'ongoing'
        ? 'Em andamento'
        : 'Viagem concluída';
  const statusColor = tripStatus.color;
  const colors = coverTextColors(hasPhoto, theme);
  const roundButton = [
    styles.roundButton,
    { backgroundColor: hasPhoto ? PHOTO_BUTTON_BACKGROUND : theme.backgroundSelected },
  ];

  function handleDelete() {
    Alert.alert('Excluir viagem', `Excluir "${trip!.title}" e todos os seus dados?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await removeTrip();
          router.replace('/minhas-viagens');
        },
      },
    ]);
  }

  const stats: { icon: SymbolName; tint: string; label: string; value: string; progress?: number }[] = [
    {
      icon: { ios: 'moon.stars', android: 'bedtime', web: 'bedtime' },
      tint: Brand.primary,
      label: 'Duração',
      value: `${nights} ${nights === 1 ? 'noite' : 'noites'}`,
    },
    {
      icon: { ios: 'folder', android: 'folder', web: 'folder' },
      tint: '#B259D9',
      label: 'Documentos',
      value: `${documents.length} ${documents.length === 1 ? 'arquivo' : 'arquivos'}`,
    },
    {
      icon: { ios: 'checklist', android: 'checklist', web: 'checklist' },
      tint: Brand.success,
      label: 'Checklist',
      value:
        checklistItems.length > 0
          ? `${doneCount}/${checklistItems.length} · ${Math.round(checklistProgress * 100)}%`
          : 'Sem itens',
      progress: checklistItems.length > 0 ? checklistProgress : undefined,
    },
    {
      icon: { ios: 'mappin.and.ellipse', android: 'place', web: 'place' },
      tint: '#D97C32',
      label: 'Próximo no roteiro',
      value: nextItineraryItem
        ? `${nextItineraryItem.time ? `${nextItineraryItem.time} · ` : ''}${nextItineraryItem.title}`
        : 'Nada agendado',
    },
  ];

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
        <FocusFade>
          <ScrollView
            contentContainerStyle={{ paddingBottom: Layout.sectionGap + Layout.actionOverlap }}
            showsVerticalScrollIndicator={false}>
            <View
              style={[
                styles.banner,
                { height: BANNER_HEIGHT + insets.top, backgroundColor: theme.backgroundElement },
              ]}>
              <CoverBackdrop uri={coverUri} fallbackIconSize={120} />

              <View style={[styles.topRow, { paddingTop: insets.top + Spacing.two }]}>
                <Pressable
                  accessibilityLabel="Voltar"
                  onPress={() => router.back()}
                  hitSlop={8}
                  style={roundButton}>
                  <SymbolView
                    name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                    size={18}
                    weight="semibold"
                    tintColor={colors.primary}
                  />
                </Pressable>
                <View style={styles.topActions}>
                  <Pressable
                    accessibilityLabel="Excluir viagem"
                    onPress={handleDelete}
                    hitSlop={8}
                    style={roundButton}>
                    <SymbolView
                      name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                      size={17}
                      tintColor={colors.primary}
                    />
                  </Pressable>
                  <HomeButton onPhoto={hasPhoto} />
                </View>
              </View>

              <View style={styles.bannerText}>
                <StatusPill label={statusLabel} color={statusColor} onPhoto={hasPhoto} />
                <ThemedText
                  type="subtitle"
                  numberOfLines={2}
                  style={[styles.bannerTitle, { color: colors.primary }]}>
                  {trip.title}
                </ThemedText>
                <View style={styles.dateRow}>
                  <SymbolView
                    name={{ ios: 'mappin.and.ellipse', android: 'place', web: 'place' }}
                    size={14}
                    tintColor={colors.secondary}
                  />
                  <ThemedText type="small" numberOfLines={1} style={{ color: colors.secondary }}>
                    {trip.destination}
                  </ThemedText>
                </View>
                <View style={styles.dateRow}>
                  <SymbolView
                    name={{ ios: 'calendar', android: 'event', web: 'event' }}
                    size={14}
                    tintColor={colors.secondary}
                  />
                  <ThemedText type="small" style={{ color: colors.secondary }}>
                    {formatDateBR(trip.startDate)} — {formatDateBR(trip.endDate)}
                  </ThemedText>
                </View>
              </View>
            </View>

            <View style={styles.content}>
            <Animated.View entering={FadeInDown.delay(100).duration(350)} style={styles.lodgingSection}>
              <View style={styles.lodgingHeader}>
                <ThemedText type="smallBold">Sugestões de Hospedagem</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Exemplos ilustrativos · prévia de layout · Hotéis em {trip.destination}
                </ThemedText>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.lodgingBleed}
                contentContainerStyle={styles.lodgingRow}>
                {LODGING_MOCKS.map((lodging) => (
                  <LodgingSuggestionCard key={lodging.id} lodging={lodging} width={LODGING_CARD_WIDTH} />
                ))}
              </ScrollView>
            </Animated.View>

            <View style={styles.statsGrid}>
              {stats.map((stat, index) => (
                <Animated.View
                  key={stat.label}
                  entering={FadeInDown.delay(200 + index * 70).duration(350)}
                  style={styles.statWrapper}>
                  <StatCard {...stat}>
                    {stat.progress !== undefined && (
                      <ProgressBar progress={stat.progress} tint={stat.tint} />
                    )}
                  </StatCard>
                </Animated.View>
              ))}
            </View>

            {trip.notes && (
              <Animated.View entering={FadeInDown.delay(500).duration(350)}>
                <Surface style={styles.notes}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Notas
                  </ThemedText>
                  <ThemedText>{trip.notes}</ThemedText>
                </Surface>
              </Animated.View>
            )}
            </View>
          </ScrollView>

          <BottomActionBar overlap>
            <PrimaryButton
              label="Editar Viagem"
              icon={EDIT_ICON}
              fullWidth
              onPress={() => router.push({ pathname: '/nova-viagem', params: { id: trip.id } })}
            />
          </BottomActionBar>
        </FocusFade>
      </SafeAreaView>
    </ThemedView>
  );
}

function StatCard({
  icon,
  tint,
  label,
  value,
  children,
}: {
  icon: SymbolName;
  tint: string;
  label: string;
  value: string;
  children?: ReactNode;
}) {
  return (
    <Surface style={styles.statCard}>
      <View style={[styles.statIconChip, { backgroundColor: withOpacity(tint, 0.15) }]}>
        <SymbolView name={icon} size={18} tintColor={tint} />
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold" numberOfLines={2}>
        {value}
      </ThemedText>
      {children}
    </Surface>
  );
}

const BANNER_HEIGHT = 300;
const LODGING_CARD_WIDTH = 200;
const EDIT_ICON: SymbolName = { ios: 'pencil', android: 'edit', web: 'edit' };

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  message: {
    padding: Layout.screenPadding,
  },
  content: {
    padding: Layout.screenPadding,
    gap: Layout.sectionGap,
  },
  lodgingSection: {
    gap: Spacing.three,
  },
  lodgingHeader: {
    gap: Spacing.one,
  },
  lodgingBleed: {
    marginHorizontal: -Layout.screenPadding,
  },
  lodgingRow: {
    gap: Layout.cardGap,
    paddingHorizontal: Layout.screenPadding,
    paddingBottom: Spacing.two,
  },
  banner: {
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Layout.screenPadding,
  },
  roundButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerText: {
    paddingHorizontal: Layout.screenPadding,
    paddingBottom: Layout.sectionGap,
    gap: Spacing.one,
  },
  bannerTitle: {
    fontFamily: Fonts.rounded,
    fontSize: 30,
    lineHeight: 36,
    marginTop: Spacing.one,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Layout.cardGap,
  },
  statWrapper: {
    width: '47.5%',
    flexGrow: 1,
  },
  statCard: {
    flex: 1,
    gap: Spacing.one,
  },
  statIconChip: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  notes: {
    gap: Spacing.one,
  },
});
