import { type ComponentType, createContext, type ReactNode, use } from 'react';

export type CommonIcon = 'back' | 'close' | 'options';

type CommonGlyph = CommonIcon | 'copy' | 'crown' | 'share';

export type TabIcon = 'home' | 'collection' | 'social' | 'profile';

export type ImageAsset =
  | `common/${CommonGlyph}`
  | `navigation/${TabIcon}`
  | `navigation/${TabIcon}-pressed`
  | 'backgrounds/phone'
  | 'backgrounds/tablet'
  | 'decorations/clouds'
  | 'decorations/globe'
  | 'decorations/trophy'
  | 'logo'
  | 'monogram'
  | 'providers/google'
  | 'providers/apple';

export type AssetImageProps = {
  asset: ImageAsset;
};

type AssetImage = ComponentType<AssetImageProps>;

const AssetImageContext = createContext<AssetImage | null>(null);

type AssetImageProviderProps = {
  image: AssetImage;
  children: ReactNode;
};

export function AssetImageProvider({
  image,
  children,
}: AssetImageProviderProps) {
  return <AssetImageContext value={image}>{children}</AssetImageContext>;
}

export function useAssetImage(): AssetImage {
  const image: AssetImage | null = use(AssetImageContext);
  if (!image) {
    throw new Error('AssetImageProvider is missing');
  }
  return image;
}
