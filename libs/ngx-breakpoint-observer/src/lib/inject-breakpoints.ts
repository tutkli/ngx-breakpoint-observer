import { computed, type Signal } from '@angular/core';
import { injectMediaQuery } from './inject-media-query';
import type {
  Breakpoints,
  InjectBreakpointsOptions,
  MaybeSignalOrGetter,
} from './types';
import {
  defaultWindow,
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
 * @param options Configuration options such as window and strategy.
 * @returns An object with breakpoint utilities and shortcut methods.
 */
export function injectBreakpoints<K extends string>(
  breakpoints: Breakpoints<K>,
  options: InjectBreakpointsOptions = {}
) {
  const { window = defaultWindow, strategy = 'min-width' } = options;
  const keys = Object.keys(breakpoints) as K[];

  const valueOf = (k: MaybeSignalOrGetter<K>) => breakpoints[toValue<K>(k)];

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
    queryMedia(window, query)?.matches ?? false;

  const greaterOrEqual = (k: MaybeSignalOrGetter<K>) =>
    observe(() => queries.greaterOrEqual(k));

  const smallerOrEqual = (k: MaybeSignalOrGetter<K>) =>
    observe(() => queries.smallerOrEqual(k));

  const sortedKeys = () => {
    const pixels = new Map(keys.map(k => [k, toPixels(breakpoints[k])]));
    if ([...pixels.values()].includes(undefined)) return keys;
    return [...keys].sort(
      (a, b) => (pixels.get(a) ?? 0) - (pixels.get(b) ?? 0)
    );
  };

  const current = (): Signal<K[]> => {
    const points = sortedKeys().map(k => [k, greaterOrEqual(k)] as const);
    return computed(() => points.filter(([, v]) => v()).map(([k]) => k));
  };

  const active = (): Signal<K | ''> => {
    const points = current();
    return computed(() => points()[points().length - 1] ?? '');
  };

  const shortcuts = {} as Readonly<Record<K, Signal<boolean>>>;
  for (const k of keys) {
    Object.defineProperty(shortcuts, k, {
      get: () =>
        strategy === 'min-width' ? greaterOrEqual(k) : smallerOrEqual(k),
      enumerable: true,
      configurable: true,
    });
  }

  return Object.assign(shortcuts, {
    /** Signal that is `true` above the breakpoint, excluding it. */
    greater: (k: MaybeSignalOrGetter<K>) => observe(() => queries.greater(k)),
    /** Signal that is `true` from the breakpoint up. */
    greaterOrEqual,
    /** Signal that is `true` below the breakpoint, excluding it. */
    smaller: (k: MaybeSignalOrGetter<K>) => observe(() => queries.smaller(k)),
    /** Signal that is `true` from the breakpoint down. */
    smallerOrEqual,
    /** Signal that is `true` from the first breakpoint up to the second, excluding the latter. */
    between: (a: MaybeSignalOrGetter<K>, b: MaybeSignalOrGetter<K>) =>
      observe(() => queries.between(a, b)),
    /** One-off version of `greater`. */
    isGreater: (k: MaybeSignalOrGetter<K>) => matches(queries.greater(k)),
    /** One-off version of `greaterOrEqual`. */
    isGreaterOrEqual: (k: MaybeSignalOrGetter<K>) =>
      matches(queries.greaterOrEqual(k)),
    /** One-off version of `smaller`. */
    isSmaller: (k: MaybeSignalOrGetter<K>) => matches(queries.smaller(k)),
    /** One-off version of `smallerOrEqual`. */
    isSmallerOrEqual: (k: MaybeSignalOrGetter<K>) =>
      matches(queries.smallerOrEqual(k)),
    /** One-off version of `between`. */
    isInBetween: (a: MaybeSignalOrGetter<K>, b: MaybeSignalOrGetter<K>) =>
      matches(queries.between(a, b)),
    /** Signal with every breakpoint reached by the viewport, in ascending order. */
    current,
    /** Signal with the largest breakpoint reached by the viewport, or `''`. */
    active,
  });
}
