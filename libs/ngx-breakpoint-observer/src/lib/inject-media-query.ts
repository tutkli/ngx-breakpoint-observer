import {
  afterNextRender,
  DestroyRef,
  effect,
  inject,
  signal,
  untracked,
  type Signal,
} from '@angular/core';
import type { InjectMediaQueryOptions, MaybeSignalOrGetter } from './types';
import { defaultWindow, matchesWidth, queryMedia, toValue } from './utils';

/**
 * Reactive Media Query.
 *
 * The initial value is available synchronously. When the query is a signal or
 * a getter that reads signals, the result follows its changes.
 *
 * Must be called in an injection context.
 *
 * @param query Media query as a signal or getter or string.
 * @param options Configuration options such as window and ssrWidth.
 * @returns A read-only signal indicating whether the media query matches.
 */
export function injectMediaQuery(
  query: MaybeSignalOrGetter<string>,
  options: InjectMediaQueryOptions = {}
): Signal<boolean> {
  const destroyRef = inject(DestroyRef);
  const { window = defaultWindow, ssrWidth } = options;

  let useViewport = ssrWidth === undefined;
  let mediaQuery: MediaQueryList | undefined;
  const matches = signal(false);

  const handler = (event: MediaQueryListEvent) => matches.set(event.matches);

  const disconnect = () => mediaQuery?.removeEventListener('change', handler);

  const connect = (value: string) => {
    disconnect();
    mediaQuery = useViewport ? queryMedia(window, value) : undefined;
    matches.set(
      mediaQuery?.matches ??
        (ssrWidth !== undefined && matchesWidth(value, ssrWidth))
    );
    mediaQuery?.addEventListener('change', handler);
  };

  let currentQuery = untracked(() => toValue(query));
  connect(currentQuery);

  if (!useViewport) {
    afterNextRender(() => {
      useViewport = true;
      connect(currentQuery);
    });
  }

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
