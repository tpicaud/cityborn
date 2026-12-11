import type { User } from '@cityborn/api';
import { type SignOut, useSignOut } from '@cityborn/client/auth';
import {
  type AccountDeletion,
  type ProfileEditor,
  useAccountDeletion,
  useProfileEditor,
} from '@cityborn/client/profile';
import {
  BodyText,
  Button,
  FormFields,
  Panel,
  PanelTitle,
  Popup,
  Screen,
  TextButton,
  TextField,
} from '@cityborn/design-system';
import { type ImperativeRouter, useRouter } from 'expo-router';
import { Controller } from 'react-hook-form';
import { View } from 'tamagui';
import { signOutFromGoogle } from '@/features/auth/SignInWithGoogleButton';

type AccountProps = {
  user: User;
  onBack: () => void;
};

export function Account({ user, onBack }: AccountProps) {
  const router: ImperativeRouter = useRouter();
  const leaveToHome: () => void = () => {
    void signOutFromGoogle();
    router.navigate('/');
  };
  const { signOut }: SignOut = useSignOut({ onSignedOut: leaveToHome });
  const {
    usernameForm,
    isUsernameUpdated,
    submitUsername,
    emailForm,
    isEmailUpdated,
    submitEmail,
    passwordForm,
    isPasswordUpdated,
    submitPassword,
  }: ProfileEditor = useProfileEditor();
  const {
    isConfirmationOpen,
    openConfirmation,
    closeConfirmation,
    deleteAccount,
  }: AccountDeletion = useAccountDeletion({
    onAccountDeleted: leaveToHome,
  });

  return (
    <Screen title="Mon compte" onBack={onBack} scrollable>
      <View gap="3 md:5">
        <Panel>
          <PanelTitle>Pseudo</PanelTitle>
          <FormFields>
            <Controller
              control={usernameForm.control}
              name="username"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                  placeholder="Pseudo"
                  autoComplete="username"
                  error={usernameForm.formState.errors.username?.message}
                  disabled={usernameForm.formState.isSubmitting}
                  returnKeyType="done"
                  onSubmitEditing={() => void submitUsername()}
                />
              )}
            />
            {isUsernameUpdated && (
              <BodyText role="status">Pseudo modifié.</BodyText>
            )}
            <Button
              compact
              variant="secondary"
              label="Enregistrer"
              onPress={submitUsername}
              loading={usernameForm.formState.isSubmitting}
            />
          </FormFields>
        </Panel>
        {!user.isVerified && (
          <Panel>
            <PanelTitle>E-mail</PanelTitle>
            <FormFields>
              <Controller
                control={emailForm.control}
                name="email"
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    inputRef={ref}
                    placeholder="Adresse e-mail"
                    inputMode="email"
                    autoComplete="email"
                    error={emailForm.formState.errors.email?.message}
                    disabled={emailForm.formState.isSubmitting}
                    returnKeyType="done"
                    onSubmitEditing={() => void submitEmail()}
                  />
                )}
              />
              {isEmailUpdated && (
                <BodyText role="status">
                  Lien de vérification envoyé à ta nouvelle adresse.
                </BodyText>
              )}
              <Button
                compact
                variant="secondary"
                label="Corriger l’e-mail"
                onPress={submitEmail}
                loading={emailForm.formState.isSubmitting}
              />
            </FormFields>
          </Panel>
        )}
        {user.type === 'email' && (
          <Panel>
            <PanelTitle>Mot de passe</PanelTitle>
            <FormFields>
              <Controller
                control={passwordForm.control}
                name="currentPassword"
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    inputRef={ref}
                    placeholder="Mot de passe actuel"
                    autoComplete="current-password"
                    error={
                      passwordForm.formState.errors.currentPassword?.message
                    }
                    disabled={passwordForm.formState.isSubmitting}
                    secureTextEntry
                  />
                )}
              />
              <Controller
                control={passwordForm.control}
                name="newPassword"
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    inputRef={ref}
                    placeholder="Nouveau mot de passe"
                    autoComplete="new-password"
                    error={passwordForm.formState.errors.newPassword?.message}
                    disabled={passwordForm.formState.isSubmitting}
                    secureTextEntry
                  />
                )}
              />
              <Controller
                control={passwordForm.control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <TextField
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    inputRef={ref}
                    placeholder="Confirmation du nouveau mot de passe"
                    autoComplete="new-password"
                    error={
                      passwordForm.formState.errors.confirmPassword?.message
                    }
                    disabled={passwordForm.formState.isSubmitting}
                    secureTextEntry
                    returnKeyType="done"
                    onSubmitEditing={() => void submitPassword()}
                  />
                )}
              />
              {isPasswordUpdated && (
                <BodyText role="status">
                  Ton mot de passe a été modifié.
                </BodyText>
              )}
              <Button
                compact
                variant="secondary"
                label="Changer le mot de passe"
                onPress={submitPassword}
                loading={passwordForm.formState.isSubmitting}
              />
            </FormFields>
          </Panel>
        )}
        <Button
          compact
          variant="outline"
          label="Se déconnecter"
          onPress={signOut}
        />
        <View mt="8 md:14">
          <TextButton
            tone="danger"
            label="Supprimer mon compte"
            onPress={openConfirmation}
          />
        </View>
      </View>
      <Popup
        open={isConfirmationOpen}
        onClose={closeConfirmation}
        title="Supprimer ton compte ?"
      >
        <View gap="4">
          <BodyText>Ton historique disparaîtra définitivement.</BodyText>
          <Button compact label="Supprimer" onPress={deleteAccount} />
          <TextButton label="Annuler" onPress={closeConfirmation} />
        </View>
      </Popup>
    </Screen>
  );
}
