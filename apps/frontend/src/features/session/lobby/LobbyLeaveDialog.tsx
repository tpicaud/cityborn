'use client';

import { BodyText, Button, Popup } from '@cityborn/design-system';
import { View } from 'tamagui';

type LobbyLeaveDialogProps = {
  isOpen: boolean;
  announcesHostHandover: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
};

export function LobbyLeaveDialog({
  isOpen,
  announcesHostHandover,
  onCancel,
  onConfirm,
}: LobbyLeaveDialogProps) {
  return (
    <Popup open={isOpen} onClose={onCancel} title="Quitter le lobby ?">
      <View gap="4">
        {announcesHostHandover && (
          <BodyText>Un autre joueur deviendra hôte.</BodyText>
        )}
        <Button compact label="Quitter" onPress={onConfirm} />
        <Button variant="outline" label="Annuler" onPress={onCancel} />
      </View>
    </Popup>
  );
}
