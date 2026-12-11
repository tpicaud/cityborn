import type { User } from '@cityborn/api';
import { CITYBORN_CONTACT_EMAIL } from '@cityborn/core';
import {
  Footnote,
  FootnoteLink,
  Footnotes,
  IdentityCard,
  Screen,
} from '@cityborn/design-system';
import Constants from 'expo-constants';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { BackHandler, type NativeEventSubscription } from 'react-native';
import { View } from 'tamagui';
import { EmailVerificationNotice } from '@/features/auth/EmailVerificationNotice';
import { LegalDocumentLinks } from '@/features/legal-information/LegalDocumentLinks';
import {
  type ExternalLinkOpener,
  useExternalLinkOpener,
} from '@/lib/externalLink';
import { Account } from './Account';
import { GameHistory } from './GameHistory';

const appVersion: string | undefined = Constants.expoConfig?.version;

type ProfileProps = {
  user: User;
};

export function Profile({ user }: ProfileProps) {
  const openExternalLink: ExternalLinkOpener = useExternalLinkOpener();
  const [isAccountOpen, setIsAccountOpen] = useState<boolean>(false);

  useFocusEffect(
    useCallback(() => {
      if (!isAccountOpen) return undefined;
      const subscription: NativeEventSubscription =
        BackHandler.addEventListener('hardwareBackPress', () => {
          setIsAccountOpen(false);
          return true;
        });
      return () => subscription.remove();
    }, [isAccountOpen]),
  );

  if (isAccountOpen) {
    return <Account user={user} onBack={() => setIsAccountOpen(false)} />;
  }

  return (
    <Screen title="Profil" scrollable>
      <View grow={1} gap="3 md:5">
        {user.isVerified === false && <EmailVerificationNotice />}
        <IdentityCard
          title={user.username}
          subtitle={user.email}
          actionLabel="Mon compte"
          onAction={() => setIsAccountOpen(true)}
        />
        <GameHistory />
        <View mt="auto" pt="1 md:3" gap="3 md:5">
          <View gap="1 md:2">
            <LegalDocumentLinks />
          </View>
          <Footnotes mt="1 md:4">
            <FootnoteLink
              onPress={() =>
                void openExternalLink(`mailto:${CITYBORN_CONTACT_EMAIL}`)
              }
            >
              {CITYBORN_CONTACT_EMAIL}
            </FootnoteLink>
            {appVersion !== undefined && <Footnote>v{appVersion}</Footnote>}
          </Footnotes>
        </View>
      </View>
    </Screen>
  );
}
