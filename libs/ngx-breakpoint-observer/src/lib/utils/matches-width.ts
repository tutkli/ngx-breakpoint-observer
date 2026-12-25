import { toPixels } from './length';

/**
 * Evaluates a media query against a viewport width in pixels. Conditions other
 * than `min-width` and `max-width` never match.
 *
 * @example matchesWidth('(min-width: 640px)', 800) => true
 */
export function matchesWidth(query: string, width: number): boolean {
  return query.split(',').some(alternative =>
    alternative
      .trim()
      .toLowerCase()
      .replace(/^(?:only\s+)?(?:all|screen)\s+and\s+/, '')
      .split(/\s+and\s+/)
      .every(condition => {
        const [, bound, length] =
          /^\(\s*(min|max)-width\s*:\s*([^)]+)\)$/.exec(condition) ?? [];
        const pixels = length && toPixels(length);
        if (typeof pixels !== 'number') return false;
        return bound === 'min' ? width >= pixels : width <= pixels;
      })
  );
}
