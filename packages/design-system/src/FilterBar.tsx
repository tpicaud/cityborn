import type { ReactNode } from 'react';
import { ScrollView, View } from 'tamagui';
import { edgeFadeMask } from './horizontalPaging/edgeFade';
import { PagingArrows } from './horizontalPaging/PagingArrows';
import {
  type HorizontalPaging,
  useHorizontalPaging,
} from './horizontalPaging/useHorizontalPaging';

type FilterBarProps = {
  label: string;
  children: ReactNode;
};

export function FilterBar({ label, children }: FilterBarProps) {
  const { scrollViewRef, scrollViewProps, paging }: HorizontalPaging =
    useHorizontalPaging();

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
          role="group"
          aria-label={label}
          flexDirection="row"
          gap="1 md:2"
          px="4 md:10"
        >
          {children}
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
