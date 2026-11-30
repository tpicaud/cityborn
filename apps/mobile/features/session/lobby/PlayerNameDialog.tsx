import type { PlayerId } from '@cityborn/api';
import {
  type PlayerNameForm,
  usePlayerNameForm,
} from '@cityborn/client/session';
import { Button, FormFields, Popup, TextField } from '@cityborn/design-system';
import { Controller } from 'react-hook-form';
import { KeyboardAvoidingPopupContainer } from '@/components/KeyboardAvoidingArea';

type PlayerNameDialogProps = {
  isOpen: boolean;
  onJoin: (playerID: PlayerId) => Promise<void>;
  onClose: () => void;
};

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
      contentContainer={KeyboardAvoidingPopupContainer}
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
