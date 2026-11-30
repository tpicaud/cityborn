import { styled, View } from 'tamagui';
import { Chevron } from '../Chevron';
import { PressableFrame } from '../PressableFrame';
import type { PagingState } from './useHorizontalPaging';

type PagingArrowsProps = PagingState & {
  previousLabel: string;
  nextLabel: string;
};

const ArrowButton = styled(PressableFrame, {
  items: 'center',
  justify: 'center',
  w: '9 md:14',
  h: '9 md:14',
  rounded: 'full',
  borderWidth: '1 md:2',
  borderColor: 'tag-border',
  backgroundColor: 'tag-fill',
  opacity: 'press:0.8',
  variants: {
    dimmed: {
      true: { opacity: 0.4 },
    },
  } as const,
});

export function PagingArrows({
  previousLabel,
  nextLabel,
  canScrollBack,
  canScrollForward,
  scrollByPage,
}: PagingArrowsProps) {
  return (
    <View display="none hoverable:flex" flexDirection="row" gap="2">
      <ArrowButton
        aria-label={previousLabel}
        aria-disabled={!canScrollBack}
        dimmed={!canScrollBack}
        onPress={() => scrollByPage(-1)}
      >
        <Chevron rotate="-135deg" mr="0" ml="0.5 md:1" />
      </ArrowButton>
      <ArrowButton
        aria-label={nextLabel}
        aria-disabled={!canScrollForward}
        dimmed={!canScrollForward}
        onPress={() => scrollByPage(1)}
      >
        <Chevron />
      </ArrowButton>
    </View>
  );
}
