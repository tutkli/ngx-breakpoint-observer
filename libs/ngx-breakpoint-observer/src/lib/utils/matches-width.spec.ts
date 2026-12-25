import { matchesWidth } from './matches-width';

describe('matchesWidth', () => {
  it.each([
    ['(min-width: 800px)', true],
    ['(min-width: 800.1px)', false],
    ['(max-width: 800px)', true],
    ['(max-width: 799.9px)', false],
    ['(min-width: 50em)', true],
    ['(min-width: 640px) and (max-width: 767.9px)', false],
    ['(min-width: 640px) and (max-width: 1023.9px)', true],
    ['screen and (min-width:640px)', true],
    ['(max-width: 100px), (min-width: 700px)', true],
    ['(prefers-color-scheme: dark)', false],
    ['(min-width: 640px) and (prefers-color-scheme: dark)', false],
    ['not all and (min-width: 1024px)', false],
    ['', false],
  ])('should evaluate "%s" at 800px as %s', (query, expected) => {
    expect(matchesWidth(query, 800)).toBe(expected);
  });
});
