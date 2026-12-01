import { styled, View } from 'tamagui';
import { Chevron } from '../Chevron';
import { PressableFrame } from '../PressableFrame';
import type { PagingState } from './useHorizontalPaging';

type ArrowPlacement = 'header' | 'edges';

type PagingArrowsProps = PagingState & {
  previousLabel: string;
  nextLabel: string;
  placement: ArrowPlacement;
};

type ArrowDirection = 'previous' | 'next';

const ArrowButton = styled(PressableFrame, {
  items: 'center',
  justify: 'center',
  rounded: 'full',
  borderWidth: '1 md:2',
  borderColor: 'tag-border',
  opacity: 'press:0.8',
  variants: {
    placement: {
      header: {
        w: '9 md:14',
        h: '9 md:14',
        backgroundColor: 'tag-fill',
      },
      edges: {
        w: '6 md:10',
        h: '6 md:10',
        borderWidth: 0,
        backgroundColor: 'paging-arrow-fill',
      },
    },
    dimmed: {
      true: { opacity: 0.4 },
    },
  } as const,
});

const EdgeSlot = styled(View, {
  position: 'absolute',
  t: '0',
  b: '0',
  justify: 'center',
  display: 'none hoverable:flex',
  variants: {
    direction: {
      previous: { l: '0' },
      next: { r: '0' },
    },
  } as const,
});

function PagingArrow({
  direction,
  label,
  placement,
  enabled,
  scrollByPage,
}: {
  direction: ArrowDirection;
  label: string;
  placement: ArrowPlacement;
  enabled: boolean;
  scrollByPage: PagingState['scrollByPage'];
}) {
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

export function PagingArrows({
  previousLabel,
  nextLabel,
  placement,
  canScrollBack,
  canScrollForward,
  scrollByPage,
}: PagingArrowsProps) {
  if (placement === 'edges') {
    return (
      <>
        {canScrollBack && (
          <EdgeSlot direction="previous">
            <PagingArrow
              direction="previous"
              label={previousLabel}
              placement={placement}
              enabled
              scrollByPage={scrollByPage}
            />
          </EdgeSlot>
        )}
        {canScrollForward && (
          <EdgeSlot direction="next">
            <PagingArrow
              direction="next"
              label={nextLabel}
              placement={placement}
              enabled
              scrollByPage={scrollByPage}
            />
          </EdgeSlot>
        )}
      </>
    );
  }

  return (
    <View display="none hoverable:flex" flexDirection="row" gap="2">
      <PagingArrow
        direction="previous"
        label={previousLabel}
        placement={placement}
        enabled={canScrollBack}
        scrollByPage={scrollByPage}
      />
      <PagingArrow
        direction="next"
        label={nextLabel}
        placement={placement}
        enabled={canScrollForward}
        scrollByPage={scrollByPage}
      />
    </View>
  );
}
