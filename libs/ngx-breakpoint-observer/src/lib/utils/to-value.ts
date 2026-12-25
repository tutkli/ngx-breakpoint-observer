import type { MaybeSignalOrGetter } from '../types';

/**
 * Get the value of value/signal/getter.
 */
export function toValue<T extends string>(source: MaybeSignalOrGetter<T>): T {
  return typeof source === 'function' ? source() : source;
}
