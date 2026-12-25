import type { Signal } from '@angular/core';

/**
 * Maybe it's a signal, or a plain value, or a getter function
 */
export type MaybeSignalOrGetter<T> = T | Signal<T> | (() => T);

/**
 * Map of breakpoint names and their values. Numbers are pixels.
 */
export type Breakpoints<K extends string = string> = Record<
  K,
  MaybeSignalOrGetter<number | string>
>;

export interface ConfigurableWindow {
  /**
   * Specify a custom `window` instance, e.g. working with iframes or in testing environments.
   */
  window?: Window;
}

export interface InjectMediaQueryOptions extends ConfigurableWindow {
  /**
   * Viewport width in pixels to assume where there is no viewport, such as on
   * the server. The browser starts from the same width, so that hydration finds
   * the content rendered by the server, and switches to the real viewport after
   * the first render.
   *
   * Only `min-width` and `max-width` can be evaluated against it. Queries with
   * any other condition do not match.
   */
  ssrWidth?: number;
}

export interface InjectBreakpointsOptions extends InjectMediaQueryOptions {
  /**
   * The query strategy to use for `current`, `active` and the generated shortcut methods like `.lg`
   *
   * 'min-width' - .lg will be true when the viewport is greater than or equal to the lg breakpoint (mobile-first)
   * 'max-width' - .lg will be true when the viewport is smaller than or equal to the lg breakpoint (desktop-first)
   *
   * @default "min-width"
   */
  strategy?: 'min-width' | 'max-width';
}

/**
 * Breakpoint utilities returned by `injectBreakpoints`, along with a shortcut
 * signal for each breakpoint.
 */
export type InjectBreakpointsReturn<K extends string = string> = Readonly<
  Record<K, Signal<boolean>>
> & {
  /** Signal that is `true` above the breakpoint, excluding it. */
  greater: (k: MaybeSignalOrGetter<K>) => Signal<boolean>;
  /** Signal that is `true` from the breakpoint up. */
  greaterOrEqual: (k: MaybeSignalOrGetter<K>) => Signal<boolean>;
  /** Signal that is `true` below the breakpoint, excluding it. */
  smaller: (k: MaybeSignalOrGetter<K>) => Signal<boolean>;
  /** Signal that is `true` from the breakpoint down. */
  smallerOrEqual: (k: MaybeSignalOrGetter<K>) => Signal<boolean>;
  /** Signal that is `true` from the first breakpoint up to the second, excluding the latter. */
  between: (
    a: MaybeSignalOrGetter<K>,
    b: MaybeSignalOrGetter<K>
  ) => Signal<boolean>;
  /** One-off version of `greater`. */
  isGreater: (k: MaybeSignalOrGetter<K>) => boolean;
  /** One-off version of `greaterOrEqual`. */
  isGreaterOrEqual: (k: MaybeSignalOrGetter<K>) => boolean;
  /** One-off version of `smaller`. */
  isSmaller: (k: MaybeSignalOrGetter<K>) => boolean;
  /** One-off version of `smallerOrEqual`. */
  isSmallerOrEqual: (k: MaybeSignalOrGetter<K>) => boolean;
  /** One-off version of `between`. */
  isInBetween: (
    a: MaybeSignalOrGetter<K>,
    b: MaybeSignalOrGetter<K>
  ) => boolean;
  /** Signal with every breakpoint whose shortcut is `true`, in ascending order. */
  current: () => Signal<K[]>;
  /**
   * Signal with the breakpoint closest to the viewport width among those in
   * `current`, or `''`: the largest one with the 'min-width' strategy and the
   * smallest one with 'max-width'.
   */
  active: () => Signal<K | ''>;
};
