import { createCookieContractClient } from '@cityborn/client/api';
import {
  createSoloPlayCatalogSnapshot,
  SoloPlayCatalogProvider,
  type SoloPlayCatalogSnapshot,
} from '@cityborn/client/session';
import { frontendClientConfig } from '@/config/client';
import { SoloPlay } from '@/features/session/SoloPlay';

export default async function SoloPage() {
  const snapshot: SoloPlayCatalogSnapshot = await createSoloPlayCatalogSnapshot(
    createCookieContractClient(frontendClientConfig.restBackendUrl),
  );

  return (
    <SoloPlayCatalogProvider snapshot={snapshot}>
      <SoloPlay />
    </SoloPlayCatalogProvider>
  );
}
