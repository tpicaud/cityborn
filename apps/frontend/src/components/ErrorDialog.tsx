'use client';

import type { ErrorDialogProps } from '@cityborn/client';
import { BodyText, Popup } from '@cityborn/design-system';

export function ErrorDialog({
  errorMessage,
  open,
  setOpen,
  onExited,
}: ErrorDialogProps) {
  return (
    <Popup
      open={open}
      title="Erreur"
      onClose={() => {
        setOpen(false);
        onExited?.();
      }}
    >
      <BodyText role="alert">{errorMessage}</BodyText>
    </Popup>
  );
}
