'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import { frontendClientConfig } from '@/config/client';
import type { RoundMapApiProviderProps } from './RoundMap';

const RoundMapApiProvider: ComponentType<RoundMapApiProviderProps> = dynamic(
  () => import('./RoundMap').then((roundMap) => roundMap.RoundMapApiProvider),
  { ssr: false },
);

export function RoundMapPreload() {
  return (
    <RoundMapApiProvider
      googleMapsApiKey={frontendClientConfig.googleMapsApiKey}
    />
  );
}
