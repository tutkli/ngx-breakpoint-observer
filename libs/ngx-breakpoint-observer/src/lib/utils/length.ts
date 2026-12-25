const ROOT_FONT_SIZE = 16;
const PX_STEP = 0.1;
const RELATIVE_STEP = 0.01;

function parseLength(length: number | string): { value: number; unit: string } {
  if (typeof length === 'number') return { value: length, unit: 'px' };

  const [, value, unit] =
    /^\s*([+-]?(?:\d+\.?\d*|\.\d+))([a-z]*)\s*$/i.exec(length) ?? [];
  return { value: Number.parseFloat(value), unit: unit?.toLowerCase() || 'px' };
}

/**
 * Formats a breakpoint value as a CSS length. Unitless values are pixels.
 *
 * @example 640 => '640px'
 * @example '40em' => '40em'
 */
export function toCssLength(length: number | string): string {
  const { value, unit } = parseLength(length);
  return Number.isNaN(value) ? String(length) : `${value}${unit}`;
}

/**
 * Moves a breakpoint value by the smallest step used to express an exclusive
 * bound: 0.1 for pixels and 0.01 for any other unit, as those are larger.
 *
 * @example shiftLength(640, 1) => '640.1px'
 * @example shiftLength('40em', -1) => '39.99em'
 */
export function shiftLength(length: number | string, direction: 1 | -1) {
  const { value, unit } = parseLength(length);
  if (Number.isNaN(value)) return String(length);

  const step = unit === 'px' ? PX_STEP : RELATIVE_STEP;
  return `${Number((value + direction * step).toFixed(4))}${unit}`;
}

/**
 * Converts a breakpoint value to pixels to compare it with others. Returns
 * `undefined` for units that cannot be compared without a layout.
 */
export function toPixels(length: number | string): number | undefined {
  const { value, unit } = parseLength(length);
  if (Number.isNaN(value)) return undefined;
  if (unit === 'px') return value;
  if (unit === 'em' || unit === 'rem') return value * ROOT_FONT_SIZE;
  return undefined;
}
