import type { ReactNode } from 'react';
import { styled, View } from 'tamagui';

const ActionColumnFrame = styled(View, {
  self: 'center',
  grow: 1,
  w: '100%',
  maxW: 'action-column-tablet',
  gap: '3 md:5',
});

const ActionColumnBody = styled(View, {
  grow: 1,
  justify: 'center',
  gap: '3 md:5',
});

type ActionColumnProps = {
  children: ReactNode;
  footer?: ReactNode;
};

export function ActionColumn({ children, footer }: ActionColumnProps) {
  return (
    <ActionColumnFrame>
      <ActionColumnBody>{children}</ActionColumnBody>
      {footer}
    </ActionColumnFrame>
  );
}
