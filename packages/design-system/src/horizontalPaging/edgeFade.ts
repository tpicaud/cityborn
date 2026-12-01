import {
  getTokenValue,
  isWeb,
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

type EdgeFadeProfile = {
  phone: EdgeFadeLengths;
  tablet: EdgeFadeLengths;
};

const openEdgeFade: EdgeFadeProfile = {
  phone: { transparentUntil: '0', opaqueFrom: '10' },
  tablet: { transparentUntil: '0', opaqueFrom: '20' },
};

const arrowEdgeFade: EdgeFadeProfile = {
  phone: { transparentUntil: '10', opaqueFrom: '20' },
  tablet: { transparentUntil: '20', opaqueFrom: '36' },
};

export type EdgeFade = {
  maskImage: ScrollViewProps['maskImage'];
  depth: number;
};

function spaceLength(token: SpaceToken): number {
  const length: unknown = getTokenValue(token, 'space');
  if (typeof length !== 'number') {
    throw new Error(`Unknown space token: ${token}`);
  }
  return length;
}

function edgeFadeGradient({
  transparentUntil,
  opaqueFrom,
  fadeStart,
  fadeEnd,
}: {
  transparentUntil: number;
  opaqueFrom: number;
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

export function useEdgeFade({
  canScrollBack,
  canScrollForward,
  underArrows,
}: Pick<PagingState, 'canScrollBack' | 'canScrollForward'> & {
  underArrows: boolean;
}): EdgeFade {
  const { md, hoverable }: ReturnType<typeof useMedia> = useMedia();
  const profile: EdgeFadeProfile =
    underArrows && hoverable ? arrowEdgeFade : openEdgeFade;
  const lengths: EdgeFadeLengths = md ? profile.tablet : profile.phone;
  const transparentUntil: number = spaceLength(lengths.transparentUntil);
  const opaqueFrom: number = spaceLength(lengths.opaqueFrom);
  const fades: boolean = canScrollBack || canScrollForward;
  const webMask: string = fades
    ? edgeFadeGradient({
        transparentUntil,
        opaqueFrom,
        fadeStart: canScrollBack,
        fadeEnd: canScrollForward,
      })
    : 'none';

  return {
    maskImage: isWeb ? webMask : undefined,
    depth: opaqueFrom,
  };
}
