import { type RefObject, useRef, useState } from 'react';
import {
  type GetRef,
  type ScrollView,
  type ScrollViewProps,
  useMedia,
} from 'tamagui';
import { useDesktopScale } from '../desktopScale';
import { edgeFade } from './edgeFade';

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
  | 'maskImage'
> & {
  ref: RefObject<GetRef<typeof ScrollView> | null>;
};

type RevealedSpan = {
  start: number;
  end: number;
};

export type HorizontalPaging = {
  scrollViewProps: PagedScrollViewProps;
  paging: PagingState;
  revealSpan: (span: RevealedSpan) => void;
};

const pageRatio: number = 0.8;

function clamp({ value, max }: { value: number; max: number }): number {
  return Math.min(Math.max(value, 0), max);
}

export function useHorizontalPaging({
  arrowsOnEdges,
}: {
  arrowsOnEdges: boolean;
}): HorizontalPaging {
  const scrollViewRef: RefObject<GetRef<typeof ScrollView> | null> =
    useRef<GetRef<typeof ScrollView>>(null);
  const extentRef: RefObject<RowExtent> = useRef<RowExtent>({
    offset: 0,
    viewport: 0,
    content: 0,
  });
  const [canScrollBack, setCanScrollBack] = useState<boolean>(false);
  const [canScrollForward, setCanScrollForward] = useState<boolean>(false);
  const { md, hoverable }: ReturnType<typeof useMedia> = useMedia();
  const desktopScale: number = useDesktopScale();
  const { maskImage, depth }: ReturnType<typeof edgeFade> = edgeFade({
    canScrollBack,
    canScrollForward,
    arrowsOnEdges,
    md,
    hoverable,
    desktopScale,
  });

  const maxOffset = (): number =>
    Math.max(0, extentRef.current.content - extentRef.current.viewport);

  const updateExtent = (change: Partial<RowExtent>): void => {
    const extent: RowExtent = { ...extentRef.current, ...change };
    const max: number = Math.max(0, extent.content - extent.viewport);
    extentRef.current = {
      ...extent,
      offset: clamp({ value: extent.offset, max }),
    };
    setCanScrollBack(extentRef.current.offset > 1);
    setCanScrollForward(extentRef.current.offset < max - 1);
  };

  const scrollTo = (offset: number): void =>
    scrollViewRef.current?.scrollTo({
      x: clamp({ value: offset, max: maxOffset() }),
      animated: true,
    });

  const scrollByPage: PagingState['scrollByPage'] = (direction) =>
    scrollTo(
      extentRef.current.offset +
        direction * extentRef.current.viewport * pageRatio,
    );

  const revealSpan: HorizontalPaging['revealSpan'] = ({ start, end }) => {
    const { offset, viewport }: RowExtent = extentRef.current;
    if (start - depth < offset) {
      scrollTo(start - depth);
      return;
    }
    if (end + depth > offset + viewport) {
      scrollTo(end + depth - viewport);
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
    scrollViewProps: {
      ref: scrollViewRef,
      scrollEventThrottle: 16,
      onLayout,
      onContentSizeChange,
      onScroll,
      onKeyDown,
      maskImage,
    },
    paging: { canScrollBack, canScrollForward, scrollByPage },
    revealSpan,
  };
}
