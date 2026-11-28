import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { View } from 'tamagui';

type KeyboardAvoidingAreaProps = {
  children: ReactNode;
};

export function KeyboardAvoidingArea({ children }: KeyboardAvoidingAreaProps) {
  return (
    <KeyboardAvoidingView
      pointerEvents="box-none"
      style={{ flex: 1, width: '100%' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {children}
    </KeyboardAvoidingView>
  );
}

export function KeyboardAvoidingPopupContainer({
  children,
}: KeyboardAvoidingAreaProps) {
  return (
    <KeyboardAvoidingArea>
      <View
        flex={1}
        items="center"
        justify="center"
        py="4"
        pointerEvents="box-none"
      >
        {children}
      </View>
    </KeyboardAvoidingArea>
  );
}
