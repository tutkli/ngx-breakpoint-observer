import { shiftLength, toCssLength, toPixels } from './length';

describe('length', () => {
  it.each([
    [640, '640px'],
    [0, '0px'],
    ['640', '640px'],
    ['40em', '40em'],
    ['.5rem', '0.5rem'],
    ['calc(1px + 1em)', 'calc(1px + 1em)'],
  ])('should format %s as %s', (length, expected) => {
    expect(toCssLength(length)).toBe(expected);
  });

  it.each([
    [640, 1, '640.1px'],
    [768, -1, '767.9px'],
    ['640px', 1, '640.1px'],
    ['40em', 1, '40.01em'],
    ['1.1rem', 1, '1.11rem'],
    ['.5em', -1, '0.49em'],
    ['invalid', 1, 'invalid'],
  ] as const)('should shift %s by %s to %s', (length, direction, expected) => {
    expect(shiftLength(length, direction)).toBe(expected);
  });

  it.each([
    [640, 640],
    ['640px', 640],
    ['40em', 640],
    ['40rem', 640],
    ['10vw', undefined],
    ['invalid', undefined],
  ])('should convert %s to %s pixels', (length, expected) => {
    expect(toPixels(length)).toBe(expected);
  });
});
