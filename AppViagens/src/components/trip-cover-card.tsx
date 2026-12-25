import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from './themed-text';

import { Radius, Shadow, withOpacity } from '@/constants/style';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Trip } from '@/models';
import { getTripCoverUri } from '@/utils/images';
import { getTripStatus } from '@/utils/trip-status';

type TripCoverCardProps = {
  trip: Trip;
  size?: 'featured' | 'compact';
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
export function TripCoverCard({ trip, size = 'featured', caption, footer }: TripCoverCardProps) {
  const theme = useTheme();
  const coverUri = getTripCoverUri(trip);
  const status = getTripStatus(trip);
  const isFeatured = size === 'featured';
  const hasPhoto = Boolean(coverUri);
  const textColor = hasPhoto ? '#ffffff' : theme.text;
  const secondaryColor = hasPhoto ? 'rgba(255,255,255,0.85)' : theme.textSecondary;

  return (
    <Link href={{ pathname: '/viagem/[id]', params: { id: trip.id } }} asChild>
      <Pressable>
        {({ pressed }) => (
          <View
            style={[
              isFeatured ? styles.featured : styles.compact,
              { backgroundColor: theme.backgroundElement },
              pressed && styles.pressed,
            ]}>
            {hasPhoto ? (
              <>
                <Image source={{ uri: coverUri }} style={styles.fill} contentFit="cover" transition={300} />
                <View style={[styles.fill, styles.gradient]} />
              </>
            ) : (
              <View style={styles.fallbackIcon}>
                <SymbolView
                  name={{ ios: 'airplane', android: 'flight', web: 'flight' }}
                  size={isFeatured ? 96 : 56}
                  tintColor={withOpacity('#208AEF', 0.18)}
                />
              </View>
            )}

            <View
              style={[
                styles.pill,
                isFeatured ? styles.pillFeatured : styles.pillCompact,
                { backgroundColor: hasPhoto ? 'rgba(0,0,0,0.45)' : theme.backgroundSelected },
              ]}>
              <View style={[styles.dot, { backgroundColor: status.color }]} />
              <ThemedText style={[styles.pillLabel, { color: textColor }]}>{status.label}</ThemedText>
            </View>

            <View style={[styles.content, isFeatured ? styles.contentFeatured : styles.contentCompact]}>
              <ThemedText
                type={isFeatured ? 'subtitle' : 'smallBold'}
                numberOfLines={isFeatured ? 2 : 1}
                style={[{ color: textColor }, isFeatured && styles.featuredTitle]}>
                {trip.title}
              </ThemedText>
              <View style={styles.destinationRow}>
                <SymbolView name={PIN_ICON} size={isFeatured ? 14 : 12} tintColor={secondaryColor} />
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
  compact: {
    width: 180,
    height: 150,
    borderRadius: Radius.medium,
    overflow: 'hidden',
    ...Shadow.card,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  gradient: {
    experimental_backgroundImage:
      'linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.55) 65%, rgba(0,0,0,0.85) 100%)',
  },
  fallbackIcon: {
    position: 'absolute',
    top: Spacing.three,
    left: Spacing.three,
  },
  pill: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  pillFeatured: {
    top: Spacing.three,
    right: Spacing.three,
  },
  pillCompact: {
    top: Spacing.two,
    right: Spacing.two,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pillLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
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
    padding: Spacing.two + 2,
    gap: 2,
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
