import type { AppAssociationsConfig } from './configuration.ts';

type AssociationFiles = {
  apple: string;
  android: string;
};

export function createAssociationFiles({
  target,
  appleAppIdPrefix,
  androidCertificateSha256,
}: AppAssociationsConfig): AssociationFiles {
  const applicationId: string =
    target === 'staging' ? 'com.app.cityborn.staging' : 'com.app.cityborn';

  return {
    apple: JSON.stringify(
      {
        applinks: {
          apps: [],
          details: [
            {
              appID: `${appleAppIdPrefix}.${applicationId}`,
              paths: ['/session/multi/*'],
            },
          ],
        },
      },
      null,
      2,
    ),
    android: JSON.stringify(
      [
        {
          relation: ['delegate_permission/common.handle_all_urls'],
          target: {
            namespace: 'android_app',
            package_name: applicationId,
            sha256_cert_fingerprints: androidCertificateSha256,
          },
        },
      ],
      null,
      2,
    ),
  };
}
