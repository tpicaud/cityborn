'use client';

import type { PlayerId } from '@cityborn/api';
import { BodyText, Button, Popup, TextButton } from '@cityborn/design-system';
import { View } from 'tamagui';

type PlayerKickDialogProps = {
  isOpen: boolean;
  playerID: PlayerId | undefined;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
};

export function PlayerKickDialog({
  isOpen,
  playerID,
  onCancel,
  onConfirm,
}: PlayerKickDialogProps) {
  return (
    <Popup open={isOpen} onClose={onCancel} title="Exclure ce joueur ?">
      <View gap="4">
        <BodyText>{playerID} quittera le lobby.</BodyText>
        <Button compact label="Exclure" onPress={onConfirm} />
        <TextButton label="Annuler" onPress={onCancel} />
      </View>
    </Popup>
  );
}
