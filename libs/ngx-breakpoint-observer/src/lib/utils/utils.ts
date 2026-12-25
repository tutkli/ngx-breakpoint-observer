export const defaultWindow = typeof window === 'undefined' ? undefined : window;

/**
 * Evaluates a media query, or returns `undefined` when `matchMedia` is not
 * available, e.g. during server-side rendering.
 */
export function queryMedia(
  window: Window | undefined,
  query: string
): MediaQueryList | undefined {
  return typeof window?.matchMedia === 'function'
    ? window.matchMedia(query)
    : undefined;
}
