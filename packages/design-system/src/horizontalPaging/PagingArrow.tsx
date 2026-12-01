import { styled } from 'tamagui';
import { Chevron } from '../Chevron';
import { PressableFrame } from '../PressableFrame';
import type { PagingState } from './useHorizontalPaging';

type PagingArrowProps = {
  direction: 'previous' | 'next';
  label: string;
  placement: 'header' | 'edge';
  enabled: boolean;
  scrollByPage: PagingState['scrollByPage'];
};

const ArrowButton = styled(PressableFrame, {
  items: 'center',
  justify: 'center',
  rounded: 'full',
  opacity: 'press:0.8',
  variants: {
    placement: {
      header: {
        w: '9 md:14',
        h: '9 md:14',
        borderWidth: '1 md:2',
        borderColor: 'tag-border',
        backgroundColor: 'tag-fill',
      },
      edge: {
        w: '6 md:10',
        h: '6 md:10',
        backgroundColor: 'paging-arrow-fill',
      },
    },
    dimmed: {
      true: { opacity: 0.4 },
    },
  } as const,
});

export function PagingArrow({
  direction,
  label,
  placement,
  enabled,
  scrollByPage,
}: PagingArrowProps) {
  return (
    <ArrowButton
      placement={placement}
      aria-label={label}
      aria-disabled={!enabled}
      dimmed={!enabled}
      onPress={() => scrollByPage(direction === 'previous' ? -1 : 1)}
    >
      {direction === 'previous' ? (
        <Chevron rotate="-135deg" mr="0" ml="0.5 md:1" />
      ) : (
        <Chevron />
      )}
    </ArrowButton>
  );
}
