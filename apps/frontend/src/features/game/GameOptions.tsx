'use client';

import type { GameOptionsMenu } from '@cityborn/client/game';
import { BodyText, Button, Popup } from '@cityborn/design-system';
import { View } from 'tamagui';
import { useBackInterception } from '@/lib/navigation';

type GameOptionsProps = {
  optionsMenu: GameOptionsMenu;
};

export function GameOptions({ optionsMenu }: GameOptionsProps) {
  useBackInterception(optionsMenu.open);

  return (
    <>
      <Popup
        open={optionsMenu.step === 'options'}
        onClose={optionsMenu.resume}
        title="Options"
      >
        <View gap="4">
          <Button compact label="Reprendre" onPress={optionsMenu.resume} />
          <Button
            variant="outline"
            label="Quitter"
            onPress={optionsMenu.requestLeave}
          />
        </View>
      </Popup>
      <Popup
        open={optionsMenu.step === 'leaveConfirmation'}
        onClose={optionsMenu.cancelLeave}
        title="Quitter la partie ?"
      >
        <View gap="4">
          <BodyText>Ta progression sera perdue.</BodyText>
          <Button compact label="Quitter" onPress={optionsMenu.confirmLeave} />
          <Button
            variant="outline"
            label="Annuler"
            onPress={optionsMenu.cancelLeave}
          />
        </View>
      </Popup>
    </>
  );
}
