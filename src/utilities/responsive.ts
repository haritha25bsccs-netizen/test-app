import { useWindowDimensions } from 'react-native';

import { spacing } from './theme';

/**
 * Simple responsive helpers so layouts adapt from small phones to tablets/web
 * without platform-specific code.
 */
export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isCompact = width < 360;
  const isTablet = width >= 700;
  const isWide = width >= 1024;
  const horizontalPadding = isTablet ? spacing.xxl : spacing.xl;
  const contentMaxWidth = isTablet ? 760 : undefined;
  const contentWidth = Math.min(
    Math.max(0, width - horizontalPadding * 2),
    contentMaxWidth ?? Number.MAX_SAFE_INTEGER,
  );

  return {
    width,
    height,
    isCompact,
    isTablet,
    isWide,
    horizontalPadding,
    contentMaxWidth,
    contentWidth,
    cardColumns: isWide ? 4 : isTablet ? 3 : 2,
    statColumns: isTablet ? 3 : 2,
    chartHeight: Math.min(180, Math.max(120, Math.round(height * 0.22))),
    /** Width of one item in a wrapping row of `columns` items separated by `gap`. */
    gridWidth: (columns: number, gap = spacing.md) =>
      Math.max(0, (contentWidth - gap * (columns - 1)) / columns),
  };
}

export type ResponsiveLayout = ReturnType<typeof useResponsive>;
