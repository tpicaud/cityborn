import type { ComponentType } from 'react';
import { styled, Text, View } from 'tamagui';
import { type AssetImageProps, useAssetImage } from '../assetImage';
import { type RemoteImageProps, useRemoteImage } from '../remoteImage';

const photoAspectRatio: number = 122 / 149;

const monogramAspectRatio: number = 189 / 156;

type PortraitCardProps = {
  name: string;
  imageUrl: string | undefined;
};

const CardFrame = styled(View, {
  w: '32 md:52',
  pt: '1 md:2',
  px: '1 md:1.5',
  rounded: '6 md:9',
  bg: 'mid-blue',
  boxShadow: 'portrait-card md:portrait-card-tablet',
});

const Photo = styled(View, {
  position: 'relative',
  w: '100%',
  aspectRatio: photoAspectRatio,
  overflow: 'hidden',
  items: 'center',
  justify: 'center',
  rounded: 'xl md:7',
  bg: 'card-fill',
});

const NeutralPhoto = styled(View, {
  w: '50%',
  aspectRatio: monogramAspectRatio,
  opacity: 0.5,
});

const Name = styled(Text, {
  fontFamily: 'body',
  fontSize: '4 md:7',
  lineHeight: '4 md:7',
  fontWeight: '600',
  color: 'secondary-cyan',
  text: 'center',
  py: '2 md:3',
});

export function PortraitCard({ name, imageUrl }: PortraitCardProps) {
  const AssetImage: ComponentType<AssetImageProps> = useAssetImage();
  const RemoteImage: ComponentType<RemoteImageProps> = useRemoteImage();

  return (
    <CardFrame>
      <Photo>
        {imageUrl === undefined ? (
          <NeutralPhoto>
            <AssetImage asset="monogram" />
          </NeutralPhoto>
        ) : (
          <RemoteImage url={imageUrl} alt={name} />
        )}
      </Photo>
      <Name>{name}</Name>
    </CardFrame>
  );
}
