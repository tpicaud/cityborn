import {
  PopupContentContainerProvider,
  ScreenScrollViewProvider,
} from '@cityborn/design-system';
import type { ReactElement, ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  KeyboardAwareScrollView,
  KeyboardProvider,
} from 'react-native-keyboard-controller';
import { View } from 'tamagui';

const focusedFieldKeyboardGap: number = 40;

const keyboardAwareScreenScrollView: ReactElement = (
  <KeyboardAwareScrollView bottomOffset={focusedFieldKeyboardGap} />
);

type KeyboardAvoidingProps = {
  children: ReactNode;
};

function KeyboardAvoidingPopupContainer({ children }: KeyboardAvoidingProps) {
  return (
    <KeyboardAvoidingView
      behavior="padding"
      automaticOffset
      pointerEvents="box-none"
      style={{ flex: 1, width: '100%' }}
    >
      <View
        flex={1}
        items="center"
        justify="center"
        py="4"
        pointerEvents="box-none"
      >
        {children}
      </View>
    </KeyboardAvoidingView>
  );
}

export function KeyboardAvoidanceProvider({ children }: KeyboardAvoidingProps) {
  return (
    <KeyboardProvider>
      <ScreenScrollViewProvider scrollView={keyboardAwareScreenScrollView}>
        <PopupContentContainerProvider
          container={KeyboardAvoidingPopupContainer}
        >
          {children}
        </PopupContentContainerProvider>
      </ScreenScrollViewProvider>
    </KeyboardProvider>
  );
}
