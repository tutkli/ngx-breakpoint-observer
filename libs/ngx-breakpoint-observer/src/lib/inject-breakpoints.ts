import { afterNextRender, computed, type Signal } from '@angular/core';
import { injectMediaQuery } from './inject-media-query';
import type {
  Breakpoints,
  InjectBreakpointsOptions,
  InjectBreakpointsReturn,
  MaybeSignalOrGetter,
} from './types';
import {
  defaultWindow,
  matchesWidth,
  queryMedia,
  shiftLength,
  toCssLength,
  toPixels,
  toValue,
} from './utils';

/**
 * Reactive viewport breakpoints.
 *
 * This function provides a set of reactive utilities to handle viewport breakpoints.
 * It includes shortcut methods like `greaterOrEqual`, `smallerOrEqual`, `between`, etc.
 *
 * Every member that returns a signal must be read in an injection context,
 * including the shortcuts such as `.lg`. The `is*` methods are one-off checks
 * that can be called anywhere.
 *
 * @param breakpoints A map of breakpoint names and their corresponding values.
 * @param options Configuration options such as window, strategy and ssrWidth.
 * @returns An object with breakpoint utilities and shortcut methods.
 */
export function injectBreakpoints<K extends string>(
  breakpoints: Breakpoints<K>,
  options: InjectBreakpointsOptions = {}
): InjectBreakpointsReturn<K> {
  const { window = defaultWindow, strategy = 'min-width', ssrWidth } = options;
  const keys = Object.keys(breakpoints) as K[];

  let useViewport = ssrWidth === undefined;
  if (!useViewport) afterNextRender(() => (useViewport = true));

  const valueOf = (k: MaybeSignalOrGetter<K>) =>
    toValue<number | string>(breakpoints[toValue<K>(k)]);

  const queries = {
    greater: (k: MaybeSignalOrGetter<K>) =>
      `(min-width: ${shiftLength(valueOf(k), 1)})`,
    greaterOrEqual: (k: MaybeSignalOrGetter<K>) =>
      `(min-width: ${toCssLength(valueOf(k))})`,
    smaller: (k: MaybeSignalOrGetter<K>) =>
      `(max-width: ${shiftLength(valueOf(k), -1)})`,
    smallerOrEqual: (k: MaybeSignalOrGetter<K>) =>
      `(max-width: ${toCssLength(valueOf(k))})`,
    between: (a: MaybeSignalOrGetter<K>, b: MaybeSignalOrGetter<K>) =>
      `${queries.greaterOrEqual(a)} and ${queries.smaller(b)}`,
  };

  const observe = (query: () => string) => injectMediaQuery(query, options);

  const matches = (query: string) =>
    (useViewport ? queryMedia(window, query)?.matches : undefined) ??
    (ssrWidth !== undefined && matchesWidth(query, ssrWidth));

  const greaterOrEqual = (k: MaybeSignalOrGetter<K>) =>
    observe(() => queries.greaterOrEqual(k));

  const smallerOrEqual = (k: MaybeSignalOrGetter<K>) =>
    observe(() => queries.smallerOrEqual(k));

  const shortcut = strategy === 'min-width' ? greaterOrEqual : smallerOrEqual;

  const sortedKeys = () => {
    const pixels = new Map(keys.map(k => [k, toPixels(valueOf(k))]));
    if ([...pixels.values()].includes(undefined)) return keys;
    return [...keys].sort(
      (a, b) => (pixels.get(a) ?? 0) - (pixels.get(b) ?? 0)
    );
  };

  const current = (): Signal<K[]> => {
    const points = new Map(keys.map(k => [k, shortcut(k)]));
    return computed(() => sortedKeys().filter(k => points.get(k)?.()));
  };

  const active = (): Signal<K | ''> => {
    const points = current();
    return computed(() => points().at(strategy === 'min-width' ? -1 : 0) ?? '');
  };

  const shortcuts = {} as Readonly<Record<K, Signal<boolean>>>;
  for (const k of keys) {
    Object.defineProperty(shortcuts, k, {
      get: () => shortcut(k),
      enumerable: true,
      configurable: true,
    });
  }

  return Object.assign(shortcuts, {
    greater: (k: MaybeSignalOrGetter<K>) => observe(() => queries.greater(k)),
    greaterOrEqual,
    smaller: (k: MaybeSignalOrGetter<K>) => observe(() => queries.smaller(k)),
    smallerOrEqual,
    between: (a: MaybeSignalOrGetter<K>, b: MaybeSignalOrGetter<K>) =>
      observe(() => queries.between(a, b)),
    isGreater: (k: MaybeSignalOrGetter<K>) => matches(queries.greater(k)),
    isGreaterOrEqual: (k: MaybeSignalOrGetter<K>) =>
      matches(queries.greaterOrEqual(k)),
    isSmaller: (k: MaybeSignalOrGetter<K>) => matches(queries.smaller(k)),
    isSmallerOrEqual: (k: MaybeSignalOrGetter<K>) =>
      matches(queries.smallerOrEqual(k)),
    isInBetween: (a: MaybeSignalOrGetter<K>, b: MaybeSignalOrGetter<K>) =>
      matches(queries.between(a, b)),
    current,
    active,
  });
}
