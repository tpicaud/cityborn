import { createContext, type ReactElement, type ReactNode, use } from 'react';

const ScreenScrollViewContext = createContext<ReactElement | undefined>(
  undefined,
);

type ScreenScrollViewProviderProps = {
  scrollView: ReactElement;
  children: ReactNode;
};

export function ScreenScrollViewProvider({
  scrollView,
  children,
}: ScreenScrollViewProviderProps) {
  return (
    <ScreenScrollViewContext value={scrollView}>
      {children}
    </ScreenScrollViewContext>
  );
}

export function useScreenScrollView(): ReactElement | undefined {
  return use(ScreenScrollViewContext);
}
