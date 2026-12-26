import assert from 'node:assert/strict';
import { describe, it, type TestContext } from 'node:test';
import {
  buildCatalogSection,
  buildPack,
  buildTheme,
  type CatalogSection,
  contract,
  type Pack,
  type Theme,
} from '@cityborn/api';
import { hydrate, QueryClient } from '@tanstack/react-query';
import {
  type ContractClient,
  createCookieContractClient,
} from '../../api/contractClient';
import { createPackApi, type PackApi } from '../../domains/pack/packApi';
import { publishedPacksQueryOptions } from '../../domains/pack/packQueries';
import {
  createSoloPlayCatalogSnapshot,
  type SoloPlayCatalogSnapshot,
} from './soloPlayCatalog';

const apiBaseUrl: string = 'https://api.cityborn.test';

const contractClient: ContractClient = createCookieContractClient(apiBaseUrl);

function snapshotData(snapshot: SoloPlayCatalogSnapshot): unknown[] {
  return snapshot.queries.map(({ state }) => state.data);
}

describe('createSoloPlayCatalogSnapshot', () => {
  it('holds the published packs, themes and catalog sections', async (context: TestContext) => {
    const pack: Pack = buildPack();
    const theme: Theme = buildTheme();
    const section: CatalogSection = buildCatalogSection({
      packIds: [pack.id],
    });
    const bodies: Map<string, unknown> = new Map<string, unknown>([
      [`${apiBaseUrl}${contract.pack.getPacks.path}`, [pack]],
      [`${apiBaseUrl}${contract.theme.getPlayableThemes.path}`, [theme]],
      [
        `${apiBaseUrl}${contract.catalogSection.getPlayableCatalogSections.path}`,
        [section],
      ],
    ]);
    context.mock.method(
      globalThis,
      'fetch',
      async (input: string | URL | Request) =>
        Response.json(bodies.get(String(input))),
    );

    const snapshot: SoloPlayCatalogSnapshot =
      await createSoloPlayCatalogSnapshot(contractClient);

    assert.deepEqual(snapshotData(snapshot), [[pack], [theme], [section]]);
  });

  it('is refreshed when the app opens, however recent it is', async (context: TestContext) => {
    const outdatedPack: Pack = buildPack({ name: 'Outdated' });
    const currentPack: Pack = buildPack({ name: 'Current' });
    const publishedPacks: Pack[][] = [[outdatedPack], [currentPack]];
    const packsUrl: string = `${apiBaseUrl}${contract.pack.getPacks.path}`;
    context.mock.method(
      globalThis,
      'fetch',
      async (input: string | URL | Request) =>
        Response.json(String(input) === packsUrl ? publishedPacks.shift() : []),
    );
    const queryClient: QueryClient = new QueryClient();
    context.after(() => queryClient.clear());
    hydrate(queryClient, await createSoloPlayCatalogSnapshot(contractClient));
    const packApi: PackApi = createPackApi(contractClient);
    const cachedPacks: () => Pack[] | undefined = () =>
      queryClient.getQueryData(publishedPacksQueryOptions(packApi).queryKey);
    assert.deepEqual(cachedPacks(), [outdatedPack]);

    await queryClient.prefetchQuery(publishedPacksQueryOptions(packApi));

    assert.deepEqual(cachedPacks(), [currentPack]);
  });

  it('stays empty when the API is unreachable', async (context: TestContext) => {
    context.mock.method(globalThis, 'fetch', () =>
      Promise.reject(new TypeError('fetch failed')),
    );

    const snapshot: SoloPlayCatalogSnapshot =
      await createSoloPlayCatalogSnapshot(contractClient);

    assert.deepEqual(snapshotData(snapshot), []);
  });
});
