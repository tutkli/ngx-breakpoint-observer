import {
  DestroyRef,
  effect,
  inject,
  signal,
  Signal,
  untracked,
} from '@angular/core';
import { ConfigurableWindow, MaybeSignalOrGetter } from './types';
import { defaultWindow, toValue } from './utils';

/**
 * Reactive Media Query.
 *
 * The initial value is available synchronously. When the query is a signal or
 * a getter that reads signals, the result follows its changes.
 *
 * @param query Media query as a signal or getter or string.
 * @param options Configuration options for window.
 * @returns A read-only signal indicating whether the media query matches.
 */
export function injectMediaQuery(
  query: MaybeSignalOrGetter<string>,
  options: ConfigurableWindow = {}
): Signal<boolean> {
  const destroyRef = inject(DestroyRef);
  const { window = defaultWindow } = options;
  const isSupported =
    window && 'matchMedia' in window && typeof window.matchMedia === 'function';

  let mediaQuery: MediaQueryList | undefined;
  const matches = signal(false);

  const handler = (event: MediaQueryListEvent) => {
    matches.set(event.matches);
  };

  const disconnect = () => {
    if (!mediaQuery) return;

    if ('removeEventListener' in mediaQuery)
      mediaQuery.removeEventListener('change', handler);
    // @ts-expect-error deprecated API
    else mediaQuery.removeListener(handler);
  };

  const connect = (value: string) => {
    if (!isSupported) return;

    disconnect();
    mediaQuery = window.matchMedia(value);
    matches.set(mediaQuery.matches);

    if ('addEventListener' in mediaQuery)
      mediaQuery.addEventListener('change', handler);
    // @ts-expect-error deprecated API
    else mediaQuery.addListener(handler);
  };

  if (isSupported) {
    let currentQuery = untracked(() => toValue(query));
    connect(currentQuery);

    if (typeof query === 'function') {
      effect(() => {
        const nextQuery = toValue(query);
        if (nextQuery === currentQuery) return;

        currentQuery = nextQuery;
        untracked(() => connect(nextQuery));
      });
    }
  }

  destroyRef.onDestroy(disconnect);

  return matches.asReadonly();
}
