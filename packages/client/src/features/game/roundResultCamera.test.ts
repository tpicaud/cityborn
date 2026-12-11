import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Coord } from '@cityborn/api';
import {
  createRoundResultCamera,
  type MapCamera,
  type MapPadding,
} from './roundResultCamera';

const alencon: Coord = { lat: 48.4325, lng: 0.0931 };
const orenburg: Coord = { lat: 51.5, lng: 55.1 };
const roundHudPadding: MapPadding = {
  top: 81.6,
  right: 40.8,
  bottom: 163.2,
  left: 40.8,
};
const noPadding: MapPadding = { top: 0, right: 0, bottom: 0, left: 0 };

function roundedCamera({ center, zoom }: MapCamera): MapCamera {
  return {
    center: { lat: +center.lat.toFixed(2), lng: +center.lng.toFixed(2) },
    zoom,
  };
}

describe('createRoundResultCamera', () => {
  it('frames the guess and the answer like Google Maps fitBounds', () => {
    const camera: MapCamera = createRoundResultCamera({
      answer: alencon,
      guess: orenburg,
      viewport: { width: 1280, height: 800, padding: roundHudPadding },
    });

    assert.deepEqual(roundedCamera(camera), {
      center: { lat: 47.63, lng: 27.6 },
      zoom: 4,
    });
  });

  it('zooms in further on a larger window', () => {
    const camera: MapCamera = createRoundResultCamera({
      answer: alencon,
      guess: orenburg,
      viewport: {
        width: 1920,
        height: 1000,
        padding: { top: 89.5, right: 44.8, bottom: 179.1, left: 44.8 },
      },
    });

    assert.deepEqual(roundedCamera(camera), {
      center: { lat: 48.71, lng: 27.6 },
      zoom: 5,
    });
  });

  it('centers on the answer at a city zoom when there is no guess', () => {
    const camera: MapCamera = createRoundResultCamera({
      answer: alencon,
      guess: undefined,
      viewport: { width: 1280, height: 800, padding: noPadding },
    });

    assert.deepEqual(roundedCamera(camera), {
      center: { lat: 48.43, lng: 0.09 },
      zoom: 10,
    });
  });

  it('keeps a city zoom when the guess lands next to the answer', () => {
    const camera: MapCamera = createRoundResultCamera({
      answer: alencon,
      guess: { lat: 48.433, lng: 0.094 },
      viewport: { width: 1280, height: 800, padding: roundHudPadding },
    });

    assert.equal(camera.zoom, 10);
  });

  it('frames across the antimeridian rather than around the world', () => {
    const camera: MapCamera = createRoundResultCamera({
      answer: { lat: 0, lng: 179 },
      guess: { lat: 0, lng: -179 },
      viewport: { width: 1280, height: 800, padding: noPadding },
    });

    assert.deepEqual(roundedCamera(camera), {
      center: { lat: 0, lng: -180 },
      zoom: 9,
    });
  });
});
