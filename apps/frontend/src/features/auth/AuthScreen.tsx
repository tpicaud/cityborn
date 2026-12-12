'use client';

import { BrandScreen } from '@cityborn/design-system';
import type { ReactNode } from 'react';

type AuthScreenProps = {
  title: string;
  children: ReactNode;
};

export function AuthScreen({ title, children }: AuthScreenProps) {
  return (
    <BrandScreen title={title} adaptiveDensity bottomSafeArea>
      {children}
    </BrandScreen>
  );
}
