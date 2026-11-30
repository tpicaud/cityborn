import { BrandScreen } from '@cityborn/design-system';
import type { ReactNode } from 'react';
import { KeyboardAvoidingArea } from '@/components/KeyboardAvoidingArea';

type AuthScreenProps = {
  title: string;
  children: ReactNode;
  bottomSafeArea?: boolean;
};

export function AuthScreen({
  title,
  children,
  bottomSafeArea = false,
}: AuthScreenProps) {
  return (
    <KeyboardAvoidingArea>
      <BrandScreen
        title={title}
        adaptiveDensity
        bottomSafeArea={bottomSafeArea}
      >
        {children}
      </BrandScreen>
    </KeyboardAvoidingArea>
  );
}
