import { type ComponentType, createContext, type ReactNode, use } from 'react';
import { styled, View } from 'tamagui';
import { type AssetImageProps, useAssetImage } from '../assetImage';

const phoneMockupRatio: number = 402 / 874;

const tabletMockupRatio: number = 1024 / 1366;

const ScreenBackgroundContext = createContext<boolean>(false);

const Frame = styled(View, {
  position: 'relative',
  flex: 1,
  h: '100%',
  overflow: 'hidden',
});

const PaintedFrame = styled(Frame, {
  backgroundColor: 'mid-blue',
});

const Backdrop = styled(View, {
  position: 'absolute',
  t: '0',
  l: '0',
  r: '0',
  pointerEvents: 'none',
});

const Content = styled(View, {
  position: 'relative',
  flex: 1,
});

type ScreenBackgroundProps = {
  children: ReactNode;
};

export function ScreenBackground({ children }: ScreenBackgroundProps) {
  const AssetImage: ComponentType<AssetImageProps> = useAssetImage();

  return (
    <ScreenBackgroundContext value={true}>
      <PaintedFrame>
        <Backdrop aspectRatio={phoneMockupRatio} display="flex md:none">
          <AssetImage asset="backgrounds/phone" />
        </Backdrop>
        <Backdrop aspectRatio={tabletMockupRatio} display="none md:flex">
          <AssetImage asset="backgrounds/tablet" />
        </Backdrop>
        <Content>{children}</Content>
      </PaintedFrame>
    </ScreenBackgroundContext>
  );
}

type ScreenFrameProps = {
  children: ReactNode;
};

export function ScreenFrame({ children }: ScreenFrameProps) {
  const backgroundShown: boolean = use(ScreenBackgroundContext);

  if (backgroundShown) {
    return <Frame>{children}</Frame>;
  }

  return <ScreenBackground>{children}</ScreenBackground>;
}
