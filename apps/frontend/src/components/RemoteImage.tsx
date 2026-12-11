import type { RemoteImageProps } from '@cityborn/design-system';
import Image from 'next/image';

export function preloadRemoteImages(urls: string[]): void {
  urls.forEach((url: string) => {
    const image: HTMLImageElement = new window.Image();
    image.src = url;
  });
}

export function RemoteImage({ url, alt }: RemoteImageProps) {
  return <Image src={url} alt={alt} fill style={{ objectFit: 'cover' }} />;
}
