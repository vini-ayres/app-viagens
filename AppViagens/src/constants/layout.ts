import { Spacing } from './theme';

export const Layout = {
  screenPadding: Spacing.four,
  sectionGap: Spacing.four,
  cardGap: Spacing.three,
  actionGap: Spacing.half,
  actionOverlap: 64,
  /** Pulled off the measured tab-bar clearance: the bar's visible top sits lower than its frame. */
  actionTrim: 24,
} as const;
