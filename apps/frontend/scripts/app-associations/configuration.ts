import { z } from 'zod';

const appAssociationsConfigSchema = z.object({
  target: z.enum(['staging', 'production']),
  appleAppIdPrefix: z.string().regex(/^[A-Z0-9]{10}$/),
  androidCertificateSha256: z
    .string()
    .transform((value: string): string[] =>
      value.split(',').map((entry: string) => entry.trim().toUpperCase()),
    )
    .pipe(
      z.array(z.string().regex(/^(?:[A-F0-9]{2}:){31}[A-F0-9]{2}$/)).min(1),
    ),
});

export type AppAssociationsConfig = z.infer<typeof appAssociationsConfigSchema>;

export function readAppAssociationsConfig(): AppAssociationsConfig {
  return appAssociationsConfigSchema.parse({
    target: process.env.CITYBORN_APP_LINKS_TARGET,
    appleAppIdPrefix: process.env.CITYBORN_APPLE_APP_ID_PREFIX,
    androidCertificateSha256: process.env.CITYBORN_ANDROID_CERTIFICATE_SHA256,
  });
}
