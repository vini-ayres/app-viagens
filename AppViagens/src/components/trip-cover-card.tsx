import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CoverBackdrop, coverTextColors } from './cover-backdrop';
import { StatusPill } from './status-pill';
import { ThemedText } from './themed-text';

import { Radius, Shadow } from '@/constants/style';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Trip } from '@/models';
import { getTripCoverUri } from '@/utils/images';
import { getTripStatus } from '@/utils/trip-status';

type TripCoverCardProps = {
  trip: Trip;
  size?: 'featured' | 'grid';
  /** Card width (grid size); height follows the featured card's proportion. */
  width?: number;
  /** Extra line under the destination (dates, countdown...). */
  caption?: string;
  /** Extra content at the bottom of the card, e.g. a progress bar. */
  footer?: ReactNode;
};

const PIN_ICON = { ios: 'mappin.and.ellipse', android: 'place', web: 'place' } as const;

/**
 * Trip card with the cover photo full-bleed, a status pill in the top-right
 * corner and title + destination over a dark gradient. Without a cover photo
 * it falls back to a plain dark card with the same layout.
 */
export function TripCoverCard({ trip, size = 'featured', width, caption, footer }: TripCoverCardProps) {
  const theme = useTheme();
  const coverUri = getTripCoverUri(trip);
  const status = getTripStatus(trip);
  const isFeatured = size === 'featured';
  const hasPhoto = Boolean(coverUri);
  const { primary: textColor, secondary: secondaryColor } = coverTextColors(hasPhoto, theme);

  return (
    <Link href={{ pathname: '/viagem/[id]', params: { id: trip.id } }} asChild>
      <Pressable>
        {({ pressed }) => (
          <View
            style={[
              isFeatured ? styles.featured : styles.grid,
              !isFeatured && width ? { width, height: Math.round(width * 1.3) } : undefined,
              { backgroundColor: theme.backgroundElement },
              pressed && styles.pressed,
            ]}>
            <CoverBackdrop uri={coverUri} fallbackIconSize={isFeatured ? 96 : 64} />

            <StatusPill
              label={status.label}
              color={status.color}
              onPhoto={hasPhoto}
              style={[styles.pill, isFeatured ? styles.pillFeatured : styles.pillCompact]}
            />

            <View style={[styles.content, isFeatured ? styles.contentFeatured : styles.contentCompact]}>
              <ThemedText
                type={isFeatured ? 'subtitle' : 'smallBold'}
                numberOfLines={2}
                style={[{ color: textColor }, isFeatured && styles.featuredTitle]}>
                {trip.title}
              </ThemedText>
              <View style={styles.destinationRow}>
                <SymbolView name={PIN_ICON} size={14} tintColor={secondaryColor} />
                <ThemedText type="small" numberOfLines={1} style={[styles.shrink, { color: secondaryColor }]}>
                  {trip.destination}
                </ThemedText>
              </View>
              {caption && (
                <ThemedText type="small" numberOfLines={1} style={{ color: secondaryColor }}>
                  {caption}
                </ThemedText>
              )}
              {footer}
            </View>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  featured: {
    height: 260,
    borderRadius: Radius.large,
    overflow: 'hidden',
    ...Shadow.card,
  },
  grid: {
    width: 160,
    height: 208,
    borderRadius: Radius.medium,
    overflow: 'hidden',
    ...Shadow.card,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  pill: {
    position: 'absolute',
  },
  pillFeatured: {
    top: Spacing.three,
    right: Spacing.three,
  },
  pillCompact: {
    top: Spacing.two,
    right: Spacing.two,
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  contentFeatured: {
    padding: Spacing.three,
    gap: Spacing.one,
  },
  contentCompact: {
    padding: Spacing.three - 2,
    gap: Spacing.one,
  },
  featuredTitle: {
    fontSize: 24,
    lineHeight: 30,
  },
  destinationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  shrink: {
    flexShrink: 1,
  },
});
