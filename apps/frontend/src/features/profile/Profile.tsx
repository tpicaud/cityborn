'use client';

import type { User } from '@cityborn/api';
import { CITYBORN_CONTACT_EMAIL } from '@cityborn/core';
import {
  Footnote,
  FootnoteLink,
  Footnotes,
  IdentityCard,
  Screen,
} from '@cityborn/design-system';
import { useEffect, useState } from 'react';
import { View } from 'tamagui';
import { frontendClientConfig } from '@/config/client';
import { EmailVerificationNotice } from '@/features/auth/EmailVerificationNotice';
import { LegalDocumentLinks } from '@/features/legal-information/LegalDocumentLinks';
import { Account } from './Account';
import { GameHistory } from './GameHistory';

type ProfileProps = {
  user: User;
};

export function Profile({ user }: ProfileProps) {
  const [isAccountOpen, setIsAccountOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!isAccountOpen) return undefined;
    const closeAccount: () => void = () => setIsAccountOpen(false);
    window.addEventListener('popstate', closeAccount);
    return () => window.removeEventListener('popstate', closeAccount);
  }, [isAccountOpen]);

  const openAccount: () => void = () => {
    window.history.pushState(window.history.state, '', window.location.href);
    setIsAccountOpen(true);
  };

  if (isAccountOpen) {
    return <Account user={user} onBack={() => window.history.back()} />;
  }

  return (
    <Screen title="Profil" scrollable>
      <View grow={1} gap="3 md:5">
        {user.isVerified === false && <EmailVerificationNotice />}
        <IdentityCard
          title={user.username}
          subtitle={user.email}
          actionLabel="Mon compte"
          onAction={openAccount}
        />
        <GameHistory />
        <View mt="auto" pt="1 md:3" gap="3 md:5">
          <View gap="1 md:2">
            <LegalDocumentLinks />
          </View>
          <Footnotes mt="1 md:4">
            <FootnoteLink href={`mailto:${CITYBORN_CONTACT_EMAIL}`}>
              {CITYBORN_CONTACT_EMAIL}
            </FootnoteLink>
            {frontendClientConfig.appVersion !== undefined && (
              <Footnote>v{frontendClientConfig.appVersion}</Footnote>
            )}
          </Footnotes>
        </View>
      </View>
    </Screen>
  );
}
