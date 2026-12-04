import {
  createContext,
  type ReactNode,
  type RefObject,
  use,
  useRef,
} from 'react';
import { ScrollView, styled, type TamaguiElement, View } from 'tamagui';
import { PagingArrow } from '../horizontalPaging/PagingArrow';
import {
  type HorizontalPaging,
  useHorizontalPaging,
} from '../horizontalPaging/useHorizontalPaging';

type FilterBarProps = {
  label: string;
  children: ReactNode;
};

export type RevealFilterTag = (tag: TamaguiElement) => void;

const RevealFilterTagContext = createContext<RevealFilterTag>(() => undefined);

export function useRevealFilterTag(): RevealFilterTag {
  return use(RevealFilterTagContext);
}

const EdgeSlot = styled(View, {
  position: 'absolute',
  t: '0',
  b: '0',
  justify: 'center',
  display: 'none hoverable:flex',
  variants: {
    side: {
      start: { l: '0' },
      end: { r: '0' },
    },
  } as const,
});

export function FilterBar({ label, children }: FilterBarProps) {
  const { scrollViewProps, paging, revealSpan }: HorizontalPaging =
    useHorizontalPaging({ arrowsOnEdges: true });
  const tagGroupRef: RefObject<TamaguiElement | null> =
    useRef<TamaguiElement>(null);

  const revealFilterTag: RevealFilterTag = (tag) =>
    tagGroupRef.current?.measureInWindow((groupX: number) =>
      tag.measureInWindow((tagX: number, _tagY: number, tagWidth: number) =>
        revealSpan({ start: tagX - groupX, end: tagX - groupX + tagWidth }),
      ),
    );

  return (
    <View position="relative">
      <ScrollView
        horizontal
        mx="-4 md:-10"
        showsHorizontalScrollIndicator={false}
        {...scrollViewProps}
      >
        <View
          ref={tagGroupRef}
          role="group"
          aria-label={label}
          flexDirection="row"
          gap="1 md:2"
          px="4 md:10"
        >
          <RevealFilterTagContext value={revealFilterTag}>
            {children}
          </RevealFilterTagContext>
        </View>
      </ScrollView>
      {paging.canScrollBack && (
        <EdgeSlot side="start">
          <PagingArrow
            direction="previous"
            label="Filtres précédents"
            placement="edge"
            enabled
            scrollByPage={paging.scrollByPage}
          />
        </EdgeSlot>
      )}
      {paging.canScrollForward && (
        <EdgeSlot side="end">
          <PagingArrow
            direction="next"
            label="Filtres suivants"
            placement="edge"
            enabled
            scrollByPage={paging.scrollByPage}
          />
        </EdgeSlot>
      )}
    </View>
  );
}
