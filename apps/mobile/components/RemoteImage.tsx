import { CITYBORN_USER_AGENT } from '@cityborn/core';
import type { RemoteImageProps } from '@cityborn/design-system';
import { Image } from 'expo-image';

const remoteImageHeaders: Record<string, string> = {
  'User-Agent': CITYBORN_USER_AGENT,
};

export function preloadRemoteImages(urls: string[]): void {
  void Image.prefetch(urls, { headers: remoteImageHeaders });
}

export function RemoteImage({ url, alt }: RemoteImageProps) {
  return (
    <Image
      source={{ uri: url, headers: remoteImageHeaders }}
      style={{ width: '100%', height: '100%' }}
      contentFit="cover"
      accessibilityLabel={alt}
    />
  );
}
