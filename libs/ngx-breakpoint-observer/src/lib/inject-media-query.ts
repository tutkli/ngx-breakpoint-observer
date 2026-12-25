import {
  DestroyRef,
  effect,
  inject,
  signal,
  untracked,
  type Signal,
} from '@angular/core';
import type { ConfigurableWindow, MaybeSignalOrGetter } from './types';
import { defaultWindow, queryMedia, toValue } from './utils';

/**
 * Reactive Media Query.
 *
 * The initial value is available synchronously. When the query is a signal or
 * a getter that reads signals, the result follows its changes.
 *
 * Must be called in an injection context.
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

  let mediaQuery: MediaQueryList | undefined;
  const matches = signal(false);

  const handler = (event: MediaQueryListEvent) => matches.set(event.matches);

  const disconnect = () => mediaQuery?.removeEventListener('change', handler);

  const connect = (value: string) => {
    disconnect();
    mediaQuery = queryMedia(window, value);
    matches.set(mediaQuery?.matches ?? false);
    mediaQuery?.addEventListener('change', handler);
  };

  let currentQuery = untracked(() => toValue(query));
  connect(currentQuery);

  if (typeof query === 'function') {
    effect(() => {
      const nextQuery = query();
      if (nextQuery === currentQuery) return;

      currentQuery = nextQuery;
      untracked(() => connect(nextQuery));
    });
  }

  destroyRef.onDestroy(disconnect);

  return matches.asReadonly();
}
