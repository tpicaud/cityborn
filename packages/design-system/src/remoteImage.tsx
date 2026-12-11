import { type ComponentType, createContext, type ReactNode, use } from 'react';

export type RemoteImageProps = {
  url: string;
  alt: string;
};

type RemoteImage = ComponentType<RemoteImageProps>;

const RemoteImageContext = createContext<RemoteImage | null>(null);

type RemoteImageProviderProps = {
  image: RemoteImage;
  children: ReactNode;
};

export function RemoteImageProvider({
  image,
  children,
}: RemoteImageProviderProps) {
  return <RemoteImageContext value={image}>{children}</RemoteImageContext>;
}

export function useRemoteImage(): RemoteImage {
  const image: RemoteImage | null = use(RemoteImageContext);
  if (!image) {
    throw new Error('RemoteImageProvider is missing');
  }
  return image;
}
