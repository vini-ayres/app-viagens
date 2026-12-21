import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge } from '@/components/badge';
import { PrimaryButton } from '@/components/primary-button';
import { ProgressBar } from '@/components/progress-bar';
import { Surface } from '@/components/surface';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { withOpacity } from '@/constants/style';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useChecklist } from '@/hooks/use-checklist';
import { useDocuments } from '@/hooks/use-documents';
import { useItinerary } from '@/hooks/use-itinerary';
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

  const remainingDays = daysUntil(trip.startDate);
  const doneCount = checklistItems.filter((item) => item.isDone).length;
  const checklistProgress = checklistItems.length > 0 ? doneCount / checklistItems.length : 0;
  const todayIso = new Date().toISOString().slice(0, 10);
  const nextItineraryItem = itineraryItems
    .filter((item) => item.date >= todayIso)
    .sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order)[0];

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

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.topRow}>
            <Pressable onPress={() => router.back()} hitSlop={8}>
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                size={22}
                tintColor={theme.text}
              />
            </Pressable>
            <Pressable onPress={handleDelete} hitSlop={8}>
              <SymbolView
                name={{ ios: 'ellipsis.circle', android: 'more_horiz', web: 'more_horiz' }}
                size={22}
                tintColor={theme.text}
              />
            </Pressable>
          </View>

          <View style={styles.titleBlock}>
            <ThemedText type="subtitle">{trip.destination}</ThemedText>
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
            {remainingDays >= 0 && <Badge label={`Faltam ${remainingDays} dias`} variant="info" />}
          </View>

          <View style={styles.statsGrid}>
            <StatCard
              icon={{ ios: 'moon.stars', android: 'bedtime', web: 'bedtime' }}
              tint="#208AEF"
              label="Duração"
              value={`${countNights(trip.startDate, trip.endDate)} noites`}
            />
            <StatCard
              icon={{ ios: 'folder', android: 'folder', web: 'folder' }}
              tint="#B259D9"
              label="Documentos"
              value={`${documents.length} arquivos`}
            />
            <StatCard
              icon={{ ios: 'checklist', android: 'checklist', web: 'checklist' }}
              tint="#1F9254"
              label="Checklist"
              value={
                checklistItems.length > 0 ? `${Math.round(checklistProgress * 100)}% concluído` : 'Vazio'
              }>
              {checklistItems.length > 0 && (
                <ProgressBar progress={checklistProgress} tint="#1F9254" />
              )}
            </StatCard>
            <StatCard
              icon={{ ios: 'mappin.and.ellipse', android: 'place', web: 'place' }}
              tint="#D97C32"
              label="Próximo no roteiro"
              value={nextItineraryItem ? nextItineraryItem.title : 'Nada agendado'}
            />
          </View>

          {trip.notes && (
            <Surface style={styles.notes}>
              <ThemedText type="small" themeColor="textSecondary">
                Notas
              </ThemedText>
              <ThemedText>{trip.notes}</ThemedText>
            </Surface>
          )}

          <PrimaryButton
            label="Editar viagem"
            variant="secondary"
            onPress={() => router.push({ pathname: '/nova-viagem', params: { id: trip.id } })}
          />
        </ScrollView>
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
  children?: React.ReactNode;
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
  content: {
    padding: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.four,
    gap: Spacing.four,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleBlock: {
    gap: Spacing.half,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
    justifyContent: 'space-between',
  },
  statCard: {
    flexBasis: '48%',
    gap: Spacing.one,
  },
  statIconChip: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notes: {
    gap: Spacing.half,
  },
});
