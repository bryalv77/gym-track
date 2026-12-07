import React from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeProvider';
import { ListGroup, ListGroupHeader, ListRow } from '../ui';
import { openExternalUrl } from '../utils/link';

const SITE = 'https://fitlance.devalv.com';

/** Privacy policy and terms, reachable in-app (App Store 5.1.1). */
export function LegalLinks() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <>
      <ListGroupHeader label={t('profile.legal')} />
      <ListGroup>
        <ListRow
          title={t('profile.privacyPolicy')}
          icon={{ name: 'shield-checkmark-outline', color: colors.systemBlue, background: colors.blueTint }}
          onPress={() => openExternalUrl(`${SITE}/privacy`)}
        />
        <ListRow
          title={t('profile.terms')}
          icon={{ name: 'document-text-outline', color: colors.systemBlue, background: colors.blueTint }}
          onPress={() => openExternalUrl(`${SITE}/terms`)}
        />
      </ListGroup>
    </>
  );
}
