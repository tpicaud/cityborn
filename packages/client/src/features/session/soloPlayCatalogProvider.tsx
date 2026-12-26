'use client';

import { HydrationBoundary } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { SoloPlayCatalogSnapshot } from './soloPlayCatalog';

type SoloPlayCatalogProviderProps = {
  snapshot: SoloPlayCatalogSnapshot;
  children: ReactNode;
};

export function SoloPlayCatalogProvider({
  snapshot,
  children,
}: SoloPlayCatalogProviderProps) {
  return <HydrationBoundary state={snapshot}>{children}</HydrationBoundary>;
}
