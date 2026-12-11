import type { RemoteImageProps } from '@cityborn/design-system';
import Image from 'next/image';

export function RemoteImage({ url, alt }: RemoteImageProps) {
  return <Image src={url} alt={alt} fill style={{ objectFit: 'cover' }} />;
}
