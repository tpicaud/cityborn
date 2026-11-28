import type { Navigation } from '@cityborn/client/platform';
import {
  formatSessionCodeInput,
  type SessionLauncher,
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
import { KeyboardAvoidingView, Platform } from 'react-native';
import { View } from 'tamagui';
import { useNavigation } from '@/lib/navigation';

export function MultiPlay() {
  const navigation: Navigation = useNavigation();
  const { joinSessionForm, playMulti, joinSession }: SessionLauncher =
    useSessionLauncher({ navigation });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Screen title="Multi" scrollable>
        <View gap="3 md:5">
          <Panel>
            <PanelTitle>Rejoindre une partie</PanelTitle>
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
                    placeholder="Code de la partie"
                    inputMode="numeric"
                    autoComplete="off"
                    error={joinSessionForm.formState.errors.code?.message}
                    disabled={joinSessionForm.formState.isSubmitting}
                    returnKeyType="go"
                    onSubmitEditing={() => void joinSession()}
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
          </Panel>
          <Panel>
            <PanelTitle>Nouvelle partie</PanelTitle>
            <Button compact label="Créer une partie" onPress={playMulti} />
          </Panel>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
