import { Children, type ReactNode } from 'react';
import { ScrollView, styled, Text, View } from 'tamagui';
import { type EdgeFade, useEdgeFade } from './horizontalPaging/edgeFade';
import { PagingArrows } from './horizontalPaging/PagingArrows';
import {
  type HorizontalPaging,
  useHorizontalPaging,
} from './horizontalPaging/useHorizontalPaging';

type CardRowProps = {
  title: string;
  children: ReactNode;
};

const RowHeader = styled(View, {
  flexDirection: 'row',
  items: 'center',
  gap: '2 md:4',
});

const RowTitle = styled(Text, {
  role: 'heading',
  flex: 1,
  fontFamily: 'heading',
  fontSize: '6 md:11',
  lineHeight: '7 md:12',
  fontWeight: '700',
  color: 'white',
});

const RowCards = styled(View, {
  flexDirection: 'row',
  items: 'stretch',
  gap: '2.5 md:6',
  px: '4 md:10',
  pt: '1',
  pb: '3 md:5',
});

const CardCell = styled(View, {
  w: '36 md:80',
  shrink: 0,
});

export function CardRow({ title, children }: CardRowProps) {
  const { scrollViewRef, scrollViewProps, paging }: HorizontalPaging =
    useHorizontalPaging();
  const edgeFade: EdgeFade = useEdgeFade({ ...paging, underArrows: false });

  return (
    <View gap="2 md:5">
      <RowHeader>
        <RowTitle>{title}</RowTitle>
        <PagingArrows
          placement="header"
          previousLabel={`Précédent dans ${title}`}
          nextLabel={`Suivant dans ${title}`}
          {...paging}
        />
      </RowHeader>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        role="region"
        aria-label={title}
        tabIndex={0}
        mx="-4 md:-10"
        maskImage={edgeFade.maskImage}
        outlineColor="focus-visible:white"
        outlineStyle="focus-visible:solid"
        outlineWidth="focus-visible:0.5"
        outlineOffset="-0.5"
        style={{ flexGrow: 0, flexShrink: 0 }}
        showsHorizontalScrollIndicator={false}
        {...scrollViewProps}
      >
        <RowCards>
          {Children.map(children, (card: ReactNode) => (
            <CardCell>{card}</CardCell>
          ))}
        </RowCards>
      </ScrollView>
    </View>
  );
}
