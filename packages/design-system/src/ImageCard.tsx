import type { ComponentType } from 'react';
import { Image, styled, Text, View } from 'tamagui';
import { type AssetImageProps, useAssetImage } from './assetImage';
import { Badge } from './Badge';
import { Button, SmallButtonPlaceholder } from './Button';
import { verticalGradient } from './palette';

const visualAspectRatio: number = 137 / 118;

const monogramAspectRatio: number = 189 / 156;

type ImageCardAction = {
  label: string;
  onPress: () => void | Promise<void>;
};

type ImageCardProps = {
  title: string;
  imageUrl: string | undefined;
  onImageError: () => void;
  action?: ImageCardAction;
  badge?: string;
  wide?: boolean;
};

const ImageCardEdge = styled(View, {
  p: 'px md:0.5',
  rounded: '6 md:10',
  backgroundImage: verticalGradient('card-edge'),
  boxShadow: 'card md:card-tablet',
  variants: {
    wide: {
      false: { grow: 1 },
    },
  } as const,
});

const ImageCardFrame = styled(View, {
  position: 'relative',
  overflow: 'hidden',
  rounded: '6 md:10',
  backgroundColor: 'card-fill',
  variants: {
    wide: {
      false: { grow: 1 },
    },
  } as const,
});

const Visual = styled(View, {
  position: 'relative',
  w: '100%',
  items: 'center',
  justify: 'center',
  variants: {
    wide: {
      true: { h: '40 md:72' },
      false: { aspectRatio: visualAspectRatio },
    },
  } as const,
});

const VisualFade = styled(View, {
  position: 'absolute',
  l: '0',
  r: '0',
  t: '55%',
  b: '-1',
  backgroundImage: verticalGradient('card-fade'),
  pointerEvents: 'none',
});

const NeutralVisual = styled(View, {
  aspectRatio: monogramAspectRatio,
  opacity: 0.5,
  variants: {
    wide: {
      true: { h: '50%' },
      false: { w: '40%' },
    },
  } as const,
});

const BadgeSlot = styled(View, {
  position: 'absolute',
  t: '1.5 md:2.5',
  r: '2.5 md:4',
});

const Body = styled(View, {
  px: '4 md:10',
  variants: {
    wide: {
      true: {
        position: 'absolute',
        l: '0',
        r: '0',
        b: '4 md:8',
      },
      false: {
        position: 'relative',
        grow: 1,
        justify: 'space-between',
        gap: '4 md:11',
        mt: '-4 md:-11',
        pb: '1.5 md:3.5',
      },
    },
  } as const,
});

const Title = styled(Text, {
  fontFamily: 'body',
  color: 'white',
  text: 'center',
  textTransform: 'uppercase',
  variants: {
    wide: {
      true: {
        fontSize: '4 md:8',
        lineHeight: '4 md:8',
        fontWeight: '700',
      },
      false: {
        fontSize: '3 md:8',
        lineHeight: '3 md:8',
        fontWeight: '600',
      },
    },
  } as const,
});

export function ImageCard({
  title,
  imageUrl,
  onImageError,
  action,
  badge,
  wide = false,
}: ImageCardProps) {
  const AssetImage: ComponentType<AssetImageProps> = useAssetImage();

  return (
    <ImageCardEdge wide={wide}>
      <ImageCardFrame wide={wide}>
        <Visual wide={wide}>
          {imageUrl === undefined ? (
            <NeutralVisual wide={wide}>
              <AssetImage asset="monogram" />
            </NeutralVisual>
          ) : (
            <Image
              src={imageUrl}
              alt=""
              objectFit="cover"
              w="100%"
              h="100%"
              onError={onImageError}
            />
          )}
          <VisualFade />
          {badge !== undefined && (
            <BadgeSlot>
              <Badge label={badge} />
            </BadgeSlot>
          )}
        </Visual>
        <Body wide={wide}>
          <Title wide={wide}>{title}</Title>
          {action && (
            <Button small label={action.label} onPress={action.onPress} />
          )}
        </Body>
      </ImageCardFrame>
    </ImageCardEdge>
  );
}

export function ImageCardPlaceholder() {
  const AssetImage: ComponentType<AssetImageProps> = useAssetImage();

  return (
    <ImageCardEdge wide={false}>
      <ImageCardFrame wide={false}>
        <Visual wide={false}>
          <NeutralVisual wide={false}>
            <AssetImage asset="monogram" />
          </NeutralVisual>
        </Visual>
        <Body wide={false}>
          <Title wide={false}>{'\u00a0'}</Title>
          <SmallButtonPlaceholder />
        </Body>
      </ImageCardFrame>
    </ImageCardEdge>
  );
}
