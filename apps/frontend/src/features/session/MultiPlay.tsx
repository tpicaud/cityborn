'use client';

import type { Navigation } from '@cityborn/client/platform';
import {
  formatSessionCodeInput,
  type SessionJoin,
  type SessionLauncher,
  useSessionJoin,
  useSessionLauncher,
} from '@cityborn/client/session';
import {
  Button,
  FormFields,
  Panel,
  PanelTitle,
  Screen,
  TextField,
} from '@cityborn/design-system';
import { Controller } from 'react-hook-form';
import { View } from 'tamagui';
import { KeyboardSubmit } from '@/components/KeyboardSubmit';
import { useNavigation } from '@/lib/navigation';

export function MultiPlay() {
  const navigation: Navigation = useNavigation();
  const { playMulti }: SessionLauncher = useSessionLauncher({ navigation });
  const { joinSessionForm, joinSession }: SessionJoin = useSessionJoin({
    navigation,
  });

  return (
    <Screen title="Multi" scrollable>
      <View gap="3 md:5">
        <Panel>
          <PanelTitle>Rejoindre une partie</PanelTitle>
          <form onSubmit={joinSession}>
            <FormFields>
              <Controller
                control={joinSessionForm.control}
                name="code"
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    value={value}
                    onChangeText={(sessionCodeInput: string) =>
                      onChange(formatSessionCodeInput(sessionCodeInput))
                    }
                    onBlur={onBlur}
                    inputRef={ref}
                    placeholder="Code du lobby"
                    inputMode="numeric"
                    autoComplete="off"
                    error={joinSessionForm.formState.errors.code?.message}
                    disabled={joinSessionForm.formState.isSubmitting}
                  />
                )}
              />
              <Button
                compact
                variant="secondary"
                label="Rejoindre"
                onPress={joinSession}
                loading={joinSessionForm.formState.isSubmitting}
              />
            </FormFields>
            <KeyboardSubmit />
          </form>
        </Panel>
        <Panel>
          <PanelTitle>Nouvelle partie</PanelTitle>
          <Button compact label="Créer une partie" onPress={playMulti} />
        </Panel>
      </View>
    </Screen>
  );
}
