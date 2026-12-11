import type { Coord } from '@cityborn/api';
import { latitudeAtMercatorY, mercatorY } from './mercator';

export type MapCamera = {
  center: Coord;
  zoom: number;
};

export type MapPadding = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type MapViewport = {
  width: number;
  height: number;
  padding: MapPadding;
};

type WorldPoint = {
  x: number;
  y: number;
};

const worldSize: number = 256;
const closestResultZoom: number = 10;

function toWorldPoint({ lat, lng }: Coord): WorldPoint {
  return {
    x: ((lng + 180) / 360) * worldSize,
    y: (0.5 - mercatorY(lat) / (2 * Math.PI)) * worldSize,
  };
}

function toCoord({ x, y }: WorldPoint): Coord {
  return {
    lat: latitudeAtMercatorY((0.5 - y / worldSize) * 2 * Math.PI),
    lng: (((((x / worldSize) * 360) % 360) + 360) % 360) - 180,
  };
}

function shortestLongitudeDelta({
  from,
  to,
}: {
  from: Coord;
  to: Coord;
}): number {
  return ((((to.lng - from.lng + 180) % 360) + 360) % 360) - 180;
}

export function createRoundResultCamera({
  answer,
  guess,
  viewport: { width, height, padding },
}: {
  answer: Coord;
  guess: Coord | undefined;
  viewport: MapViewport;
}): MapCamera {
  const answerPoint: WorldPoint = toWorldPoint(answer);
  const guessPoint: WorldPoint = guess
    ? {
        x:
          answerPoint.x +
          (shortestLongitudeDelta({ from: answer, to: guess }) / 360) *
            worldSize,
        y: toWorldPoint(guess).y,
      }
    : answerPoint;
  const availableWidth: number = Math.max(
    1,
    width - padding.left - padding.right,
  );
  const availableHeight: number = Math.max(
    1,
    height - padding.top - padding.bottom,
  );
  const fittingScale: number = Math.min(
    availableWidth / Math.abs(guessPoint.x - answerPoint.x),
    availableHeight / Math.abs(guessPoint.y - answerPoint.y),
  );
  const zoom: number = Math.min(
    closestResultZoom,
    Math.floor(Math.log2(fittingScale)),
  );
  const scale: number = 2 ** zoom;

  return {
    center: toCoord({
      x:
        (answerPoint.x + guessPoint.x) / 2 -
        (padding.left - padding.right) / 2 / scale,
      y:
        (answerPoint.y + guessPoint.y) / 2 -
        (padding.top - padding.bottom) / 2 / scale,
    }),
    zoom,
  };
}
