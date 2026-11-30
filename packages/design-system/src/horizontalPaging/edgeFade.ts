import { type ScrollViewProps, useMedia } from 'tamagui';
import type { PagingState } from './useHorizontalPaging';

type EdgeFadeLengths = {
  transparentUntil: number;
  opaqueFrom: number;
};

const phoneEdgeFade: EdgeFadeLengths = { transparentUntil: 32, opaqueFrom: 72 };

const tabletEdgeFade: EdgeFadeLengths = {
  transparentUntil: 72,
  opaqueFrom: 144,
};

function edgeFadeGradient({
  lengths: { transparentUntil, opaqueFrom },
  fadeStart,
  fadeEnd,
}: {
  lengths: EdgeFadeLengths;
  fadeStart: boolean;
  fadeEnd: boolean;
}): string {
  const startStops: string = fadeStart
    ? `transparent ${transparentUntil}px, black ${opaqueFrom}px`
    : 'black 0';
  const endStops: string = fadeEnd
    ? `black calc(100% - ${opaqueFrom}px), transparent calc(100% - ${transparentUntil}px)`
    : 'black 100%';
  return `linear-gradient(to right, ${startStops}, ${endStops})`;
}

export function edgeFadeMask({
  canScrollBack,
  canScrollForward,
}: Pick<
  PagingState,
  'canScrollBack' | 'canScrollForward'
>): ScrollViewProps['maskImage'] {
  if (!canScrollBack && !canScrollForward) return 'none';
  const edges: { fadeStart: boolean; fadeEnd: boolean } = {
    fadeStart: canScrollBack,
    fadeEnd: canScrollForward,
  };
  return {
    hoverable: edgeFadeGradient({ lengths: phoneEdgeFade, ...edges }),
    'md:hoverable': edgeFadeGradient({ lengths: tabletEdgeFade, ...edges }),
  };
}

export function useEdgeFadeDepth(): number {
  const { md }: ReturnType<typeof useMedia> = useMedia();
  return (md ? tabletEdgeFade : phoneEdgeFade).opaqueFrom;
}
