import type { ComponentType } from 'react';
import { styled, Text, View } from 'tamagui';
import { type AssetImageProps, useAssetImage } from './assetImage';
import { PressableFrame } from './PressableFrame';

type CopyableCodeProps = {
  label: string;
  code: string;
  copyLabel: string;
  onCopy: () => void | Promise<void>;
};

const CopyableCodeFrame = styled(PressableFrame, {
  flexDirection: 'row',
  items: 'center',
  gap: '2 md:4',
  h: '10 md:20',
  pl: '3 md:6',
  pr: '1 md:2',
  rounded: '5 md:7',
  borderWidth: '1 md:2',
  borderColor: 'cta-orange',
  backgroundColor: 'copy-field-fill',
  opacity: 'press:0.8',
});

const CodeLabel = styled(Text, {
  fontFamily: 'body',
  fontSize: '2 md:6',
  lineHeight: '2 md:6',
  fontWeight: '600',
  color: 'copy-field-label',
  select: 'none',
});

const CodeValue = styled(Text, {
  fontFamily: 'body',
  fontSize: '6 md:10',
  lineHeight: '6 md:10',
  fontWeight: '600',
  color: 'white',
});

const CodeSeparator = styled(View, {
  w: 'px md:0.5',
  h: '6 md:11',
  rounded: 'full',
  backgroundColor: 'cta-orange',
});

const CopyGlyph = styled(View, {
  w: '7 md:14',
  h: '7 md:14',
  pointerEvents: 'none',
});

export function CopyableCode({
  label,
  code,
  copyLabel,
  onCopy,
}: CopyableCodeProps) {
  const AssetImage: ComponentType<AssetImageProps> = useAssetImage();

  return (
    <CopyableCodeFrame aria-label={copyLabel} onPress={onCopy}>
      <View flex={1} minW="0">
        <CodeLabel>{label}</CodeLabel>
        <CodeValue numberOfLines={1}>{code}</CodeValue>
      </View>
      <CodeSeparator />
      <CopyGlyph aria-hidden>
        <AssetImage asset="common/copy" />
      </CopyGlyph>
    </CopyableCodeFrame>
  );
}
