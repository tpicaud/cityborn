import type { ReactElement, ReactNode } from 'react';
import { ScrollView, styled, Text, View } from 'tamagui';
import { IconButton } from '../IconButton';
import { ScreenFrame } from './ScreenFrame';
import { useScreenScrollView } from './screenScrollView';

type ScreenProps = {
  title?: string;
  onBack?: () => void;
  bottomSafeArea?: boolean;
  scrollable?: boolean;
  children: ReactNode;
};

const ScreenSafeArea = styled(View, {
  flex: 1,
  pt: 'safe',
  px: 'safe',
  variants: {
    bottomSafeArea: {
      true: { pb: 'safe' },
    },
  } as const,
});

const ScreenBody = styled(View, {
  flex: 1,
  gap: '4',
  pt: '4 md:6',
});

const ScreenColumn = styled(View, {
  self: 'center',
  w: '100%',
  maxW: 'tablet-mockup',
  px: '4 md:10',
});

const BackSlot = styled(View, {
  self: 'flex-start',
  h: '10 md:12',
  ml: '-2',
});

const ScrollableContent = styled(ScreenColumn, {
  grow: 1,
  pt: '1',
  pb: '6 md:10',
});

const ScreenTitle = styled(Text, {
  role: 'heading',
  fontFamily: 'heading',
  fontSize: '13 md:14',
  lineHeight: '14 md:15',
  fontWeight: '700',
  color: 'white',
  textShadow: 'screen-title',
});

export function Screen({
  title,
  onBack,
  bottomSafeArea = false,
  scrollable = false,
  children,
}: ScreenProps) {
  const hasHeader: boolean = title !== undefined || onBack !== undefined;
  const scrollView: ReactElement | undefined = useScreenScrollView();

  return (
    <ScreenFrame>
      <ScreenSafeArea bottomSafeArea={bottomSafeArea}>
        <ScreenBody>
          {hasHeader && (
            <ScreenColumn>
              {onBack && (
                <BackSlot>
                  <IconButton icon="back" label="Retour" onPress={onBack} />
                </BackSlot>
              )}
              {title !== undefined && <ScreenTitle>{title}</ScreenTitle>}
            </ScreenColumn>
          )}
          {scrollable ? (
            <ScrollView
              render={scrollView}
              flex={1}
              minH="0"
              contentContainerStyle={{ flexGrow: 1 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <ScrollableContent>{children}</ScrollableContent>
            </ScrollView>
          ) : (
            <ScreenColumn flex={1} minH="0">
              {children}
            </ScreenColumn>
          )}
        </ScreenBody>
      </ScreenSafeArea>
    </ScreenFrame>
  );
}
