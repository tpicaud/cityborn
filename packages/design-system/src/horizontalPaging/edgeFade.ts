import {
  getTokenValue,
  type ScrollViewProps,
  type Tokens,
  useMedia,
} from 'tamagui';
import type { PagingState } from './useHorizontalPaging';

type SpaceToken = `${Extract<keyof Tokens['space'], string | number>}`;

type EdgeFadeLengths = {
  transparentUntil: SpaceToken;
  opaqueFrom: SpaceToken;
};

const phoneEdgeFade: EdgeFadeLengths = {
  transparentUntil: '8',
  opaqueFrom: '20',
};

const tabletEdgeFade: EdgeFadeLengths = {
  transparentUntil: '20',
  opaqueFrom: '36',
};

function spaceLength(token: SpaceToken): number {
  const length: unknown = getTokenValue(token, 'space');
  if (typeof length !== 'number') {
    throw new Error(`Unknown space token: ${token}`);
  }
  return length;
}

function edgeFadeGradient({
  lengths,
  fadeStart,
  fadeEnd,
}: {
  lengths: EdgeFadeLengths;
  fadeStart: boolean;
  fadeEnd: boolean;
}): string {
  const transparentUntil: number = spaceLength(lengths.transparentUntil);
  const opaqueFrom: number = spaceLength(lengths.opaqueFrom);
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
  return spaceLength((md ? tabletEdgeFade : phoneEdgeFade).opaqueFrom);
}
