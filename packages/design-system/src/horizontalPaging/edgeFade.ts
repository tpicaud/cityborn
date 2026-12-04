import {
  getTokenValue,
  isWeb,
  type ScrollViewProps,
  type Tokens,
} from 'tamagui';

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

type EdgeFade = {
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

export function edgeFade({
  canScrollBack,
  canScrollForward,
  arrowsOnEdges,
  md,
  hoverable,
  desktopScale,
}: {
  canScrollBack: boolean;
  canScrollForward: boolean;
  arrowsOnEdges: boolean;
  md: boolean;
  hoverable: boolean;
  desktopScale: number;
}): EdgeFade {
  const profile: EdgeFadeProfile =
    arrowsOnEdges && hoverable ? arrowEdgeFade : openEdgeFade;
  const lengths: EdgeFadeLengths = md ? profile.tablet : profile.phone;
  const transparentUntil: number =
    spaceLength(lengths.transparentUntil) * desktopScale;
  const opaqueFrom: number = spaceLength(lengths.opaqueFrom) * desktopScale;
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
