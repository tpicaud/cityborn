import { CITYBORN_USER_AGENT } from '@cityborn/core';
import type { RemoteImageProps } from '@cityborn/design-system';
import { Image } from 'expo-image';

export function RemoteImage({ url, alt }: RemoteImageProps) {
  return (
    <Image
      source={{ uri: url, headers: { 'User-Agent': CITYBORN_USER_AGENT } }}
      style={{ width: '100%', height: '100%' }}
      contentFit="cover"
      accessibilityLabel={alt}
    />
  );
}
