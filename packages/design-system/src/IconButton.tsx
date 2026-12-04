import type { ComponentType } from 'react';
import { styled, View, type ViewProps } from 'tamagui';
import {
  type AssetImageProps,
  type CommonIcon,
  useAssetImage,
} from './assetImage';
import { PressableFrame } from './PressableFrame';

type IconButtonProps = {
  icon: CommonIcon;
  label: string;
  onPress: () => void;
};

const IconButtonFrame = styled(PressableFrame, {
  items: 'center',
  justify: 'center',
  p: '0',
  backgroundColor: 'transparent',
  rounded: 'full',
  scale: 'press:0.92',
  opacity: 'press:0.85',
});

const IconGlyph = styled(View, {
  variants: {
    icon: {
      back: { w: 'icon-back-width', h: 'icon-back-height' },
      close: { w: '10', h: '10' },
      options: {
        w: 'icon-options md:icon-options-tablet',
        h: 'icon-options md:icon-options-tablet',
      },
    } satisfies Record<CommonIcon, ViewProps>,
  },
});

export function IconButton({ icon, label, onPress }: IconButtonProps) {
  const AssetImage: ComponentType<AssetImageProps> = useAssetImage();

  return (
    <IconButtonFrame aria-label={label} onPress={onPress}>
      <IconGlyph icon={icon}>
        <AssetImage asset={`common/${icon}`} />
      </IconGlyph>
    </IconButtonFrame>
  );
}
