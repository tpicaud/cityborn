'use client';

import {
  type PasswordResetFlow,
  usePasswordResetFlow,
} from '@cityborn/client/auth';
import type { Navigation } from '@cityborn/client/platform';
import {
  BodyText,
  Button,
  FormFields,
  TextButton,
  TextField,
} from '@cityborn/design-system';
import { type RefObject, useEffect, useRef, useState } from 'react';
import { Controller } from 'react-hook-form';
import { Spinner, View } from 'tamagui';
import { KeyboardSubmit } from '@/components/KeyboardSubmit';
import { useNavigation } from '@/lib/navigation';
import { AuthScreen } from './AuthScreen';
import { RequestPasswordResetDialog } from './RequestPasswordResetDialog';

type PasswordResetLink = {
  token: string;
  generation: number;
};

export function ResetPasswordForm() {
  const [link, setLink] = useState<PasswordResetLink | null>(null);
  const linkGeneration: RefObject<number> = useRef<number>(0);

  useEffect(() => {
    const readLink: () => void = () => {
      const token: string =
        new URLSearchParams(window.location.hash.slice(1)).get('token') ?? '';
      const generation: number = ++linkGeneration.current;
      setLink({ token, generation });
    };
    readLink();
    window.addEventListener('hashchange', readLink);
    return () => {
      linkGeneration.current += 1;
      window.removeEventListener('hashchange', readLink);
    };
  }, []);

  return (
    <AuthScreen title="Nouveau mot de passe" bottomSafeArea>
      {link ? (
        <PasswordResetTokenForm
          key={link.generation}
          token={link.token}
          onPasswordReset={() => {
            const currentToken: string | null = new URLSearchParams(
              window.location.hash.slice(1),
            ).get('token');
            if (
              linkGeneration.current !== link.generation ||
              currentToken !== link.token
            )
              return;
            window.history.replaceState(
              null,
              '',
              `${window.location.pathname}${window.location.search}`,
            );
          }}
        />
      ) : (
        <View role="progressbar" aria-label="Chargement du lien">
          <Spinner color="white" />
        </View>
      )}
    </AuthScreen>
  );
}

function PasswordResetTokenForm({
  token,
  onPasswordReset,
}: {
  token: string;
  onPasswordReset: () => void;
}) {
  const navigation: Navigation = useNavigation();
  const {
    form: {
      control,
      formState: { errors, isSubmitting },
    },
    status,
    submit,
  }: PasswordResetFlow = usePasswordResetFlow({ token, onPasswordReset });

  return (
    <>
      {status === 'ready' && (
        <form onSubmit={submit}>
          <FormFields>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                  placeholder="Nouveau mot de passe"
                  autoComplete="new-password"
                  error={errors.password?.message}
                  disabled={isSubmitting}
                  secureTextEntry
                />
              )}
            />
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                  placeholder="Confirme ton mot de passe"
                  autoComplete="new-password"
                  error={errors.confirmPassword?.message}
                  disabled={isSubmitting}
                  secureTextEntry
                  returnKeyType="done"
                />
              )}
            />
            <Button
              compact
              label="Modifier mon mot de passe"
              onPress={submit}
              loading={isSubmitting}
            />
          </FormFields>
          <KeyboardSubmit />
        </form>
      )}

      {status === 'invalid' && (
        <>
          <BodyText role="alert">
            Le lien de réinitialisation est invalide, expiré ou déjà utilisé.
          </BodyText>
          <RequestPasswordResetDialog />
        </>
      )}

      {status === 'success' && (
        <View gap="4" role="status">
          <BodyText emphasized>Ton mot de passe a bien été modifié.</BodyText>
          <BodyText>
            Tu peux te connecter avec ton nouveau mot de passe depuis l’accueil
            du site ou dans l’application Cityborn sur ton mobile.
          </BodyText>
          <Button
            compact
            label="Retour à l’accueil"
            onPress={() => navigation.returnTo('/')}
          />
        </View>
      )}

      {status !== 'success' && (
        <View gap="2">
          <TextButton
            label="Retour à l’accueil"
            onPress={() => navigation.returnTo('/')}
          />
          <BodyText>
            Sur mobile, reviens dans l’application Cityborn après avoir modifié
            ton mot de passe.
          </BodyText>
        </View>
      )}
    </>
  );
}
