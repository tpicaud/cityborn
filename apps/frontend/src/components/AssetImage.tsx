import type { AssetImageProps, ImageAsset } from '@cityborn/design-system';
import phoneBackground from '@cityborn/design-system/assets/backgrounds/phone.webp';
import tabletBackground from '@cityborn/design-system/assets/backgrounds/tablet.webp';
import backIcon from '@cityborn/design-system/assets/common/back.svg';
import closeIcon from '@cityborn/design-system/assets/common/close.svg';
import copyIcon from '@cityborn/design-system/assets/common/copy.svg';
import crownIcon from '@cityborn/design-system/assets/common/crown.svg';
import optionsIcon from '@cityborn/design-system/assets/common/options.svg';
import shareIcon from '@cityborn/design-system/assets/common/share.svg';
import clouds from '@cityborn/design-system/assets/decorations/clouds.webp';
import globe from '@cityborn/design-system/assets/decorations/globe.webp';
import trophy from '@cityborn/design-system/assets/decorations/trophy.webp';
import logo from '@cityborn/design-system/assets/logo.webp';
import monogram from '@cityborn/design-system/assets/monogram.svg';
import homeIcon from '@cityborn/design-system/assets/navigation/home.svg';
import homePressedIcon from '@cityborn/design-system/assets/navigation/home-pressed.svg';
import multiIcon from '@cityborn/design-system/assets/navigation/multi.svg';
import multiPressedIcon from '@cityborn/design-system/assets/navigation/multi-pressed.svg';
import profileIcon from '@cityborn/design-system/assets/navigation/profile.svg';
import profilePressedIcon from '@cityborn/design-system/assets/navigation/profile-pressed.svg';
import soloIcon from '@cityborn/design-system/assets/navigation/solo.svg';
import soloPressedIcon from '@cityborn/design-system/assets/navigation/solo-pressed.svg';
import appleIcon from '@cityborn/design-system/assets/providers/apple.svg';
import googleIcon from '@cityborn/design-system/assets/providers/google.svg';
import Image, { type StaticImageData } from 'next/image';

const assetSources: Record<ImageAsset, StaticImageData> = {
  'common/back': backIcon,
  'common/close': closeIcon,
  'common/options': optionsIcon,
  'common/copy': copyIcon,
  'common/crown': crownIcon,
  'common/share': shareIcon,
  'navigation/home': homeIcon,
  'navigation/home-pressed': homePressedIcon,
  'navigation/solo': soloIcon,
  'navigation/solo-pressed': soloPressedIcon,
  'navigation/multi': multiIcon,
  'navigation/multi-pressed': multiPressedIcon,
  'navigation/profile': profileIcon,
  'navigation/profile-pressed': profilePressedIcon,
  'backgrounds/phone': phoneBackground,
  'backgrounds/tablet': tabletBackground,
  'decorations/clouds': clouds,
  'decorations/globe': globe,
  'decorations/trophy': trophy,
  'providers/google': googleIcon,
  'providers/apple': appleIcon,
  logo,
  monogram,
};

export function AssetImage({ asset }: AssetImageProps) {
  return (
    <Image
      src={assetSources[asset]}
      alt=""
      preload={asset === 'logo'}
      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
    />
  );
}
