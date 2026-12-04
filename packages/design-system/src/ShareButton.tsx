import type { ComponentType } from 'react';
import { styled, Text, View } from 'tamagui';
import { type AssetImageProps, useAssetImage } from './assetImage';
import { PressableFrame } from './PressableFrame';

type ShareButtonProps = {
  label: string;
  onPress: () => void | Promise<void>;
};

const ShareButtonFrame = styled(PressableFrame, {
  flexDirection: 'row',
  items: 'center',
  h: '9 md:16',
  px: '2.5 md:5',
  rounded: '5 md:7',
  borderWidth: '1 md:2',
  borderColor: 'secondary-cyan',
  backgroundColor: 'share-cta-fill',
  opacity: 'press:0.8',
});

const ShareGlyph = styled(View, {
  w: '7 md:14',
  h: '7 md:14',
  pointerEvents: 'none',
});

const ShareLabel = styled(Text, {
  flex: 1,
  fontFamily: 'body',
  fontSize: '4 md:8',
  lineHeight: '4 md:8',
  fontWeight: '600',
  color: 'white',
  text: 'center',
  select: 'none',
});

export function ShareButton({ label, onPress }: ShareButtonProps) {
  const AssetImage: ComponentType<AssetImageProps> = useAssetImage();

  return (
    <ShareButtonFrame aria-label={label} onPress={onPress}>
      <ShareGlyph aria-hidden>
        <AssetImage asset="common/share" />
      </ShareGlyph>
      <ShareLabel>{label}</ShareLabel>
    </ShareButtonFrame>
  );
}
