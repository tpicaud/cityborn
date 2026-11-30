'use client';

import { Popup } from '@cityborn/design-system';
import { Spinner } from 'tamagui';

export function ReconnectingDialog() {
  return (
    <Popup open title="Reconnexion">
      <Spinner color="white" />
    </Popup>
  );
}
