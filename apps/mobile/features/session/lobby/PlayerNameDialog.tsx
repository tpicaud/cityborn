import type { PlayerId } from '@cityborn/api';
import {
  type PlayerNameForm,
  usePlayerNameForm,
} from '@cityborn/client/session';
import { Button, FormFields, Popup, TextField } from '@cityborn/design-system';
import type { ReactNode } from 'react';
import { Controller } from 'react-hook-form';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { View } from 'tamagui';

type PlayerNameDialogProps = {
  isOpen: boolean;
  onJoin: (playerID: PlayerId) => Promise<void>;
  onClose: () => void;
};

function PlayerNamePopupContainer({ children }: { children: ReactNode }) {
  return (
    <KeyboardAvoidingView
      pointerEvents="box-none"
      style={{ flex: 1, width: '100%' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View
        flex={1}
        items="center"
        justify="center"
        py="4"
        pointerEvents="box-none"
      >
        {children}
      </View>
    </KeyboardAvoidingView>
  );
}

export function PlayerNameDialog({
  isOpen,
  onJoin,
  onClose,
}: PlayerNameDialogProps) {
  const playerNameForm: PlayerNameForm = usePlayerNameForm();
  const submitPlayerName = playerNameForm.handleSubmit(({ playerID }) =>
    onJoin(playerID),
  );

  return (
    <Popup
      open={isOpen}
      onClose={onClose}
      title="Ton pseudo"
      contentContainer={PlayerNamePopupContainer}
    >
      <FormFields>
        <Controller
          control={playerNameForm.control}
          name="playerID"
          render={({ field: { onChange, onBlur, value, ref } }) => (
            <TextField
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              inputRef={ref}
              placeholder="Pseudo"
              autoComplete="off"
              error={playerNameForm.formState.errors.playerID?.message}
              disabled={playerNameForm.formState.isSubmitting}
              returnKeyType="go"
              onSubmitEditing={() => void submitPlayerName()}
            />
          )}
        />
        <Button
          compact
          label="Rejoindre"
          onPress={submitPlayerName}
          loading={playerNameForm.formState.isSubmitting}
        />
      </FormFields>
    </Popup>
  );
}
