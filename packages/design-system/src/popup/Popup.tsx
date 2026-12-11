import type { ComponentType, ReactNode } from 'react';
import { Dialog, ScrollView, styled, View } from 'tamagui';
import { IconButton } from '../IconButton';
import { verticalGradient } from '../palette';
import { usePopupContentContainer } from './popupContentContainer';

type PopupTone = 'blue' | 'night';

type PopupProps = {
  open: boolean;
  onClose?: () => void;
  title: string;
  tone?: PopupTone;
  children: ReactNode;
};

const PopupOverlay = styled(Dialog.Overlay, {
  backgroundColor: 'scrim',
  z: 1,
});

const PopupLayer = styled(View, {
  position: 'absolute',
  t: '0',
  r: '0',
  b: '0',
  l: '0',
  z: 2,
  items: 'center',
  justify: 'center',
  pointerEvents: 'box-none',
});

const PopupFrame = styled(Dialog.Content, {
  w: '90%',
  maxH: '100%',
  shrink: 1,
  gap: '3',
  px: '3',
  pt: '5',
  pb: '3',
  elevate: false,
  variants: {
    tone: {
      blue: {
        maxW: '80',
        rounded: '10',
        borderWidth: '0',
        backgroundImage: verticalGradient('dark-blue'),
      },
      night: {
        maxW: '96',
        rounded: '3xl',
        borderWidth: '2',
        borderTopColor: 'transparent',
        borderLeftColor: 'panel-edge-faded',
        borderRightColor: 'panel-edge-faded',
        borderBottomColor: 'panel-edge',
        backgroundImage: verticalGradient('night'),
        boxShadow: 'card',
      },
    },
  } as const,
});

const PopupBody = styled(ScrollView, {
  shrink: 1,
});

const PopupTitle = styled(Dialog.Title, {
  m: '0',
  fontFamily: 'body',
  fontSize: '8',
  lineHeight: '8',
  fontWeight: '700',
  color: 'white',
  text: 'center',
  textTransform: 'uppercase',
  variants: {
    closable: {
      true: { px: '12' },
    },
  } as const,
});

export function Popup({
  open,
  onClose,
  title,
  tone = 'blue',
  children,
}: PopupProps) {
  const ContentContainer: ComponentType<{ children: ReactNode }> =
    usePopupContentContainer();

  return (
    <Dialog
      modal
      open={open}
      onOpenChange={(nextOpen: boolean) => {
        if (!nextOpen) {
          onClose?.();
        }
      }}
    >
      <Dialog.Portal>
        <PopupOverlay key="overlay" />
        <PopupLayer key="content">
          <ContentContainer>
            <PopupFrame tone={tone} aria-describedby={undefined}>
              <PopupTitle closable={onClose !== undefined}>{title}</PopupTitle>
              {onClose && (
                <View position="absolute" t="3" r="3">
                  <IconButton icon="close" label="Fermer" onPress={onClose} />
                </View>
              )}
              <PopupBody keyboardShouldPersistTaps="handled">
                {children}
              </PopupBody>
            </PopupFrame>
          </ContentContainer>
        </PopupLayer>
      </Dialog.Portal>
    </Dialog>
  );
}
