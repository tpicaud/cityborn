import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildGameConfig,
  buildPack,
  buildTheme,
  type GameConfig,
  type Pack,
  type Theme,
} from '@cityborn/api';
import { createLobbyPackSummary, type LobbyPackSummary } from './lobbyPack';

const tennis: Theme = buildTheme({
  id: '7b1d6d0e-8f43-4a8f-9a55-1f1f6d1c0001',
  name: 'Tennis',
});
const usOpen: Pack = buildPack({
  id: '00000000-0000-4000-8000-000000000021',
  name: 'US Open Tour',
  image: 'https://example.com/us-open.png',
  themeId: tennis.id,
});

describe('createLobbyPackSummary', () => {
  it('describes the selected pack with its visual and theme', () => {
    const gameConfig: GameConfig = buildGameConfig({ packs: [usOpen] });

    const summary: LobbyPackSummary = createLobbyPackSummary({
      gameConfig,
      publishedPacks: [buildPack(), usOpen],
      themes: [buildTheme(), tennis],
    });

    assert.deepEqual(summary, {
      name: 'US Open Tour',
      image: 'https://example.com/us-open.png',
      themeName: 'Tennis',
    });
  });

  it('announces every pack when no pack is selected', () => {
    const gameConfig: GameConfig = buildGameConfig({ packs: [] });

    const summary: LobbyPackSummary = createLobbyPackSummary({
      gameConfig,
      publishedPacks: [usOpen],
      themes: [tennis],
    });

    assert.deepEqual(summary, {
      name: 'Tous les packs',
      image: undefined,
      themeName: undefined,
    });
  });

  it('keeps the name of a selected pack missing from the published packs', () => {
    const gameConfig: GameConfig = buildGameConfig({ packs: [usOpen] });

    const summary: LobbyPackSummary = createLobbyPackSummary({
      gameConfig,
      publishedPacks: [],
      themes: [tennis],
    });

    assert.deepEqual(summary, {
      name: 'US Open Tour',
      image: undefined,
      themeName: undefined,
    });
  });
});
