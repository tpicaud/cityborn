import type { ReactNode } from 'react';
import { ScrollView, View } from 'tamagui';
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
    <View flexDirection="row" items="center" gap="2 md:4">
      <ScrollView
        ref={scrollViewRef}
        horizontal
        flex={1}
        ml="-4 md:-10"
        mr="-4 md:-10 hoverable:0 md:hoverable:0"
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
        previousLabel="Filtres précédents"
        nextLabel="Filtres suivants"
        {...paging}
      />
    </View>
  );
}
