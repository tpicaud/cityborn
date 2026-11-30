import { type RefObject, useRef, useState } from 'react';
import type { GetRef, ScrollView, ScrollViewProps } from 'tamagui';

type RowExtent = {
  offset: number;
  viewport: number;
  content: number;
};

type ScrollDirection = -1 | 1;

export type PagingState = {
  canScrollBack: boolean;
  canScrollForward: boolean;
  scrollByPage: (direction: ScrollDirection) => void;
};

type PagedScrollViewProps = Pick<
  ScrollViewProps,
  | 'scrollEventThrottle'
  | 'onLayout'
  | 'onContentSizeChange'
  | 'onScroll'
  | 'onKeyDown'
>;

export type RevealedSpan = {
  start: number;
  end: number;
  inset: number;
};

export type HorizontalPaging = {
  scrollViewRef: RefObject<GetRef<typeof ScrollView> | null>;
  scrollViewProps: PagedScrollViewProps;
  paging: PagingState;
  revealSpan: (span: RevealedSpan) => void;
};

const pageRatio: number = 0.8;

function clamp({ value, max }: { value: number; max: number }): number {
  return Math.min(Math.max(value, 0), max);
}

export function useHorizontalPaging(): HorizontalPaging {
  const scrollViewRef: RefObject<GetRef<typeof ScrollView> | null> =
    useRef<GetRef<typeof ScrollView>>(null);
  const extentRef: RefObject<RowExtent> = useRef<RowExtent>({
    offset: 0,
    viewport: 0,
    content: 0,
  });
  const [canScrollBack, setCanScrollBack] = useState<boolean>(false);
  const [canScrollForward, setCanScrollForward] = useState<boolean>(false);

  const maxOffset = (): number =>
    Math.max(0, extentRef.current.content - extentRef.current.viewport);

  const updateExtent = (change: Partial<RowExtent>): void => {
    extentRef.current = { ...extentRef.current, ...change };
    const max: number = maxOffset();
    setCanScrollBack(extentRef.current.offset > 1);
    setCanScrollForward(extentRef.current.offset < max - 1);
  };

  const scrollTo = (offset: number): void => {
    const x: number = clamp({ value: offset, max: maxOffset() });
    updateExtent({ offset: x });
    scrollViewRef.current?.scrollTo({ x, animated: true });
  };

  const scrollByPage = (direction: ScrollDirection): void =>
    scrollTo(
      extentRef.current.offset +
        direction * extentRef.current.viewport * pageRatio,
    );

  const revealSpan = ({ start, end, inset }: RevealedSpan): void => {
    const { offset, viewport }: RowExtent = extentRef.current;
    if (start - inset < offset) {
      scrollTo(start - inset);
      return;
    }
    if (end + inset > offset + viewport) {
      scrollTo(end + inset - viewport);
    }
  };

  const onLayout: ScrollViewProps['onLayout'] = ({ nativeEvent: { layout } }) =>
    updateExtent({ viewport: layout.width });

  const onContentSizeChange: ScrollViewProps['onContentSizeChange'] = (
    width: number,
  ) => updateExtent({ content: width });

  const onScroll: ScrollViewProps['onScroll'] = ({
    nativeEvent: { contentOffset },
  }) => updateExtent({ offset: contentOffset.x });

  const onKeyDown: ScrollViewProps['onKeyDown'] = (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      scrollByPage(event.key === 'ArrowLeft' ? -1 : 1);
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      scrollTo(event.key === 'Home' ? 0 : maxOffset());
    }
  };

  return {
    scrollViewRef,
    scrollViewProps: {
      scrollEventThrottle: 16,
      onLayout,
      onContentSizeChange,
      onScroll,
      onKeyDown,
    },
    paging: { canScrollBack, canScrollForward, scrollByPage },
    revealSpan,
  };
}
