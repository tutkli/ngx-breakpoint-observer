import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectBreakpoints } from './inject-breakpoints';

const breakpoints = { sm: 640, md: 768, lg: 1024 };

function createFakeWindow(width: number): Window {
  return {
    matchMedia: (query: string) => {
      const min = /min-width: ([\d.]+)px/.exec(query)?.[1] ?? 0;
      const max = /max-width: ([\d.]+)px/.exec(query)?.[1] ?? Infinity;
      return {
        matches: width >= Number(min) && width <= Number(max),
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      };
    },
  } as unknown as Window;
}

describe('injectBreakpoints', () => {
  it.each([
    ['greaterOrEqual', false],
    ['greater', false],
    ['smallerOrEqual', true],
    ['smaller', true],
  ] as const)('should follow a signal passed to %s', (method, expected) => {
    const key = signal<keyof typeof breakpoints>('sm');
    const matches = TestBed.runInInjectionContext(() =>
      injectBreakpoints(breakpoints, { window: createFakeWindow(800) })[method](
        key
      )
    );
    expect(matches()).toBe(!expected);

    key.set('lg');
    TestBed.flushEffects();

    expect(matches()).toBe(expected);
  });

  it('should follow signals passed to between', () => {
    const from = signal<keyof typeof breakpoints>('sm');
    const to = signal<keyof typeof breakpoints>('md');
    const matches = TestBed.runInInjectionContext(() =>
      injectBreakpoints(breakpoints, {
        window: createFakeWindow(800),
      }).between(from, to)
    );
    expect(matches()).toBe(false);

    from.set('md');
    to.set('lg');
    TestBed.flushEffects();

    expect(matches()).toBe(true);
  });
});
