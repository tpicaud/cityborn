import type { AssetImageProps, ImageAsset } from '@cityborn/design-system';
import { Image } from 'expo-image';

const assetSources: Record<ImageAsset, number> = {
  'common/back': require('@cityborn/design-system/assets/common/back.svg'),
  'common/close': require('@cityborn/design-system/assets/common/close.svg'),
  'common/options': require('@cityborn/design-system/assets/common/options.svg'),
  'common/copy': require('@cityborn/design-system/assets/common/copy.svg'),
  'common/crown': require('@cityborn/design-system/assets/common/crown.svg'),
  'common/share': require('@cityborn/design-system/assets/common/share.svg'),
  'navigation/home': require('@cityborn/design-system/assets/navigation/home.svg'),
  'navigation/home-pressed': require('@cityborn/design-system/assets/navigation/home-pressed.svg'),
  'navigation/solo': require('@cityborn/design-system/assets/navigation/solo.svg'),
  'navigation/solo-pressed': require('@cityborn/design-system/assets/navigation/solo-pressed.svg'),
  'navigation/multi': require('@cityborn/design-system/assets/navigation/multi.svg'),
  'navigation/multi-pressed': require('@cityborn/design-system/assets/navigation/multi-pressed.svg'),
  'navigation/profile': require('@cityborn/design-system/assets/navigation/profile.svg'),
  'navigation/profile-pressed': require('@cityborn/design-system/assets/navigation/profile-pressed.svg'),
  'backgrounds/phone': require('@cityborn/design-system/assets/backgrounds/phone.webp'),
  'backgrounds/tablet': require('@cityborn/design-system/assets/backgrounds/tablet.webp'),
  'decorations/clouds': require('@cityborn/design-system/assets/decorations/clouds.webp'),
  'decorations/globe': require('@cityborn/design-system/assets/decorations/globe.webp'),
  'decorations/trophy': require('@cityborn/design-system/assets/decorations/trophy.webp'),
  'providers/google': require('@cityborn/design-system/assets/providers/google.svg'),
  'providers/apple': require('@cityborn/design-system/assets/providers/apple.svg'),
  logo: require('@cityborn/design-system/assets/logo.webp'),
  monogram: require('@cityborn/design-system/assets/monogram.svg'),
};

export function AssetImage({ asset }: AssetImageProps) {
  return (
    <Image
      source={assetSources[asset]}
      style={{ width: '100%', height: '100%' }}
      contentFit="contain"
      accessible={false}
    />
  );
}
