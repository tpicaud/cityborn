import {
  type ComponentType,
  createContext,
  Fragment,
  type ReactNode,
  use,
} from 'react';

type PopupContentContainer = ComponentType<{ children: ReactNode }>;

const PopupContentContainerContext =
  createContext<PopupContentContainer>(Fragment);

type PopupContentContainerProviderProps = {
  container: PopupContentContainer;
  children: ReactNode;
};

export function PopupContentContainerProvider({
  container,
  children,
}: PopupContentContainerProviderProps) {
  return (
    <PopupContentContainerContext value={container}>
      {children}
    </PopupContentContainerContext>
  );
}

export function usePopupContentContainer(): PopupContentContainer {
  return use(PopupContentContainerContext);
}
