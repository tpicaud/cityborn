import {
  createContext,
  type ReactNode,
  type RefObject,
  use,
  useRef,
} from 'react';
import { ScrollView, type TamaguiElement, View } from 'tamagui';
import { edgeFadeMask, useEdgeFadeDepth } from './horizontalPaging/edgeFade';
import { PagingArrows } from './horizontalPaging/PagingArrows';
import {
  type HorizontalPaging,
  useHorizontalPaging,
} from './horizontalPaging/useHorizontalPaging';

type FilterBarProps = {
  label: string;
  children: ReactNode;
};

export type RevealFilterTag = (tag: TamaguiElement) => void;

const RevealFilterTagContext = createContext<RevealFilterTag>(() => undefined);

export function useRevealFilterTag(): RevealFilterTag {
  return use(RevealFilterTagContext);
}

export function FilterBar({ label, children }: FilterBarProps) {
  const {
    scrollViewRef,
    scrollViewProps,
    paging,
    revealSpan,
  }: HorizontalPaging = useHorizontalPaging();
  const edgeFadeDepth: number = useEdgeFadeDepth();
  const tagGroupRef: RefObject<TamaguiElement | null> =
    useRef<TamaguiElement>(null);

  const revealFilterTag: RevealFilterTag = (tag: TamaguiElement) =>
    tagGroupRef.current?.measureInWindow((groupX: number) =>
      tag.measureInWindow((tagX: number, _tagY: number, tagWidth: number) =>
        revealSpan({
          start: tagX - groupX,
          end: tagX - groupX + tagWidth,
          inset: edgeFadeDepth,
        }),
      ),
    );

  return (
    <View position="relative">
      <ScrollView
        ref={scrollViewRef}
        horizontal
        mx="-4 md:-10"
        maskImage={edgeFadeMask(paging)}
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
      <PagingArrows
        placement="edges"
        previousLabel="Filtres précédents"
        nextLabel="Filtres suivants"
        {...paging}
      />
    </View>
  );
}
