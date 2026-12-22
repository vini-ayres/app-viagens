import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge } from '@/components/badge';
import { FocusFade } from '@/components/focus-fade';
import { HomeButton } from '@/components/home-button';
import { PrimaryButton } from '@/components/primary-button';
import { ProgressBar } from '@/components/progress-bar';
import { Surface } from '@/components/surface';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Layout } from '@/constants/layout';
import { Brand, withOpacity } from '@/constants/style';
import { Fonts, Spacing } from '@/constants/theme';
import { useChecklist } from '@/hooks/use-checklist';
import { useDocuments } from '@/hooks/use-documents';
import { useItinerary } from '@/hooks/use-itinerary';
import { useTabBarClearance } from '@/hooks/use-tab-bar-clearance';
import { useTheme } from '@/hooks/use-theme';
import { useTrip } from '@/hooks/use-trip';
import { useTripId } from '@/hooks/use-trip-id';
import { countNights, daysUntil, formatDateBR } from '@/utils/dates';
import type { SymbolName } from '@/utils/symbol';

export default function TripSummaryScreen() {
  const id = useTripId();
  const { trip, isLoading, removeTrip } = useTrip(id);
  const { items: checklistItems } = useChecklist(id);
  const { documents } = useDocuments(id);
  const { items: itineraryItems } = useItinerary(id);
  const theme = useTheme();
  const clearance = useTabBarClearance();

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
  const todayIso = new Date().toISOString().slice(0, 10);
  const nextItineraryItem = itineraryItems
    .filter((item) => item.date >= todayIso)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? ''))[0];

  const status =
    remainingDays > 0
      ? { label: `Faltam ${remainingDays} dias`, variant: 'info' as const }
      : trip.endDate >= todayIso
        ? { label: 'Em andamento', variant: 'success' as const }
        : { label: 'Viagem concluída', variant: 'neutral' as const };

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
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <FocusFade>
          <ScrollView
            contentContainerStyle={[styles.content, { paddingBottom: clearance + Layout.sectionGap }]}
            showsVerticalScrollIndicator={false}>
            <View style={styles.topRow}>
              <Pressable onPress={() => router.back()} hitSlop={12}>
                <SymbolView
                  name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                  size={22}
                  tintColor={theme.text}
                />
              </Pressable>
              <View style={styles.topActions}>
                <Pressable onPress={handleDelete} hitSlop={12}>
                <SymbolView
                  name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                  size={20}
                  tintColor={theme.textSecondary}
                />
              </Pressable>
                <HomeButton />
              </View>
            </View>

            <View style={styles.titleBlock}>
              <Badge label={status.label} variant={status.variant} />
              <ThemedText type="subtitle" style={{ fontFamily: Fonts.rounded }}>
                {trip.destination}
              </ThemedText>
              <View style={styles.dateRow}>
                <SymbolView
                  name={{ ios: 'calendar', android: 'event', web: 'event' }}
                  size={14}
                  tintColor={theme.textSecondary}
                />
                <ThemedText type="small" themeColor="textSecondary">
                  {formatDateBR(trip.startDate)} — {formatDateBR(trip.endDate)}
                </ThemedText>
              </View>
            </View>

            <View style={styles.statsGrid}>
              {stats.map((stat, index) => (
                <Animated.View
                  key={stat.label}
                  entering={FadeInDown.delay(index * 70).duration(350)}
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
              <Animated.View entering={FadeInDown.delay(300).duration(350)}>
                <Surface style={styles.notes}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Notas
                  </ThemedText>
                  <ThemedText>{trip.notes}</ThemedText>
                </Surface>
              </Animated.View>
            )}

            <PrimaryButton
              label="Editar viagem"
              variant="secondary"
              fullWidth
              onPress={() => router.push({ pathname: '/nova-viagem', params: { id: trip.id } })}
            />
          </ScrollView>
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
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  titleBlock: {
    gap: Spacing.one,
    alignItems: 'flex-start',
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
