import { Children, type ReactNode } from 'react';
import { ScrollView, styled, Text, View } from 'tamagui';
import { PagingArrow } from './horizontalPaging/PagingArrow';
import {
  type HorizontalPaging,
  useHorizontalPaging,
} from './horizontalPaging/useHorizontalPaging';
import { ImageCardPlaceholder } from './ImageCard';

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

const RowTitlePlaceholder = styled(View, {
  h: '7 md:12',
  w: '36 md:80',
  rounded: '2 md:3',
  backgroundColor: 'card-fill',
});

const placeholderCardKeys: number[] = [0, 1, 2, 3];

export function CardRow({ title, children }: CardRowProps) {
  const { scrollViewProps, paging }: HorizontalPaging = useHorizontalPaging({
    arrowsOnEdges: false,
  });

  return (
    <View gap="2 md:5">
      <RowHeader>
        <RowTitle>{title}</RowTitle>
        <View display="none hoverable:flex" flexDirection="row" gap="2">
          <PagingArrow
            direction="previous"
            label={`Précédent dans ${title}`}
            placement="header"
            enabled={paging.canScrollBack}
            scrollByPage={paging.scrollByPage}
          />
          <PagingArrow
            direction="next"
            label={`Suivant dans ${title}`}
            placement="header"
            enabled={paging.canScrollForward}
            scrollByPage={paging.scrollByPage}
          />
        </View>
      </RowHeader>
      <ScrollView
        horizontal
        role="region"
        aria-label={title}
        tabIndex={0}
        mx="-4 md:-10"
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

export function CardRowPlaceholder() {
  return (
    <View gap="2 md:5" role="progressbar" aria-label="Chargement">
      <RowTitlePlaceholder />
      <View mx="-4 md:-10" overflow="hidden">
        <RowCards>
          {placeholderCardKeys.map((key: number) => (
            <CardCell key={key}>
              <ImageCardPlaceholder />
            </CardCell>
          ))}
        </RowCards>
      </View>
    </View>
  );
}
