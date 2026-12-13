export type NavigationPath =
  | '/'
  | '/solo'
  | '/multi'
  | '/profile'
  | `/session/solo/${string}`
  | `/session/multi/${string}`;

export interface Navigation {
  push(path: NavigationPath): void;
  returnTo(path: NavigationPath): void;
  back(): void;
  preload(path: NavigationPath): void;
}
